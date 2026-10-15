package com.jichanglianmeng.app.service

import android.app.Service
import android.content.Intent
import android.os.Binder
import android.os.IBinder
import com.jichanglianmeng.app.core.Core
import com.jichanglianmeng.app.service.modules.NetworkObserveModule
import com.jichanglianmeng.app.service.modules.NotificationModule
import com.jichanglianmeng.app.service.modules.SuspendModule
import com.jichanglianmeng.app.service.modules.moduleLoader
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers

class CommonService : Service(), IBaseService,
    CoroutineScope by CoroutineScope(Dispatchers.Default) {

    private val self: CommonService
        get() = this

    private val loader = moduleLoader {
        install(NetworkObserveModule(self))
        install(NotificationModule(self))
        install(SuspendModule(self))
    }

    override fun onCreate() {
        super.onCreate()
        handleCreate()
    }

    override fun onDestroy() {
        handleDestroy()
        super.onDestroy()
    }

    override fun onLowMemory() {
        Core.forceGC()
        super.onLowMemory()
    }

    private val binder = LocalBinder()

    inner class LocalBinder : Binder() {
        fun getService(): CommonService = this@CommonService
    }

    override fun onBind(intent: Intent): IBinder {
        return binder
    }

    override fun start() {
        try {
            loader.load()
        } catch (error: Exception) {
            stop()
            throw error
        }
    }

    override fun stop() {
        loader.cancel()
        stopSelf()
    }
}