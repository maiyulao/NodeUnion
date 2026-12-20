package com.jichanglianmeng.app.plugins

import com.jichanglianmeng.app.RunState
import com.jichanglianmeng.app.Service
import com.jichanglianmeng.app.State
import com.jichanglianmeng.app.common.Components
import com.jichanglianmeng.app.invokeMethodOnMainThread
import com.jichanglianmeng.app.models.SharedState
import com.google.gson.Gson
import io.flutter.embedding.engine.plugins.FlutterPlugin
import io.flutter.plugin.common.MethodCall
import io.flutter.plugin.common.MethodChannel
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.TimeoutCancellationException
import kotlinx.coroutines.withTimeout
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit

class ServicePlugin : FlutterPlugin, MethodChannel.MethodCallHandler,
    CoroutineScope by CoroutineScope(SupervisorJob() + Dispatchers.Default) {
    private lateinit var flutterMethodChannel: MethodChannel

    override fun onAttachedToEngine(flutterPluginBinding: FlutterPlugin.FlutterPluginBinding) {
        flutterMethodChannel = MethodChannel(
            flutterPluginBinding.binaryMessenger, "${Components.PACKAGE_NAME}/service"
        )
        flutterMethodChannel.setMethodCallHandler(this)
    }

    override fun onDetachedFromEngine(flutterPluginBinding: FlutterPlugin.FlutterPluginBinding) {
        flutterMethodChannel.setMethodCallHandler(null)
    }

    override fun onMethodCall(call: MethodCall, result: MethodChannel.Result) = when (call.method) {
        "init" -> {
            handleInit(result)
        }

        "shutdown" -> {
            handleShutdown(result)
        }

        "invokeAction" -> {
            handleInvokeAction(call, result)
        }

        "getRunTime" -> {
            handleGetRunTime(result)
        }

        "syncState" -> {
            handleSyncState(call, result)
        }

        "start" -> {
            handleStart(call, result)
        }

        "stop" -> {
            handleStop(result)
        }

        else -> {
            result.notImplemented()
        }
    }

    private fun handleInvokeAction(call: MethodCall, result: MethodChannel.Result) {
        launch {
            val data = call.arguments<String>()!!
            Service.invokeAction(data) {
                result.success(it)
            }
        }
    }

    private fun handleShutdown(result: MethodChannel.Result) {
        Service.unbind()
        result.success(true)
    }

    private fun handleStart(call: MethodCall, result: MethodChannel.Result) {
        State.handleStartService(call.argument<Number>("operationId")?.toLong()) { outcome ->
            result.success(outcome.isSuccess && (outcome.getOrNull() ?: 0L) > 0L)
        }
    }

    private fun handleStop(result: MethodChannel.Result) {
        State.handleStopService { outcome ->
            result.success(outcome.isSuccess && outcome.getOrNull() == 0L)
        }
    }

    val semaphore = Semaphore(10)

    fun handleSendEvent(value: String?) {
        launch(Dispatchers.Main) {
            semaphore.withPermit {
                flutterMethodChannel.invokeMethod("event", value)
            }
        }
    }

    fun handleConnectionStage(stage: String, operationId: Long?) {
        flutterMethodChannel.invokeMethod("connectionStage", mapOf("stage" to stage, "operationId" to operationId))
    }

    private fun onServiceDisconnected(message: String) {
        State.runStateFlow.tryEmit(RunState.STOP)
        flutterMethodChannel.invokeMethodOnMainThread<Any>("crash", message)
    }

    private fun handleSyncState(call: MethodCall, result: MethodChannel.Result) {
        val data = call.arguments<String>()!!
        State.sharedState = Gson().fromJson(data, SharedState::class.java)
        launch {
            State.syncState()
            result.success("")
        }
    }


    fun handleInit(result: MethodChannel.Result) {
        Service.bind()
        launch {
            val listener: (String?) -> Unit = { handleSendEvent(it) }
            val first = Service.setEventListener(listener)
            // A slow remote process can finish binding after the first wait.
            // Reuse that binding and leave room for sync within Dart's 30 s.
            val registration = if (first.exceptionOrNull() is TimeoutCancellationException &&
                State.flutterEngine != null) {
                Service.setEventListener(timeoutMillis = 7_000L, cb = listener)
            } else {
                first
            }
            registration.onSuccess {
                result.success("")
            }.onFailure {
                // A null result is interpreted as success by the Dart channel.
                result.success(it.message?.takeIf { text -> text.isNotBlank() }
                    ?: it.javaClass.simpleName)
            }
        }
        Service.onServiceDisconnected = ::onServiceDisconnected
    }

    private fun handleGetRunTime(result: MethodChannel.Result) {
        launch {
            runCatching {
                withTimeout(7000) { State.handleSyncState() }
                State.runTime
            }.onSuccess { result.success(it) }
             .onFailure { result.error("state_unavailable", it.message, null) }
        }
    }
}