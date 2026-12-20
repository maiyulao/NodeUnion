# NodeUnion 0.2.2 品牌与玻璃视觉改造验收

> 本文保留上一轮品牌改造的历史验收与校验值。最新模式、节点与侧栏改造及当前产物校验值见 [最新验收记录](simple-client-acceptance.md)。

日期：2026-10-15。版本：`0.2.2+202610150`。这是本地实现及验收记录，未发布到商店。

## 实现范围

- 固定 `liquid_glass_widgets 1.13.0`，Flutter 最低 3.41.0。启动初始化有超时及普通组件回退，渲染错误回退时保留页面状态。默认 standard，禁止自动升至 premium；轻量模式使用低成本实色表面。持续帧延迟触发本次会话自动降级；高对比度和减少动画设置也采用简化控件。
- 统一页面框架、手机底部导航、桌面侧栏、连接按钮、模式切换、搜索、开关、对话框及面板。滚动内容保持清晰表面，WebView 与玻璃背景分开。流量刷新局限于局部组件。
- 五项导航：连接、节点、订阅、有效配置的服务名称、设置。原网页和导入功能保留；Linux 使用外部浏览器。修复缓存服务页在切离后仍将连接操作标为繁忙的问题。
- 保留蓝色锁主图标，重新生成各平台主图标、Android 通知与电视横幅、三状态托盘和 macOS 单色模板，移除旧头像、定制字体及宣传文案。开源来源和 GPL 原文集中于许可入口。
- 自有运行组件改为 NodeUnionCore / NodeUnionHelperService；Linux 主程序改为 NodeUnion。包标识、Windows 主程序名、签名体系和已有数据位置保留升级兼容。
- 集中管理旧协议、锁和服务名称；双锁阻止新旧实例并行，Linux 首次复制旧首选项而不覆盖新数据。Windows 服务安装、启动及内核哈希验证成功后才清理属于当前目录的旧服务；失败恢复旧服务，不操作其他软件服务。
- `setup.dart` 保留自动读取 `env.json`；APK、AAB 同用版本码 202610150。通过 Flutter 的 force-version-code-ignoring-abi 属性关闭拆分偏移。打包器依据本次 Gradle 元数据收集产物，避免旧 ABI 缓存混入新版本。
- macOS 最低系统版本保持 12.0。

## 自动化与人工证据

- 应用回归：`flutter test --no-pub test/widget_test.dart`，24 项通过；覆盖导入规范化、敏感信息隐藏、订阅解析、启动异常、广告门禁、双锁、旧偏好迁移、服务归属、玻璃回退保留输入和持续卡顿降级。
- 打包回归：独立临时 Dart 测试环境运行当前源码中的 `android_output_metadata_test.dart`，1 项通过。仓库打包工具原有开发依赖的旧 frontend_server_client 无法直接在当前 Dart 下运行；临时测试环境使用当前 test 包，不改变项目生产依赖。
- Flutter 分析无编译错误；仓库仍存在 JsonKey 注解警告和风格提示，不能称为全仓零告警。
- `python3 tools/audit_brand.py` 检查自有运行源码及平台配置。允许命中仅为许可登记、旧协议、旧锁/服务映射和受限卸载兼容。第三方源码、版权原文、历史文档及包身份不做机械改写。
- Android：旧签名安装包覆盖升级、两份订阅与自选主题保留；390 与 320 宽度、深浅主题、VPN 授权取消、重试授权、真实 tun0 建立及断开已在模拟器操作。使用同一发行证书签署 Profile 测试包，避免签名不同导致卸载数据。
- macOS：隔离的临时测试实例验证五项导航、常用设置、主题及二维码图片导入，成功下载并显示本地测试订阅。主机已有其他代理，因此没有修改主机系统代理或 TUN。

- 最终 AAB：bundletool validate / get-device-spec / build-apks / install-apks 均通过，版本码 202610150。三个 ABI 的 libclash.so 与本次构建的 stripped_native_libs 一致；含 5 个玻璃 Shader。旧头像和自定义图标字体不在包内，旧品牌命名资源路径仅保留 GPL 许可证。
- 最终 APK 覆盖安装到 AAB 分包版本成功；仍为 202610150，原订阅和主题保留；APK 再次连接建立 tun0 并计时，随后正常断开。
- 最终 AAB 再次触发 Android 系统 VPN 授权，取消后显示 Connection failed 且不计时；重试授权成功并建立 tun0；停止后移除接口。
- 最终 AAB 运行：服务网页返回后连接按钮正常；真实 tun0 建立后显示 Connected 并计时。300 节点配置导入、滚动及选择 Load 009 成功；保持连接切回原订阅后节点列表和生效节点恢复为原订阅的 Hong Kong 01，没有混入 Load 节点。
- macOS 最终产物：codesign --verify --deep --strict 通过，DMG hdiutil verify 通过；包内 NodeUnionCore Socket 检查 getIsInit false → initClash true → getIsInit true → shutdown true 通过。
- Windows 安装前停止进程放在 PrepareToInstall，使用用户最终选择的安装目录限制进程范围。事件用法依据 [Inno Setup 官方说明](https://jrsoftware.org/ishelp/topic_scriptevents.htm)；尚未在 Windows 编译运行。

## 性能测量与边界

Profile 采集 FrameTiming，发布构建不启用诊断采集。macOS 预热后的采样批次 raster p95 约 1.3–5.8 ms，启动仍有预热长帧。Android SwiftShader 软件模拟器出现持续长帧，自动轻量降级已观察到，降级后部分采样 raster p95 仍约 46.6–100.4 ms。模拟器负载及同时构建影响结果；300 节点操作期间与构建并行的一批采样 raster p95 达 287.7 ms、最大帧 5.32 s。没有可归因的、受控的改造前后对照，不宣称性能全面通过。

## 发布产物与未验收项

产物：

| 文件 | 内容 |
| --- | --- |
| `dist/NodeUnion-0.2.2-android-arm64-v8a.apk` | ARM64 发行签名 APK，版本码 202610150 |
| `dist/NodeUnion-0.2.2-android.aab` | ARMv7、ARM64、x86_64，版本码 202610150；已生成并安装设备分包 |
| `dist/NodeUnion-0.2.2-macos-arm64.dmg` | macOS 应用安装镜像，最低 12.0 |

APK apksigner 校验通过（v2），旧包覆盖升级及现有签名兼容已测试。macOS 当前为 ad hoc 签名，仅通过完整性与镜像校验，未使用 Developer ID 签名、未公证，不能视为 Gatekeeper 对外分发验收通过。

Windows、Linux 缺少原生运行环境，安装、服务迁移、提权、系统代理、TUN、托盘及升级均待目标系统验收。Android 实机性能、物理摄像头扫码、Google Play 内部测试和 macOS 系统代理/TUN、Intel 机器运行也未验收。包构建及平台声明不能代替这些运行验收。

## 产物 SHA-256

```
47bf883db236bcceaa77b7cbca5ff0ada6084f6eeb989c8bbd1fb25913d2139f  NodeUnion-0.2.2-android-arm64-v8a.apk
f903201f93557fc7686123db347c5c4c721f138ff1c0ad978a0794cf60bf4e7f  NodeUnion-0.2.2-android.aab
91071fa7302bca5bc02356edcb1b4fe8b011ade570ba5bc2ef663509e081dc66  NodeUnion-0.2.2-macos-arm64.dmg
```
