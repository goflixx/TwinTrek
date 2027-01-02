package com.bytecraft.twintrek

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.pm.ActivityInfo
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.drawable.ClipDrawable
import android.graphics.drawable.GradientDrawable
import android.graphics.drawable.LayerDrawable
import android.view.Gravity
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.Uri
import android.net.http.SslError
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.content.ContextCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.google.android.material.button.MaterialButton
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * Fullscreen landscape WebView host for TwinTrek (Stage 5: Offline-First Option A).
 *
 * - Keeps the WebView origin on the production HTTPS domain so API calls, HTTP-only
 *   `sid` cookies, and WSS sockets work without backend changes.
 * - Serves bundled CSS, JS, images, Three.js r128, and Google Fonts from APK assets.
 * - Automatically falls back to the bundled homepage for offline Solo Mode when the
 *   server is unreachable, while keeping online-only features guarded.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var fullscreenContainer: FrameLayout
    private lateinit var loadingOverlay: LinearLayout
    private lateinit var loadingProgress: ProgressBar
    private lateinit var errorOverlay: LinearLayout
    private lateinit var errorTitle: TextView
    private lateinit var errorMessage: TextView
    private lateinit var retryButton: MaterialButton
    private lateinit var localAssetServer: LocalAssetServer

    private val mainHandler = Handler(Looper.getMainLooper())
    private var connectivityManager: ConnectivityManager? = null
    private var networkCallbackRegistered = false
    private lateinit var loadingStatus: TextView
    private lateinit var offlineButton: MaterialButton
    private var isMaintenance = false
    private var isCheckingServer = false
    private var isStarted = false
    private var toldAboutLevel = false

    private var customFullscreenView: View? = null
    private var customFullscreenCallback: WebChromeClient.CustomViewCallback? = null

    private var pendingMicRequest: PermissionRequest? = null
    private var hasMainFrameError = false
    private var rendererCrashed = false
    private var isOfflineFallbackActive = false
    private var isLoadingOfflineHtml = false
    private var clearHistoryOnFinish = false
    private var initialOnlineLoadInFlight = false
    private var lastFailedUrl: String = BuildConfig.GAME_URL
    private var isNetworkError = false

    // While the server is slow to answer, stay on the one loading screen and try again quietly.
    private var startRetries = 0
    private var networkChecks = 0
    private lateinit var loadingPercent: TextView
    private lateinit var netStatus: TextView
    private var shownPercent = 0
    private var lastDrawnPercent = -1
    private var lastShownOnline: Boolean? = null
    private var pagePercent = 0
    private var ticks = 0
    private var readyChecks = 0
    private var progressTickerRunning = false
    private var waitingForHome = false
    private var exitDialog: android.app.Dialog? = null
    private var reconnectExecutor: ExecutorService? = null

    // Moves the bar smoothly: follows the real page progress and never looks stuck.
    private val progressTicker = object : Runnable {
        override fun run() {
            if (loadingOverlay.visibility != View.VISIBLE) {
                progressTickerRunning = false
                return
            }
            val target = pagePercent * 9 / 10
            if (shownPercent < target) {
                shownPercent += maxOf(1, (target - shownPercent) / 6)
            } else if (shownPercent < 95 && ++ticks % 5 == 0) {
                shownPercent++
            }
            if (shownPercent != lastDrawnPercent) {
                drawPercent()
            }
            mainHandler.postDelayed(this, PROGRESS_TICK_INTERVAL_MS)
        }
    }

    // The loading screen is removed only when the home page is really drawn.
    private val homeReadyCheck = object : Runnable {
        override fun run() {
            if (isFinishing || isDestroyed || rendererCrashed || hasMainFrameError ||
                loadingOverlay.visibility != View.VISIBLE
            ) {
                waitingForHome = false
                return
            }
            webView.evaluateJavascript(HOME_READY_JS) { ready ->
                if (hasMainFrameError || rendererCrashed || loadingOverlay.visibility != View.VISIBLE) {
                    waitingForHome = false
                    return@evaluateJavascript
                }
                if (ready == "true" || ++readyChecks > MAX_READY_CHECKS) {
                    waitingForHome = false
                    hideLoadingOverlay()
                } else {
                    mainHandler.removeCallbacks(this)
                    mainHandler.postDelayed(this, HOME_READY_CHECK_INTERVAL_MS)
                }
            }
        }
    }

    private fun waitForHome() {
        if (waitingForHome || loadingOverlay.visibility != View.VISIBLE) return
        waitingForHome = true
        readyChecks = 0
        mainHandler.removeCallbacks(homeReadyCheck)
        mainHandler.post(homeReadyCheck)
    }

    private fun drawPercent() {
        lastDrawnPercent = shownPercent
        loadingProgress.progress = shownPercent
        loadingPercent.text = "$shownPercent%"
    }

    private fun showNetStatus(online: Boolean) {
        if (lastShownOnline == online) return
        lastShownOnline = online
        netStatus.text = if (online) "\u25CF Online" else "\u25CF Offline \u2013 Solo mode"
        netStatus.setTextColor(if (online) 0xFF6EE7A0.toInt() else 0xFFFFB422.toInt())
    }

    private fun styleProgressBar() {
        val radius = 7 * resources.displayMetrics.density
        fun pill(vararg colors: Int) = GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, colors)
            .apply { cornerRadius = radius }
        val layers = LayerDrawable(
            arrayOf(
                pill(0x33FFFFFF, 0x33FFFFFF),
                ClipDrawable(pill(0xFFFF8A00.toInt(), 0xFFFFD34D.toInt()), Gravity.START, ClipDrawable.HORIZONTAL)
            )
        )
        layers.setId(0, android.R.id.background)
        layers.setId(1, android.R.id.progress)
        loadingProgress.progressDrawable = layers
    }
    private val startRetryRunnable = Runnable {
        if (!isFinishing && !isDestroyed && !rendererCrashed) loadGameUrl(BuildConfig.GAME_URL)
    }

    private fun retryQuietly(): Boolean {
        if (!isOnline() || startRetries >= 20) return false
        startRetries++
        cancelInitialLoadTimeout()
        hasMainFrameError = true // keeps the error page hidden behind the loading screen
        webView.visibility = View.INVISIBLE
        showLoadingOverlay()
        mainHandler.removeCallbacks(startRetryRunnable)
        mainHandler.postDelayed(startRetryRunnable, 3000L)
        return true
    }

    private val initialLoadTimeoutRunnable = Runnable {
        if (isFinishing || isDestroyed) return@Runnable
        if (initialOnlineLoadInFlight && !isOfflineFallbackActive && !rendererCrashed) {
            initialOnlineLoadInFlight = false
            webView.stopLoading()
            loadOfflineHomepage(showNotice = true)
        }
    }

    private val requestMicPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            val request = pendingMicRequest
            pendingMicRequest = null
            if (request == null) return@registerForActivityResult

            if (granted) {
                request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
            } else {
                request.deny()
                Toast.makeText(
                    this,
                    R.string.mic_permission_denied,
                    Toast.LENGTH_LONG
                ).show()
            }
        }

    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            // Brief delay lets routing/DNS settle after exiting Airplane Mode or switching radios.
            mainHandler.post { scheduleReconnect(RECONNECT_FIRST_DELAY_MS) }
        }
    }

    private val reconnectRunnable = Runnable { tryReconnect() }

    /** True while the app is showing something that should be replaced by the live game. */
    private fun needsReconnect(): Boolean =
        !rendererCrashed && (isOfflineFallbackActive || isMaintenance || (hasMainFrameError && isNetworkError))

    private fun scheduleReconnect(delayMs: Long) {
        mainHandler.removeCallbacks(reconnectRunnable)
        if (isStarted && needsReconnect()) {
            mainHandler.postDelayed(reconnectRunnable, delayMs)
        }
    }

    private fun getReconnectExecutor(): ExecutorService {
        return reconnectExecutor ?: Executors.newSingleThreadExecutor { runnable ->
            Thread(runnable, "twintrek-reconnect").apply { isDaemon = true }
        }.also { reconnectExecutor = it }
    }

    /** Checks the server quietly, and switches to the live game only when it really answers. */
    private fun tryReconnect() {
        if (!needsReconnect() || isCheckingServer) return
        if (!isOnline()) {
            scheduleReconnect(RECONNECT_INTERVAL_MS)
            return
        }
        isCheckingServer = true
        getReconnectExecutor().execute {
            val serverReady = isServerReady()
            mainHandler.post {
                isCheckingServer = false
                if (isFinishing || isDestroyed || !isStarted || !needsReconnect()) return@post
                if (serverReady) {
                    connectWhenNotPlaying()
                } else {
                    scheduleReconnect(if (isMaintenance) MAINTENANCE_INTERVAL_MS else RECONNECT_INTERVAL_MS)
                }
            }
        }
    }

    private fun isServerReady(): Boolean {
        return try {
            val connection = URL(BuildConfig.GAME_URL).openConnection() as HttpURLConnection
            try {
                connection.connectTimeout = SERVER_CHECK_TIMEOUT_MS
                connection.readTimeout = SERVER_CHECK_TIMEOUT_MS
                connection.useCaches = false
                connection.instanceFollowRedirects = true
                val code = connection.responseCode
                // Close stream promptly so keep-alive connections can be reused without leaking.
                try {
                    (if (code >= 400) connection.errorStream else connection.inputStream)?.close()
                } catch (_: IOException) {
                    // Ignored.
                }
                code in 200..399
            } finally {
                connection.disconnect()
            }
        } catch (_: IOException) {
            false
        }
    }

    /** Never reloads in the middle of a level, so offline progress in that level is not lost. */
    private fun connectWhenNotPlaying() {
        if (!isOfflineFallbackActive) {
            connectNow()
            return
        }
        webView.evaluateJavascript("document.body.classList.contains('playing')") { playing ->
            if (isFinishing || isDestroyed || !isStarted || !needsReconnect()) return@evaluateJavascript
            if (playing == "true") {
                if (!toldAboutLevel) {
                    toldAboutLevel = true
                    Toast.makeText(this, R.string.online_after_level, Toast.LENGTH_LONG).show()
                }
                scheduleReconnect(LEVEL_CHECK_INTERVAL_MS)
            } else {
                connectNow()
            }
        }
    }

    private fun connectNow() {
        toldAboutLevel = false
        clearHistoryOnFinish = true
        loadGameUrl(BuildConfig.GAME_URL)
        loadingStatus.setText(R.string.coming_online)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        // Reinforce landscape mode and keep screen awake during active play.
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)

        setContentView(R.layout.activity_main)
        // Remove the window background now that the opaque root container covers the screen,
        // avoiding a full-screen overdraw pass on every frame during gameplay.
        window.setBackgroundDrawable(null)
        applyImmersiveFullscreen()

        webView = findViewById(R.id.game_webview)
        fullscreenContainer = findViewById(R.id.fullscreen_container)
        loadingOverlay = findViewById(R.id.loading_overlay)
        loadingProgress = findViewById(R.id.loading_progress)
        errorOverlay = findViewById(R.id.error_overlay)
        errorTitle = findViewById(R.id.error_title)
        errorMessage = findViewById(R.id.error_message)
        loadingStatus = findViewById(R.id.loading_status)
        offlineButton = findViewById(R.id.offline_button)
        loadingPercent = findViewById(R.id.loading_percent)
        netStatus = findViewById(R.id.net_status)
        styleProgressBar()
        retryButton = findViewById(R.id.retry_button)

        localAssetServer = LocalAssetServer(this)
        connectivityManager = getSystemService(ConnectivityManager::class.java)

        retryButton.setOnClickListener { retryLoading() }
        offlineButton.setOnClickListener { loadOfflineHomepage(showNotice = true) }
        setupBackNavigation()
        configureWebView()

        if (savedInstanceState != null) {
            isOfflineFallbackActive = savedInstanceState.getBoolean(KEY_OFFLINE_MODE, false)
            // A saved offline page is not restored: try the live game again instead.
            val restored = if (isOfflineFallbackActive) null else webView.restoreState(savedInstanceState)
            if (restored != null) {
                hideLoadingOverlay()
            } else {
                loadGameUrl(BuildConfig.GAME_URL)
            }
        } else {
            loadGameUrl(BuildConfig.GAME_URL)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)

        val cookieManager = CookieManager.getInstance()
        cookieManager.setAcceptCookie(true)
        cookieManager.setAcceptThirdPartyCookies(webView, false)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_DEFAULT
            useWideViewPort = true
            loadWithOverviewMode = true

            // Keep game viewport consistent across Android devices.
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            textZoom = 100
            // Lets the page know it runs inside the app (used to time the music).
            userAgentString = "$userAgentString TwinTrekApp"

            // Security hardening: HTTPS only, no unnecessary local/content file access.
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            allowFileAccess = false
            allowContentAccess = false
            @Suppress("DEPRECATION")
            allowFileAccessFromFileURLs = false
            @Suppress("DEPRECATION")
            allowUniversalAccessFromFileURLs = false
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
        }

        // Let Chromium render directly into the hardware-accelerated window without an extra
        // offscreen View layer copy (reduces GPU memory bandwidth and improves WebGL pacing).
        webView.setLayerType(View.LAYER_TYPE_NONE, null)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            // Keep the renderer at full priority while visible, waiving it when backgrounded.
            webView.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true)
        }
        webView.isVerticalScrollBarEnabled = false
        webView.isHorizontalScrollBarEnabled = false
        // No phone buzz when a game button is held down.
        webView.isHapticFeedbackEnabled = false

        webView.webViewClient = TwinTrekWebViewClient()
        webView.webChromeClient = TwinTrekWebChromeClient()
    }

    private fun loadGameUrl(url: String) {
        cancelInitialLoadTimeout()
        mainHandler.removeCallbacks(reconnectRunnable)
        mainHandler.removeCallbacks(startRetryRunnable)

        val uri = Uri.parse(url)
        if (!isOnline()) {
            // Some devices report "no network" for a moment at cold start: look again before going offline.
            if (localAssetServer.isHomepagePath(uri) && networkChecks < MAX_NETWORK_CHECKS) {
                networkChecks++
                errorOverlay.visibility = View.GONE
                showLoadingOverlay()
                mainHandler.postDelayed(startRetryRunnable, NETWORK_CHECK_DELAY_MS)
                return
            }
            networkChecks = 0
            if (localAssetServer.isHomepagePath(uri)) {
                loadOfflineHomepage(showNotice = true)
            } else {
                Toast.makeText(this, R.string.internet_required_feature, Toast.LENGTH_SHORT).show()
            }
            return
        }

        networkChecks = 0
        hasMainFrameError = false
        isNetworkError = false
        isMaintenance = false
        isOfflineFallbackActive = false
        isLoadingOfflineHtml = false
        loadingStatus.setText(R.string.loading_status)
        errorOverlay.visibility = View.GONE
        showLoadingOverlay()

        if (localAssetServer.isHomepagePath(uri)) {
            initialOnlineLoadInFlight = true
            mainHandler.postDelayed(initialLoadTimeoutRunnable, INITIAL_LOAD_TIMEOUT_MS)
        }
        webView.loadUrl(url)
    }

    /**
     * Loads the bundled TwinTrek homepage using the production HTTPS origin as base URL.
     * This preserves the exact same `localStorage` partition and relative API/WS URLs
     * without switching to `file://` or `appassets.androidplatform.net`.
     */
    private fun loadOfflineHomepage(showNotice: Boolean) {
        cancelInitialLoadTimeout()
        mainHandler.removeCallbacks(startRetryRunnable)
        val offlineHtml = localAssetServer.loadOfflineHomepageHtml()
        if (offlineHtml == null) {
            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_offline_message,
                networkFailure = true
            )
            return
        }

        hasMainFrameError = false
        isNetworkError = false
        isMaintenance = false
        isOfflineFallbackActive = true
        loadingStatus.setText(R.string.loading_status)
        isLoadingOfflineHtml = true
        clearHistoryOnFinish = true
        errorOverlay.visibility = View.GONE
        showLoadingOverlay()

        webView.loadDataWithBaseURL(
            BuildConfig.GAME_URL,
            offlineHtml,
            "text/html",
            "UTF-8",
            BuildConfig.GAME_URL
        )

        if (showNotice) {
            Toast.makeText(this, R.string.offline_mode_notice, Toast.LENGTH_LONG).show()
        }
        scheduleReconnect(RECONNECT_INTERVAL_MS)
    }

    private fun cancelInitialLoadTimeout() {
        initialOnlineLoadInFlight = false
        mainHandler.removeCallbacks(initialLoadTimeoutRunnable)
    }

    private fun retryLoading() {
        if (rendererCrashed) {
            rendererCrashed = false
            recreate()
            return
        }
        val targetUrl = if (isTrustedGameUrl(Uri.parse(lastFailedUrl))) {
            lastFailedUrl
        } else {
            BuildConfig.GAME_URL
        }
        loadGameUrl(targetUrl)
    }

    private fun isTrustedGameUrl(uri: Uri?): Boolean {
        if (uri == null) return false
        val scheme = uri.scheme?.lowercase(Locale.ROOT) ?: return false
        val host = uri.host?.lowercase(Locale.ROOT) ?: return false
        val portOk = uri.port == -1 || uri.port == 443
        return scheme == "https" && host == GAME_HOST_LOWER && portOk
    }

    private fun isOnline(): Boolean {
        val cm = connectivityManager ?: return false
        val activeNetwork = cm.activeNetwork ?: return false
        val caps = cm.getNetworkCapabilities(activeNetwork) ?: return false
        // Rely on NET_CAPABILITY_INTERNET instead of NET_CAPABILITY_VALIDATED so
        // emulators, VPNs, and proxies where captive-portal checks fail can still connect;
        // real connectivity failures are caught by onReceivedError / timeout fallback.
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    }

    private fun openExternalUri(uri: Uri) {
        val scheme = uri.scheme?.lowercase(Locale.ROOT) ?: return
        if (scheme != "https" && scheme != "mailto" && scheme != "tel") {
            return
        }
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri).apply {
                addCategory(Intent.CATEGORY_BROWSABLE)
            })
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, R.string.open_in_browser_error, Toast.LENGTH_SHORT).show()
        }
    }

    private fun showLoadingOverlay() {
        if (loadingOverlay.visibility != View.VISIBLE) {
            shownPercent = 0
            pagePercent = 0
            ticks = 0
            lastDrawnPercent = -1
            drawPercent()
            loadingOverlay.visibility = View.VISIBLE
        }
        showNetStatus(isOnline() && !isOfflineFallbackActive)
        if (!progressTickerRunning) {
            progressTickerRunning = true
            mainHandler.removeCallbacks(progressTicker)
            mainHandler.post(progressTicker)
        }
    }

    private fun hideLoadingOverlay() {
        progressTickerRunning = false
        waitingForHome = false
        mainHandler.removeCallbacks(progressTicker)
        mainHandler.removeCallbacks(homeReadyCheck)
        if (shownPercent != 100 || lastDrawnPercent != 100) {
            shownPercent = 100
            drawPercent()
        }
        loadingOverlay.visibility = View.GONE
        if (!hasMainFrameError && customFullscreenView == null) {
            webView.visibility = View.VISIBLE
            webView.evaluateJavascript("window.ttHomeShown&&window.ttHomeShown()", null)
        }
    }

    private fun showErrorOverlay(titleRes: Int, messageRes: Int, networkFailure: Boolean) {
        cancelInitialLoadTimeout()
        hasMainFrameError = true
        isNetworkError = networkFailure
        isMaintenance = false
        isOfflineFallbackActive = false
        isLoadingOfflineHtml = false
        offlineButton.visibility = View.GONE
        hideLoadingOverlay()
        // Hide the underlying WebView so Chromium's built-in error page is never
        // exposed visually or to accessibility services.
        webView.visibility = View.INVISIBLE
        errorTitle.setText(titleRes)
        errorMessage.setText(messageRes)
        errorOverlay.visibility = View.VISIBLE
        scheduleReconnect(RECONNECT_INTERVAL_MS)
    }

    /** Our own screen for a stopped server, so the hosting company's error page is never seen. */
    private fun showMaintenanceOverlay() {
        // Drop the host's error page before it can be drawn.
        webView.stopLoading()
        showErrorOverlay(
            titleRes = R.string.maintenance_title,
            messageRes = R.string.maintenance_message,
            networkFailure = false
        )
        isMaintenance = true
        offlineButton.visibility = View.VISIBLE
        scheduleReconnect(MAINTENANCE_INTERVAL_MS)
    }

    private fun applyImmersiveFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (customFullscreenView != null) {
                    hideCustomFullscreenView()
                    return
                }
                if (errorOverlay.visibility != View.VISIBLE &&
                    !isOfflineFallbackActive &&
                    webView.canGoBack()
                ) {
                    webView.goBack()
                    return
                }
                showExitConfirmationDialog()
            }
        })
    }

    private fun showExitConfirmationDialog() {
        val d = resources.displayMetrics.density
        fun px(v: Int) = (v * d).toInt()
        fun color(id: Int) = androidx.core.content.ContextCompat.getColor(this, id)
        val wrap = android.view.ViewGroup.LayoutParams.WRAP_CONTENT
        val full = android.view.ViewGroup.LayoutParams.MATCH_PARENT
        val dialog = android.app.Dialog(this)
        dialog.requestWindowFeature(android.view.Window.FEATURE_NO_TITLE)

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER_HORIZONTAL
            setPadding(px(24), px(24), px(24), px(24))
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(color(R.color.twintrek_bg))
                cornerRadius = 24 * d
                setStroke(px(2), 0x66FFB422)
            }
        }
        card.addView(
            android.widget.ImageView(this).apply { setImageResource(R.mipmap.ic_launcher_round) },
            LinearLayout.LayoutParams(px(56), px(56))
        )

        fun label(textId: Int, size: Float, colorId: Int, top: Int) {
            val view = TextView(this).apply {
                setText(textId)
                textSize = size
                setTextColor(color(colorId))
                gravity = android.view.Gravity.CENTER
            }
            card.addView(view, LinearLayout.LayoutParams(wrap, wrap).apply { topMargin = px(top) })
        }
        label(R.string.exit_title, 22f, R.color.twintrek_text_primary, 12)
        label(R.string.exit_message, 14f, R.color.twintrek_text_secondary, 6)

        val row = LinearLayout(this)
        fun button(textId: Int, textColor: Int, fill: Int, start: Int, action: () -> Unit) {
            val view = MaterialButton(this).apply {
                setText(textId)
                isAllCaps = false
                textSize = 16f
                setTextColor(textColor)
                backgroundTintList = android.content.res.ColorStateList.valueOf(fill)
                cornerRadius = px(26)
                setOnClickListener {
                    dialog.dismiss()
                    action()
                }
            }
            row.addView(view, LinearLayout.LayoutParams(0, px(52), 1f).apply { marginStart = px(start) })
        }
        button(R.string.exit_cancel, color(R.color.twintrek_bg), color(R.color.twintrek_accent), 0) {}
        button(R.string.exit_confirm, color(R.color.twintrek_text_primary), 0x1FFFFFFF, 12) { finish() }
        card.addView(row, LinearLayout.LayoutParams(full, wrap).apply { topMargin = px(20) })

        dialog.setContentView(card)
        dialog.setOnDismissListener {
            if (exitDialog === dialog) exitDialog = null
            applyImmersiveFullscreen()
        }
        dialog.window?.setBackgroundDrawable(
            android.graphics.drawable.ColorDrawable(android.graphics.Color.TRANSPARENT)
        )
        dialog.window?.setDimAmount(0.7f)
        exitDialog?.dismiss()
        exitDialog = dialog
        dialog.show()
        dialog.window?.setLayout(px(360), wrap)
    }

    private fun hideCustomFullscreenView() {
        val view = customFullscreenView ?: return
        fullscreenContainer.removeView(view)
        fullscreenContainer.visibility = View.GONE
        if (!hasMainFrameError) {
            webView.visibility = View.VISIBLE
        }
        customFullscreenView = null
        customFullscreenCallback?.onCustomViewHidden()
        customFullscreenCallback = null
        applyImmersiveFullscreen()
    }

    private fun handlePermissionRequest(request: PermissionRequest) {
        val origin = request.origin
        val requestedAudio = request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)

        if (!isTrustedGameUrl(origin) || !requestedAudio) {
            request.deny()
            return
        }

        val hasMicPermission = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.RECORD_AUDIO
        ) == PackageManager.PERMISSION_GRANTED

        if (hasMicPermission) {
            request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
        } else {
            pendingMicRequest?.deny()
            pendingMicRequest = request
            requestMicPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
        }
    }

    private inner class TwinTrekWebViewClient : WebViewClient() {

        override fun shouldInterceptRequest(
            view: WebView?,
            request: WebResourceRequest?
        ): WebResourceResponse? {
            if (request == null) return null
            return localAssetServer.intercept(request)
        }

        override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?
        ): Boolean {
            val uri = request?.url ?: return true
            if (isTrustedGameUrl(uri)) {
                // Keep online-only login page from breaking offline Solo Mode.
                if (localAssetServer.isLoginPath(uri) && !isOnline()) {
                    Toast.makeText(
                        this@MainActivity,
                        R.string.internet_required_feature,
                        Toast.LENGTH_SHORT
                    ).show()
                    return true
                }
                // Leaving a level offline: stay offline; the reconnect check switches over if the server is up.
                if (localAssetServer.isHomepagePath(uri) && isOfflineFallbackActive) {
                    loadOfflineHomepage(showNotice = false)
                    return true
                }
                return false
            }
            openExternalUri(uri)
            return true
        }

        override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
            super.onPageStarted(view, url, favicon)
            if (url != null && isTrustedGameUrl(Uri.parse(url))) {
                lastFailedUrl = url
            }
            if (!hasMainFrameError) {
                showLoadingOverlay()
            }
        }

        // the loading screen stays until the home page is drawn
        override fun onPageCommitVisible(view: WebView?, url: String?) {
            super.onPageCommitVisible(view, url)
            if (!hasMainFrameError) waitForHome()
        }

        override fun onPageFinished(view: WebView?, url: String?) {
            super.onPageFinished(view, url)
            cancelInitialLoadTimeout()
            CookieManager.getInstance().flush()
            if (isLoadingOfflineHtml) {
                isLoadingOfflineHtml = false
            }
            if (clearHistoryOnFinish) {
                clearHistoryOnFinish = false
                view?.clearHistory()
            }
            if (!hasMainFrameError) {
                startRetries = 0
                waitForHome()
            }
            applyImmersiveFullscreen()
        }

        override fun onReceivedError(
            view: WebView?,
            request: WebResourceRequest?,
            error: WebResourceError?
        ) {
            super.onReceivedError(view, request, error)
            if (request?.isForMainFrame != true) return

            cancelInitialLoadTimeout()
            val failedUri = request.url
            lastFailedUrl = failedUri?.toString() ?: BuildConfig.GAME_URL

            if (localAssetServer.isHomepagePath(failedUri) && retryQuietly()) return

            // No internet, or still failing after many tries: open offline Solo Mode.
            if (localAssetServer.isHomepagePath(failedUri)) {
                loadOfflineHomepage(showNotice = true)
                return
            }
            if (localAssetServer.isLoginPath(failedUri)) {
                Toast.makeText(
                    this@MainActivity,
                    R.string.internet_required_feature,
                    Toast.LENGTH_LONG
                ).show()
                loadOfflineHomepage(showNotice = false)
                return
            }

            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_offline_message,
                networkFailure = true
            )
        }

        override fun onReceivedHttpError(
            view: WebView?,
            request: WebResourceRequest?,
            errorResponse: WebResourceResponse?
        ) {
            super.onReceivedHttpError(view, request, errorResponse)
            val statusCode = errorResponse?.statusCode ?: return
            // A stopped server answers 404 "No active service", so 4xx counts as down too.
            if (request?.isForMainFrame != true || statusCode < 400) return

            lastFailedUrl = request.url?.toString() ?: BuildConfig.GAME_URL
            if (localAssetServer.isHomepagePath(request.url) && retryQuietly()) return
            showMaintenanceOverlay()
        }

        override fun onReceivedSslError(
            view: WebView?,
            handler: SslErrorHandler?,
            error: SslError?
        ) {
            // Never bypass SSL certificate verification.
            handler?.cancel()
            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_ssl_message,
                networkFailure = false
            )
        }

        override fun onRenderProcessGone(
            view: WebView?,
            detail: RenderProcessGoneDetail?
        ): Boolean {
            cancelInitialLoadTimeout()
            rendererCrashed = true
            pendingMicRequest?.deny()
            pendingMicRequest = null
            showErrorOverlay(
                titleRes = R.string.error_title,
                messageRes = R.string.error_renderer_message,
                networkFailure = false
            )
            return true
        }
    }

    private inner class TwinTrekWebChromeClient : WebChromeClient() {

        override fun onProgressChanged(view: WebView?, newProgress: Int) {
            super.onProgressChanged(view, newProgress)
            pagePercent = newProgress
            if (newProgress >= 100 && !hasMainFrameError) {
                cancelInitialLoadTimeout()
            }
        }

        override fun onPermissionRequest(request: PermissionRequest?) {
            if (request == null) return
            mainHandler.post {
                if (isFinishing || isDestroyed) {
                    request.deny()
                    return@post
                }
                handlePermissionRequest(request)
            }
        }

        override fun onPermissionRequestCanceled(request: PermissionRequest?) {
            if (pendingMicRequest == request) {
                pendingMicRequest = null
            }
        }

        override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
            if (view == null) return
            if (customFullscreenView != null) {
                callback?.onCustomViewHidden()
                return
            }
            customFullscreenView = view
            customFullscreenCallback = callback
            webView.visibility = View.GONE
            fullscreenContainer.addView(view)
            fullscreenContainer.visibility = View.VISIBLE
            applyImmersiveFullscreen()
        }

        override fun onHideCustomView() {
            hideCustomFullscreenView()
        }
    }

    override fun onStart() {
        super.onStart()
        isStarted = true
        registerNetworkCallback()
        if (loadingOverlay.visibility == View.VISIBLE && hasMainFrameError && !isMaintenance && !rendererCrashed) {
            mainHandler.removeCallbacks(startRetryRunnable)
            mainHandler.postDelayed(startRetryRunnable, RECONNECT_FIRST_DELAY_MS)
        } else {
            scheduleReconnect(RECONNECT_FIRST_DELAY_MS)
        }
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveFullscreen()
        if (!rendererCrashed) {
            webView.onResume()
        }
        // The load timeout is paused in onPause, so start it again if the page is still loading.
        if (initialOnlineLoadInFlight) {
            mainHandler.removeCallbacks(initialLoadTimeoutRunnable)
            mainHandler.postDelayed(initialLoadTimeoutRunnable, INITIAL_LOAD_TIMEOUT_MS)
        }
        if (loadingOverlay.visibility == View.VISIBLE && !hasMainFrameError) {
            if (!progressTickerRunning) {
                progressTickerRunning = true
                mainHandler.post(progressTicker)
            }
            if (!waitingForHome && !initialOnlineLoadInFlight) {
                waitForHome()
            }
        }
    }

    override fun onPause() {
        mainHandler.removeCallbacks(initialLoadTimeoutRunnable)
        progressTickerRunning = false
        mainHandler.removeCallbacks(progressTicker)
        mainHandler.removeCallbacks(homeReadyCheck)
        waitingForHome = false
        if (!rendererCrashed) {
            webView.onPause()
        }
        CookieManager.getInstance().flush()
        super.onPause()
    }

    override fun onStop() {
        isStarted = false
        mainHandler.removeCallbacks(reconnectRunnable)
        mainHandler.removeCallbacks(startRetryRunnable)
        unregisterNetworkCallback()
        super.onStop()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            applyImmersiveFullscreen()
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        outState.putBoolean(KEY_OFFLINE_MODE, isOfflineFallbackActive)
        if (!rendererCrashed) {
            webView.saveState(outState)
        }
    }

    override fun onDestroy() {
        cancelInitialLoadTimeout()
        pendingMicRequest?.deny()
        pendingMicRequest = null
        exitDialog?.dismiss()
        exitDialog = null
        progressTickerRunning = false
        waitingForHome = false
        mainHandler.removeCallbacksAndMessages(null)
        reconnectExecutor?.shutdownNow()
        reconnectExecutor = null
        unregisterNetworkCallback()
        if (customFullscreenView != null) {
            hideCustomFullscreenView()
        }
        if (!rendererCrashed) {
            (webView.parent as? FrameLayout)?.removeView(webView)
            webView.stopLoading()
            webView.webChromeClient = null
            webView.webViewClient = WebViewClient()
            webView.removeAllViews()
            webView.destroy()
        }
        super.onDestroy()
    }

    private fun registerNetworkCallback() {
        if (networkCallbackRegistered) return
        val cm = connectivityManager ?: return
        val request = NetworkRequest.Builder()
            .addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
            .build()
        try {
            cm.registerNetworkCallback(request, networkCallback)
            networkCallbackRegistered = true
        } catch (_: SecurityException) {
            // Ignored; ACCESS_NETWORK_STATE is declared in the manifest.
        }
    }

    private fun unregisterNetworkCallback() {
        if (!networkCallbackRegistered) return
        try {
            connectivityManager?.unregisterNetworkCallback(networkCallback)
        } catch (_: IllegalArgumentException) {
            // Already unregistered.
        } finally {
            networkCallbackRegistered = false
        }
    }

    private companion object {
        const val HOME_READY_JS =
            "!document.getElementById('boot') && (document.readyState !== 'loading' || !!window.ttHomeShown)"
        val GAME_HOST_LOWER = BuildConfig.GAME_HOST.lowercase(Locale.ROOT)
        const val PROGRESS_TICK_INTERVAL_MS = 80L
        const val HOME_READY_CHECK_INTERVAL_MS = 150L
        const val MAX_READY_CHECKS = 140
        const val MAX_NETWORK_CHECKS = 3
        const val NETWORK_CHECK_DELAY_MS = 700L
        const val RECONNECT_FIRST_DELAY_MS = 1000L
        const val RECONNECT_INTERVAL_MS = 5000L
        const val LEVEL_CHECK_INTERVAL_MS = 2000L
        const val MAINTENANCE_INTERVAL_MS = 15_000L
        const val SERVER_CHECK_TIMEOUT_MS = 5000
        const val INITIAL_LOAD_TIMEOUT_MS = 60_000L
        const val KEY_OFFLINE_MODE = "offline_fallback_active"
    }
}
