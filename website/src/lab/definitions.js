const on = "On|开|オン|Вкл.",
  off = "Off|关|オフ|Выкл.";
export const definitions = {
  "no-proxy-check": {
    title:
      "NO_PROXY tester for curl and Go|NO_PROXY 代理例外匹配测试器|NO_PROXY 除外設定の比較|Проверка исключений NO_PROXY",
    summary:
      "Compare the same destination in curl and Go. Find the entry that bypasses a configured HTTP proxy.|对比 curl 与 Go 对同一主机的判断，找出让请求绕过 HTTP 代理的例外项。|curl と Go で同じホストを比較し、HTTP プロキシを除外する項目を確認します。|Сравните curl и Go и найдите запись, из-за которой запрос идёт мимо HTTP-прокси.",
    example: ".example.org → example.org",
    guides: ["docker", "git", "tun"],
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
    guides: ["parse", "rollback", "auto", "override"],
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
