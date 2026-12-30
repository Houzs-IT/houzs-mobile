package com.houzscentury.connect;

import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.houzscentury.shell.AppLock;
import com.houzscentury.shell.ShellPlugin;

public class MainActivity extends BridgeActivity {

    /** True when Android rebuilt the app: the link it was first opened with is not followed again. */
    private boolean restored;

    /** Capacitor also calls this from onCreate, with the intent that started the app. */
    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (restored) restored = false;
        else ShellPlugin.openLink(getBridge(), intent);
    }

    /**
     * Android 15 and later draw apps under the system bars and no longer shrink them for the
     * keyboard. The page is kept clear of both here, so Capacitor's own SystemBars insets
     * handling is switched off in capacitor.config.json.
     */
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ShellPlugin.class);
        restored = savedInstanceState != null;
        super.onCreate(savedInstanceState);
        View web = getBridge().getWebView();
        AppLock.guard(this, web);
        ((View) web.getParent()).setBackgroundColor(Color.rgb(0x16, 0x18, 0x1c));

        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), web);
        bars.setAppearanceLightStatusBars(false);
        bars.setAppearanceLightNavigationBars(false);

        ViewCompat.setOnApplyWindowInsetsListener(web, (view, windowInsets) -> {
            Insets insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime()
            );
            ViewGroup.MarginLayoutParams margins = (ViewGroup.MarginLayoutParams) view.getLayoutParams();
            margins.setMargins(insets.left, insets.top, insets.right, insets.bottom);
            view.setLayoutParams(margins);
            return WindowInsetsCompat.CONSUMED;
        });
    }
}
