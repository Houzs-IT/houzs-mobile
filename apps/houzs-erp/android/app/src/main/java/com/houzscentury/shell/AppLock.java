package com.houzscentury.shell;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.res.ColorStateList;
import android.content.res.Configuration;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.Outline;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.LayerDrawable;
import android.graphics.drawable.RippleDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewOutlineProvider;
import android.view.Window;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import androidx.activity.ComponentDialog;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.hardware.fingerprint.FingerprintManagerCompat;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.Lifecycle;
import androidx.lifecycle.LifecycleOwner;
import java.io.IOException;
import java.io.InputStream;

/**
 * Asks for the phone's own unlock (fingerprint, face, or PIN/pattern/password) when the app is opened,
 * or comes back after five minutes away. A phone with no screen lock is never locked.
 * Copied into each app by shared/sync.mjs.
 */
public final class AppLock implements DefaultLifecycleObserver {

    private static final long LIMIT_MS = 5 * 60 * 1000L;
    private static final String STATE = "com.houzscentury.shell.AppLock";
    private static final String LEFT_AT = "leftAt";
    private static final int DARK = Color.rgb(0x16, 0x18, 0x1c);
    /** Button, its words, the ring around the round one and the words below, on a light phone, then on a dark one. */
    private static final int[] BRAND = {0x16695f, 0xffffff, 0xe2f0ed, 0x16695f, 0x1d7f73, 0xffffff, 0x17302d, 0x4db6a8}; // sync.mjs puts in each app's own

    private static final String QUIET = "Locked to keep your work private";
    private static final String CLOSED = "Still locked. Try again.";
    private static final String NO_MATCH = "That did not match. Try again.";
    private static final String TOO_MANY = "Too many tries. Use your phone's PIN or pattern.";
    private static final String NO_SENSOR = "The sensor is not working now. Use your phone's PIN or pattern.";

    private final AppCompatActivity activity;
    private final View web;
    private final BiometricPrompt prompt;
    private final ActivityResultLauncher<Intent> pin;

    private boolean locked;
    private boolean askOnResume;
    private boolean asking;
    /** The system prompt failed for a reason other than being closed, so use the plain PIN screen. */
    private boolean pinOnly;
    /** Wrong tries in the prompt that was opened last. */
    private int misses;
    /** After too many of them the sensor stops reading for a while, so only the PIN is offered. */
    private boolean tooMany;
    /** Time since boot, including sleep, when the unlocked app left the screen; 0 while on screen. */
    private long leftAt;
    private ComponentDialog cover;
    /** The last cover, while the page behind it is being drawn. */
    private ComponentDialog leaving;
    private LockScreen screen;
    private String told = "";

    /** Call once from onCreate, after super.onCreate. */
    public static void guard(AppCompatActivity activity, View web) {
        activity.getLifecycle().addObserver(new AppLock(activity, web));
    }

    private AppLock(AppCompatActivity activity, View web) {
        this.activity = activity;
        this.web = web;
        prompt = new BiometricPrompt(activity, ContextCompat.getMainExecutor(activity), new BiometricPrompt.AuthenticationCallback() {
            @Override
            public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                asking = false;
                unlock();
            }

            @Override
            public void onAuthenticationFailed() {
                misses++;
            }

            @Override
            public void onAuthenticationError(int code, @NonNull CharSequence message) {
                asking = false;
                if (code == BiometricPrompt.ERROR_NEGATIVE_BUTTON) {
                    askPin();
                } else if (!secured()) {
                    unlock();
                } else if (code != BiometricPrompt.ERROR_USER_CANCELED && code != BiometricPrompt.ERROR_CANCELED
                        && code != BiometricPrompt.ERROR_TIMEOUT) {
                    if (code == BiometricPrompt.ERROR_LOCKOUT || code == BiometricPrompt.ERROR_LOCKOUT_PERMANENT) {
                        tooMany = true;
                        tell(TOO_MANY);
                    } else {
                        pinOnly = true;
                        tell(NO_SENSOR);
                    }
                } else if (code != BiometricPrompt.ERROR_CANCELED) {
                    stillLocked();
                }
            }
        });
        pin = activity.getActivityResultRegistry().register(STATE, new ActivityResultContracts.StartActivityForResult(), result -> {
            asking = false;
            if (result.getResultCode() == Activity.RESULT_OK) unlock();
            else stillLocked();
        });

        // Nobody has signed in yet on the very first launch after install. An update is not one: the
        // version before may have left someone signed in.
        SharedPreferences prefs = activity.getSharedPreferences("applock", Context.MODE_PRIVATE);
        SharedPreferences shell = activity.getSharedPreferences("shell", Context.MODE_PRIVATE); // ShellPlugin's
        boolean first = !prefs.getBoolean("launched", false) && shell.getInt("consent", 0) == 0 && !updated();
        prefs.edit().putBoolean("launched", true).apply();

        // Android may close the app while the camera is in front. The saved state says when it left.
        Bundle saved = activity.getSavedStateRegistry().consumeRestoredStateForKey(STATE);
        long left = saved == null ? 0 : saved.getLong(LEFT_AT, 0);
        long away = SystemClock.elapsedRealtime() - left;
        boolean recent = left > 0 && away >= 0 && away < LIMIT_MS;
        locked = !first && !recent;
        askOnResume = locked;

        hideFromRecents();

        activity.getSavedStateRegistry().registerSavedStateProvider(STATE, () -> {
            Bundle state = new Bundle();
            if (!locked) state.putLong(LEFT_AT, leftAt > 0 ? leftAt : SystemClock.elapsedRealtime());
            return state;
        });
    }

    private boolean updated() {
        try {
            PackageInfo info = activity.getPackageManager().getPackageInfo(activity.getPackageName(), 0);
            return info.lastUpdateTime != info.firstInstallTime;
        } catch (PackageManager.NameNotFoundException e) {
            return true;
        }
    }

    @Override
    public void onStart(@NonNull LifecycleOwner owner) {
        hideFromRecents();
        if (!locked && leftAt > 0 && SystemClock.elapsedRealtime() - leftAt >= LIMIT_MS) {
            locked = true;
        }
        leftAt = 0;
        if (!locked) return;
        if (!secured()) {
            unlock();
            return;
        }
        // Not while our own PIN screen is returning, or a cancel would ask again at once.
        if (!asking) askOnResume = true;
        show();
    }

    /**
     * The recent-apps view shows no page of the app (a payslip, a customer) on a phone with a screen lock.
     * Android 13 and later: screenshots still work. Android 12 and earlier have only FLAG_SECURE, which stops
     * screenshots too. Switching it on when the app leaves the front was too late in many tries on emulators
     * of Android 7, 10, 12 and 12L, so there it stays on (the owner's choice, 29 Dec 2026).
     */
    private void hideFromRecents() {
        boolean hide = secured();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) activity.setRecentsScreenshotEnabled(!hide);
        else if (hide) activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        else activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }

    @Override
    public void onResume(@NonNull LifecycleOwner owner) {
        if (!locked || !askOnResume || screen == null) return;
        // Two frames later, when the unlock screen is drawn: the prompt dims what is behind it.
        LockScreen behind = screen;
        behind.postOnAnimation(() -> behind.postOnAnimation(() -> {
            if (!askOnResume || !activity.getLifecycle().getCurrentState().isAtLeast(Lifecycle.State.RESUMED)) return;
            askOnResume = false;
            ask();
        }));
    }

    @Override
    public void onStop(@NonNull LifecycleOwner owner) {
        if (!locked) leftAt = SystemClock.elapsedRealtime();
    }

    @Override
    public void onDestroy(@NonNull LifecycleOwner owner) {
        if (cover != null) cover.dismiss();
        if (leaving != null) leaving.dismiss();
        cover = null;
        pin.unregister();
    }

    private boolean secured() {
        KeyguardManager keyguard = (KeyguardManager) activity.getSystemService(Context.KEYGUARD_SERVICE);
        return keyguard != null && keyguard.isDeviceSecure();
    }

    private CharSequence appName() {
        return activity.getApplicationInfo().loadLabel(activity.getPackageManager());
    }

    /** The prompt was closed without an unlock. */
    private void stillLocked() {
        // From Android 11 the prompt goes on to the PIN by itself and does not say that the sensor stopped.
        if (screen != null && screen.shown != Way.PIN && way() == Way.PIN) tooMany = true;
        tell(tooMany ? TOO_MANY : misses > 0 ? NO_MATCH : CLOSED);
    }

    private void tell(String text) {
        told = text;
        if (screen != null) screen.say(text);
    }

    private void ask() {
        ask(false);
    }

    /** With pinFirst the phone goes straight to its PIN, which the other prompt also takes, one step later. */
    private void ask(boolean pinFirst) {
        if (!locked) return;
        if (!secured()) {
            unlock();
            return;
        }
        BiometricPrompt.PromptInfo.Builder info = new BiometricPrompt.PromptInfo.Builder().setTitle("Unlock " + appName());
        if (pinOnly) {
            askPin();
            return;
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            info.setAllowedAuthenticators(tooMany || pinFirst ? BiometricManager.Authenticators.DEVICE_CREDENTIAL
                : BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL);
        } else if (!tooMany && !pinFirst && BiometricManager.from(activity).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                == BiometricManager.BIOMETRIC_SUCCESS) {
            // Before Android 11 one prompt cannot offer both reliably, so the PIN has its own button.
            info.setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                .setNegativeButtonText("Use PIN or pattern");
        } else {
            askPin();
            return;
        }
        tell("");
        misses = 0;
        asking = true;
        prompt.authenticate(info.build());
    }

    @SuppressWarnings("deprecation")
    private void askPin() {
        KeyguardManager keyguard = (KeyguardManager) activity.getSystemService(Context.KEYGUARD_SERVICE);
        Intent intent = keyguard == null ? null : keyguard.createConfirmDeviceCredentialIntent("Unlock " + appName(), null);
        if (intent == null) {
            unlock();
            return;
        }
        tell("");
        misses = 0;
        asking = true;
        pin.launch(intent);
    }

    private void unlock() {
        locked = false;
        askOnResume = false;
        pinOnly = false;
        tooMany = false;
        told = "";
        web.setVisibility(View.VISIBLE);
        ((View) web.getParent()).setBackgroundColor(DARK);
        if (cover == null) return;
        // The cover goes once the page behind it is drawn, or an empty screen would show in between.
        leaving = cover;
        cover = null;
        screen = null;
        Runnable go = leaving::dismiss;
        web.postDelayed(go, 400);
        if (web instanceof WebView) {
            ((WebView) web).postVisualStateCallback(0, new WebView.VisualStateCallback() {
                @Override
                public void onComplete(long id) {
                    web.postOnAnimation(() -> web.postOnAnimation(go));
                }
            });
        }
    }

    /** A window of its own, so that it also covers any picker or list the page left open. */
    private void show() {
        InputMethodManager keyboard = (InputMethodManager) activity.getSystemService(Context.INPUT_METHOD_SERVICE);
        keyboard.hideSoftInputFromWindow(web.getWindowToken(), 0);
        web.clearFocus();
        web.setVisibility(View.INVISIBLE);
        if (cover != null && cover.isShowing()) {
            // A fingerprint may have been added or removed in the phone's settings.
            screen.say(told);
            return;
        }

        screen = new LockScreen(activity, appName());
        screen.refresh();
        cover = new ComponentDialog(activity, android.R.style.Theme_DeviceDefault_NoActionBar);
        cover.setTitle(appName());
        cover.setContentView(screen);
        cover.setCancelable(false);
        cover.getOnBackPressedDispatcher().addCallback(new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                activity.moveTaskToBack(true);
            }
        });
        Window window = cover.getWindow();
        // No opening animation: it would let the window behind show for a moment.
        window.setWindowAnimations(0);
        WindowCompat.setDecorFitsSystemWindows(window, false);
        window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        WindowManager.LayoutParams layout = window.getAttributes();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            layout.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS;
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            layout.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
        }
        window.setAttributes(layout);
        screen.paint(window);
        cover.show();
        window.setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
    }

    /** What the button opens on this phone. It never names a sensor the phone does not have. */
    private enum Way {
        FINGERPRINT("Unlock with fingerprint",
            "M 12 10 C 10.9 10 10 10.9 10 12 C 10 13.02 9.9 14.51 9.74 16 M 14 13.12 C 14 15.5 14 19.5 13 22 "
            + "M 17.29 21.02 C 17.41 20.42 17.72 18.72 17.79 18 M 2 12 C 2 7.7 4.75 3.87 8.84 2.51 C 12.92 1.15 17.42 2.56 20 6 "
            + "M 2 16 L 2.01 16 M 21.8 16 C 22 14 21.93 10.65 21.8 10 M 5 19.5 C 5.5 18 6 15 6 12 C 6 11.32 6.11 10.64 6.34 10 "
            + "M 8.65 22 C 8.86 21.34 9.1 20.68 9.22 20 M 9 6.8 C 10.86 5.73 13.15 5.73 15 6.8 C 16.86 7.87 18 9.86 18 12 L 18 14"),
        FACE("Unlock with face",
            "M 3 7 L 3 5 C 3 3.9 3.9 3 5 3 L 7 3 M 17 3 L 19 3 C 20.1 3 21 3.9 21 5 L 21 7 M 21 17 L 21 19 C 21 20.1 20.1 21 19 21 L 17 21 "
            + "M 7 21 L 5 21 C 3.9 21 3 20.1 3 19 L 3 17 M 8 14 C 8 14 9.5 16 12 16 C 14.5 16 16 14 16 14 M 9 9 L 9.01 9 M 15 9 L 15.01 9"),
        /** The phone has both and does not say which one is set up. */
        EITHER("Unlock",
            "M 7 11 L 7 7 C 7 4.24 9.24 2 12 2 C 14.76 2 17 4.24 17 7 L 17 11 M 5 11 L 19 11 C 20.1 11 21 11.9 21 13 L 21 20 "
            + "C 21 21.1 20.1 22 19 22 L 5 22 C 3.9 22 3 21.1 3 20 L 3 13 C 3 11.9 3.9 11 5 11"),
        PIN("Unlock with PIN or pattern",
            "M 5 5 L 5.01 5 M 12 5 L 12.01 5 M 19 5 L 19.01 5 M 5 12 L 5.01 12 M 12 12 L 12.01 12 M 19 12 L 19.01 12 "
            + "M 5 19 L 5.01 19 M 12 19 L 12.01 19 M 19 19 L 19.01 19");

        final String words;
        /** A drawing 24 wide and high, of M, L and C steps only. */
        final String lines;

        Way(String words, String lines) {
            this.words = words;
            this.lines = lines;
        }
    }

    @SuppressWarnings("deprecation")
    private Way way() {
        if (pinOnly || tooMany || BiometricManager.from(activity).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                != BiometricManager.BIOMETRIC_SUCCESS) {
            return Way.PIN;
        }
        PackageManager has = activity.getPackageManager();
        try {
            if (FingerprintManagerCompat.from(activity).hasEnrolledFingerprints()) return Way.FINGERPRINT;
        } catch (RuntimeException e) {
            return Way.EITHER;
        }
        return has.hasSystemFeature("android.hardware.biometrics.face") && !has.hasSystemFeature("android.hardware.biometrics.iris")
            ? Way.FACE : Way.EITHER;
    }

    /** The app's icon and name, one line of news, the large round button and the same in words. Drawn anew when the phone turns, folds or changes its theme. */
    private final class LockScreen extends FrameLayout {

        private final CharSequence name;
        private TextView news;
        private FrameLayout round;
        private LinearLayout foot;
        private int roundSize;
        private Way shown;

        LockScreen(Context context, CharSequence name) {
            super(context);
            this.name = name;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) setForceDarkAllowed(false);
            ViewCompat.setOnApplyWindowInsetsListener(this, (view, windowInsets) -> {
                Insets in = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                view.setPadding(in.left, in.top, in.right, in.bottom);
                return WindowInsetsCompat.CONSUMED;
            });
        }

        @Override
        protected void onConfigurationChanged(Configuration changed) {
            super.onConfigurationChanged(changed);
            refresh();
            if (cover != null) paint(cover.getWindow());
        }

        private int dp(float size) {
            return Math.round(size * getResources().getDisplayMetrics().density);
        }

        private boolean dark() {
            return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
        }

        /** Also the window behind, which can show for a moment while this one opens. */
        @SuppressWarnings("deprecation")
        void paint(Window window) {
            int page = dark() ? DARK : Color.WHITE;
            setBackgroundColor(page);
            ((View) web.getParent()).setBackgroundColor(page);
            window.setBackgroundDrawable(new ColorDrawable(page));
            // Before Android 8 the buttons at the bottom cannot be dark, so they keep a dark strip.
            boolean oldBar = Build.VERSION.SDK_INT < Build.VERSION_CODES.O;
            boolean oldClock = Build.VERSION.SDK_INT < Build.VERSION_CODES.M;
            window.setStatusBarColor(oldClock ? DARK : Color.TRANSPARENT);
            window.setNavigationBarColor(oldBar ? DARK : Color.TRANSPARENT);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) window.setNavigationBarContrastEnforced(false);
            WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, this);
            bars.setAppearanceLightStatusBars(!dark());
            bars.setAppearanceLightNavigationBars(!dark());
        }

        /** Changes only what is new, so that TalkBack reads it out and keeps its place. */
        void say(String text) {
            news.setText(text.isEmpty() ? QUIET : text);
            if (way() != shown) fill();
        }

        private int brand(int which) {
            return 0xff000000 | BRAND[which + (dark() ? 4 : 0)];
        }

        /** The buttons, for what this phone can do now. */
        private void fill() {
            shown = way();
            round.removeAllViews();
            round.addView(roundButton(shown), new LayoutParams(dp(roundSize), dp(roundSize), Gravity.CENTER));
            foot.removeAllViews();
            foot.addView(button(shown), under(0));
            // Where the button itself already opens the PIN there is nothing else to offer.
            if (shown != Way.PIN) foot.addView(pinButton(), under(6));
        }

        void refresh() {
            removeAllViews();
            Configuration phone = getResources().getConfiguration();
            boolean side = phone.screenWidthDp > phone.screenHeightDp && phone.screenHeightDp < 480;
            boolean large = Math.min(phone.screenWidthDp, phone.screenHeightDp) >= 600;
            int ink = dark() ? Color.rgb(0xf4, 0xf5, 0xf6) : Color.rgb(0x14, 0x18, 0x1a);
            // The drawing is 156 wide; a small phone or one held sideways has less room.
            roundSize = side ? 104 : phone.screenHeightDp < 600 ? 124 : 156;

            ImageView icon = new ImageView(getContext());
            try (InputStream file = getContext().getAssets().open("public/icon.png")) {
                icon.setImageBitmap(BitmapFactory.decodeStream(file));
            } catch (IOException e) {
                icon.setImageDrawable(activity.getApplicationInfo().loadIcon(activity.getPackageManager()));
            }
            icon.setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
            icon.setClipToOutline(true);
            icon.setOutlineProvider(new ViewOutlineProvider() {
                @Override
                public void getOutline(View view, Outline outline) {
                    outline.setRoundRect(0, 0, view.getWidth(), view.getHeight(), dp(18));
                }
            });
            // A hairline, because some of the icons are as white or as black as the page.
            GradientDrawable edge = new GradientDrawable();
            edge.setCornerRadius(dp(18));
            edge.setStroke(Math.max(1, dp(1)), dark() ? 0x33ffffff : 0x1f000000);
            FrameLayout framed = new FrameLayout(getContext());
            framed.addView(icon, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
            View line = new View(getContext());
            line.setBackground(edge);
            framed.addView(line, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));

            TextView title = new TextView(getContext());
            title.setText(name);
            title.setTextColor(ink);
            title.setTextSize(26);
            title.setTypeface(Typeface.create("sans-serif", Typeface.BOLD));
            title.setGravity(Gravity.CENTER);
            ViewCompat.setAccessibilityHeading(title, true);

            // Two lines are kept free, so that nothing moves when the news comes.
            news = new TextView(getContext());
            news.setMinLines(2);
            news.setText(told.isEmpty() ? QUIET : told);
            news.setTextColor(dark() ? Color.rgb(0xa9, 0xb0, 0xb8) : Color.rgb(0x56, 0x60, 0x66));
            news.setTextSize(16);
            news.setGravity(Gravity.CENTER_HORIZONTAL | Gravity.TOP);
            news.setAccessibilityLiveRegion(ACCESSIBILITY_LIVE_REGION_POLITE);

            LinearLayout head = column();
            head.addView(framed, new LinearLayout.LayoutParams(dp(76), dp(76)));
            head.addView(title, under(20));
            head.addView(news, under(2));
            round = new FrameLayout(getContext());
            foot = column();
            fill();

            LinearLayout box = new LinearLayout(getContext());
            if (side) {
                box.setPadding(dp(24), dp(12), dp(24), dp(12));
                box.setGravity(Gravity.CENTER);
                LinearLayout right = column();
                right.addView(round, under(0));
                right.addView(foot, under(12));
                box.addView(head, new LinearLayout.LayoutParams(0, LayoutParams.WRAP_CONTENT, 1));
                box.addView(right, new LinearLayout.LayoutParams(0, LayoutParams.WRAP_CONTENT, 1));
            } else {
                box.setPadding(dp(24), dp(24), dp(24), dp(shown == Way.PIN ? 24 : 12));
                box.setOrientation(LinearLayout.VERTICAL);
                box.setGravity(Gravity.CENTER);
                int width = phone.screenWidthDp >= 408 ? dp(360) : LayoutParams.MATCH_PARENT;
                // On a phone the button is at the bottom, where the thumb is; on a tablet all stays together.
                // The name stands high, clear of the phone's own fingerprint box, which covers the lower half.
                if (!large) box.addView(new View(getContext()), new LinearLayout.LayoutParams(0, 0, 1));
                box.addView(head, new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT));
                LinearLayout.LayoutParams middle = new LinearLayout.LayoutParams(
                    LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT, large ? 0 : 6);
                middle.topMargin = dp(large ? 28 : 12);
                middle.bottomMargin = dp(large ? 52 : 20);
                box.addView(round, middle);
                box.addView(foot, new LinearLayout.LayoutParams(width, LayoutParams.WRAP_CONTENT));
            }
            // Very large letters on a small phone need more room than there is.
            ScrollView scroll = new ScrollView(getContext());
            scroll.setFillViewport(true);
            // Only the button takes the focus: a focused page is drawn grey.
            scroll.setFocusable(false);
            scroll.addView(box, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT));
            addView(scroll, new LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT));
        }

        private LinearLayout column() {
            LinearLayout column = new LinearLayout(getContext());
            column.setOrientation(LinearLayout.VERTICAL);
            column.setGravity(Gravity.CENTER);
            return column;
        }

        private LinearLayout.LayoutParams under(int gap) {
            LinearLayout.LayoutParams place = new LinearLayout.LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.WRAP_CONTENT);
            place.topMargin = dp(gap);
            return place;
        }

        /** TalkBack and a keyboard skip this one: it does the same as the button with words below it. */
        private View roundButton(Way way) {
            GradientDrawable ring = new GradientDrawable();
            ring.setShape(GradientDrawable.OVAL);
            ring.setColor(brand(2));
            GradientDrawable disc = new GradientDrawable();
            disc.setShape(GradientDrawable.OVAL);
            disc.setColor(brand(0));
            int edge = dp(roundSize * 22 / 156f);
            int room = dp(roundSize * 49 / 156f);
            LayerDrawable all = new LayerDrawable(new Drawable[] {ring, disc, new LineDrawing(way.lines, way == Way.PIN ? 3.5f : 1.5f, brand(1))});
            all.setLayerInset(1, edge, edge, edge, edge);
            all.setLayerInset(2, room, room, room, room);
            View button = new View(getContext());
            button.setBackground(new RippleDrawable(ColorStateList.valueOf((brand(1) & 0xffffff) | 0x33000000), all, null));
            button.setOnClickListener(v -> ask());
            button.setFocusable(false);
            button.setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO);
            return button;
        }

        private View button(Way way) {
            GradientDrawable shape = new GradientDrawable();
            shape.setColor(brand(0));
            shape.setCornerRadius(dp(16));
            return words(way.words, 17, 54, brand(1), shape, v -> ask());
        }

        private View pinButton() {
            return words("Use phone PIN", 16, 48, brand(3), null, v -> ask(true));
        }

        private View words(String text, int size, int height, int ink, Drawable shape, OnClickListener act) {
            TextView button = new TextView(getContext());
            button.setText(text);
            button.setTextColor(ink);
            button.setTextSize(size);
            button.setTypeface(Typeface.create("sans-serif-medium", Typeface.NORMAL));
            button.setGravity(Gravity.CENTER);
            button.setMinimumHeight(dp(height));
            button.setPadding(dp(16), dp(10), dp(16), dp(10));
            GradientDrawable mask = new GradientDrawable();
            mask.setColor(Color.WHITE);
            mask.setCornerRadius(dp(16));
            button.setBackground(new RippleDrawable(ColorStateList.valueOf((ink & 0xffffff) | 0x33000000), shape, mask));
            button.setOnClickListener(act);
            button.setFocusable(true);
            button.setAccessibilityDelegate(new AccessibilityDelegate() {
                @Override
                public void onInitializeAccessibilityNodeInfo(View host, AccessibilityNodeInfo info) {
                    super.onInitializeAccessibilityNodeInfo(host, info);
                    info.setClassName(Button.class.getName());
                }
            });
            return button;
        }
    }

    private static final class LineDrawing extends Drawable {

        private final Path path = new Path();
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);

        LineDrawing(String lines, float pen, int color) {
            String[] part = lines.split(" ");
            float[] n = new float[6];
            for (int i = 0; i < part.length;) {
                char step = part[i++].charAt(0);
                int count = step == 'C' ? 6 : 2;
                for (int k = 0; k < count; k++) n[k] = Float.parseFloat(part[i++]);
                if (step == 'M') path.moveTo(n[0], n[1]);
                else if (step == 'L') path.lineTo(n[0], n[1]);
                else path.cubicTo(n[0], n[1], n[2], n[3], n[4], n[5]);
            }
            paint.setColor(color);
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeWidth(pen);
            paint.setStrokeCap(Paint.Cap.ROUND);
            paint.setStrokeJoin(Paint.Join.ROUND);
        }

        @Override
        public void draw(@NonNull Canvas canvas) {
            int saved = canvas.save();
            canvas.translate(getBounds().left, getBounds().top);
            canvas.scale(getBounds().width() / 24f, getBounds().height() / 24f);
            canvas.drawPath(path, paint);
            canvas.restoreToCount(saved);
        }

        @Override
        public void setAlpha(int alpha) {
            paint.setAlpha(alpha);
        }

        @Override
        public void setColorFilter(ColorFilter filter) {
            paint.setColorFilter(filter);
        }

        @Override
        @SuppressWarnings("deprecation")
        public int getOpacity() {
            return PixelFormat.TRANSLUCENT;
        }
    }
}
