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
import org.json.JSONObject;

/**
 * Downloads and printing, which an Android web view does not have, the back button, and what shell.js
 * asks the phone to remember. Copied into each app by shared/sync.mjs.
 */
@CapacitorPlugin(name = "Shell")
public class ShellPlugin extends Plugin {

    private static boolean cleared;
    private static boolean toldApproximate;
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
        } else {
            web.post(this::askForNewerWebView);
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

    /** Without it there is no first-launch notice, no saving of files and no printing. Sign-in still works. */
    private void askForNewerWebView() {
        Activity activity = getActivity();
        if (activity.isFinishing()) return;
        new AlertDialog.Builder(activity)
            .setTitle("Please update / Sila kemas kini / 请更新")
            .setMessage(
                "This phone's \"Android System WebView\" is too old, so this app cannot save files or print. " +
                "Update it in the Play Store (on some phones it is \"Google Chrome\"), then open the app again.\n\n" +
                "\"Android System WebView\" telefon ini terlalu lama, jadi aplikasi ini tidak dapat menyimpan fail atau mencetak. " +
                "Kemas kini di Play Store (pada sesetengah telefon ialah \"Google Chrome\"), kemudian buka aplikasi semula.\n\n" +
                "本手机的“Android System WebView”版本太旧，本应用无法保存文件或打印。请在 Play 商店更新（部分手机上是“Google Chrome”），然后重新打开应用。"
            )
            .setPositiveButton("Play Store", (dialog, which) -> openWebViewInStore(activity))
            .setNegativeButton("Later / Nanti / 稍后", null)
            .show();
    }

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
