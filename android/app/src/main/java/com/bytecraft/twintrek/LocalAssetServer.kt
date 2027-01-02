package com.bytecraft.twintrek

import android.content.Context
import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.io.IOException
import java.io.InputStream
import java.security.MessageDigest
import java.util.Locale
import java.util.concurrent.ConcurrentHashMap

/**
 * Option A local asset provider for TwinTrek.
 *
 * Serves bundled frontend assets (CSS, JS, images, manifest, Three.js r128, and
 * Google Fonts) directly from APK assets while keeping the WebView origin on the
 * production HTTPS domain so API calls, HTTP-only `sid` cookies, and WSS sockets
 * continue to work with zero backend changes.
 */
class LocalAssetServer(context: Context) {

    private val appContext = context.applicationContext
    private val assetManager = appContext.assets

    // Requests arrive concurrently on WebView IO threads.
    private val hashes = ConcurrentHashMap<String, String>()

    @Volatile
    private var cachedOfflineHtml: String? = null

    fun intercept(request: WebResourceRequest): WebResourceResponse? {
        if (!request.method.equals("GET", ignoreCase = true)) return null
        val uri = request.url ?: return null
        if (!uri.scheme.equals("https", ignoreCase = true)) return null

        val host = uri.host?.lowercase(Locale.ROOT) ?: return null
        val path = uri.path ?: return null

        // 1. Exact external CDN intercepts (Three.js r128 & Google Fonts).
        if (host == CDN_THREE_HOST && path == CDN_THREE_PATH) {
            return openAssetResponse("vendor/three.min.js", "text/javascript")
        }

        if (host == CDN_FONTS_HOST && path == CDN_FONTS_PATH) {
            val family = uri.getQueryParameter("family") ?: return null
            return when {
                family.contains("Cinzel", ignoreCase = true) ||
                    family.contains("Outfit", ignoreCase = true) -> {
                    openAssetResponse("vendor/fonts/cinzel-outfit.css", "text/css")
                }
                family.contains("Baloo", ignoreCase = true) -> {
                    openAssetResponse("vendor/fonts/baloo2.css", "text/css")
                }
                else -> null
            }
        }

        // 2. Same-origin TwinTrek static assets.
        if (host != GAME_HOST_LOWER) return null

        return when {
            path == "/logo-192.png" -> {
                openAssetResponse("web/static/images/logo-192.png", "image/png")
            }
            path == "/logo-512.png" -> {
                openAssetResponse("web/static/images/logo-512.png", "image/png")
            }
            path == "/manifest.webmanifest" -> {
                openAssetResponse("web/static/manifest.webmanifest", "application/manifest+json")
            }
            path.startsWith(VIRTUAL_FONTS_PREFIX) -> {
                val fileName = path.removePrefix(VIRTUAL_FONTS_PREFIX)
                if (!isSafeSingleFileName(fileName) || !fileName.endsWith(".woff2")) {
                    null
                } else {
                    openAssetResponse(
                        assetPath = "vendor/fonts/$fileName",
                        mimeType = "font/woff2",
                        headers = FONT_RESPONSE_HEADERS
                    )
                }
            }
            // The server's page asks for "file?v=...&h=...". Use the copy inside this APK (fast) when
            // the whole version matches, or when this one file is unchanged. Only changed files are
            // downloaded. The bundled offline page has no "?v=" and always uses the copies here.
            path.startsWith("/static/") -> {
                val relative = path.removePrefix("/static/")
                if (!isSafeRelativePath(relative)) return null
                val version = uri.getQueryParameter("v")
                val hash = uri.getQueryParameter("h")
                if (version == null || version == BuildConfig.ASSET_VERSION) {
                    openAssetResponse("web/static/$relative", mimeTypeFor(relative))
                } else if (hash != null) {
                    openMatchingHashedAsset(relative, hash)
                } else {
                    null
                }
            }
            else -> null
        }
    }

    /**
     * Checks whether the bundled asset matches [expectedHash] (first 10 hex chars of MD5,
     * matching `h=` from app/main.py) without opening/decompressing the APK entry twice on
     * a cache miss.
     */
    private fun openMatchingHashedAsset(relative: String, expectedHash: String): WebResourceResponse? {
        val assetPath = "web/static/$relative"
        val cached = hashes[relative]
        if (cached != null) {
            return if (cached == expectedHash) {
                openAssetResponse(assetPath, mimeTypeFor(relative))
            } else {
                null
            }
        }

        val bytes = try {
            assetManager.open(assetPath).use { it.readBytes() }
        } catch (_: IOException) {
            hashes.putIfAbsent(relative, "")
            return null
        }

        val computed = computeShortMd5Hex(bytes)
        hashes.putIfAbsent(relative, computed)
        return if (computed == expectedHash) {
            WebResourceResponse(
                mimeTypeFor(relative),
                "UTF-8",
                200,
                "OK",
                DEFAULT_RESPONSE_HEADERS,
                ByteArrayInputStream(bytes)
            )
        } else {
            null
        }
    }

    /** Fast 10-char lowercase MD5 hex digest without String.format allocations. */
    private fun computeShortMd5Hex(bytes: ByteArray): String {
        val digest = md5ThreadLocal.get()!!
        digest.reset()
        val raw = digest.digest(bytes)
        val out = CharArray(10)
        for (i in 0 until 5) {
            val v = raw[i].toInt() and 0xFF
            out[i * 2] = HEX_CHARS[v ushr 4]
            out[i * 2 + 1] = HEX_CHARS[v and 0x0F]
        }
        return String(out)
    }

    /**
     * Returns the bundled TwinTrek homepage HTML augmented with a tiny offline-mode
     * click guard so online-only buttons show a friendly message without modifying
     * any original file under `app/`. Cached in memory after first load.
     */
    fun loadOfflineHomepageHtml(): String? {
        cachedOfflineHtml?.let { return it }
        return try {
            val baseHtml = assetManager.open("web/templates/index.html")
                .bufferedReader(Charsets.UTF_8)
                .use { it.readText() }
            (baseHtml + OFFLINE_GUARD_SCRIPT).also { cachedOfflineHtml = it }
        } catch (_: IOException) {
            null
        }
    }

    fun isHomepagePath(uri: Uri?): Boolean {
        if (uri == null) return false
        val path = uri.path ?: "/"
        return path == "/" || path == "/index.html" || path == "/adventure"
    }

    fun isLoginPath(uri: Uri?): Boolean {
        if (uri == null) return false
        val path = uri.path ?: return false
        return path == "/login" || path == "/login.html"
    }

    private fun openAssetResponse(
        assetPath: String,
        mimeType: String,
        headers: Map<String, String> = DEFAULT_RESPONSE_HEADERS
    ): WebResourceResponse? {
        val stream: InputStream = try {
            assetManager.open(assetPath)
        } catch (_: IOException) {
            return null
        }
        return WebResourceResponse(
            mimeType,
            "UTF-8",
            200,
            "OK",
            headers,
            stream
        )
    }

    private fun isSafeSingleFileName(name: String): Boolean {
        return name.isNotEmpty() && !name.contains('/') && !name.contains('\\') && !name.contains("..")
    }

    private fun isSafeRelativePath(path: String): Boolean {
        return path.isNotEmpty() &&
            !path.startsWith('/') &&
            !path.contains('\\') &&
            !path.contains("..") &&
            !path.contains('\u0000')
    }

    private fun mimeTypeFor(path: String): String {
        val dot = path.lastIndexOf('.')
        if (dot < 0 || dot == path.length - 1) return "application/octet-stream"
        return when (path.substring(dot + 1).lowercase(Locale.ROOT)) {
            "js", "mjs" -> "text/javascript"
            "css" -> "text/css"
            "png" -> "image/png"
            "jpg", "jpeg" -> "image/jpeg"
            "svg" -> "image/svg+xml"
            "webp" -> "image/webp"
            "woff2" -> "font/woff2"
            "woff" -> "font/woff"
            "json" -> "application/json"
            "webmanifest" -> "application/manifest+json"
            "html" -> "text/html"
            else -> "application/octet-stream"
        }
    }

    private companion object {
        const val CDN_THREE_HOST = "cdnjs.cloudflare.com"
        const val CDN_THREE_PATH = "/ajax/libs/three.js/r128/three.min.js"
        const val CDN_FONTS_HOST = "fonts.googleapis.com"
        const val CDN_FONTS_PATH = "/css2"
        const val VIRTUAL_FONTS_PREFIX = "/__android_assets__/fonts/"
        const val GAME_ORIGIN = "https://${BuildConfig.GAME_HOST}"
        val GAME_HOST_LOWER = BuildConfig.GAME_HOST.lowercase(Locale.ROOT)
        val DEFAULT_RESPONSE_HEADERS = mapOf(
            "Cache-Control" to "public, max-age=31536000, immutable"
        )
        val FONT_RESPONSE_HEADERS = mapOf(
            "Cache-Control" to "public, max-age=31536000, immutable",
            "Access-Control-Allow-Origin" to GAME_ORIGIN
        )
        val HEX_CHARS = "0123456789abcdef".toCharArray()
        val md5ThreadLocal: ThreadLocal<MessageDigest> = ThreadLocal.withInitial {
            MessageDigest.getInstance("MD5")
        }

        // Only injected into the offline fallback page; never injected when online.
        val OFFLINE_GUARD_SCRIPT = """
            <script>
            (function(){
              window.__twintrekOffline = true;
              var ONLINE_ONLY = '#pub,#create,#join,#pfind,#csend,#vcMic,#psave,#delyes';
              var MSG = 'Internet connection required for this feature.';
              function notify(){
                var d = document.getElementById('info');
                if (d && d.showModal) {
                  var p = d.querySelector('p');
                  if (p) p.textContent = MSG;
                  if (!d.open) d.showModal();
                  return;
                }
                var t = document.getElementById('toast');
                if (t) {
                  t.textContent = MSG;
                  t.style.opacity = '1';
                  setTimeout(function(){ t.textContent = ''; }, 2600);
                  return;
                }
                alert(MSG);
              }
              document.addEventListener('click', function(e){
                if (!window.__twintrekOffline) return;
                if (e.target && e.target.closest && e.target.closest(ONLINE_ONLY)) {
                  e.preventDefault();
                  e.stopPropagation();
                  notify();
                }
              }, true);
            })();
            </script>
        """.trimIndent()
    }
}
