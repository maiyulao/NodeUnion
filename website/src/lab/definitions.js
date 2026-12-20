const on = "On|开|オン|Вкл.",
  off = "Off|关|オフ|Выкл.";
import { utilities } from "./utilities.js";
import { qualityTools } from "./quality-content.js";
export const definitions = {
  ...qualityTools,
  ...utilities,
  "no-proxy-check": {
    title:
      "NO_PROXY tester for curl and Go|NO_PROXY 代理例外匹配测试器|NO_PROXY 除外設定の比較|Проверка исключений NO_PROXY",
    summary:
      "Compare the same destination in curl and Go. Find the entry that bypasses a configured HTTP proxy.|对比 curl 与 Go 对同一主机的判断，找出让请求绕过 HTTP 代理的例外项。|curl と Go で同じホストを比較し、HTTP プロキシを除外する項目を確認します。|Сравните curl и Go и найдите запись, из-за которой запрос идёт мимо HTTP-прокси.",
    example: ".example.org → example.org",
    guides: ["docker", "git", "tun", "auth", "curlError"],
    fields: [
      [
        "Host or literal IP|主机名或 IP 地址|ホスト名・IP|Имя или IP",
        "example.org",
      ],
      ["Port|端口|ポート|Порт", "443"],
      ["NO_PROXY", ".example.org,192.0.2.0/24"],
    ],
    hint: "Try api.example.org next. A leading dot includes the root in curl but only subdomains in Go. Entries are numbered from 1. No DNS lookup. Use ASCII, comma separators and bare IPs. This models only the exception list.|再试 api.example.org。前导点在 curl 中包含根域，在 Go 中仅匹配子域。编号从 1 开始。仅推演例外列表，不查询 DNS。请用 ASCII、英文逗号和纯 IP。|次に api.example.org を試してください。先頭の点は curl では親も含み、Go では子だけです。番号は 1 から。ASCII とカンマを使用。DNS 照会は行わず除外だけを判定します。|Попробуйте api.example.org. Точка в начале включает сам домен в curl, но только поддомены в Go. Нумерация с 1. Только список исключений, без DNS. Используйте ASCII и запятые.",
    labels: {
      direct:
        "Bypass · matched entry|直连 · 命中条目|除外・一致項目|Напрямую · запись",
      proxy:
        "No exception · use proxy|未命中 · 使用代理|対象外・プロキシ経由|Через прокси",
      local:
        "Automatic loopback bypass|本机回环自动直连|ループバック自動除外|Локальный адрес напрямую",
    },
    ref: "https://everything.curl.dev/usingcurl/proxies/env.html",
    other: "https://pkg.go.dev/golang.org/x/net/http/httpproxy",
  },
  "profile-references": {
    title:
      "Clash / Mihomo proxy group reference checker|Clash / Mihomo 配置引用检查器|Clash・Mihomo グループ参照チェック|Проверка ссылок групп Clash и Mihomo",
    summary:
      "Find missing nodes, duplicate names and cycles in a redacted YAML fragment. Line numbers replace private names.|用脱敏 YAML 片段定位缺失节点、重名及循环引用。结果用行号代替真实名称。|匿名化した YAML から参照先の欠落、重複、循環を探します。名前の代わりに行番号を表示します。|Найдите отсутствующие узлы, повторы и циклы в обезличенном YAML. В отчёте только номера строк.",
    example: "Work → Media → ?",
    guides: [
      "parse",
      "rollback",
      "auto",
      "override",
      "emptyGroup",
      "ruleFormat",
    ],
    fields: [
      [
        "Names and references only · no credentials or URLs|仅保留名称与引用，去掉凭据和网址|名前と参照だけ。認証情報と URL は除外|Только имена и ссылки, без паролей и URL",
        "proxies:\n  - name: Demo\nproxy-groups:\n  - name: Work\n    proxies: [Media]\n  - name: Media\n    proxies: [OldName]",
        "yaml",
      ],
    ],
    hint: "Replace OldName with Demo. Arrows show group → reference or cycle lines. Checks only proxies and use in proxy-groups. No scripts or downloads. Up to 500 lines, 32K characters and 40 findings.|将 OldName 改为 Demo 再检查。箭头表示组定义行到引用行或循环路径。仅检查策略组的 proxies 和 use。不会执行脚本或下载资源。最多 500 行、32K 字符，显示前 40 项。|OldName を Demo に置き換えます。矢印は定義から参照先または循環の行です。グループの proxies と use のみ。実行やダウンロードなし。500 行、32K 文字、結果 40 件まで。|Замените OldName на Demo. Стрелки показывают строки группы и ссылки или цикл. Только proxies и use групп. Без выполнения и загрузки. До 500 строк, 32K символов и 40 результатов.",
    labels: {
      missing:
        "Missing node or group|缺少节点或组|ノード・グループが未定義|Нет узла или группы",
      providerMissing:
        "Provider not defined|未定义提供器|プロバイダー未定義|Источник не определён",
      reserved: "Reserved policy name|保留策略名|予約名|Зарезервированное имя",
      dynamic:
        "Dynamic contents unknown|动态内容未知|動的な内容は未確認|Содержимое неизвестно",
      duplicate: "Duplicate name|名称重复|名前が重複|Повтор имени",
      edge: "Group → definition|策略组 → 目标定义行|グループ → 定義行|Группа → строка определения",
      cycle: "Cycle|循环引用|循環参照|Цикл",
      clean:
        "No static reference errors · groups|静态引用未发现异常 · 组数|静的参照に問題なし・グループ数|Статические ссылки без ошибок · групп",
      syntax:
        "Check YAML syntax or duplicate keys|检查 YAML 语法或重复键|YAML 構文・重複キーを確認|Проверьте синтаксис YAML и повторы ключей",
      empty: "No groups to check|没有可检查的组|対象グループなし|Нет групп",
      structure:
        "Check section and list structure|检查段落及列表结构|セクションとリストを確認|Проверьте структуру списков",
      limit: "Check input size|请检查输入长度|入力サイズを確認|Проверьте объём",
      unsupported:
        "Use plain YAML without anchors, tags or deep nesting.|请使用无锚点、标签和深层嵌套的简单 YAML。|アンカー、タグ、深い入れ子は使えません。|Уберите якоря, теги и глубокую вложенность.",
    },
    ref: "https://wiki.metacubex.one/config/proxy-groups/",
  },
  "dns-source": {
    title:
      "Which DNS settings take effect in NodeUnion?|NodeUnion DNS 生效配置推演器|NodeUnion の DNS 設定の優先順位|Какие настройки DNS применит NodeUnion",
    summary:
      "Trace a DNS override and see when system:// enters the nameserver list in v0.2.3.|逐步查看 v0.2.3 采用哪组 DNS 设置，以及 system:// 为什么出现在 nameserver 中。|v0.2.3 で採用される DNS と system:// の追加条件を確認します。|Проверьте источник DNS и условия добавления system:// в v0.2.3.",
    example: "dns.enable → system://",
    guides: ["dns", "override", "nodeDns"],
    fields: [
      [
        "Original dns.enable|原配置 dns.enable|元の dns.enable|Исходный dns.enable",
        "0",
        [off, on],
      ],
      ["Override DNS|覆写 DNS|DNS 上書き|Переопределение DNS", "0", [off, on]],
      [
        "Append system DNS|追加系统 DNS|システム DNS 追加|Добавить системный DNS",
        "0",
        [off, on],
      ],
      [
        "Selected list already has system://|所选来源已含 system://|採用元に system:// あり|В выбранном списке уже есть system://",
        "0",
        [off, on],
      ],
    ],
    hint: "Turn on the first switch and compare. Use values after any profile script. This shows configuration assembly, not the resolver a request reached.|打开第一项对比结果。若有脚本，填入脚本处理后的状态。结果仅解释配置合并，实际解析路径仍需查看连接与日志。|最初の項目をオンにして比較します。スクリプト適用後の値を使用。実際の問い合わせ先はログで確認してください。|Включите первый пункт. Берите значения после скрипта. Фактический путь запроса проверяйте по журналу.",
    labels: {
      client: "Client settings|客户端配置|アプリ設定|Настройки клиента",
      profile: "Profile settings|订阅配置|プロファイル|Профиль",
      fallback:
        "Original DNS off · automatically appended|原 DNS 未启用，自动加入|元の DNS 無効のため自動追加|Исходный DNS выключен · добавлено автоматически",
      kept: "Already in list|保留已有项|既存の項目|Уже в списке",
      added:
        "Append option enabled|由追加开关加入|追加設定で挿入|Добавлено опцией",
      absent: "Not added|未加入|追加なし|Не добавлено",
      repeat: "May appear twice|可能重复出现|重複の可能性あり|Возможен повтор",
    },
    ref: "https://github.com/maiyulao/NodeUnion/blob/v0.2.3/lib/common/task.dart#L185-L211",
  },
};
Object.assign(definitions, {
  "cidr-coverage": {
    title:
      "Check an IP against multiple CIDR ranges|IP 与 CIDR 网段归属检查器|複数の CIDR に IP が含まれるか判定|Проверка IP в нескольких подсетях CIDR",
    summary:
      "Compare IPv4 or IPv6 ranges, see both boundaries and spot duplicates or nested subnets.|同时检查多个 IPv4 或 IPv6 网段，列出范围边界、重复网段和包含关系。|IPv4・IPv6 の範囲、重複、包含関係と境界アドレスを一覧表示します。|Сравните диапазоны IPv4 и IPv6, их границы, повторы и вложенные сети.",
    example: "192.168.10.42 → /16 + /24",
    guides: ["localDevices", "tun", "lan", "apps"],
    fields: [
      ["IP", "192.168.10.42"],
      [
        "Context|使用场景|用途|Контекст",
        "0",
        [
          "CIDR",
          "Android · Custom|Android · 自定义|Android · 手動|Android · Вручную",
          "Android · Bypass private|Android · 绕过私有地址|Android · プライベート除外|Android · Обход частных сетей",
        ],
      ],
      [
        "One CIDR per line · up to 64|每行一个网段，最多 64 行|1 行 1 件、64 行まで|Одна сеть в строке, до 64",
        "192.168.0.0/16\n192.168.10.0/24\n192.168.11.0/24",
        "cidr",
      ],
    ],
    labels: {
      limit: "Maximum 64 lines|最多 64 行|64 行まで|До 64 строк",
      inside: "Included|属于该网段|範囲内|Входит",
      outside: "Outside|不属于该网段|範囲外|Не входит",
      other:
        "Other address family|地址族不同|アドレス種別が異なります|Другое семейство",
      normalized: "Network boundary|规范网络地址|ネットワーク境界|Адрес сети",
      same: "Duplicate of|与以下行重复|重複先|Дубликат",
      parent: "Subset of|被以下行包含|次の範囲内|Входит в",
      child: "Contains|包含以下行|次を含む|Содержит",
      privateMode:
        "Private bypass hides the custom route list.|绕过私有地址时，自定义路由列表隐藏。|プライベート除外時は手動一覧が非表示です。|При обходе частных сетей ручной список скрыт.",
      emptyRoute:
        "No routes of this family. Android can fall back to a default route when enabled.|此地址族无路由，Android 启用该地址族时可能回退到默认路由。|対象の経路なし。有効な場合は既定経路に戻ることがあります。|Нет маршрутов этого семейства. Возможен возврат к маршруту по умолчанию.",
    },
    hint: "Try 192.168.11.1 or 2001:db8::1 with 2001:db8::/32. Boundaries include all addresses. Coverage alone does not determine a device route. NodeUnion v0.2.3 can fall back to a default route on route installation errors.|试试 192.168.11.1，或用 2001:db8::1 对照 2001:db8::/32。范围包括两端。数学归属不能证明实际出口。v0.2.3 添加路由异常可能回退到默认路由。|192.168.11.1 や 2001:db8::1 と 2001:db8::/32 で比較。両端を含みます。実経路は端末で確認。v0.2.3 は経路追加失敗時に既定経路に戻る場合があります。|Попробуйте 192.168.11.1 или 2001:db8::1 с 2001:db8::/32. Границы включены. Результат не определяет фактический маршрут. При ошибке добавления v0.2.3 может выбрать маршрут по умолчанию.",
    ref: "https://github.com/maiyulao/NodeUnion/blob/v0.2.3/android/service/src/main/java/com/jichanglianmeng/app/service/VpnService.kt#L136-L181",
  },
  "ipv6-path": {
    title:
      "IPv6 and AAAA-only site troubleshooting|IPv6 三层设置自查工具|IPv6 専用サイトが開かないときの設定確認|Проверка настроек для сайтов только с IPv6",
    summary:
      "Check core IPv6, effective DNS and Android VPN ingress independently. Find what to verify next.|分别检查内核、实际使用的 DNS 配置和 Android VPN 入站，定位纯 IPv6 网站打不开时的下一步。|コア、適用中の DNS、Android VPN の入口を分けて確認します。|Отдельно проверьте ядро, действующую настройку DNS и входящий трафик Android VPN.",
    fields: [
      [
        "Platform|平台|端末|Платформа",
        "0",
        ["Android", "Desktop|桌面端|デスクトップ|Компьютер"],
      ],
      [
        "Original dns.enable|原配置 dns.enable|元の dns.enable|Исходный dns.enable",
        "1",
        [off, on],
      ],
      ["Override DNS|覆写 DNS|DNS 上書き|Переопределение DNS", "0", [off, on]],
      ["Core IPv6|内核 IPv6|コア IPv6|IPv6 ядра", "1", [off, on]],
      [
        "Active dns.ipv6|生效来源的 dns.ipv6|適用元の dns.ipv6|Активный dns.ipv6",
        "0",
        [off, on, "Unknown|不确定|不明|Неизвестно"],
      ],
      [
        "VPN IPv6 ingress|VPN IPv6 入站|VPN IPv6 受信|Вход IPv6 VPN",
        "1",
        [off, on],
        "1",
      ],
    ],
    labels: {
      client:
        "Read client DNS values|请读取客户端 DNS 配置|アプリの DNS 設定を参照|Смотрите DNS клиента",
      profile:
        "Read profile DNS values|请读取订阅 DNS 配置|購読の DNS 設定を参照|Смотрите DNS профиля",
      kernelOn: "Core enabled|内核已启用|コア有効|Ядро включено",
      kernelOff:
        "Check core IPv6 first|先检查内核 IPv6|コア IPv6 を確認|Проверьте IPv6 ядра",
      dnsOff:
        "Check AAAA handling in the active DNS block|检查生效 DNS 段对 AAAA 的处理|有効な DNS の AAAA 処理を確認|Проверьте выдачу AAAA в активном DNS",
      dnsOn:
        "Check actual AAAA answers|确认实际 AAAA 应答|実際の AAAA 応答を確認|Проверьте ответы AAAA",
      vpnOn:
        "Inspect IPv6 routes after reconnect|重连后核对 IPv6 路由|再接続後に IPv6 経路を確認|Проверьте маршруты после переподключения",
      vpnOff:
        "IPv6 ingress disabled|IPv6 入站关闭|IPv6 受信が無効|Вход IPv6 отключён",
      checkPath:
        "Compare dual stack with IPv6 only|对照双栈与仅 IPv6|デュアルスタックと IPv6 専用を比較|Сравните двойной стек и только IPv6",
    },
    hint: "After changing the DNS source, recheck its IPv6 field. Dual stack may work over IPv4. Confirm the network and node support IPv6. No requests or leak tests are performed.|改变来源后重新核对该来源的 IPv6 值。双栈网站可能靠 IPv4 访问，请另查网络与节点是否支持 IPv6。工具不发起网络探测，也不判断泄漏。|DNS の参照元変更後は IPv6 値も再確認。IPv4 で成功する場合があります。回線とノードを確認。通信や漏えいテストは行いません。|После смены источника проверьте его IPv6. Двойной стек может работать по IPv4. Уточните поддержку сети и узла. Без сетевых запросов и тестов утечки.",
    example: "IPv6 → AAAA → VPN",
    guides: ["nodeDns", "exit", "dns"],
    ref: "https://github.com/maiyulao/NodeUnion/blob/v0.2.3/lib/views/config/network.dart#L129-L145",
  },
});
definitions["transfer-time"] = {
  title:
    "Download time and effective speed calculator|下载时间与实际带宽计算器|ダウンロード時間と実効速度の計算機|Калькулятор времени загрузки и скорости",
  summary:
    "Estimate time from file size and bandwidth. Compare two actual downloads of the same file in Mbps and MB/s.|根据文件大小和带宽估算耗时，再输入两次实际用时，对照有效速度与理论值。|容量と帯域から所要時間を計算し、同じファイルの 2 回の実測値を比較します。|Рассчитайте время по размеру и скорости канала. Сравните два замера одного файла в Мбит/с и МБ/с.",
  example: "10 GB ÷ 100 Mbps → 00:13:20",
  guides: ["latency", "stall", "usage", "nodes"],
  fields: [
    ["File size|文件大小|ファイルサイズ|Размер файла", "10"],
    [
      "Size unit|体积单位|容量の単位|Единица объёма",
      "0",
      ["GB", "GiB", "MB", "MiB"],
    ],
    ["Bandwidth|带宽|帯域幅|Скорость канала", "100"],
    [
      "Speed unit|速度单位|速度の単位|Единица скорости",
      "0",
      ["Mbps", "MB/s", "MiB/s"],
    ],
    [
      "A · elapsed seconds (optional)|A · 实际秒数（可选）|A · 実測秒数（任意）|A · секунд (необязательно)",
      "1200",
    ],
    [
      "B · elapsed seconds (optional)|B · 实际秒数（可选）|B · 実測秒数（任意）|B · секунд (необязательно)",
      "960",
    ],
  ],
  labels: {
    ideal:
      "Ideal time · h:m:s|理论用时 · 时分秒|理論時間・時分秒|Время без потерь · ч:м:с",
    speed: "Ideal throughput|理论吞吐量|理論速度|Теоретическая скорость",
    runA: "A · effective|A · 实际速度|A · 実効|A · по замеру",
    runB: "B · effective|B · 实际速度|B · 実効|B · по замеру",
    ratio:
      "B relative to A|B 相对 A 的速度|B の速度 ÷ A の速度|Скорость B относительно A",
  },
  hint: "1 byte = 8 bits. 1 GB = 10⁹ bytes and 1 GiB = 2³⁰ bytes. At 100 Mbps, 10 GB takes at least 800 s before overhead. For a fair comparison, use uncached transfers of equal size. No file is downloaded.|1 字节等于 8 比特。1 GB 为 10⁹ 字节，1 GiB 为 2³⁰ 字节。100 Mbps 传 10 GB 理论需 800 秒，实际还受协议开销影响。两次对照都应排除缓存并使用同样大小。工具不会下载文件。|1 バイトは 8 ビット。1 GB は 10⁹ バイト、1 GiB は 2³⁰ バイト。100 Mbps で 10 GB は理論上 800 秒です。実測は同じ容量でキャッシュを除いて比較。ダウンロードは行いません。|В байте 8 бит. 1 GB — 10⁹ байт, 1 GiB — 2³⁰. На 100 Мбит/с для 10 GB нужно 800 с без накладных расходов. Сравнивайте равные объёмы без кеша. Файлы не скачиваются.",
  ref: "https://physics.nist.gov/cuu/Units/binary.html",
};
