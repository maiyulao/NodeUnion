package com.jichanglianmeng.app

import android.net.VpnService
import com.jichanglianmeng.app.common.GlobalState
import com.jichanglianmeng.app.models.SharedState
import com.jichanglianmeng.app.plugins.AppPlugin
import com.jichanglianmeng.app.plugins.TilePlugin
import com.jichanglianmeng.app.service.models.NotificationParams
import com.google.gson.Gson
import io.flutter.embedding.engine.FlutterEngine
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.Job
import kotlinx.coroutines.NonCancellable
import kotlinx.coroutines.launch
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeout
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock

enum class RunState {
    START, PENDING, STOP
}


object State {

    val runLock = Mutex()

    var runTime: Long = 0

    var sharedState: SharedState = SharedState()

    val runStateFlow: MutableStateFlow<RunState> = MutableStateFlow(RunState.STOP)

    var flutterEngine: FlutterEngine? = null

    val appPlugin: AppPlugin?
        get() = flutterEngine?.plugin<AppPlugin>()

    val tilePlugin: TilePlugin?
        get() = flutterEngine?.plugin<TilePlugin>()

    suspend fun handleToggleAction() {
        var action: (suspend () -> Unit)?
        runLock.withLock {
            action = when (runStateFlow.value) {
                RunState.PENDING -> null
                RunState.START -> ::handleStopServiceAction
                RunState.STOP -> ::handleStartServiceAction
            }
        }
        action?.invoke()
    }

    suspend fun handleSyncState() {
        runLock.withLock {
            try {
                Service.bind()
                runTime = Service.getRunTime()
                val runState = when (runTime == 0L) {
                    true -> RunState.STOP
                    false -> RunState.START
                }
                runStateFlow.tryEmit(runState)
            } catch (error: Exception) {
                throw error
            }
        }
    }

    suspend fun handleStartServiceAction() {
        runLock.withLock {
            if (runStateFlow.value != RunState.STOP) {
                return
            }
            tilePlugin?.handleStart()
            if (flutterEngine != null) {
                return
            }
            startServiceWithPref()
        }

    }

    suspend fun handleStopServiceAction() {
        runLock.withLock {
            if (runStateFlow.value != RunState.START) {
                return
            }
            tilePlugin?.handleStop()
            if (flutterEngine != null) {
                return
            }
            GlobalState.application.showToast(sharedState.stopTip)
            handleStopService()
        }
    }

    private var startJob: Job? = null

    fun handleStartService(operationId: Long? = null, onResult: ((Result<Long>) -> Unit)? = null) {
        startService(onResult, operationId)
    }

    private fun startServiceWithPref() {
        GlobalState.launch {
            runLock.withLock {
                if (runStateFlow.value != RunState.STOP) {
                    return@launch
                }
                sharedState = GlobalState.application.sharedState
                setupAndStart()
            }
        }
    }

    suspend fun syncState() {
        GlobalState.setCrashlytics(sharedState.crashlytics)
        Service.updateNotificationParams(
            NotificationParams(
                title = sharedState.currentProfileName,
                stopText = sharedState.stopText,
                onlyStatisticsProxy = sharedState.onlyStatisticsProxy
            )
        )
        Service.setCrashlytics(sharedState.crashlytics)
    }

    private suspend fun setupAndStart() {
        Service.bind()
        syncState()
        GlobalState.application.showToast(sharedState.startTip)
        val initParams = mutableMapOf<String, Any>()
        initParams["home-dir"] = GlobalState.application.filesDir.path
        initParams["version"] = android.os.Build.VERSION.SDK_INT
        val initParamsString = Gson().toJson(initParams)
        val setupParamsString = Gson().toJson(sharedState.setupParams)
        Service.quickSetup(
            initParamsString,
            setupParamsString,
            onStarted = {
                startService()
            },
            onResult = {
                if (it.isNotEmpty()) {
                    GlobalState.application.showToast(it)
                }
            },
        )
    }

    private fun startService(onResult: ((Result<Long>) -> Unit)? = null, operationId: Long? = null) {
        if (startJob?.isActive == true) {
            onResult?.invoke(Result.failure(IllegalStateException("Connection already pending")))
            return
        }
        startJob = GlobalState.launch {
            val outcome = runCatching {
              withTimeout(215000) {
                runLock.withLock {
                    if (runStateFlow.value == RunState.START) return@withLock runTime
                    check(runStateFlow.value == RunState.STOP) { "Connection already pending" }
                    runStateFlow.tryEmit(RunState.PENDING)
                    try {
                        val options = checkNotNull(sharedState.vpnOptions) { "VPN configuration missing" }
                        val plugin = appPlugin
                        if (plugin != null) {
                            withTimeout(90000) {
                                withContext(Dispatchers.Main) {
                                    suspendCancellableCoroutine<Unit> { continuation ->
                                        flutterEngine?.plugin<com.jichanglianmeng.app.plugins.ServicePlugin>()?.handleConnectionStage("notifications", operationId)
                                        plugin.requestNotificationsPermission {
                                            if (continuation.isActive) continuation.resume(Unit)
                                        }
                                    }
                                }
                            }
                            val granted = withTimeout(90000) {
                                withContext(Dispatchers.Main) {
                                    if (options.enable) flutterEngine?.plugin<com.jichanglianmeng.app.plugins.ServicePlugin>()?.handleConnectionStage("permission", operationId)
                                    suspendCancellableCoroutine<Boolean> { continuation ->
                                        plugin.prepare(options.enable) { approved ->
                                            if (continuation.isActive) continuation.resume(approved)
                                        }
                                    }
                                }
                            }
                            check(granted) { "VPN permission was cancelled" }
                        } else if (options.enable) {
                            check(VpnService.prepare(GlobalState.application) == null) { "VPN permission required" }
                        }
                        withContext(Dispatchers.Main) {
                            flutterEngine?.plugin<com.jichanglianmeng.app.plugins.ServicePlugin>()?.handleConnectionStage("connecting", operationId)
                        }
                        runTime = withTimeout(30000) { Service.startService(options, runTime) }
                        check(runTime > 0L) { "VPN service could not establish a connection" }
                        runStateFlow.tryEmit(RunState.START)
                        runTime
                    } finally {
                        if (runStateFlow.value == RunState.PENDING) {
                            runTime = 0
                            runStateFlow.tryEmit(RunState.STOP)
                        }
                    }
                }
            }
              }
            withContext(NonCancellable + Dispatchers.Main) { onResult?.invoke(outcome) }
            if (onResult == null && outcome.isFailure) GlobalState.application.showToast("NodeUnion: connection failed")
        }
    }

    fun handleStopService(onResult: ((Result<Long>) -> Unit)? = null) {
        startJob?.cancel()
        GlobalState.launch {
            val outcome = runCatching {
              withTimeout(7000) {
                runLock.withLock {
                    runStateFlow.tryEmit(RunState.PENDING)
                    try {
                        runTime = Service.stopService()
                        check(runTime == 0L) { "Service could not stop" }
                        runStateFlow.tryEmit(RunState.STOP)
                        runTime
                    } finally {
                        if (runStateFlow.value == RunState.PENDING) runStateFlow.tryEmit(RunState.START)
                    }
                }
            }
              }
            withContext(Dispatchers.Main) { onResult?.invoke(outcome) }
        }
    }
}
