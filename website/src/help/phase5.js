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
  },
};
