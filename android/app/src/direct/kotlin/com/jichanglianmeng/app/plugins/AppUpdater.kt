package com.jichanglianmeng.app.plugins

import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.provider.Settings
import androidx.core.content.FileProvider
import androidx.core.content.pm.PackageInfoCompat
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel.Result
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

class AppUpdater {
    private val settingsRequest = 1023
    private var pending: ((Activity?) -> Unit)? = null
    private val target = Build.SUPPORTED_ABIS.firstOrNull {
        it in setOf("arm64-v8a", "armeabi-v7a", "x86_64")
    } ?: "unsupported"

    @Suppress("UNUSED_PARAMETER")
    fun resolveTarget(activity: Activity, result: Result) = result.success(target)

    @Suppress("DEPRECATION")
    fun install(activity: Activity, scope: CoroutineScope, call: MethodCall, result: Result) {
        if (pending != null) {
            result.error("busy", null, null)
            return
        }
        scope.launch(Dispatchers.Main) {
            try {
                val apk = withContext(Dispatchers.IO) {
                    val file = File(requireNotNull(call.argument<String>("path"))).canonicalFile
                    val version = requireNotNull(call.argument<String>("version"))
                    require(file.parentFile == File(activity.cacheDir, "updates").canonicalFile)
                    require(file.name == "NodeUnion-$version-android-$target.apk")
                    val pm = activity.packageManager
                    val flags = PackageManager.GET_SIGNATURES
                    val current = pm.getPackageInfo(activity.packageName, flags)
                    val update = requireNotNull(pm.getPackageArchiveInfo(file.path, flags))
                    require(update.packageName == activity.packageName && update.versionName == version)
                    require(PackageInfoCompat.getLongVersionCode(update) >
                            PackageInfoCompat.getLongVersionCode(current))
                    val signers = requireNotNull(current.signatures).toSet()
                    require(signers.isNotEmpty() && signers == update.signatures?.toSet())
                    file
                }
                check(!activity.isFinishing && !activity.isDestroyed)
                if (Build.VERSION.SDK_INT >= 26 && !activity.packageManager.canRequestPackageInstalls()) {
                    pending = { current -> openInstaller(current, apk, result) }
                    activity.startActivityForResult(
                        Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${activity.packageName}")),
                        settingsRequest
                    )
                } else {
                    openInstaller(activity, apk, result)
                }
            } catch (_: Exception) {
                pending = null
                result.error("apk", null, null)
            }
        }
    }

    fun onActivityResult(request: Int, activity: Activity?): Boolean {
        if (request != settingsRequest) return false
        val resume = pending
        pending = null
        resume?.invoke(activity)
        return true
    }

    private fun openInstaller(activity: Activity?, file: File, result: Result) {
        try {
            requireNotNull(activity)
            if (Build.VERSION.SDK_INT >= 26 && !activity.packageManager.canRequestPackageInstalls()) {
                result.error("permission", null, null)
                return
            }
            val uri = FileProvider.getUriForFile(activity, "${activity.packageName}.updates", file)
            activity.startActivity(Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            })
            result.success(true)
        } catch (_: Exception) {
            result.error("installer", null, null)
        }
    }
}
