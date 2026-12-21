package com.jichanglianmeng.app.plugins

import android.app.Activity
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.appupdate.AppUpdateOptions
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.UpdateAvailability
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel.Result
import kotlinx.coroutines.CoroutineScope

class AppUpdater {
    // A GitHub release can precede a Play rollout. Only offer a usable update.
    fun resolveTarget(activity: Activity, result: Result) = query(activity, result, false)

    @Suppress("UNUSED_PARAMETER")
    fun install(activity: Activity, scope: CoroutineScope, call: MethodCall, result: Result) =
        query(activity, result, true)

    private fun query(activity: Activity, result: Result, install: Boolean) {
        val manager = AppUpdateManagerFactory.create(activity)
        val options = AppUpdateOptions.newBuilder(AppUpdateType.IMMEDIATE).build()
        manager.appUpdateInfo.addOnCompleteListener { task ->
            try {
                val info = task.result
                check(info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE ||
                      info.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS)
                check(info.isUpdateTypeAllowed(options))
                if (install) {
                    check(!activity.isFinishing && !activity.isDestroyed)
                    check(manager.startUpdateFlowForResult(info, activity, options, 1024))
                    result.success(true)
                } else {
                    result.success("play")
                }
            } catch (_: Exception) {
                result.error("play", null, null)
            }
        }
    }

    @Suppress("UNUSED_PARAMETER")
    fun onActivityResult(request: Int, activity: Activity?): Boolean = request == 1024
}
