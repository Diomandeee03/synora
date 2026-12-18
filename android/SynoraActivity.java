package it.synora.neuralflow;

import android.app.Activity;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import java.io.IOException;
import java.io.ByteArrayInputStream;

/** Entirely local secure origin. No network permission, storage permission or native JS bridge. */
public final class SynoraActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView game;

    private static String mime(String file) {
        if (file.endsWith(".js")) return "application/javascript";
        if (file.endsWith(".css")) return "text/css";
        if (file.endsWith(".html")) return "text/html";
        if (file.endsWith(".png")) return "image/png";
        if (file.endsWith(".webp")) return "image/webp";
        if (file.endsWith(".ttf")) return "font/ttf";
        if (file.endsWith(".wav")) return "audio/wav";
        if (file.endsWith(".webmanifest")) return "application/manifest+json";
        return null;
    }
    private void immerse() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        immerse();
        game = new WebView(this);
        game.setBackgroundColor(0xff100721);
        // Legacy Chromium compositors can drop a transformed 2D canvas.
        // Leave the modern WebView GPU path intact.
        android.content.pm.PackageInfo engine = WebView.getCurrentWebViewPackage();
        if (engine != null && engine.versionName != null
                && engine.versionName.matches("^(?:[1-6][0-9]|7[0-4])\\..*")) {
            game.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
        }
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setOnLongClickListener(view -> true);
        game.setHapticFeedbackEnabled(false);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        final AssetManager files = getAssets();
        game.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage msg) {
                if (msg.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    android.util.Log.e("Synora", msg.sourceId() + " " + msg.lineNumber() + " " + msg.message());
                }
                return true;
            }
        });
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                String path = url.getPath();
                if (HOST.equals(url.getAuthority()) && "https".equals(url.getScheme())
                        && path != null && path.matches("/[a-zA-Z0-9._/-]+")
                        && !path.contains("..") && mime(path) != null) {
                    try {
                        return new WebResourceResponse(mime(path), null, files.open(path.substring(1)));
                    } catch (IOException ignored) { }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing", null, new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(game);
        game.loadUrl("https://" + HOST + "/index.html");
    }
    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immerse();
    }
    @Override public void onBackPressed() {
        game.evaluateJavascript("window.synoraBack && synoraBack()", consumed -> {
            if (!"true".equals(consumed)) moveTaskToBack(true);
        });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.nativeVisibility && nativeVisibility(true)", null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        game.onResume();
        game.evaluateJavascript("window.nativeVisibility && nativeVisibility(false)", null);
    }
    @Override protected void onDestroy() {
        game.destroy();
        super.onDestroy();
    }
}
