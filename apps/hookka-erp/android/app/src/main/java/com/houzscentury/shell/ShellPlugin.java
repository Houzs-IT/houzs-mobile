package com.houzscentury.shell;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.print.PrintManager;
import android.provider.Settings;
import android.webkit.URLUtil;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.OnBackPressedCallback;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.content.ContextCompat;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.JSObject;
import com.getcapacitor.Logger;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.util.Collections;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/**
 * Downloads and printing, which an Android web view does not have, the back button, and what shell.js
 * asks the phone to remember. Copied into each app by shared/sync.mjs.
 */
@CapacitorPlugin(name = "Shell")
public class ShellPlugin extends Plugin {

    private static boolean cleared;
    private static boolean toldApproximate;
    private static boolean toldOld;
    /** The oldest Chrome version the six sites are built for. */
    private static final int SITES_NEED = 111;
    private WebView paper;

    @Override
    public void load() {
        // The last download can be a payslip. It goes when the app starts again from nothing.
        if (!cleared) {
            cleared = true;
            delete(new File(getContext().getCacheDir(), "downloads"));
        }
        WebView web = getBridge().getWebView();
        backTo(web);
        String server = getBridge().getServerUrl();
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            Uri uri = Uri.parse(server != null ? server : getBridge().getLocalUrl());
            String origin = uri.getScheme() + "://" + uri.getAuthority();
            try {
                WebViewCompat.addDocumentStartJavaScript(web, asset("public/shell.js"), Collections.singleton(origin));
            } catch (IOException | IllegalArgumentException e) {
                Logger.error("shell.js was not added", e);
            }
            int version = chromeVersion(web.getSettings().getUserAgentString());
            if (version > 0 && version < SITES_NEED && !toldOld) {
                toldOld = true;
                web.post(this::suggestNewerWebView);
            }
        } else {
            web.post(this::requireNewerWebView);
        }
        web.setDownloadListener((url, agent, disposition, type, length) -> {
            boolean named = disposition != null && disposition.contains("filename");
            String name = named ? URLUtil.guessFileName(url, disposition, type) : "";
            web.evaluateJavascript(
                "window.__shell && window.__shell.download(" + JSONObject.quote(url) + "," + JSONObject.quote(name) + ")",
                null
            );
        });
    }

    /** From the user agent, because some makers number their own web view differently. 0 when it does not say. */
    static int chromeVersion(String agent) {
        Matcher found = Pattern.compile("Chrome/(\\d{1,6})\\.").matcher(agent == null ? "" : agent);
        return found.find() ? Integer.parseInt(found.group(1)) : 0;
    }

    /** The app works, but a site may leave out or break a screen. */
    private void suggestNewerWebView() {
        Activity activity = getActivity();
        if (activity.isFinishing()) return;
        new AlertDialog.Builder(activity)
            .setTitle("Please update / Sila kemas kini / 请更新")
            .setMessage(
                "This phone's \"Android System WebView\" is old, so some screens may not open. " + HOW_EN +
                "\n\n\"Android System WebView\" telefon ini sudah lama, jadi sesetengah skrin mungkin tidak dapat dibuka. " + HOW_MS +
                "\n\n本手机的“Android System WebView”版本较旧，有些页面可能打不开。" + HOW_ZH
            )
            .setPositiveButton("Play Store", (dialog, which) -> openWebViewInStore(activity))
            .setNegativeButton("OK", null)
            .show();
    }

    /**
     * Before Chrome 101 shell.js cannot run: no first-launch notice, no saving of files, no printing. The
     * notice may not be skipped, so the app stays closed and offers the phone's own browser instead.
     */
    private void requireNewerWebView() {
        Activity activity = getActivity();
        if (activity.isFinishing()) return;
        String server = getBridge().getServerUrl();
        AlertDialog.Builder box = new AlertDialog.Builder(activity)
            .setTitle("Please update / Sila kemas kini / 请更新")
            .setMessage(
                "This phone's \"Android System WebView\" is too old for this app. " + HOW_EN +
                "\n\n\"Android System WebView\" telefon ini terlalu lama untuk aplikasi ini. " + HOW_MS +
                "\n\n本手机的“Android System WebView”版本太旧，无法使用本应用。" + HOW_ZH
            )
            .setCancelable(false)
            .setPositiveButton("Play Store", null);
        if (server != null) box.setNegativeButton("Browser", null);
        AlertDialog dialog = box.show();
        // Set here, because a button given to the builder closes the message.
        dialog.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(v -> openWebViewInStore(activity));
        if (server == null) return;
        dialog.getButton(AlertDialog.BUTTON_NEGATIVE).setOnClickListener(v -> {
            try {
                activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(server)));
            } catch (ActivityNotFoundException e) {
                Logger.error("no browser", e);
            }
        });
    }

    private static final String HOW_EN =
        "Update it in the Play Store (on some phones it is \"Google Chrome\"), then open the app again.";
    private static final String HOW_MS =
        "Kemas kini di Play Store (pada sesetengah telefon ialah \"Google Chrome\"), kemudian buka aplikasi semula.";
    private static final String HOW_ZH = "请在 Play 商店更新（部分手机上是“Google Chrome”），然后重新打开应用。";

    private void openWebViewInStore(Activity activity) {
        PackageInfo current = WebViewCompat.getCurrentWebViewPackage(activity);
        String id = current != null ? current.packageName : "com.google.android.webview";
        try {
            activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + id)));
        } catch (ActivityNotFoundException noStore) {
            try {
                activity.startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + id)));
            } catch (ActivityNotFoundException e) {
                Logger.error("no store or browser to update the web view", e);
            }
        }
    }

    /** Back goes back a page. On the first page the app goes to the background and stays open. */
    private void backTo(WebView web) {
        AppCompatActivity activity = getActivity();
        activity.getOnBackPressedDispatcher().addCallback(activity, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("!!(window.__shell && window.__shell.back && window.__shell.back())", closed -> {
                    if ("true".equals(closed)) return;
                    if (web.canGoBack()) web.goBack();
                    else activity.moveTaskToBack(true);
                });
            }
        });
    }

    private static void delete(File file) {
        File[] inside = file.listFiles();
        if (inside != null) {
            for (File child : inside) delete(child);
        }
        file.delete();
    }

    /** The version of the first-launch notice that was agreed to; given a version, it is stored. */
    @PluginMethod
    public void consent(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences("shell", Context.MODE_PRIVATE);
        Integer version = call.getInt("version");
        if (version != null) prefs.edit().putInt("consent", version).apply();
        call.resolve(new JSObject().put("version", prefs.getInt("consent", 0)));
    }

    /** True once per launch when the person allowed only the approximate location. */
    @PluginMethod
    public void approximateLocation(PluginCall call) {
        boolean only = allowed(Manifest.permission.ACCESS_COARSE_LOCATION) && !allowed(Manifest.permission.ACCESS_FINE_LOCATION);
        boolean tell = only && !toldApproximate;
        if (tell) toldApproximate = true;
        call.resolve(new JSObject().put("tell", tell));
    }

    /** This app's own page in the phone's settings. */
    @PluginMethod
    public void openSettings(PluginCall call) {
        Uri app = Uri.fromParts("package", getContext().getPackageName(), null);
        try {
            getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, app));
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("no settings page");
        }
    }

    private boolean allowed(String permission) {
        return ContextCompat.checkSelfPermission(getContext(), permission) == PackageManager.PERMISSION_GRANTED;
    }

    @PluginMethod
    public void printPage(PluginCall call) {
        String title = call.getString("title", "Document");
        String html = call.getString("html");
        Activity activity = getActivity();
        activity.runOnUiThread(() -> {
            if (html == null) {
                print(activity, getBridge().getWebView(), title);
                call.resolve();
                return;
            }
            paper = new WebView(activity);
            paper.setWebViewClient(
                new WebViewClient() {
                    private boolean done;

                    @Override
                    public void onPageFinished(WebView view, String url) {
                        if (done) return;
                        done = true;
                        print(activity, view, title);
                        call.resolve();
                    }
                }
            );
            paper.loadDataWithBaseURL(getBridge().getWebView().getUrl(), html, "text/html", "utf-8", null);
        });
    }

    private static void print(Activity activity, WebView view, String title) {
        String name = title == null || title.trim().isEmpty() ? "Document" : title;
        ((PrintManager) activity.getSystemService(Context.PRINT_SERVICE)).print(name, view.createPrintDocumentAdapter(name), null);
    }

    private String asset(String path) throws IOException {
        try (InputStream in = getContext().getAssets().open(path); ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            byte[] buffer = new byte[8192];
            for (int n; (n = in.read(buffer)) > 0; ) out.write(buffer, 0, n);
            return out.toString("UTF-8");
        }
    }
}
