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
  },
};
