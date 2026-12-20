export const cases = {
  git: {
    slug: "git-proxy-reset",
    platform: "desktop",
    next: ["port", "tun"],
    sample:
      "git config --show-origin --show-scope --get-all http.proxy\ngit -c http.proxy= ls-remote origin HEAD",
    ref: "https://git-scm.com/docs/git-config",
  },
  wsl: {
    slug: "wsl-windows-proxy",
    platform: "windows",
    next: ["lan", "port"],
    sample: "wsl.exe -l -v\nip route show default",
    ref: "https://learn.microsoft.com/en-us/windows/wsl/networking",
  },
  docker: {
    slug: "docker-pull-proxy",
    platform: "desktop",
    next: ["wsl", "tun"],
    sample: "docker context show\ndocker version\ndocker pull hello-world",
    ref: "https://docs.docker.com/engine/daemon/proxy/",
  },
  port: {
    slug: "windows-port-in-use",
    platform: "windows",
    next: ["core", "offline"],
    sample:
      "Get-NetTCPConnection -LocalPort 7890 -State Listen\nGet-Process -Id 1234\nnetsh interface ipv4 show excludedportrange protocol=tcp",
    ref: "https://learn.microsoft.com/en-us/powershell/module/nettcpip/get-nettcpconnection",
  },
  fuse: {
    slug: "appimage-fuse",
    platform: "linux",
    next: ["startup", "logs"],
    sample:
      "uname -m\ncat /etc/os-release\napt-cache policy libfuse2 libfuse2t64",
    ref: "https://docs.appimage.org/user-guide/troubleshooting/fuse.html",
  },
  abi: {
    slug: "android-apk-incompatible",
    platform: "android",
    next: ["gallery", "permission"],
    sample:
      "adb shell getprop ro.product.cpu.abilist\narm64-v8a,armeabi-v7a → arm64-v8a\nx86_64 → x86_64",
    ref: "https://developer.android.com/ndk/guides/abis",
  },
  npm: {
    slug: "npm-proxy-refused",
    platform: "desktop",
    next: ["git", "port"],
    sample:
      "npm config get https-proxy\nnpm config get proxy\nnpm config get registry\nnpm ping",
    ref: "https://docs.npmjs.com/cli/v11/configuring-npm/npmrc/",
  },
  pip: {
    slug: "pip-proxy-error",
    platform: "desktop",
    next: ["port", "git"],
    sample:
      "python -m pip --version\npython -m pip config debug\npython -m pip index versions pip",
    ref: "https://pip.pypa.io/en/stable/topics/configuration/",
  },
  vscode: {
    slug: "vscode-extension-proxy",
    platform: "desktop",
    next: ["wsl", "git"],
    sample:
      "Marketplace → *.vsassets.io\nLocal ↔ Remote SSH / WSL\nHelp → Toggle Developer Tools → Network",
    ref: "https://code.visualstudio.com/docs/setup/network",
  },
  firefox: {
    slug: "firefox-proxy-settings",
    platform: "desktop",
    next: ["tun", "dns"],
    sample: "System ↔ Manual ↔ PAC\nSOCKS v5 · 127.0.0.1 · 7890",
    ref: "https://support.mozilla.org/en-US/kb/connection-settings-firefox",
  },
  telegram: {
    slug: "telegram-desktop-socks5",
    platform: "desktop",
    next: ["port", "tun"],
    sample: "SOCKS5\nServer · 127.0.0.1\nPort · 7890",
    ref: "https://core.telegram.org/proxy",
  },
};
export const lessons = {
  en: {
    git: {
      title: "Git still uses a proxy after unset",
      summary:
        "A clone works in a new folder but fetch still calls port 7890 in one repository. Find the setting that wins.",
      menu: "Git · HTTPS → http.proxy → origin",
      steps: [
        "In the affected folder check git remote -v privately. The example assumes an HTTPS origin. SSH has a separate transport.",
        "Run the first command. A local entry survives a global unset. Also inspect remote.origin.proxy, URL-specific http settings and proxy environment variables. Keep credentials private.",
        "If direct access is allowed, run the second command for a single read without the generic proxy. Specific overrides can still apply.",
      ],
      verify:
        "A HEAD hash instead of connection refused points to proxy configuration. An authentication prompt means you reached a different stage.",
      undo: "The override expires immediately. Back up the relevant config before removing only the obsolete entry at its reported scope.",
    },
    wsl: {
      title: "WSL 2 cannot reach the Windows localhost proxy",
      summary:
        "A localhost proxy warning at startup can mean the two loopback addresses refer to different machines.",
      menu: "WSL 2 → Windows → NodeUnion",
      steps: [
        "Check the distribution version in PowerShell. Review networkingMode in .wslconfig. Mirrored networking requires supported WSL and Windows 11 22H2 or newer.",
        "Mirrored mode → try 127.0.0.1 and the actual mixed port. NAT → run the second command in Linux and check the gateway after via against the host address.",
        "For NAT use a host listener only on a trusted network with access limited to WSL. Do not expose it on public Wi-Fi. Compare the same URL in both shells.",
      ],
      verify:
        "If Windows succeeds and Linux gets refused, check listener binding before DNS. A startup warning alone is not a failed request.",
      undo: "Remove temporary proxy variables and restore LAN access and firewall settings.",
    },
    docker: {
      title: "Docker pull times out but the browser works",
      summary:
        "Identify who downloads the layer before changing the proxy inside a container.",
      menu: "Docker CLI → context → daemon",
      steps: [
        "Check the context and Server output. A remote daemon sees its own machine at localhost, not your laptop.",
        "For Desktop check its proxy settings. For standalone Engine inspect the daemon proxy on its host. A shell variable alone may not reach it.",
        "Pull the small public image if allowed. Compare a pull with a build step and an existing container request separately.",
      ],
      verify:
        "A successful pull followed by a failed RUN step points to the build environment. A 429 response points to a rate limit.",
      undo: "Keep the original configuration. Restore it in the same layer and coordinate daemon restarts with running workloads.",
    },
    port: {
      title: "Windows says port 7890 is already in use",
      summary:
        "Distinguish a listener conflict from a reserved range or a refused client request.",
      menu: "Windows → TCP → PID",
      steps: [
        "In PowerShell replace 7890 with your port. Look at LocalAddress and OwningProcess, not a remote endpoint.",
        "Replace 1234 with that PID. Check for another copy of the app. Never terminate an unfamiliar process just to free a port.",
        "If binding is denied without a listener, inspect excluded ranges. Choose a free mixed port distinct from other configured ports.",
      ],
      verify:
        "A new listener owned by the expected process plus a successful request confirms the change. Refusal alone does not prove a conflict.",
      undo: "Update terminal, browser and LAN clients together. Revert all when the original port is free.",
    },
    fuse: {
      title: "Ubuntu AppImage fails with libfuse.so.2 missing",
      summary:
        "A permission error and a missing FUSE library occur at different stages of startup.",
      menu: "Ubuntu → AppImage → FUSE",
      steps: [
        "Check for x86_64 and your Ubuntu version. The current Linux build targets x64. Verify the download before granting execute permission.",
        "For Permission denied check file permissions and mount policy. For libfuse.so.2 inspect package candidates using the last command.",
        "Ubuntu 22.04 typically uses libfuse2, 24.04 uses libfuse2t64. Use the distribution package manager or choose the official DEB. Do not remove FUSE 3.",
      ],
      verify:
        "Launch from a terminal. If the library error disappears but a window still does not open, record the next error separately.",
      undo: "Undo file permission changes if needed. Leave shared system libraries in place.",
    },
    abi: {
      title: "Which APK fits my Android device? ARM64, ARMv7 or x86_64",
      summary:
        "The chip may be 64-bit while Android only runs 32-bit apps. Use the OS ABI list.",
      menu: "Android → ABI → APK",
      steps: [
        "Look for supported ABIs in your device specifications. If you already use authorized ADB, read the list with the example command.",
        "Pick the first listed ABI with a matching download. For armeabi-v7a alone use ARMv7. If none match, stop.",
        "Compare the file hash. If updating an existing install, check version and signing source before changing anything.",
      ],
      verify:
        "INSTALL_FAILED_NO_MATCHING_ABIS points to architecture. UPDATE_INCOMPATIBLE calls for checking the installed package and signer.",
      undo: "Keep the current app and its data. Discard the wrong APK. Never uninstall just to test a guess.",
    },
    npm: {
      title: "npm install fails with ECONNREFUSED 127.0.0.1",
      summary:
        "Compare npm inside and outside the project before deleting user settings.",
      menu: "npm → .npmrc → registry",
      steps: [
        "Run the first three checks in both folders. Keep proxy credentials private. Never share .npmrc tokens.",
        "If only the project points at an old port, inspect its .npmrc. Otherwise check user config, npm_config_proxy and HTTPS_PROXY.",
        "Back up the affected file. Correct just the stale endpoint, then ping the configured registry without installing packages.",
      ],
      verify:
        "PONG confirms a registry response, not every package download. A 401 points to authentication.",
      undo: "Restore the saved entry if needed. Keep the project registry and tokens unchanged.",
    },
    pip: {
      title: "pip ProxyError inside a Python virtual environment",
      summary:
        "A working system Python does not rule out an old proxy in the active environment.",
      menu: "Python → venv → pip",
      steps: [
        "Activate the environment. Check that the first command points inside it. Use python3 if that is your interpreter.",
        "Inspect debug output locally for site config, PIP_PROXY and index URLs. Redact credentials. Also check HTTPS_PROXY.",
        "Correct the stale port at the identified source and query versions on your approved index. Leave TLS verification enabled.",
      ],
      verify:
        "A version list confirms index access. CERTIFICATE_VERIFY_FAILED needs a trust-chain check, not more port changes.",
      undo: "Restore the previous value or close the temporary shell. Do not overwrite other environments.",
    },
    vscode: {
      title: "VS Code can search extensions but cannot download them",
      summary:
        "Search metadata and the extension archive can come from different hosts.",
      menu: "VS Code → Extensions → Output",
      steps: [
        "Note the extension ID and target. Compare the same extension in a local window and the remote workspace.",
        "Inspect the failed host and status in Network or Output. Keep signed URLs private. A working integrated terminal only tests its own environment.",
        "Check system proxy for the local window. For a remote-only failure confirm which host downloads the archive before changing its settings.",
      ],
      verify:
        "A working search and a failed asset request narrow the problem to the download path. Check policy for 403.",
      undo: "Undo temporary workspace settings. Keep certificate checks on and remove only the test extension if installed.",
    },
    firefox: {
      title: "Firefox ignores the system proxy",
      summary:
        "Firefox can use a manual proxy, an automatic script or a separate exception list.",
      menu: "Firefox → Settings → Network Settings",
      steps: [
        "Open Settings and search for proxy. Note the selected mode, exceptions and any extension controlling it.",
        "Compare the same address using system settings and the original mode. Leave managed settings intact.",
        "For an isolated test use SOCKS v5 on the same machine with the actual mixed port. Check whether the host is excluded.",
      ],
      verify:
        "If only system mode works, inspect the saved manual port or PAC result. A single failing domain may be an exception.",
      undo: "Restore the original mode and exclusions, then reload the page.",
    },
    telegram: {
      title: "Set up a local SOCKS5 proxy in Telegram Desktop",
      summary:
        "Use the mixed port on the same computer. A phone has a different loopback address.",
      menu: "Telegram Desktop → Advanced → Connection Type",
      steps: [
        "Connect NodeUnion first. Note its mixed port and the original Telegram connection type under Settings → Advanced.",
        "Add SOCKS5, not MTProto. Enter the bare server address and your port separately. Use credentials only if the listener requires them.",
        "Check the proxy status and refresh a channel. Compare with the matching connection in NodeUnion.",
      ],
      verify:
        "If the listener stops, a fixed local proxy can leave Telegram connecting. Check that both apps are running.",
      undo: "Restore the previous connection type before closing NodeUnion.",
    },
  },
  "zh-CN": {
    git: {
      title: "Git 取消代理后仍然连接旧端口",
      summary:
        "新目录能正常克隆，旧仓库却一直访问 7890。先找出覆盖全局配置的那一项。",
      menu: "Git · HTTPS → http.proxy → origin",
      steps: [
        "进入出错仓库，在本机用 git remote -v 核对地址。示例针对 HTTPS 的 origin，SSH 不使用同一套设置。",
        "运行第一条命令。全局取消后，local 行依然有效。再看 remote.origin.proxy、按网址设置的代理和环境变量。输出可能含凭据，不要外发。",
        "允许直连时，用第二条命令临时清空通用代理，只读取一次远端 HEAD。专用设置仍可能优先。",
      ],
      verify:
        "拒绝连接变成 HEAD 哈希，优先排查代理配置。出现身份验证提示说明已进入其他阶段。",
      undo: "单次设置自动失效。先备份对应配置文件，仅在查出的作用域删除过期项。",
    },
    wsl: {
      title: "WSL2 提示检测到 localhost 代理但未镜像",
      summary:
        "Windows 可以联网，子系统里的 127.0.0.1 却可能指向另一台逻辑主机。",
      menu: "WSL 2 → Windows → NodeUnion",
      steps: [
        "用 PowerShell 第一条命令核实发行版使用 WSL 2，再看 .wslconfig 的 networkingMode。镜像模式要求受支持的 WSL 与 Windows 11 22H2 或更高版本。",
        "镜像模式 → 测试 127.0.0.1 和实际混合端口。NAT → 在 Linux 运行第二条命令，核实 via 后的网关是否为宿主地址。",
        "NAT 下仅在可信网络使用宿主监听，并把访问范围限制到 WSL。公共网络不要开放端口。在两端请求相同网址。",
      ],
      verify:
        "Windows 成功而子系统拒绝连接，先查监听地址。仅凭启动警告无法判断请求失败。",
      undo: "撤销临时环境变量，恢复原来的局域网访问和防火墙设置。",
    },
    docker: {
      title: "浏览器正常，docker pull 却超时",
      summary:
        "镜像拉取、构建中的 RUN 和容器内访问可能由三个环境发出。先定位下载者。",
      menu: "Docker CLI → context → daemon",
      steps: [
        "看当前 context 和 version 中的 Server。远程守护进程的 localhost 指向远程机器。",
        "Docker Desktop 查自身代理设置，独立 Engine 查守护进程所在主机的代理。当前终端变量不一定传给守护进程。",
        "允许下载时拉取示例小镜像。把拉取、构建步骤和已运行容器的请求分开对照。",
      ],
      verify: "拉取成功但 RUN 失败，重点查构建环境。收到 429 时先看限流。",
      undo: "记录原配置，在同一层恢复。重启守护进程前先确认运行中任务可中断。",
    },
    port: {
      title: "Windows 提示 7890 端口已被占用",
      summary:
        "区分已有监听、系统保留端口和客户端连接被拒绝，避免误关其他程序。",
      menu: "Windows → TCP → PID",
      steps: [
        "在 PowerShell 将 7890 换成实际端口，查看 LocalAddress 和 OwningProcess，别把远端端口当成本机监听。",
        "第二条中的 1234 换成查出的 PID。检查是否已有另一份客户端运行，不要强制结束陌生进程。",
        "无监听但绑定被拒绝时，用第三条查看系统排除范围。选择空闲且不与其他配置冲突的混合端口。",
      ],
      verify:
        "新监听属于预期进程且请求成功，才算切换完成。仅凭连接被拒绝并不能判定端口被占。",
      undo: "同步更新终端、浏览器和局域网设备。原端口空闲后可一起改回。",
    },
    fuse: {
      title: "Ubuntu 打不开 AppImage，缺少 libfuse.so.2",
      summary: "执行权限不足和缺少 FUSE 库发生在不同阶段，先根据终端报错分流。",
      menu: "Ubuntu → AppImage → FUSE",
      steps: [
        "核实 uname 输出为 x86_64 并确认 Ubuntu 版本。当前 Linux 包适用于 x64，核对来源后再允许执行。",
        "Permission denied 先查文件权限与挂载策略。若缺少 libfuse.so.2，用最后一条查看可用包。",
        "Ubuntu 22.04 通常使用 libfuse2，24.04 使用 libfuse2t64。通过系统包管理器安装对应库，或改用官方 DEB。保留 FUSE 3。",
      ],
      verify: "在终端启动。缺库提示消失却没有窗口时，单独记录下一条错误。",
      undo: "可撤销文件执行权限，保留系统共享库。",
    },
    abi: {
      title: "Android 提示 APK 不兼容，arm64-v8a 和 v7a 怎么选",
      summary:
        "64 位芯片也可能运行只支持 32 位应用的系统。以 Android 实际支持的 ABI 为准。",
      menu: "Android → ABI → APK",
      steps: [
        "先查设备规格中的系统 ABI。已经使用授权 ADB 时，可用示例命令查看系统列表。",
        "按列表顺序选第一个有对应下载的架构。只有 armeabi-v7a 时选 ARMv7。没有匹配项就停止。",
        "校验下载摘要。覆盖安装前先核实版本和签名来源，避免误删已有数据。",
      ],
      verify:
        "NO_MATCHING_ABIS 指向架构问题，UPDATE_INCOMPATIBLE 则应核对已有包和签名。",
      undo: "保留原应用和数据，删除下载错误的 APK。不要为了试错卸载应用。",
    },
    npm: {
      title: "npm install 报 ECONNREFUSED 127.0.0.1",
      summary: "先对比项目内外的 npm 设置，定位是项目覆盖还是全局遗留。",
      menu: "npm → .npmrc → registry",
      steps: [
        "在项目目录和空目录分别执行前三条。代理值可能含密码，不要分享 .npmrc 令牌。",
        "只有项目指向旧端口时检查项目 .npmrc。两处相同再看用户配置、npm_config_proxy 和 HTTPS_PROXY。",
        "备份后只改过期地址，用 npm ping 测试当前仓库，无需安装依赖。",
      ],
      verify: "PONG 表示仓库有回应，不能证明所有包可下载。401 需核对认证。",
      undo: "必要时恢复备份项，保留原 registry 和令牌。",
    },
    pip: {
      title: "Python 虚拟环境里 pip 报 ProxyError",
      summary: "系统 Python 正常，虚拟环境可能仍保留旧的代理端口。",
      menu: "Python → venv → pip",
      steps: [
        "激活环境，用第一条确认 pip 路径位于其中。解释器为 python3 时相应替换。",
        "在本机查看 debug 输出中的 site 配置、PIP_PROXY 和索引地址，再看 HTTPS_PROXY。输出可能含凭据。",
        "修正找到的旧端口，在获准使用的索引查询可用版本，保持 TLS 验证开启。",
      ],
      verify:
        "列出版本说明索引可达。若是 CERTIFICATE_VERIFY_FAILED，应核查证书信任链。",
      undo: "恢复原值或关闭临时终端，不要覆盖其他虚拟环境。",
    },
    vscode: {
      title: "VS Code 能搜索扩展却下载失败",
      summary:
        "搜索结果和扩展文件可能来自不同主机。先辨认请求来自本机还是远程窗口。",
      menu: "VS Code → Extensions → Output",
      steps: [
        "记录扩展 ID 和安装目标，在本地窗口和远程工作区对比同一个扩展。",
        "在网络面板或输出中看失败主机和状态码，不要转发带签名的网址。集成终端能联网只说明终端环境正常。",
        "本地窗口先查系统代理。只有远程失败时，先确认实际下载文件的主机，再查该端设置。",
      ],
      verify: "搜索正常但资源请求失败，可缩小到下载链路。403 先确认访问策略。",
      undo: "撤销临时工作区设置，保留证书校验，仅移除本次测试安装的扩展。",
    },
    firefox: {
      title: "Firefox 为什么没有跟随系统代理",
      summary: "浏览器可能使用手动代理、自动脚本或独立例外列表。",
      menu: "Firefox → Settings → Network Settings",
      steps: [
        "在设置中搜索代理，记录当前模式、例外和接管配置的扩展。",
        "用同一网址对比系统代理和原模式。受管理的设置保持不变。",
        "需要单独测试时，在同机用 SOCKS v5 和实际混合端口，确认目标不在例外列表。",
      ],
      verify:
        "仅系统模式可用时查旧端口或 PAC 返回结果。只有个别域名异常时先看例外。",
      undo: "恢复原模式与例外列表，再刷新页面。",
    },
    telegram: {
      title: "Telegram Desktop 本地 SOCKS5 代理怎么填",
      summary:
        "同一台电脑上的 Telegram 可使用混合端口。手机里的 127.0.0.1 指向手机自己。",
      menu: "Telegram Desktop → Advanced → Connection Type",
      steps: [
        "先连接 NodeUnion，记下实际混合端口，再记下 Telegram 设置 → 高级 → 连接类型的原值。",
        "添加 SOCKS5，别选 MTProto。服务器栏只填地址，不带协议，端口单独填写。仅在本地监听要求认证时填凭据。",
        "查看代理状态并刷新频道，对照 NodeUnion 中的新连接。",
      ],
      verify:
        "固定本机代理后，若监听停止，Telegram 可能一直连接中。确认两个程序都在运行。",
      undo: "退出 NodeUnion 前，先将 Telegram 恢复为原连接类型。",
    },
  },
  ja: {
    git: {
      title: "Git のプロキシを解除しても古いポートに接続する",
      summary:
        "新規 clone は成功するのに特定のリポジトリだけ 7890 に接続する場合の調べ方です。",
      menu: "Git · HTTPS → http.proxy → origin",
      steps: [
        "対象のフォルダで git remote -v を手元で確認します。例は HTTPS の origin 用です。SSH は別の設定です。",
        "最初のコマンドで local 行を探します。global を消しても残ります。remote.origin.proxy、URL 別の設定、環境変数も確認し、認証情報は共有しません。",
        "直接接続が許可されていれば、次のコマンドで汎用プロキシを一度だけ空にして HEAD を読みます。個別設定が優先される場合があります。",
      ],
      verify:
        "接続拒否が HEAD のハッシュに変われば設定を見直します。認証要求は別の段階です。",
      undo: "一時設定は自動で消えます。該当ファイルを保存してから古い項目だけを元のスコープで削除します。",
    },
    wsl: {
      title: "WSL 2 から Windows の localhost プロキシに届かない",
      summary:
        "起動時の警告が出たら、両環境のループバックが同じ場所を指すか確認します。",
      menu: "WSL 2 → Windows → NodeUnion",
      steps: [
        "PowerShell で最初のコマンドを実行し、.wslconfig の networkingMode を確認。ミラーには対応する WSL と Windows 11 22H2 以降が必要です。",
        "ミラーなら 127.0.0.1 と混合ポートを試します。NAT なら Linux で次のコマンドを実行し via の直後がホストか確認します。",
        "NAT でホストに接続する場合は信頼できる環境で WSL だけに接続を制限します。公共回線では開放せず、双方で同じ URL を試します。",
      ],
      verify:
        "Windows だけ成功して Linux が接続拒否なら待受アドレスを確認。警告だけで失敗とは判断できません。",
      undo: "一時的な変数と LAN 許可、ファイアウォール設定を元に戻します。",
    },
    docker: {
      title: "ブラウザは動くのに docker pull がタイムアウトする",
      summary: "イメージ取得、ビルドの RUN、コンテナ内部の通信を切り分けます。",
      menu: "Docker CLI → context → daemon",
      steps: [
        "context と Server 欄を確認。リモートのデーモンから見た localhost はリモート側です。",
        "Desktop は専用のプロキシ設定、単体 Engine はホストのデーモン設定を確認します。シェル変数が渡るとは限りません。",
        "許可されていれば小さな公開イメージを取得し、ビルド中と稼働中の通信を個別に比較します。",
      ],
      verify:
        "取得成功後に RUN が失敗するならビルド環境を確認。429 はレート制限の手掛かりです。",
      undo: "元の設定を同じ場所で復元します。再起動前に稼働中の処理への影響を確認してください。",
    },
    port: {
      title: "Windows でポート 7890 が使用中と表示される",
      summary: "待受の競合、予約範囲、クライアントの接続拒否を見分けます。",
      menu: "Windows → TCP → PID",
      steps: [
        "PowerShell で 7890 を実際の値に替え、LocalAddress と OwningProcess を確認。接続先のポートと区別します。",
        "1234 をその PID に替え、二重起動を確認します。不明なプロセスを強制終了しないでください。",
        "待受がなくバインド拒否なら除外範囲を確認し、他の設定と重ならない空きポートを選びます。",
      ],
      verify:
        "想定したプロセスの待受と通信成功を両方確認します。接続拒否だけでは競合と断定できません。",
      undo: "端末、ブラウザ、LAN 機器をまとめて変更し、元のポートが空いたら戻せます。",
    },
    fuse: {
      title: "Ubuntu の AppImage で libfuse.so.2 が見つからない",
      summary: "実行権限の問題と FUSE ライブラリ不足を起動段階で分けます。",
      menu: "Ubuntu → AppImage → FUSE",
      steps: [
        "x86_64 と Ubuntu のバージョンを確認します。配布中の Linux 版は x64 用です。入手元を確認してから実行を許可します。",
        "Permission denied なら権限とマウント設定、libfuse.so.2 なら最後のコマンドで候補を確認します。",
        "通常 22.04 は libfuse2、24.04 は libfuse2t64 です。配布元のパッケージ管理か公式 DEB を使い、FUSE 3 は残します。",
      ],
      verify:
        "端末から起動し、ライブラリのエラーが消えても開かない場合は次のエラーを記録します。",
      undo: "必要なら実行権限を戻し、共有ライブラリは残します。",
    },
    abi: {
      title: "Android の APK は arm64-v8a と v7a のどちらを選ぶ？",
      summary:
        "64 ビット CPU でも OS が 32 ビットアプリだけに対応する場合があります。",
      menu: "Android → ABI → APK",
      steps: [
        "端末の仕様で対応 ABI を確認。認証済みの ADB 環境があれば例のコマンドを使えます。",
        "リストの先頭から配布中の ABI を選びます。armeabi-v7a だけなら ARMv7 です。一致しなければ中止します。",
        "ハッシュを照合します。上書き時は既存版と署名元も確認します。",
      ],
      verify:
        "NO_MATCHING_ABIS は構成の不一致、UPDATE_INCOMPATIBLE は既存パッケージや署名の確認が必要です。",
      undo: "既存のアプリとデータを残し、誤って取得した APK だけを削除します。",
    },
    npm: {
      title: "npm install が 127.0.0.1 への接続を拒否される",
      summary: "ECONNREFUSED が特定のプロジェクトだけで起きるか調べます。",
      menu: "npm → .npmrc → registry",
      steps: [
        "プロジェクトと空のフォルダで最初の 3 行を比較。パスワードや .npmrc のトークンは公開しません。",
        "一方だけ古いポートならプロジェクトの .npmrc、両方ならユーザー設定、npm_config_proxy、HTTPS_PROXY を確認します。",
        "保存後に古い値だけ直し、インストールせず npm ping を実行します。",
      ],
      verify:
        "PONG はレジストリの応答です。全パッケージの取得は保証しません。401 なら認証を確認します。",
      undo: "必要なら保存した値に戻し、元の registry とトークンは維持します。",
    },
    pip: {
      title: "Python 仮想環境だけ pip が ProxyError になる",
      summary: "システム側で動いても仮想環境に古いポートが残ることがあります。",
      menu: "Python → venv → pip",
      steps: [
        "環境を有効化し、最初のコマンドで pip の場所を確認します。必要なら python3 に替えます。",
        "debug の site 設定、PIP_PROXY、インデックス、HTTPS_PROXY を手元で確認。認証情報は共有しません。",
        "古いポートだけ直し、許可されたインデックスでバージョンを照会します。TLS 検証は維持します。",
      ],
      verify:
        "一覧が出れば接続できています。CERTIFICATE_VERIFY_FAILED なら証明書の信頼関係を確認します。",
      undo: "元の値に戻すか一時シェルを閉じます。他の環境は変えません。",
    },
    vscode: {
      title: "VS Code で拡張機能は検索できるのに取得できない",
      summary: "検索とファイル配信では接続先が異なることがあります。",
      menu: "VS Code → Extensions → Output",
      steps: [
        "拡張 ID とインストール先を控え、ローカルとリモートで同じ拡張を比較します。",
        "Network または出力で失敗ホストと状態を確認。署名付き URL は公開しません。統合端末の成功は端末だけの結果です。",
        "ローカルはシステムプロキシを確認。リモートだけ失敗なら実際の取得元を特定してから設定を調べます。",
      ],
      verify:
        "検索成功で配信だけ失敗なら取得経路を調べ、403 はポリシーを確認します。",
      undo: "一時設定を戻し、証明書検証を保ち、試した拡張だけを削除します。",
    },
    firefox: {
      title: "Firefox がシステムプロキシを使わないとき",
      summary: "手動設定、自動スクリプト、例外リストを切り分けます。",
      menu: "Firefox → Settings → Network Settings",
      steps: [
        "設定でプロキシを検索し、モード、例外、制御中の拡張機能を記録します。",
        "同じ URL でシステム設定と元のモードを比較。管理対象の設定は変更しません。",
        "個別のテストには同じ PC の SOCKS v5 と実際の混合ポートを使い、例外も確認します。",
      ],
      verify:
        "システム設定だけ動くなら手動ポートや PAC の結果を確認。特定のサイトだけなら例外を調べます。",
      undo: "元のモードと例外に戻して再読み込みします。",
    },
    telegram: {
      title: "Telegram Desktop にローカル SOCKS5 を設定する",
      summary:
        "同じ PC の混合ポートを使います。スマホの 127.0.0.1 はスマホ自身を指します。",
      menu: "Telegram Desktop → Advanced → Connection Type",
      steps: [
        "NodeUnion を接続し混合ポートを控えます。Telegram の設定 → 詳細設定で元の接続方式を記録します。",
        "MTProto ではなく SOCKS5 を追加。サーバーにはアドレスだけを入れ、ポートは別欄に入力します。認証が必要な場合だけ資格情報を使います。",
        "接続状態とチャンネルの更新を確認し、NodeUnion の接続と照合します。",
      ],
      verify:
        "待受が止まると接続中のままになることがあります。両方の起動を確認します。",
      undo: "NodeUnion を閉じる前に接続方式を元に戻します。",
    },
  },
  ru: {
    git: {
      title: "Git использует старый прокси после отмены",
      summary:
        "Новый клон работает, а один репозиторий обращается к порту 7890. Найдите источник настройки.",
      menu: "Git · HTTPS → http.proxy → origin",
      steps: [
        "Проверьте git remote -v локально. Пример рассчитан на HTTPS и origin. Для SSH действуют другие настройки.",
        "Первая команда покажет local даже после удаления global. Проверьте также remote.origin.proxy, настройки отдельных URL и переменные среды. Не публикуйте секреты.",
        "Если прямой доступ разрешён, второй командой отключите общий прокси для одного чтения HEAD. Частные настройки могут иметь приоритет.",
      ],
      verify:
        "Если вместо отказа появился хеш HEAD, проверьте настройки прокси. Запрос пароля означает другой этап.",
      undo: "Параметр исчезнет сам. Сохраните копию файла и удаляйте только устаревшую запись на найденном уровне.",
    },
    wsl: {
      title: "WSL 2 не видит прокси localhost в Windows",
      summary:
        "Предупреждение при запуске может означать, что адреса 127.0.0.1 относятся к разным системам.",
      menu: "WSL 2 → Windows → NodeUnion",
      steps: [
        "В PowerShell проверьте версию первой командой и networkingMode в .wslconfig. Режим mirrored требует совместимой WSL и Windows 11 22H2 или новее.",
        "В mirrored проверьте 127.0.0.1 и смешанный порт. При NAT выполните вторую команду в Linux и сверьте шлюз после via с адресом хоста.",
        "При NAT разрешайте доступ к порту хоста только из WSL в доверенной сети. Не открывайте его в публичной сети. Сравните один URL в обеих системах.",
      ],
      verify:
        "Если только Linux получает отказ, проверьте адрес прослушивания. Предупреждение при запуске само по себе не доказывает сбой.",
      undo: "Верните исходные переменные, доступ из LAN и правила брандмауэра.",
    },
    docker: {
      title: "Почему docker pull выдаёт тайм-аут при рабочем браузере",
      summary:
        "Разделите загрузку слоёв, шаг RUN при сборке и запросы внутри контейнера.",
      menu: "Docker CLI → context → daemon",
      steps: [
        "Посмотрите context и раздел Server. Для удалённого демона localhost указывает на удалённую машину.",
        "В Desktop проверьте настройки прокси приложения, в отдельном Engine — настройки демона на хосте. Он может не видеть переменные терминала.",
        "Если разрешено, загрузите небольшой публичный образ. Отдельно сравните сборку и запрос из запущенного контейнера.",
      ],
      verify:
        "Если образ загрузился, а RUN не работает, проверьте среду сборки. Код 429 указывает на ограничение частоты.",
      undo: "Верните настройки на том же уровне. Перед перезапуском демона оцените влияние на запущенные задачи.",
    },
    port: {
      title: "Порт 7890 занят в Windows",
      summary:
        "Отличите конфликт прослушивания от исключённого диапазона и отказа клиенту.",
      menu: "Windows → TCP → PID",
      steps: [
        "В PowerShell укажите свой порт вместо 7890. Смотрите LocalAddress и OwningProcess, а не удалённый порт.",
        "Подставьте PID вместо 1234. Проверьте второй экземпляр клиента. Не завершайте незнакомый процесс.",
        "Если слушателя нет, а привязка запрещена, проверьте исключённые диапазоны. Выберите свободный порт без пересечения с другими настройками.",
      ],
      verify:
        "Нужны и ожидаемый владелец порта, и успешный запрос. Один отказ в соединении не доказывает конфликт.",
      undo: "Синхронно обновите терминал, браузер и устройства LAN. Верните настройки, когда старый порт освободится.",
    },
    fuse: {
      title: "AppImage в Ubuntu не находит libfuse.so.2",
      summary:
        "Ошибка разрешений и отсутствие библиотеки FUSE возникают на разных этапах.",
      menu: "Ubuntu → AppImage → FUSE",
      steps: [
        "Сверьте x86_64 и версию Ubuntu. Текущая сборка Linux предназначена для x64. Проверьте источник до разрешения запуска.",
        "При Permission denied проверьте права и параметры монтирования. Для libfuse.so.2 посмотрите кандидатов последней командой.",
        "Обычно в 22.04 нужен libfuse2, а в 24.04 — libfuse2t64. Используйте системный менеджер пакетов или официальный DEB. Не удаляйте FUSE 3.",
      ],
      verify:
        "Запустите из терминала. Если сообщение о библиотеке исчезло, но окна нет, запишите следующую ошибку отдельно.",
      undo: "При необходимости верните исходные права файла. Сохраните общие библиотеки.",
    },
    abi: {
      title: "Как выбрать APK для Android между arm64-v8a, v7a и x86_64",
      summary:
        "Даже на 64-битном чипе система может запускать лишь 32-битные приложения.",
      menu: "Android → ABI → APK",
      steps: [
        "Проверьте ABI системы в спецификации. Если уже есть авторизованный ADB, используйте команду выше.",
        "Выберите первый ABI из списка, для которого есть сборка. Если есть только armeabi-v7a, берите ARMv7. Нет совпадений — остановитесь.",
        "Сверьте хеш. При обновлении уточните версию и источник подписи установленной копии.",
      ],
      verify:
        "NO_MATCHING_ABIS указывает на архитектуру. При UPDATE_INCOMPATIBLE проверьте пакет и подпись.",
      undo: "Оставьте приложение и данные на месте. Удалите лишь неподходящий APK.",
    },
    npm: {
      title: "Ошибка ECONNREFUSED 127.0.0.1 при npm install",
      summary:
        "Сравните настройки внутри проекта и за его пределами до изменения профиля.",
      menu: "npm → .npmrc → registry",
      steps: [
        "Выполните первые три команды в проекте и пустом каталоге. Не публикуйте пароли и токены .npmrc.",
        "Старый порт только в проекте указывает на его .npmrc. Иначе проверьте профиль, npm_config_proxy и HTTPS_PROXY.",
        "Сделайте копию, исправьте только старый адрес. npm ping проверит реестр без установки пакетов.",
      ],
      verify:
        "PONG означает ответ реестра, но не доступ ко всем пакетам. При 401 проверьте авторизацию.",
      undo: "При необходимости верните запись. Сохраните registry и токены.",
    },
    pip: {
      title: "Ошибка ProxyError у pip в виртуальном окружении Python",
      summary:
        "В системном Python всё может работать, а в окружении остаться старый порт.",
      menu: "Python → venv → pip",
      steps: [
        "Активируйте окружение. Проверьте путь pip первой командой. При необходимости используйте python3.",
        "Локально проверьте site, PIP_PROXY, индекс и HTTPS_PROXY. Вывод debug может содержать секреты.",
        "Исправьте только старый порт. Запросите версии в разрешённом индексе, сохраняя проверку TLS.",
      ],
      verify:
        "Список версий подтверждает доступ. При CERTIFICATE_VERIFY_FAILED проверьте цепочку доверия.",
      undo: "Верните прежнее значение или закройте временный терминал. Не меняйте другие окружения.",
    },
    vscode: {
      title: "VS Code находит расширение, но не скачивает его",
      summary: "Поиск и загрузка архива могут обращаться к разным узлам.",
      menu: "VS Code → Extensions → Output",
      steps: [
        "Запишите ID и место установки. Сравните одно расширение в локальном и удалённом окне.",
        "В Network или Output найдите узел и код ошибки. Скрывайте подписанные URL. Терминал проверяет лишь свою среду.",
        "Локально проверьте системный прокси. При удалённой ошибке выясните, какая машина получает архив.",
      ],
      verify:
        "Если поиск работает, а запрос файла нет, проверяйте путь загрузки. При 403 уточните политику доступа.",
      undo: "Отмените временные настройки проекта. Сохраните проверку сертификатов и удалите лишь тестовое расширение.",
    },
    firefox: {
      title: "Почему Firefox не использует системный прокси",
      summary:
        "Проверьте ручной режим, сценарий автонастройки и исключения браузера.",
      menu: "Firefox → Settings → Network Settings",
      steps: [
        "Найдите прокси в настройках. Запишите режим, исключения и управляющее расширение.",
        "Сравните один адрес в системном и исходном режимах. Не меняйте управляемые параметры.",
        "Для отдельного теста выберите SOCKS v5 на этом компьютере и фактический смешанный порт. Проверьте исключения.",
      ],
      verify:
        "Если работает только системный режим, проверьте старый порт или PAC. Для одного сайта проверьте исключения.",
      undo: "Верните режим и исключения, обновите страницу.",
    },
    telegram: {
      title: "Как настроить локальный SOCKS5 в Telegram Desktop",
      summary:
        "Используйте смешанный порт на этом компьютере. На телефоне 127.0.0.1 указывает на сам телефон.",
      menu: "Telegram Desktop → Advanced → Connection Type",
      steps: [
        "Подключите NodeUnion и запишите порт. В настройках Telegram откройте продвинутые настройки и запомните тип соединения.",
        "Добавьте SOCKS5 вместо MTProto. Адрес укажите без схемы, порт отдельно. Вводите логин только при необходимости авторизации.",
        "Проверьте статус и обновите канал. Сверьте новое соединение в NodeUnion.",
      ],
      verify:
        "Если локальный прокси выключен, Telegram может оставаться в режиме подключения. Проверьте оба приложения.",
      undo: "Перед выходом из NodeUnion верните прежний тип соединения.",
    },
  },
};
