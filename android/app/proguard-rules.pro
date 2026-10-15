# Gson reads these models through reflection across the Dart/native boundary.
# Preserve fields and constructors: R8 otherwise removes vpnOptions from
# SharedState and the VPN permission flow returns before requesting consent.
-keep class com.jichanglianmeng.app.models.SharedState { *; }
-keep class com.jichanglianmeng.app.models.SetupParams { *; }
-keep class com.jichanglianmeng.app.models.Package { *; }
-keep class com.jichanglianmeng.app.service.models.VpnOptions { *; }
-keep class com.jichanglianmeng.app.service.models.AccessControlProps { *; }
-keep class com.jichanglianmeng.app.service.models.NotificationParams { *; }
-keep class com.jichanglianmeng.app.service.models.Traffic { *; }
