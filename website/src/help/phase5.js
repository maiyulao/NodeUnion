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
  ruleFormat: {
    slug: "rule-provider-format",
    platform: "all",
    next: ["rules", "geo", "override"],
    sample:
      "sites: {type: file, behavior: domain, format: yaml, path: ./sites.yaml}\npayload: ['example.org']\nRULE-SET,sites,DIRECT",
    ref: "https://wiki.metacubex.one/config/rule-providers/",
  },
  emptyGroup: {
    slug: "provider-empty-group",
    platform: "all",
    next: ["auto", "parse", "updates"],
    sample:
      "office: [East-1, East-2, West-1]\nuse: [office] · filter: ^East · exclude-filter: 2$\n3 → 2 → 1",
    ref: "https://wiki.metacubex.one/config/proxy-providers/",
  },
  dav: {
    slug: "webdav-write-failed",
    platform: "all",
    next: ["backup", "logs"],
    sample:
      "PROPFIND 207 → MKCOL 405 ? → PUT 403\n/NodeUnion/test-backup.zip · 507",
    ref: "https://www.rfc-editor.org/rfc/rfc4918.html",
  },
  auth: {
    slug: "proxy-auth-407",
    platform: "all",
    next: ["tun", "logs"],
    sample: "407 · Proxy-Authenticate\n401 · WWW-Authenticate\n403 · Forbidden",
    ref: "https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.8",
  },
  curlError: {
    slug: "curl-resolution-errors",
    platform: "desktop",
    next: ["git", "nodeDns"],
    sample:
      "curl: (5) Could not resolve proxy: proxy.invalid\ncurl: (6) Could not resolve host: site.invalid\nsocks5:// ↔ socks5h://",
    ref: "https://curl.se/libcurl/c/libcurl-errors.html",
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
    ruleFormat: {
      title: "Mihomo downloaded a rule set but cannot load it",
      summary:
        "A transfer, a successful parse and a rule match are three separate events. The example lines belong in three different places.",
      menu: "rule-providers → behavior → RULE-SET",
      steps: [
        "Check the provider name and response type. A 200 response containing a login page is not a rule set. The first example is one entry under rule-providers.",
        "The second line belongs in the separate YAML file. Use domain for domains, ipcidr for ranges or classical for full rule expressions. MRS supports domain and ipcidr only. Renaming a file does not convert it.",
        "The third line belongs in rules. Verify the name matches the provider key and place the test before any broader matching rule in a private copy.",
      ],
      verify:
        "If the parser accepts the list but no traffic matches, check rule order and a fresh connection to the sample domain. A missing provider name is a reference error.",
      undo: "Restore the original format, behavior, path and rule order together. Keep the last working data file.",
    },
    emptyGroup: {
      title: "Proxy provider updated but the group is empty",
      summary:
        "Count entries at each stage. A successful update says little about which entries reach the group.",
      menu: "proxy-providers → use → filter",
      steps: [
        "Record the provider and count in the provider view. In the example office contains three fictional names. If the source is empty, check the response before group settings.",
        "Inspect use in the target group. It must reference the provider key, not a node label. Check the active profile and clear any temporary UI search.",
        "Trace filters in a copy. ^East keeps two names and excluding names ending in 2 leaves East-1. A second group-level filter can reduce the count again.",
      ],
      verify:
        "If the provider has entries but none survive a filter, compare case, prefixes and renamed nodes. A missing use target needs a reference check.",
      undo: "Restore the original filters. Do not remove all restrictions in the active profile just to populate the list.",
    },
    dav: {
      title: "WebDAV lists files but backup fails with 403 or 405",
      summary:
        "A directory listing does not prove you can create a directory or write a backup. Identify the failing operation.",
      menu: "WebDAV → MKCOL → PUT",
      steps: [
        "Keep an offline backup and choose a new remote filename. In v0.2.3 the client requests the app directory before it writes the file. Preserve the existing remote backup.",
        "Check the server log if available. A PROPFIND 207 contains per-item statuses. MKCOL 405 can mean the collection already exists. Check whether PUT actually followed.",
        "For PUT 403 confirm write permission on the target directory. For PUT 405 confirm the file endpoint and allowed methods. For 507 check storage quota.",
      ],
      verify:
        "A new filename with the expected size and a readable copy is stronger evidence than a successful folder listing. Do not restore over your active device for this test.",
      undo: "Revert the filename and remove only your disposable test file if appropriate. Keep account details and backup contents private.",
    },
    auth: {
      title: "HTTP 407 vs 401 vs 403. Which login failed?",
      summary:
        "Separate a proxy challenge from a website login before resetting passwords.",
      menu: "HTTP → Proxy → Origin",
      steps: [
        "Record only the status and header names. A 407 with Proxy-Authenticate asks for proxy authentication. Check which proxy the affected program uses.",
        "A 401 with WWW-Authenticate asks for credentials for the requested resource. Check that account and session rather than changing node credentials.",
        "For 403 record the operation and where it failed. The code alone cannot tell whether a gateway or the destination refused it.",
      ],
      verify:
        "If 407 disappears and a 401 follows, you may have reached the next authentication stage. Compare the same approved resource in both clients.",
      undo: "Restore temporary proxy selections. Ask the responsible administrator about access policy. Never share Authorization headers.",
    },
    curlError: {
      title: "curl error 5 vs 6. Which name failed to resolve?",
      summary:
        "Read the name after the colon. These examples use intentionally invalid names and do not test a real service.",
      menu: "curl → Proxy → Host",
      steps: [
        "With error 5 check the proxy hostname, its spelling, and the proxy variable for the URL scheme. A copied quote may be part of the name.",
        "For error 6 check the target hostname and argument boundaries. Smart quotes or a space can turn one argument into another host.",
        "For an authorized SOCKS test, socks5 resolves the target locally while socks5h asks the proxy to resolve it. The proxy address itself still needs to be reachable.",
      ],
      verify:
        "If only the second path succeeds, compare DNS environments. An HTTP status instead of a name error means the request progressed beyond that step.",
      undo: "Remove the temporary flag or close the test shell. Avoid pasting verbose logs containing tokens.",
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
    ruleFormat: {
      title: "Mihomo 规则集下载成功，为什么加载失败",
      summary:
        "下载完成、解析通过和实际命中是三个阶段。示例三行分别放在三个位置，不能整段粘贴。",
      menu: "rule-providers → behavior → RULE-SET",
      steps: [
        "核对提供器名称和返回类型。即使状态为 200，登录页也不能当规则集。第一行是 rule-providers 下的一个条目。",
        "第二行属于单独的 YAML 文件。domain 用于域名，ipcidr 用于网段，classical 用于完整规则表达式。MRS 仅支持 domain 和 ipcidr，改扩展名不会转换格式。",
        "第三行放在 rules 中。确认名称与提供器键一致，在副本里把测试项放到更宽泛的规则之前。",
      ],
      verify:
        "解析成功却未命中，检查顺序并用新连接访问示例域名。提示提供器不存在时先查引用。",
      undo: "一起恢复原格式、行为类型、路径和规则顺序，保留上一份可用数据文件。",
    },
    emptyGroup: {
      title: "proxy-providers 刷新成功，策略组为什么为空",
      summary:
        "按阶段数节点。资源更新成功只能说明更新流程完成，不能保证组内有可选项。",
      menu: "proxy-providers → use → filter",
      steps: [
        "先在提供器列表确认来源和数量。示例 office 有三个虚构节点。源为空时先核对返回内容。",
        "查看目标组的 use，里面应引用提供器键名而非单个节点名。核实当前配置并清空界面临时搜索。",
        "在副本里逐层对照。^East 留下两个名称，排除以 2 结尾的名称后只剩 East-1。组级过滤还能继续减少数量。",
      ],
      verify:
        "源有内容但筛选后为零，比较大小写、前缀和改名情况。找不到 use 指向的提供器则检查引用。",
      undo: "恢复原过滤条件，不要为填满列表直接移除生效配置中的全部限制。",
    },
    dav: {
      title: "WebDAV 能列目录却无法备份，403 和 405 怎么看",
      summary:
        "能读取目录不代表能创建目录或写入文件。相同状态码出现在不同请求上，处理方式也不同。",
      menu: "WebDAV → MKCOL → PUT",
      steps: [
        "保留离线备份，测试时另取新文件名。v0.2.3 会先请求创建应用目录，再写入文件。不要覆盖已有远端备份。",
        "有权限时查看服务端日志。PROPFIND 207 要看各项状态。MKCOL 405 可能是目录已存在，先看后面有没有 PUT。",
        "PUT 403 核对目标目录写权限，PUT 405 核实文件路径和服务端允许的方法，507 检查存储配额。",
      ],
      verify:
        "能看到新文件、大小与预期一致且副本可读取，比只看目录列表可靠。不要用当前设备做覆盖恢复实验。",
      undo: "改回原文件名，必要时只清理本次测试文件。账号和备份内容不要公开。",
    },
    auth: {
      title: "HTTP 407、401 和 403 分别该查哪个账号",
      summary:
        "先分辨是谁要求认证，再考虑修改密码。保留状态码和响应头名称就能做第一轮判断。",
      menu: "HTTP → Proxy → Origin",
      steps: [
        "407 配合 Proxy-Authenticate 表示代理要求认证。核对出错程序实际使用的代理。",
        "401 配合 WWW-Authenticate 时，检查目标资源的账号和会话，不要先修改节点密码。",
        "403 要记录什么操作在哪一层被拒绝。只看数字无法确认是网关还是目标服务。",
      ],
      verify:
        "407 消失后出现 401，可能已进入下一层认证。用同一获准资源在两个客户端对照。",
      undo: "恢复临时代理选项，向相应管理员核实访问策略。不要公开 Authorization 等请求头。",
    },
    curlError: {
      title: "curl 错误 5 和 6 有什么区别，究竟哪个域名解析失败",
      summary:
        "先看冒号后的主机名。示例使用故意无效的保留域名，不代表真实网站状态。",
      menu: "curl → Proxy → Host",
      steps: [
        "错误 5 先核对代理服务器名、拼写与对应协议的代理变量。复制来的引号也可能变成名称的一部分。",
        "错误 6 看目标主机和参数分隔。弯引号或多出的空格可能让 curl 把另一段文字当成主机。",
        "在允许使用的 SOCKS 环境中，socks5 在本地解析目标，socks5h 交给代理解析。两者都要先能访问代理地址。",
      ],
      verify:
        "仅第二种成功时比较两端 DNS 环境。如果返回 HTTP 状态码，说明已经越过相应解析阶段。",
      undo: "去掉临时参数或关闭测试终端。不要粘贴含令牌的详细日志。",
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
    ruleFormat: {
      title: "Mihomo でルールセット取得後に読み込みが失敗する",
      summary:
        "取得、解析、一致を区別します。例の 3 行は別々の場所に置きます。",
      menu: "rule-providers → behavior → RULE-SET",
      steps: [
        "名前と応答形式を確認。200 でもログイン画面なら使えません。1 行目は rule-providers の項目です。",
        "2 行目は別の YAML ファイル用。domain はドメイン、ipcidr は範囲、classical は完全な規則です。MRS は domain と ipcidr のみ。拡張子変更だけでは変換できません。",
        "3 行目は rules 用です。名前を合わせ、コピーで広い規則より先に置きます。",
      ],
      verify:
        "解析後に一致しなければ順番と新規接続を確認します。未定義なら参照先を調べます。",
      undo: "元の形式、種類、場所、順番を戻し、旧ファイルを残します。",
    },
    emptyGroup: {
      title: "プロバイダーを更新してもグループが空になる理由",
      summary: "更新結果とグループに残る件数を分けて確認します。",
      menu: "proxy-providers → use → filter",
      steps: [
        "プロバイダー一覧で件数を確認。例の office は架空の 3 件です。元が空なら応答内容を確認します。",
        "対象の use がノード名ではなく提供元のキーか確認。プロファイルを確認して画面の検索も解除します。",
        "コピーで ^East なら 2 件、末尾 2 を除外すると East-1 のみ。グループ側の条件でも減ります。",
      ],
      verify:
        "条件後に 0 件なら大文字小文字、接頭辞、改名を確認。use の参照先がなければ定義を確認します。",
      undo: "元の条件に戻します。使用中の制限をまとめて外さないでください。",
    },
    dav: {
      title: "WebDAV の一覧は見えるのにバックアップが 403・405 で失敗する",
      summary: "一覧取得、フォルダ作成、書き込みのどの段階かを見分けます。",
      menu: "WebDAV → MKCOL → PUT",
      steps: [
        "ローカルに保存し別名でテスト。v0.2.3 はアプリ用フォルダを作成してから書き込みます。既存ファイルは残します。",
        "確認可能ならサーバーログで PROPFIND 207 の個別状態を確認。MKCOL 405 は作成済みの場合があります。続く PUT を確認します。",
        "PUT 403 なら書込権限、PUT 405 ならパスと許可メソッド、507 は空き容量を確認します。",
      ],
      verify:
        "新規ファイルのサイズと読み取りを確認。現用端末への上書き復元は避けます。",
      undo: "元の名前に戻し、テスト用ファイルだけ整理します。認証情報や内容は公開しません。",
    },
    auth: {
      title: "HTTP 407・401・403 はどの認証を確認する？",
      summary: "パスワード変更前に応答コードとヘッダー名で相手を判別します。",
      menu: "HTTP → Proxy → Origin",
      steps: [
        "407 と Proxy-Authenticate はプロキシ認証です。対象アプリのプロキシを確認します。",
        "401 と WWW-Authenticate は対象リソースの認証です。サイト側のアカウントを確認します。",
        "403 は操作と拒否された段階を記録。番号だけでゲートウェイか配信元かは分かりません。",
      ],
      verify:
        "407 から 401 に変われば次の認証段階の可能性があります。許可された同じ対象で比較します。",
      undo: "一時設定を戻し、管理者に確認します。Authorization の内容は公開しません。",
    },
    curlError: {
      title: "curl エラー 5 と 6 ではどの名前を解決できない？",
      summary: "コロンの後の名前を見ます。例は意図的に無効な予約名です。",
      menu: "curl → Proxy → Host",
      steps: [
        "5 はプロキシ名と環境変数、余分な引用符を確認します。",
        "6 は接続先の名前と引数区切りを確認。全角の引用符や空白で別のホストと解釈されることがあります。",
        "許可済みの SOCKS で socks5 はローカル、socks5h はプロキシ側で宛先を解決します。プロキシ自体には接続が必要です。",
      ],
      verify:
        "後者だけ成功なら DNS 環境を比較。HTTP 応答なら該当の解決段階を通過しています。",
      undo: "一時引数を外し、トークンを含むログは共有しません。",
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
    ruleFormat: {
      title: "Mihomo скачал набор правил, но не загружает его",
      summary:
        "Разделите скачивание, разбор и совпадение. Три строки примера относятся к разным местам.",
      menu: "rule-providers → behavior → RULE-SET",
      steps: [
        "Сверьте имя и тип ответа. Страница входа с кодом 200 не подходит. Первая строка — запись в rule-providers.",
        "Вторая строка относится к файлу YAML. domain для доменов, ipcidr для подсетей, classical для полных правил. MRS поддерживает лишь domain и ipcidr. Переименование не преобразует формат.",
        "Третья строка идёт в rules. Сверьте имя и в копии поставьте правило перед более общим.",
      ],
      verify:
        "После успешного разбора проверьте порядок и новое соединение. При неизвестном источнике проверьте ссылку.",
      undo: "Верните формат, тип, путь и порядок. Сохраните рабочий файл.",
    },
    emptyGroup: {
      title: "После обновления источника группа прокси пуста",
      summary: "Посчитайте элементы на каждом этапе от источника до фильтров.",
      menu: "proxy-providers → use → filter",
      steps: [
        "Проверьте источник и количество. В примере office три условных узла. При нуле проверьте ответ источника.",
        "В use указывают ключ источника, а не имя отдельного узла. Сверьте профиль и очистите поиск интерфейса.",
        "На копии ^East оставляет два имени, исключение окончания 2 оставляет East-1. Дополнительный фильтр группы может убрать и его.",
      ],
      verify:
        "Если исходные записи есть, сравните регистр и префиксы. При неизвестном имени use проверьте определение.",
      undo: "Верните прежние фильтры. Не снимайте все ограничения действующего профиля.",
    },
    dav: {
      title: "WebDAV показывает каталог, но резервная копия выдаёт 403 или 405",
      summary:
        "Чтение каталога не подтверждает право записи. Выясните, какой метод завершился ошибкой.",
      menu: "WebDAV → MKCOL → PUT",
      steps: [
        "Сохраните локальную копию и задайте новое имя. В v0.2.3 клиент запрашивает создание папки перед записью файла.",
        "В доступном журнале для PROPFIND 207 проверьте отдельные статусы. MKCOL 405 возможен при существующей папке. Был ли затем PUT?",
        "Для PUT 403 уточните право записи, для PUT 405 путь и методы, для 507 квоту.",
      ],
      verify:
        "Сверьте размер нового файла и возможность чтения. Не восстанавливайте поверх рабочего устройства ради теста.",
      undo: "Верните имя и удалите только временный файл при необходимости. Не публикуйте данные доступа и архив.",
    },
    auth: {
      title: "Чем отличаются ошибки HTTP 407, 401 и 403",
      summary:
        "До смены пароля выясните, кто запрашивает доступ. Сохраните код и названия заголовков.",
      menu: "HTTP → Proxy → Origin",
      steps: [
        "407 с Proxy-Authenticate требует авторизации прокси. Проверьте настройки конкретной программы.",
        "401 с WWW-Authenticate относится к запрошенному ресурсу. Проверьте сеанс сайта.",
        "Для 403 укажите операцию и этап. Код сам по себе не отличает шлюз от целевого сервера.",
      ],
      verify:
        "Если вместо 407 получен 401, возможно, достигнут следующий этап. Сравните один разрешённый ресурс в двух клиентах.",
      undo: "Верните временные параметры и уточните политику у администратора. Не публикуйте содержимое Authorization.",
    },
    curlError: {
      title: "Ошибки curl 5 и 6. Какое имя не удалось разрешить?",
      summary:
        "Посмотрите имя после двоеточия. В примере используются заведомо недействительные имена.",
      menu: "curl → Proxy → Host",
      steps: [
        "Для кода 5 проверьте имя прокси, переменную для схемы URL и лишние кавычки.",
        "Для 6 проверьте имя сайта и границы аргументов. Пробел или типографские кавычки могут изменить разбор.",
        "В разрешённом тесте socks5 разрешает цель локально, socks5h поручает это прокси. Сам прокси должен быть доступен.",
      ],
      verify:
        "Если работает только второй вариант, сравните DNS. Ответ HTTP означает прохождение соответствующего этапа.",
      undo: "Уберите временный параметр или закройте терминал. Не публикуйте подробный журнал с токенами.",
    },
  },
};
