package com.houzscentury.shell;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.graphics.drawable.ColorDrawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.LinearLayout;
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
import androidx.lifecycle.DefaultLifecycleObserver;
import androidx.lifecycle.LifecycleOwner;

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

    private final AppCompatActivity activity;
    private final View web;
    private final BiometricPrompt prompt;
    private final ActivityResultLauncher<Intent> pin;

    private boolean locked;
    private boolean askOnResume;
    private boolean asking;
    /** The system prompt failed for a reason other than being closed, so use the plain PIN screen. */
    private boolean pinOnly;
    /** Time since boot, including sleep, when the unlocked app left the screen; 0 while on screen. */
    private long leftAt;
    private ComponentDialog cover;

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
            public void onAuthenticationError(int code, @NonNull CharSequence message) {
                asking = false;
                if (code == BiometricPrompt.ERROR_NEGATIVE_BUTTON) {
                    askPin();
                } else if (!secured()) {
                    unlock();
                } else if (code != BiometricPrompt.ERROR_USER_CANCELED && code != BiometricPrompt.ERROR_CANCELED
                        && code != BiometricPrompt.ERROR_TIMEOUT) {
                    pinOnly = true;
                }
            }
        });
        pin = activity.getActivityResultRegistry().register(STATE, new ActivityResultContracts.StartActivityForResult(), result -> {
            asking = false;
            if (result.getResultCode() == Activity.RESULT_OK) unlock();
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

        web.getViewTreeObserver().addOnWindowFocusChangeListener(front -> hideFromRecents(!front));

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
        // Android 13 and later: the recent-apps view keeps no picture of the screen. Screenshots still work.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) activity.setRecentsScreenshotEnabled(!secured());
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
     * Android 12 and earlier: only FLAG_SECURE hides the recent-apps picture, and it stops screenshots too,
     * so it is on only while the app is not in front. That is often too late: on emulators of Android 7,
     * 10, 12 and 12L the recent apps still showed the page in many tries. Hiding it for sure would mean no
     * screenshots at all on those phones.
     */
    private void hideFromRecents(boolean away) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) return;
        if (away && secured()) activity.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        else activity.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }

    @Override
    public void onPause(@NonNull LifecycleOwner owner) {
        hideFromRecents(true);
    }

    @Override
    public void onResume(@NonNull LifecycleOwner owner) {
        hideFromRecents(false);
        if (locked && askOnResume) {
            askOnResume = false;
            ask();
        }
    }

    @Override
    public void onStop(@NonNull LifecycleOwner owner) {
        if (!locked) leftAt = SystemClock.elapsedRealtime();
    }

    @Override
    public void onDestroy(@NonNull LifecycleOwner owner) {
        if (cover != null) cover.dismiss();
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

    private void ask() {
        if (!locked) return;
        if (!secured()) {
            unlock();
            return;
        }
        BiometricPrompt.PromptInfo.Builder info = new BiometricPrompt.PromptInfo.Builder().setTitle(appName());
        if (pinOnly) {
            askPin();
            return;
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            info.setAllowedAuthenticators(
                BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL);
        } else if (BiometricManager.from(activity).canAuthenticate(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                == BiometricManager.BIOMETRIC_SUCCESS) {
            // Before Android 11 one prompt cannot offer both reliably, so the PIN has its own button.
            info.setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK)
                .setNegativeButtonText("PIN / 密码");
        } else {
            askPin();
            return;
        }
        asking = true;
        prompt.authenticate(info.build());
    }

    @SuppressWarnings("deprecation")
    private void askPin() {
        KeyguardManager keyguard = (KeyguardManager) activity.getSystemService(Context.KEYGUARD_SERVICE);
        Intent intent = keyguard == null ? null : keyguard.createConfirmDeviceCredentialIntent(appName(), null);
        if (intent == null) {
            unlock();
            return;
        }
        asking = true;
        pin.launch(intent);
    }

    private void unlock() {
        locked = false;
        askOnResume = false;
        pinOnly = false;
        web.setVisibility(View.VISIBLE);
        if (cover != null) cover.dismiss();
        cover = null;
    }

    /** A window of its own, so that it also covers any picker or list the page left open. */
    @SuppressWarnings("deprecation")
    private void show() {
        InputMethodManager keyboard = (InputMethodManager) activity.getSystemService(Context.INPUT_METHOD_SERVICE);
        keyboard.hideSoftInputFromWindow(web.getWindowToken(), 0);
        web.clearFocus();
        web.setVisibility(View.INVISIBLE);
        if (cover != null && cover.isShowing()) return;

        float dp = activity.getResources().getDisplayMetrics().density;
        TextView name = new TextView(activity);
        name.setText(appName());
        name.setTextColor(Color.WHITE);
        name.setTextSize(22);
        name.setGravity(Gravity.CENTER);

        Button button = new Button(activity);
        button.setText("Unlock / 解锁");
        button.setAllCaps(false);
        button.setTextColor(Color.WHITE);
        button.setTextSize(16);
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(Color.rgb(0x2c, 0x30, 0x38));
        shape.setCornerRadius(8 * dp);
        button.setBackground(shape);
        button.setPadding((int) (32 * dp), (int) (14 * dp), (int) (32 * dp), (int) (14 * dp));
        button.setOnClickListener(v -> ask());

        LinearLayout box = new LinearLayout(activity);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setGravity(Gravity.CENTER);
        box.setBackgroundColor(DARK);
        box.addView(name);
        LinearLayout.LayoutParams below = new LinearLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        below.topMargin = (int) (32 * dp);
        box.addView(button, below);

        cover = new ComponentDialog(activity, android.R.style.Theme_DeviceDefault_NoActionBar);
        cover.setContentView(box);
        cover.setCancelable(false);
        cover.getOnBackPressedDispatcher().addCallback(new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                activity.moveTaskToBack(true);
            }
        });
        Window window = cover.getWindow();
        window.setBackgroundDrawable(new ColorDrawable(DARK));
        window.setStatusBarColor(DARK);
        window.setNavigationBarColor(DARK);
        cover.show();
        window.setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
    }
}
