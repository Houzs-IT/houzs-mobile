package com.houzscentury.shell;

import android.Manifest;
import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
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
import com.getcapacitor.Bridge;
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
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Collections;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Downloads and printing, which an Android web view does not have, the back button, links tapped in
 * other apps, the file that says which version is newest, and what shell.js asks the phone to remember. Copied into each app by shared/sync.mjs.
 */
@CapacitorPlugin(name = "Shell")
public class ShellPlugin extends Plugin {

    private static final String VERSIONS = "https://houzs-it.github.io/houzs-mobile/app-version.json";
    private static boolean cleared;
    private static String versions;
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

    /** A tapped link to this app's own pages. Anything else that arrives is ignored, never loaded. */
    public static void openLink(Bridge bridge, Intent intent) {
        if (bridge == null || intent == null || !Intent.ACTION_VIEW.equals(intent.getAction())) return;
        // Reopened from the list of recent apps: that link was followed long ago.
        if ((intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        try (InputStream in = bridge.getContext().getAssets().open("public/links.json")) {
            JSONObject own = new JSONObject(text(in, 1 << 16));
            JSONArray list = own.getJSONArray("paths");
            String[] paths = new String[list.length()];
            for (int i = 0; i < paths.length; i++) paths[i] = list.getString(i);
            String url = Links.accept(intent.getDataString(), own.getString("host"), paths);
            if (url != null) bridge.getWebView().loadUrl(url);
        } catch (IOException | JSONException e) {
            Logger.error("the link was not opened", e);
        }
    }

    /**
     * The installed version and the text of the version file, asked for once each time the app starts.
     * No text when the file is missing, too big or cannot be reached.
     */
    @PluginMethod
    public void update(PluginCall call) {
        Context context = getContext();
        new Thread(() -> {
            JSObject answer = new JSObject();
            try {
                answer.put("current", context.getPackageManager().getPackageInfo(context.getPackageName(), 0).versionName);
                String file = versions();
                if (file != null) answer.put("file", file);
            } catch (PackageManager.NameNotFoundException e) {
                Logger.error("no version of our own", e);
            }
            call.resolve(answer);
        }).start();
    }

    private static synchronized String versions() {
        if (versions != null) return versions.isEmpty() ? null : versions;
        versions = "";
        HttpURLConnection connection = null;
        try {
            connection = (HttpURLConnection) new URL(VERSIONS).openConnection();
            connection.setConnectTimeout(5000);
            connection.setReadTimeout(5000);
            connection.setUseCaches(false);
            if (connection.getResponseCode() == 200) {
                try (InputStream in = connection.getInputStream()) {
                    versions = text(in, 4096);
                }
            }
        } catch (IOException e) {
            Logger.debug("the version file was not read: " + e);
        } finally {
            if (connection != null) connection.disconnect();
        }
        return versions.isEmpty() ? null : versions;
    }

    /** The whole stream as text, or an IOException when it is longer than `most` bytes. */
    private static String text(InputStream in, int most) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        for (int n; (n = in.read(buffer)) > 0; ) {
            out.write(buffer, 0, n);
            if (out.size() > most) throw new IOException("too long");
        }
        return out.toString("UTF-8");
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
        try (InputStream in = getContext().getAssets().open(path)) {
            return text(in, Integer.MAX_VALUE);
        }
    }
}
