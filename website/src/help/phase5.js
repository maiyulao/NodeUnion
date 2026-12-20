export const subjects = {
  geo: {
    slug: "geodata-update",
    platform: "all",
    next: ["updates", "logs"],
    sample:
      "can't download GeoSite.dat\nGEOSITE → domain · GEOIP / MMDB → IP · ASN → AS",
    ref: "https://github.com/maiyulao/NodeUnion/blob/v0.2.3/lib/views/resources.dart",
  },
  override: {
    slug: "profile-override-order",
    platform: "all",
    next: ["rules", "dns"],
    sample:
      'mixed-port: 8000 → 8100 → 7890\ninterface-name: en0 → ""\ntun.enable: true → false',
    ref: "https://github.com/maiyulao/NodeUnion/blob/v0.2.3/lib/common/task.dart#L105-L134",
  },
  nodeDns: {
    slug: "proxy-server-dns",
    platform: "all",
    next: ["dns", "diagnose"],
    sample: "edge.example.org → 192.0.2.8\nDNS → edge.example.org → DNS ↻",
    ref: "https://wiki.metacubex.one/config/dns/",
  },
  localDevices: {
    slug: "tun-local-devices",
    platform: "all",
    next: ["dns", "tun", "lan"],
    sample:
      "192.168.10.42 → nas.example.org → Discovery\n192.168.10.0/24 ≠ 192.168.1.0/24",
    ref: "https://developer.android.com/reference/android/net/VpnService.Builder",
  },
  discord: {
    slug: "discord-rtc",
    platform: "desktop",
    next: ["diagnose", "tun", "logs"],
    sample: "RTC Connecting / No Route\nText ✓ · Voice ? · UDP ?",
    ref: "https://support.discord.com/hc/en-us/articles/115001310031-Voice-Connection-Errors",
  },
  http3: {
    slug: "browser-http3",
    platform: "desktop",
    next: ["tun", "diagnose", "logs"],
    sample: "Protocol · Status · Time\nh3 · pending · 12 s\nh2 · 200 · 0.8 s",
    ref: "https://developer.chrome.com/docs/devtools/network/reference/",
  },
  stall: {
    slug: "large-transfer-stall",
    platform: "all",
    next: ["http3", "latency", "logs"],
    sample:
      "A · 1 MiB / 1 s · 16 MiB / 16 s\nB · 1 MiB / 1 s · 16 MiB / 1 MiB + 0 B/s\nRange → 206 / 200",
    ref: "https://www.rfc-editor.org/rfc/rfc2923.html",
  },
};
export const articles = {
  en: {
    geo: {
      title: "GeoSite.dat download timed out. Which database failed?",
      summary:
        "A successful subscription refresh can leave a separate domain database out of date. Check one resource at a time.",
      menu: "GEOIP → GEOSITE → MMDB / ASN",
      steps: [
        "In Resources record the failing filename, source host and displayed time. GEOSITE classifies domains. GEOIP and MMDB map addresses. ASN identifies networks.",
        "For a GeoSite.dat timeout check the GEOSITE source against the provider’s published path. Do not replace it with an IP database.",
        "Refresh only that row. Compare the returned error and time with your notes, then open a new connection covered by the relevant rule.",
      ],
      verify:
        "A newer timestamp shows a local file change. Check the rule on a new connection to see whether the data actually applies.",
      undo: "Restore the saved source if a custom path fails. Keep the previous database until a verified replacement is available.",
    },
    override: {
      title: "Why NodeUnion overwrites mixed-port and TUN after a script",
      summary:
        "Trace a value across three stages. Here 8000 is the profile value, 8100 a script result and 7890 a client setting.",
      menu: "YAML → Script → NodeUnion",
      steps: [
        "Work on a copy. Note the active profile, override mode and actual client settings. Standard extra rules and a profile script follow separate paths.",
        "Compare script output with the client. v0.2.3 writes mixed-port, mode, ipv6 and tun.enable afterward. It clears interface-name. DNS has its own conditions.",
        "Change just one setting in the client and reapply. Test the effective mixed port with one local request. Do not run a script from an unknown source.",
      ],
      verify:
        "A response on the client port despite the different YAML value is consistent with this order. Verify the listener belongs to NodeUnion.",
      undo: "Restore the saved port, override mode and dependent app settings. Keep the subscription intact.",
    },
    nodeDns: {
      title: "Proxy hostname lookup fails while ordinary websites work",
      summary:
        "Your gateway name may need an address before the tunnel exists. Separate that lookup from the website request.",
      menu: "proxy-server-nameserver → Node → Website",
      steps: [
        "Identify the name in the first error locally. In this fictional example edge.example.org is the proxy server, not the destination.",
        "Check which DNS block is active and inspect proxy-server-nameserver. Trace how the resolver itself becomes reachable. If it depends on the unresolved node, mark the loop.",
        "Using an approved resolver path independent of that node, repeat the lookup. Keep the server name unchanged and test a fresh connection.",
      ],
      verify:
        "An address followed by connection refused moves the failure beyond lookup. If the error names the website instead, check destination DNS.",
      undo: "Restore the previous resolver list. Do not publish private names or hard-code a temporary address.",
    },
    localDevices: {
      title: "TUN blocks my NAS or network printer",
      summary:
        "A missing device in a list is different from an unreachable service. Compare three paths to your own device.",
      menu: "TUN → NAS → mDNS",
      steps: [
        "On the same trusted Wi-Fi, record the device IP and a service that worked earlier. Compare the existing connection by address and by name. Respect certificate warnings.",
        "If both fail, compare the address with the active route ranges. On Android, bypassing private addresses hides the custom route list. Check for a guest network that isolates clients.",
        "If the address works, test the saved hostname. If both work but discovery fails, check whether the device relies on mDNS or multicast across Wi-Fi segments.",
      ],
      verify:
        "A print test from an existing queue that succeeds while automatic discovery fails points to discovery. Adding more DNS exceptions may not help.",
      undo: "Undo the single test route or restore the original network mode. Keep device services private.",
    },
    discord: {
      title: "Discord stuck on RTC Connecting while text works",
      summary:
        "Compare the moment you join voice with new connections. Text activity does not verify the media path.",
      menu: "Discord → RTC → UDP",
      steps: [
        "Check Discord service status and confirm you can join that channel. Note RTC Connecting, No Route or another exact message and its time.",
        "Leave and rejoin once. Look for new Discord traffic in Connections. Check whether the selected node and network support UDP. A system HTTP proxy alone does not prove UDP coverage.",
        "Compare one other permitted channel on the same network. Then keep the channel fixed and try a known UDP-capable path. Change only one condition at a time.",
      ],
      verify:
        "If joining works but nobody hears you, inspect the microphone and input device. If only one channel fails, ask its administrator before changing network settings.",
      undo: "Revert the selected node. Keep organizational firewall rules intact. Share only the time and redacted status.",
    },
    http3: {
      title: "Does HTTP/3 explain intermittent Chrome stalls with TUN?",
      summary:
        "Use the Protocol column to distinguish h3 and h2. A UDP row alone cannot identify a browser request.",
      menu: "Chrome → Network → Protocol",
      steps: [
        "Open DevTools → Network before loading the page. Right-click the column header and enable Protocol. Record the resource name privately.",
        "Repeat the same resource with the same node. Exclude cache hits and redirects. Record protocol, status and elapsed time for each attempt.",
        "If the browser naturally falls back to h2, compare it with h3 attempts. A missing protocol or only one available protocol leaves the comparison open.",
      ],
      verify:
        "The example times are illustrative. Repeated h3 stalls with successful h2 make the transport worth investigating. Both failing suggests a shared path.",
      undo: "Restore any temporary cache settings. Avoid sending full HAR files with cookies or signed URLs.",
    },
    stall: {
      title: "Small requests work but large downloads stall",
      summary:
        "Separate slow progress from a hard stop. Compare bytes transferred rather than relying on a progress bar.",
      menu: "1 MiB → 16 MiB → Range",
      steps: [
        "Use two permitted files from one host, for example 1 and 16 MiB. Keep protocol and node fixed. Note transferred bytes at 1, 5 and 15 seconds. Watch your data allowance.",
        "Case A is proportional. In case B note whether the stop recurs at the same byte or after the same duration. Check local disk space and time limits.",
        "For a resumable file inspect the response to a range request. A 206 indicates partial content. A 200 can mean the server returned the whole object.",
      ],
      verify:
        "Large transfers alone cannot prove a path MTU fault. Compare a second permitted network and collect transport evidence before attributing it to packet size.",
      undo: "Cancel test downloads and remove only temporary files. NodeUnion v0.2.3 sets Android VPN MTU to 9000 internally. Do not look for a per-download MTU slider.",
    },
  },
  "zh-CN": {
    geo: {
      title: "GeoSite.dat 下载超时，究竟该更新哪个数据库",
      summary:
        "订阅更新成功，域名数据库仍可能过期。先按错误里的文件名找到对应资源。",
      menu: "GEOIP → GEOSITE → MMDB / ASN",
      steps: [
        "打开资源页，记下文件名、来源主机和显示时间。GEOSITE 按域名分类，GEOIP 和 MMDB 用于地址归属，ASN 对应自治系统。",
        "若提示 GeoSite.dat 超时，只对照 GEOSITE 的来源和发布方路径，不要用 IP 数据库替换它。",
        "仅刷新这一行，比较提示和时间。再对一条依赖该数据的规则建立新连接。",
      ],
      verify:
        "时间变化只能说明本地文件发生变化。检查新连接的命中规则，确认实际效果。",
      undo: "自定义路径失效时恢复先前记录的来源，确认有可用替代文件前保留旧库。",
    },
    override: {
      title: "为什么改过 YAML 或脚本，混合端口和 TUN 还是原值",
      summary:
        "按三层对照。示例中订阅写 8000，脚本改到 8100，客户端设置是 7890，最终采用 7890。",
      menu: "YAML → Script → NodeUnion",
      steps: [
        "先复制配置，记录当前启用项、覆写方式和客户端的值。标准附加规则与配置脚本走不同分支。",
        "对照脚本处理后的值。v0.2.3 随后写入 mixed-port、mode、ipv6、tun.enable，并清空 interface-name。DNS 有单独条件。",
        "只改客户端的一项设置并重新应用，用一次本机请求测试最终混合端口。不要执行来源不明的脚本。",
      ],
      verify:
        "即使 YAML 不同，客户端端口有响应也符合这个顺序。还要确认监听进程属于 NodeUnion。",
      undo: "恢复记录的端口、覆写方式和关联软件设置，保留订阅原文。",
    },
    nodeDns: {
      title: "普通网页能开，代理节点域名却解析失败",
      summary:
        "建立连接前可能要先解析节点地址。区分节点域名和目标网站，才能判断该查哪一组 DNS。",
      menu: "proxy-server-nameserver → Node → Website",
      steps: [
        "在本机看第一条错误指向谁。示例 edge.example.org 代表节点服务器，不是要访问的网站。",
        "确认生效的 DNS 段，查看 proxy-server-nameserver。沿着解析器的访问路径往回看，若它又依赖这个尚未解析的节点，就形成循环。",
        "用获准且不依赖该节点的解析路径做一次对照，保留服务器域名，再建立新连接。",
      ],
      verify:
        "如果已得到地址，随后才被拒绝，故障已经走过解析阶段。若报错指向网站本身，检查目标域名解析。",
      undo: "还原解析器列表，避免公开真实主机名或把临时 IP 写死。",
    },
    localDevices: {
      title: "打开 TUN 后找不到 NAS 或局域网打印机",
      summary:
        "从设备列表消失和服务本身不可达是两种情况。用地址、名称、自动发现三条路径区分。",
      menu: "TUN → NAS → mDNS",
      steps: [
        "在同一可信 Wi-Fi 下记下设备 IP 和先前可用的服务。对比已有服务的地址访问和名称访问，遇到证书警告不要跳过。",
        "两者都失败时对照当前网段。Android 开启绕过私有地址后会隐藏自定义路由列表。再确认是否接入了隔离设备的访客网络。",
        "地址可达时检查保存的主机名。两者都能访问却搜不到设备，核实发现功能是否依赖跨网段的 mDNS 或组播。",
      ],
      verify:
        "已有打印队列能打印测试页，但自动搜索不到设备，优先查发现机制。增加 DNS 例外未必有用。",
      undo: "撤销单条测试路由或恢复原网络模式，不要把设备服务开放到公网。",
    },
    discord: {
      title: "Discord 文字正常，语音卡在 RTC Connecting",
      summary:
        "把加入语音的时间和新连接对齐。文字频道有更新，并不能证明语音链路也通。",
      menu: "Discord → RTC → UDP",
      steps: [
        "查看 Discord 服务状态和频道权限，记录 RTC Connecting、No Route 等原始提示和时间。",
        "退出语音再加入一次，在连接页看 Discord 新流量。核实所选节点及网络是否支持 UDP。仅设置系统 HTTP 代理不能证明已接管 UDP。",
        "同一网络换一个允许加入的频道，再固定频道换到已确认支持 UDP 的路径。每次只改一个条件。",
      ],
      verify:
        "能进入频道但别人听不见，另查麦克风和输入设备。只有单个频道失败时，先找频道管理员确认。",
      undo: "恢复原节点，保留组织防火墙策略。求助时仅提供时间和脱敏状态。",
    },
    http3: {
      title: "开启 TUN 后 Chrome 间歇卡顿，如何判断是否与 HTTP/3 有关",
      summary:
        "用协议列区分 h3 和 h2。单独一条 UDP 记录不能确定是哪次网页请求。",
      menu: "Chrome → Network → Protocol",
      steps: [
        "加载前打开开发者工具 → 网络，右键表头启用 Protocol 列。在本机记下资源名。",
        "固定节点重复访问同一资源，排除缓存命中和重定向，记录每次协议、状态及耗时。",
        "若浏览器自然回退到 h2，再与 h3 对照。协议列为空或只有一种协议时，证据不足。",
      ],
      verify:
        "示例时间仅演示记录方式。多次 h3 卡住而 h2 成功，值得检查传输路径。两者都失败时先查共同环节。",
      undo: "还原临时缓存设置，避免发送含 Cookie 或签名网址的完整 HAR 文件。",
    },
    stall: {
      title: "小请求正常，大文件下载却停住，如何定位",
      summary: "先分清持续低速和完全停滞。看累计字节，比只看进度条更有效。",
      menu: "1 MiB → 16 MiB → Range",
      steps: [
        "选同一主机两份允许下载的测试文件，例如 1 和 16 MiB。固定协议和节点，在第 1、5、15 秒记下累计字节，注意流量额度。",
        "示例 A 的耗时随体积成比例。示例 B 要区分每次停在相同字节还是相同时长，并检查磁盘空间和超时限制。",
        "对支持续传的文件观察范围请求。206 表示部分内容，200 可能是服务端返回了完整文件。",
      ],
      verify:
        "仅凭大文件停住无法证实路径 MTU 问题。换一个获准网络对照，结合传输证据再判断包大小是否相关。",
      undo: "取消测试并只清理临时文件。NodeUnion v0.2.3 的 Android VPN 内部设置 MTU 为 9000，没有按下载调节的滑块。",
    },
  },
  ja: {
    geo: {
      title: "GeoSite.dat の更新がタイムアウトする場合の確認先",
      summary:
        "購読更新に成功してもドメイン用データは別です。エラーのファイル名で対象を絞ります。",
      menu: "GEOIP → GEOSITE → MMDB / ASN",
      steps: [
        "リソースで名前、配布元、時刻を記録。GEOSITE はドメイン、GEOIP と MMDB は IP、ASN は自律システムを扱います。",
        "GeoSite.dat なら GEOSITE の取得先と配布元のパスを照合。IP 用ファイルは使いません。",
        "対象の行だけ更新し、時刻とエラーを比較。そのデータに依存するルールで新規接続します。",
      ],
      verify:
        "時刻の更新はローカルファイルの変更を示します。新しい接続で実際のルールを確認します。",
      undo: "変更した取得先を戻します。代替ファイルを確認するまで旧データを残します。",
    },
    override: {
      title: "YAML やスクリプトの mixed-port と TUN が反映されない理由",
      summary:
        "例では購読の 8000 をスクリプトで 8100 にしてもアプリ側の 7890 が適用されます。",
      menu: "YAML → Script → NodeUnion",
      steps: [
        "コピーで検証します。有効なプロファイル、上書き方式、設定値を記録。通常の追加規則とスクリプトは別経路です。",
        "v0.2.3 は処理後に mixed-port、mode、ipv6、tun.enable を書き込み、interface-name を空にします。DNS は別条件です。",
        "アプリで 1 項目だけ変えて再適用し、混合ポートを単発の通信で確認。出所不明のスクリプトは実行しません。",
      ],
      verify:
        "YAML と違ってもアプリのポートで応答すれば順序と整合します。待受プロセスも確認します。",
      undo: "元のポート、方式、関連アプリの設定を戻します。購読の原文は維持します。",
    },
    nodeDns: {
      title: "サイトは開くのにプロキシの名前解決だけ失敗する",
      summary: "接続前に必要なサーバー名と接続後のサイト名を区別します。",
      menu: "proxy-server-nameserver → Node → Website",
      steps: [
        "最初のエラーに出る名前を手元で確認。例の edge.example.org はプロキシ側です。",
        "有効な DNS と proxy-server-nameserver を確認。解決先への経路が未解決の同じノードを必要とすれば循環します。",
        "そのノードに依存しない許可済みの経路で比較します。名前は変えずに新しく接続します。",
      ],
      verify:
        "IP 取得後の接続拒否なら名前解決の先を調べます。サイト名のエラーなら宛先 DNS を確認します。",
      undo: "元の一覧を戻し、実名の公開や一時 IP の固定を避けます。",
    },
    localDevices: {
      title: "TUN を使うと NAS やプリンターが見つからない",
      summary: "一覧に出ない場合とサービスに届かない場合を 3 通りで比べます。",
      menu: "TUN → NAS → mDNS",
      steps: [
        "同じ信頼できる Wi-Fi で IP と既存サービスを記録。アドレスと名前を比較し、証明書警告は無視しません。",
        "両方失敗なら経路範囲を確認。Android のプライベート除外時は手動一覧が隠れます。ゲスト回線の端末分離も確認します。",
        "IP が通れば保存した名前を確認。両方通る場合は mDNS やマルチキャストによる機器検出を確認します。",
      ],
      verify:
        "既存キューで印刷できても検索に出なければ機器検出を調べます。DNS 例外だけでは解決しない場合があります。",
      undo: "テスト用経路とモードを元に戻します。機器を外部に公開しません。",
    },
    discord: {
      title: "Discord は文字だけ使えて RTC 接続中で止まる",
      summary:
        "ボイス参加時刻に新しい接続があるか確認します。文字の更新だけでは音声経路は分かりません。",
      menu: "Discord → RTC → UDP",
      steps: [
        "サービス状況と参加権限を確認。RTC Connecting や No Route の表示と時刻を記録します。",
        "入り直して Discord の新規通信を確認。ノードと回線の UDP 対応を調べます。HTTP プロキシだけでは UDP を確認できません。",
        "同じ回線で別の許可済みチャンネルを試し、次に固定して UDP 対応経路を比較します。",
      ],
      verify:
        "参加後に声が届かない場合はマイクを確認。特定の部屋だけ失敗なら管理者に確認します。",
      undo: "ノードを戻し、組織の制限は維持します。時刻と匿名化した状態だけを共有します。",
    },
    http3: {
      title: "TUN 利用時に Chrome が時々止まる原因は HTTP/3？",
      summary: "UDP の行だけで判断せず Protocol 列で h3 と h2 を比べます。",
      menu: "Chrome → Network → Protocol",
      steps: [
        "読み込み前に開発者ツールの Network で見出しを右クリックし Protocol を有効にします。",
        "同じノードで同じリソースを再取得。キャッシュと転送を除き、プロトコル、状態、時間を記録します。",
        "自然に h2 へ戻った時だけ h3 と比較します。空欄や 1 種類だけでは判断できません。",
      ],
      verify:
        "時刻は例です。h3 だけ繰り返し止まるなら経路を確認。両方失敗なら共通部分を調べます。",
      undo: "変更したキャッシュ設定を戻し、Cookie を含む HAR は共有しません。",
    },
    stall: {
      title: "小さな通信は通るのに大容量ダウンロードが止まる",
      summary: "進捗率より転送バイト数で低速と停止を分けます。",
      menu: "1 MiB → 16 MiB → Range",
      steps: [
        "同じ配布元の許可済みファイルを 1 と 16 MiB で比較。同じ経路で 1、5、15 秒後のバイト数を記録。通信量に注意します。",
        "例 A は容量に比例します。B は同じ位置か同じ時間で停止するかを記録し、空き容量と制限時間を確認します。",
        "再開時の範囲要求で 206 は部分応答、200 は全体が返った可能性があります。",
      ],
      verify:
        "停止だけでは経路 MTU の問題とは断定できません。許可された別回線と転送記録で比較します。",
      undo: "テストを中止し一時ファイルだけ削除。v0.2.3 の Android VPN は内部で MTU 9000 を設定し個別調整はできません。",
    },
  },
  ru: {
    geo: {
      title: "Тайм-аут загрузки GeoSite.dat. Какую базу обновить?",
      summary:
        "Подписка и данные доменов обновляются отдельно. Сверьте имя файла из ошибки.",
      menu: "GEOIP → GEOSITE → MMDB / ASN",
      steps: [
        "В ресурсах запишите файл, источник и время. GEOSITE относится к доменам, GEOIP и MMDB к адресам, ASN к автономным системам.",
        "Для GeoSite.dat сверьте путь GEOSITE с адресом издателя. Не подставляйте базу IP.",
        "Обновите одну строку. Сравните время и ошибку. Создайте новое соединение для правила с этой базой.",
      ],
      verify:
        "Новое время означает изменение локального файла. Сверьте сработавшее правило на новом соединении.",
      undo: "Верните записанный источник. Сохраните старую базу до проверки замены.",
    },
    override: {
      title: "Почему после скрипта меняются mixed-port и TUN в YAML",
      summary:
        "Профиль задаёт 8000, скрипт меняет его на 8100, а клиент применяет своё значение 7890.",
      menu: "YAML → Script → NodeUnion",
      steps: [
        "Работайте с копией. Запишите профиль, режим и настройки. Дополнительные правила и скрипт обрабатываются раздельно.",
        "После скрипта v0.2.3 записывает mixed-port, mode, ipv6 и tun.enable, очищает interface-name. Для DNS отдельные условия.",
        "Измените один параметр клиента и примените заново. Проверьте порт одним локальным запросом. Не запускайте чужие скрипты.",
      ],
      verify:
        "Ответ на порту клиента согласуется с этим порядком. Проверьте владельца порта.",
      undo: "Верните порт, режим и настройки приложений. Сохраните исходную подписку.",
    },
    nodeDns: {
      title: "Сайты открываются, но имя прокси не разрешается",
      summary:
        "Адрес сервера может понадобиться до установки туннеля. Отделите его от имени сайта.",
      menu: "proxy-server-nameserver → Node → Website",
      steps: [
        "Локально проверьте имя в первой ошибке. В примере edge.example.org — сервер прокси.",
        "В активной секции DNS найдите proxy-server-nameserver. Если путь к резолверу зависит от этого же узла без адреса, возникает цикл.",
        "Проверьте через разрешённый независимый резолвер. Сохраните имя сервера и создайте новое соединение.",
      ],
      verify:
        "Отказ после получения IP означает, что этап разрешения пройден. Если в ошибке сайт, проверьте DNS назначения.",
      undo: "Верните список резолверов. Не публикуйте реальные имена и не закрепляйте временный IP.",
    },
    localDevices: {
      title: "При включении TUN пропадает NAS или сетевой принтер",
      summary: "Сравните доступ по адресу, имени и автоматическое обнаружение.",
      menu: "TUN → NAS → mDNS",
      steps: [
        "В доверенной сети запишите IP и знакомый сервис. Сравните доступ по IP и имени. Не игнорируйте предупреждения сертификата.",
        "Если оба не работают, проверьте подсети и изоляцию гостевой сети. На Android обход частных адресов скрывает ручной список маршрутов.",
        "Если доступ по IP есть, проверьте имя. Если работают оба способа, уточните роль mDNS и многоадресного трафика между сегментами.",
      ],
      verify:
        "Если из старой очереди печать работает, а поиск пуст, проверяйте обнаружение устройств.",
      undo: "Верните исходный маршрут и режим. Не открывайте сервис во внешнюю сеть.",
    },
    discord: {
      title: "Discord зависает на RTC Connecting, а чат работает",
      summary:
        "Сопоставьте время входа в голосовой канал с новыми соединениями.",
      menu: "Discord → RTC → UDP",
      steps: [
        "Проверьте статус Discord и права доступа. Запишите время и точный текст RTC Connecting или No Route.",
        "Войдите повторно и посмотрите новые соединения Discord. Уточните поддержку UDP сетью и узлом. Одного HTTP-прокси для проверки UDP недостаточно.",
        "Сначала сравните два доступных канала. Затем на одном канале попробуйте маршрут с подтверждённым UDP.",
      ],
      verify:
        "Если подключились, но вас не слышно, проверьте микрофон. При сбое одного канала обратитесь к администратору.",
      undo: "Верните прежний узел. Сохраните правила сети. Сообщайте только время и обезличенный статус.",
    },
    http3: {
      title: "Как проверить зависания HTTP/3 в Chrome с TUN",
      summary:
        "Сравните h3 и h2 в столбце Protocol. Одного соединения UDP недостаточно.",
      menu: "Chrome → Network → Protocol",
      steps: [
        "До загрузки откройте Network в инструментах разработчика. В меню заголовка включите Protocol.",
        "Повторяйте запрос одного ресурса с тем же узлом. Исключите кеш и перенаправления. Запишите протокол, статус и время.",
        "При естественном переходе на h2 сопоставьте его с h3. Если виден один протокол или пустая строка, сравнение невозможно.",
      ],
      verify:
        "Время дано для примера. Регулярный сбой только h3 указывает на необходимость проверить транспорт. При сбоях обоих ищите общую причину.",
      undo: "Верните настройки кеша. Не отправляйте HAR с cookie или подписанными адресами.",
    },
    stall: {
      title: "Мелкие запросы проходят, а большие загрузки останавливаются",
      summary: "По числу байтов отличите низкую скорость от полной остановки.",
      menu: "1 MiB → 16 MiB → Range",
      steps: [
        "Возьмите два разрешённых файла с одного сервера, например 1 и 16 MiB. При одном узле и протоколе запишите объём на 1, 5 и 15 секунде. Учитывайте трафик.",
        "В примере A время пропорционально размеру. В B сравните место и время остановки. Проверьте место на диске и тайм-ауты.",
        "При возобновлении запрос диапазона с 206 возвращает часть, а 200 может означать полный файл.",
      ],
      verify:
        "Остановка не доказывает проблему MTU. Сравните с другой доступной сетью и соберите данные транспорта.",
      undo: "Отмените тест, удалите только временные файлы. В Android VPN версии 0.2.3 MTU 9000 задан внутри приложения, отдельного ползунка нет.",
    },
  },
};
