package com.chronicleofcrowns.game;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.pm.ApplicationInfo;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.graphics.Typeface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JsResult;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Offline hybrid WebView host for Chronicle of Crowns.
 * Serves the compiled Vite/React app from assets/www over a virtual HTTPS origin
 * with zero external dependencies and zero INTERNET permission.
 */
public class MainActivity extends Activity {

    private static final String TAG = "ChronicleOfCrowns";
    private static final String VIRTUAL_HOST = "appassets.androidplatform.net";
    private static final String START_URL = "https://" + VIRTUAL_HOST + "/index.html";
    private static final String ASSET_ROOT = "www";
    private static final int BACKGROUND_COLOR = Color.parseColor("#18110C");
    private static final int TEXT_LIGHT_COLOR = Color.parseColor("#F5E6C4");
    private static final long BACK_EXIT_WINDOW_MS = 2000L;

    private static final Map<String, String> MIME_TYPES = new HashMap<>();
    static {
        MIME_TYPES.put("html", "text/html");
        MIME_TYPES.put("htm", "text/html");
        MIME_TYPES.put("js", "application/javascript");
        MIME_TYPES.put("mjs", "application/javascript");
        MIME_TYPES.put("css", "text/css");
        MIME_TYPES.put("json", "application/json");
        MIME_TYPES.put("svg", "image/svg+xml");
        MIME_TYPES.put("png", "image/png");
        MIME_TYPES.put("jpg", "image/jpeg");
        MIME_TYPES.put("jpeg", "image/jpeg");
        MIME_TYPES.put("webp", "image/webp");
        MIME_TYPES.put("gif", "image/gif");
        MIME_TYPES.put("ico", "image/x-icon");
        MIME_TYPES.put("woff2", "font/woff2");
        MIME_TYPES.put("woff", "font/woff");
        MIME_TYPES.put("ttf", "font/ttf");
        MIME_TYPES.put("otf", "font/otf");
        MIME_TYPES.put("wav", "audio/wav");
        MIME_TYPES.put("mp3", "audio/mpeg");
        MIME_TYPES.put("ogg", "audio/ogg");
        MIME_TYPES.put("webm", "video/webm");
        MIME_TYPES.put("txt", "text/plain");
        MIME_TYPES.put("xml", "application/xml");
        MIME_TYPES.put("wasm", "application/wasm");
    }

    private FrameLayout rootContainer;
    private WebView webView;
    private long lastBackPressMs = 0L;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        try {
            rootContainer = new FrameLayout(this);
            rootContainer.setBackgroundColor(BACKGROUND_COLOR);
            rootContainer.setFitsSystemWindows(false);
            setContentView(rootContainer, new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            ));

            // Must run AFTER setContentView() so DecorView and WindowInsetsController exist.
            configureSystemBars();
            applyWindowInsetsPadding(rootContainer);

            webView = new WebView(this);
            webView.setBackgroundColor(BACKGROUND_COLOR);
            webView.setFocusable(true);
            webView.setFocusableInTouchMode(true);
            webView.setVerticalScrollBarEnabled(false);
            webView.setHorizontalScrollBarEnabled(false);
            webView.setOverScrollMode(View.OVER_SCROLL_NEVER);

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                try {
                    Api26Helper.prioritizeRenderer(webView);
                } catch (Throwable t) {
                    Log.w(TAG, "Could not set renderer priority policy", t);
                }
            }

            try {
                boolean isDebuggable = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
                WebView.setWebContentsDebuggingEnabled(isDebuggable);
            } catch (Throwable t) {
                Log.w(TAG, "Could not configure WebView debugging", t);
            }

            configureWebSettings(webView.getSettings());
            webView.setWebViewClient(new LocalAssetWebViewClient(this, getAssets()));
            webView.setWebChromeClient(new GameWebChromeClient());

            rootContainer.addView(webView, new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
            ));

            rootContainer.requestApplyInsets();

            if (savedInstanceState == null || webView.restoreState(savedInstanceState) == null) {
                webView.loadUrl(START_URL);
            }
        } catch (Throwable t) {
            Log.e(TAG, "Startup error in MainActivity", t);
            showStartupErrorScreen(t);
        }
    }

    private void showStartupErrorScreen(Throwable error) {
        try {
            StringWriter sw = new StringWriter();
            PrintWriter pw = new PrintWriter(sw);
            pw.println("Chronicle of Crowns could not start.");
            pw.println("Android API: " + Build.VERSION.SDK_INT + " (" + Build.MODEL + ")");
            pw.println();
            if (error != null) {
                error.printStackTrace(pw);
            }
            pw.flush();

            ScrollView scroll = new ScrollView(this);
            scroll.setBackgroundColor(BACKGROUND_COLOR);
            int pad = (int) (18 * getResources().getDisplayMetrics().density);
            scroll.setPadding(pad, pad * 2, pad, pad);

            TextView tv = new TextView(this);
            tv.setText(sw.toString());
            tv.setTextColor(TEXT_LIGHT_COLOR);
            tv.setTextSize(12f);
            tv.setTypeface(Typeface.MONOSPACE);
            tv.setTextIsSelectable(true);
            scroll.addView(tv);

            setContentView(scroll);
        } catch (Throwable ignored) {
            // Avoid secondary crash while displaying fallback diagnostics.
        }
    }

    private void configureSystemBars() {
        try {
            Window window = getWindow();
            if (window == null) {
                return;
            }
            if (Build.VERSION.SDK_INT < 35) {
                setLegacyBarColors(window);
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Api30Helper.setLightBarsDisabled(window);
            } else {
                setLegacyLightBarsDisabled(window);
            }
        } catch (Throwable t) {
            Log.w(TAG, "Could not configure system bars", t);
        }
    }

    @SuppressWarnings("deprecation")
    private void setLegacyBarColors(Window window) {
        window.setStatusBarColor(BACKGROUND_COLOR);
        window.setNavigationBarColor(BACKGROUND_COLOR);
    }

    @SuppressWarnings("deprecation")
    private void setLegacyLightBarsDisabled(Window window) {
        View decor = window.getDecorView();
        if (decor == null) {
            return;
        }
        int flags = decor.getSystemUiVisibility();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            flags &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        }
        decor.setSystemUiVisibility(flags);
    }

    private void applyWindowInsetsPadding(final View target) {
        target.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
            @Override
            public WindowInsets onApplyWindowInsets(View v, WindowInsets insets) {
                try {
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                        Api30Helper.applySafeInsets(v, insets);
                    } else {
                        applyLegacyInsets(v, insets);
                    }
                } catch (Throwable t) {
                    Log.w(TAG, "Could not apply window insets", t);
                }
                return insets;
            }
        });
    }

    @SuppressWarnings("deprecation")
    private void applyLegacyInsets(View view, WindowInsets insets) {
        view.setPadding(
                insets.getSystemWindowInsetLeft(),
                insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(),
                insets.getSystemWindowInsetBottom()
        );
    }

    private void configureWebSettings(WebSettings settings) {
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setTextZoom(100);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setUseWideViewPort(true);
        settings.setLoadWithOverviewMode(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setDefaultTextEncodingName("UTF-8");
        try {
            settings.setOffscreenPreRaster(true);
        } catch (Throwable t) {
            Log.w(TAG, "Could not enable offscreen pre-raster", t);
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) {
            try {
                webView.saveState(outState);
            } catch (Throwable t) {
                Log.w(TAG, "Could not save WebView state", t);
            }
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            try {
                webView.onResume();
                webView.resumeTimers();
            } catch (Throwable t) {
                Log.w(TAG, "Could not resume WebView", t);
            }
        }
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            try {
                webView.onPause();
            } catch (Throwable t) {
                Log.w(TAG, "Could not pause WebView", t);
            }
        }
        super.onPause();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
            return;
        }
        long now = SystemClock.elapsedRealtime();
        if (now - lastBackPressMs < BACK_EXIT_WINDOW_MS) {
            super.onBackPressed();
        } else {
            lastBackPressMs = now;
            Toast.makeText(this, "Press back again to exit", Toast.LENGTH_SHORT).show();
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            try {
                ViewGroup parent = (ViewGroup) webView.getParent();
                if (parent != null) {
                    parent.removeView(webView);
                }
                webView.stopLoading();
                webView.setWebChromeClient(null);
                webView.setWebViewClient(new WebViewClient());
                webView.destroy();
            } catch (Throwable t) {
                Log.w(TAG, "Could not destroy WebView cleanly", t);
            }
            webView = null;
        }
        rootContainer = null;
        super.onDestroy();
    }

    private void handleRendererGone() {
        if (isFinishing() || isDestroyed()) {
            return;
        }
        if (webView != null && rootContainer != null) {
            try {
                rootContainer.removeView(webView);
                webView.destroy();
            } catch (Throwable ignored) {
            }
            webView = null;
        }
        showStartupErrorScreen(new RuntimeException("WebView renderer process stopped (low memory or GPU reset). Please reopen the app."));
    }

    private static final class Api26Helper {
        static void prioritizeRenderer(WebView view) {
            view.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        }
    }

    private static final class Api30Helper {
        static void setLightBarsDisabled(Window window) {
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                controller.setSystemBarsAppearance(0, mask);
            }
        }

        static void applySafeInsets(View view, WindowInsets insets) {
            int mask = WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout()
                    | WindowInsets.Type.ime();
            Insets safe = insets.getInsets(mask);
            view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
        }
    }

    private final class GameWebChromeClient extends WebChromeClient {
        @Override
        public boolean onJsAlert(WebView view, String url, String message, final JsResult result) {
            if (isFinishing() || isDestroyed()) {
                result.cancel();
                return true;
            }
            new AlertDialog.Builder(MainActivity.this)
                    .setTitle(R.string.app_name)
                    .setMessage(message != null ? message : "")
                    .setPositiveButton(android.R.string.ok, new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            result.confirm();
                        }
                    })
                    .setOnCancelListener(new DialogInterface.OnCancelListener() {
                        @Override
                        public void onCancel(DialogInterface dialog) {
                            result.cancel();
                        }
                    })
                    .show();
            return true;
        }

        @Override
        public boolean onJsConfirm(WebView view, String url, String message, final JsResult result) {
            if (isFinishing() || isDestroyed()) {
                result.cancel();
                return true;
            }
            new AlertDialog.Builder(MainActivity.this)
                    .setTitle(R.string.app_name)
                    .setMessage(message != null ? message : "")
                    .setPositiveButton(android.R.string.ok, new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            result.confirm();
                        }
                    })
                    .setNegativeButton(android.R.string.cancel, new DialogInterface.OnClickListener() {
                        @Override
                        public void onClick(DialogInterface dialog, int which) {
                            result.cancel();
                        }
                    })
                    .setOnCancelListener(new DialogInterface.OnCancelListener() {
                        @Override
                        public void onCancel(DialogInterface dialog) {
                            result.cancel();
                        }
                    })
                    .show();
            return true;
        }
    }

    private static final class LocalAssetWebViewClient extends WebViewClient {
        private final MainActivity activity;
        private final AssetManager assets;

        LocalAssetWebViewClient(MainActivity activity, AssetManager assets) {
            this.activity = activity;
            this.assets = assets;
        }

        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            activity.runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    activity.handleRendererGone();
                }
            });
            return true;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request != null ? request.getUrl() : null;
            if (uri == null) {
                return true;
            }
            String scheme = uri.getScheme();
            String host = uri.getHost();
            return !("https".equalsIgnoreCase(scheme) && VIRTUAL_HOST.equalsIgnoreCase(host));
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            try {
                Uri uri = request != null ? request.getUrl() : null;
                if (uri == null) {
                    return emptyResponse(400, "Bad Request");
                }
                String scheme = uri.getScheme();
                String host = uri.getHost();
                if (!"https".equalsIgnoreCase(scheme) || !VIRTUAL_HOST.equalsIgnoreCase(host)) {
                    return emptyResponse(404, "Offline");
                }

                String rawPath = uri.getPath();
                String normalizedPath = normalizePath(rawPath);
                if (normalizedPath == null) {
                    return emptyResponse(403, "Forbidden");
                }

                if (normalizedPath.isEmpty()) {
                    normalizedPath = "index.html";
                }

                if ("favicon.ico".equals(normalizedPath)) {
                    WebResourceResponse missingFavicon = tryOpenAsset(normalizedPath);
                    return missingFavicon != null ? missingFavicon : emptyResponse(204, "No Content");
                }

                WebResourceResponse response = tryOpenAsset(normalizedPath);
                if (response != null) {
                    return response;
                }

                if (!hasFileExtension(normalizedPath)) {
                    WebResourceResponse fallback = tryOpenAsset("index.html");
                    if (fallback != null) {
                        return fallback;
                    }
                }

                return emptyResponse(404, "Not Found");
            } catch (Throwable t) {
                Log.e(TAG, "Error intercepting request", t);
                return emptyResponse(500, "Internal Error");
            }
        }

        private String normalizePath(String rawPath) {
            if (rawPath == null || rawPath.isEmpty()) {
                return "";
            }
            if (rawPath.indexOf('\\') >= 0 || rawPath.indexOf('\0') >= 0) {
                return null;
            }
            String[] segments = rawPath.split("/");
            Deque<String> stack = new ArrayDeque<>();
            for (String segment : segments) {
                if (segment.isEmpty() || ".".equals(segment)) {
                    continue;
                }
                if ("..".equals(segment)) {
                    if (stack.isEmpty()) {
                        return null;
                    }
                    stack.removeLast();
                } else {
                    stack.addLast(segment);
                }
            }
            StringBuilder sb = new StringBuilder();
            for (String segment : stack) {
                if (sb.length() > 0) {
                    sb.append('/');
                }
                sb.append(segment);
            }
            return sb.toString();
        }

        private boolean hasFileExtension(String path) {
            int lastSlash = path.lastIndexOf('/');
            int lastDot = path.lastIndexOf('.');
            return lastDot > lastSlash && lastDot < path.length() - 1;
        }

        private WebResourceResponse tryOpenAsset(String relativePath) {
            String assetPath = ASSET_ROOT + "/" + relativePath;
            try {
                InputStream stream = assets.open(assetPath);
                String mimeType = guessMimeType(relativePath);
                String encoding = isTextMimeType(mimeType) ? "UTF-8" : null;
                Map<String, String> headers = new HashMap<>();
                headers.put("Access-Control-Allow-Origin", "https://" + VIRTUAL_HOST);
                headers.put("Cache-Control", cacheControlFor(relativePath));
                return new WebResourceResponse(mimeType, encoding, 200, "OK", headers, stream);
            } catch (IOException ignored) {
                return null;
            }
        }

        private String guessMimeType(String path) {
            int lastDot = path.lastIndexOf('.');
            if (lastDot < 0 || lastDot == path.length() - 1) {
                return "application/octet-stream";
            }
            String ext = path.substring(lastDot + 1).toLowerCase(Locale.ROOT);
            String mime = MIME_TYPES.get(ext);
            return mime != null ? mime : "application/octet-stream";
        }

        private boolean isTextMimeType(String mimeType) {
            return mimeType.startsWith("text/")
                    || "application/javascript".equals(mimeType)
                    || "application/json".equals(mimeType)
                    || "application/xml".equals(mimeType)
                    || "image/svg+xml".equals(mimeType);
        }

        private String cacheControlFor(String path) {
            if ("index.html".equals(path)) {
                return "no-cache";
            }
            if (path.startsWith("assets/") || path.startsWith("fonts/")) {
                return "public, max-age=31536000, immutable";
            }
            return "public, max-age=3600";
        }

        private WebResourceResponse emptyResponse(int statusCode, String reason) {
            Map<String, String> headers = new HashMap<>();
            headers.put("Cache-Control", "no-store");
            return new WebResourceResponse(
                    "text/plain",
                    "UTF-8",
                    statusCode,
                    reason,
                    headers,
                    new ByteArrayInputStream(new byte[0])
            );
        }
    }
}
