export const utilities = {
  "subscription-info": {
    title:
      "Clash subscription-userinfo parser|Clash 订阅流量与到期时间检查器|Clash の購読量と有効期限を確認|Проверка трафика и срока подписки Clash",
    summary:
      "Check a subscription-userinfo header for missing counters, repeated fields and confusing expiry dates.|解析 subscription-userinfo，区分缺失、零值和重复字段，查清剩余流量与到期时间异常。|subscription-userinfo の欠落、重複、秒とミリ秒の違いを確認します。|Проверьте пропуски, повторы и единицы времени в заголовке subscription-userinfo.",
    guides: ["usage", "updates", "parse"],
    example: "upload + download → GiB",
    fields: [
      [
        "Values only · no URL|仅填以下四项，不要粘贴链接|値のみ。URL 不可|Только значения, без URL",
        "upload=1073741824; download=5368709120; total=107374182400; expire=1893456000",
        "text",
      ],
    ],
    labels: {
      upload: "Upload|上传|送信|Отправлено",
      download: "Download|下载|受信|Получено",
      total: "Quota|总额度|上限|Лимит",
      used: "Used|已用|使用済み|Использовано",
      remaining: "Remaining|剩余|残り|Остаток",
      share: "Usage|占比|使用率|Доля",
      excess: "Over quota|已超额度|超過分|Превышение",
      noQuota:
        "No positive quota reported|没有有效的正额度|上限が不明です|Положительный лимит не указан",
      missingField:
        "Missing or invalid · client default|缺失或无效 · 客户端默认值|欠落・無効時の既定値|Нет допустимого значения · по умолчанию",
      duplicate: "Repeated field|重复字段|重複|Повтор",
      ignored: "Ignored value|已忽略无效值|無効な値を無視|Значение пропущено",
      more: "More warnings|其他提示数|他の警告数|Ещё предупреждений",
      fieldsOnly:
        "Only upload, download, total and expire are accepted|仅接受 upload、download、total、expire|upload、download、total、expire のみ|Допустимы только upload, download, total и expire",
      noDate:
        "Zero · no usable date|零值 · 无可用日期|0・期限不明|Ноль · дата неизвестна",
      expiry: "Expiry|到期时间|期限|Срок",
      millis:
        "13 digits · possible milliseconds, preview only|疑似毫秒值 · 仅预览换算|13 桁・ミリ秒と仮定した例|13 цифр · если это миллисекунды",
      localDate: "Local equivalent|对应本地时间|現地時刻|Местное время",
      range: "Date out of range|日期超出范围|日付が範囲外|Дата вне диапазона",
    },
    hint: "Separate decimal integers with semicolons. NodeUnion reads expiry in seconds and keeps the last valid nonnegative value. Try total=1000;total=-1. Missing counters default to zero in the app but cannot prove actual use.|用分号分隔十进制整数。NodeUnion 按秒读取期限，保留最后一个有效非负值。试试 total=1000;total=-1。缺失值在客户端默认显示为零，不能据此认定没有使用流量。|10 進整数をセミコロンで区切ります。期限は秒単位で、最後の有効な非負値を採用します。total=1000;total=-1 を試してください。欠落時の 0 は未使用の証明にはなりません。|Разделяйте целые числа точкой с запятой. Срок задан в секундах. Берётся последнее неотрицательное значение. Попробуйте total=1000;total=-1. Ноль по умолчанию не доказывает отсутствие трафика.",
    ref: "https://github.com/maiyulao/NodeUnion/blob/v0.2.3/lib/models/profile.dart",
  },
  "proxy-address": {
    title:
      "Which host proxy address should I use?|本机代理地址选择器|ホストのプロキシアドレスを選ぶ|Выбор адреса прокси на хосте",
    summary:
      "Find the HTTP proxy address for an Android emulator, Docker container or phone. See what localhost actually refers to.|模拟器、Docker 容器和手机应该填哪个地址？按请求来源和监听范围判断 localhost 指向谁。|Android エミュレータ、Docker コンテナ、スマホから接続する HTTP プロキシの候補を表示します。|Узнайте, куда ведёт localhost в эмуляторе Android, контейнере Docker или на телефоне.",
    guides: ["emulator", "buildProxy", "docker", "lan", "wsl", "gradle"],
    example: "10.0.2.2 → 127.0.0.1",
    fields: [
      [
        "Request from|请求来自|接続元|Источник",
        "1",
        [
          "Same host|同一主机|同じホスト|Тот же компьютер",
          "Android Studio AVD · Android",
          "Docker Desktop · container|Docker Desktop 容器|Docker Desktop コンテナ|Контейнер Docker Desktop",
          "Linux Docker Engine · bridge",
          "LAN phone|同一局域网手机|同じ LAN のスマホ|Телефон в локальной сети",
          "Remote host / other|远程主机或其他|別ホスト・その他|Другой хост",
        ],
      ],
      [
        "Host HTTP listener|主机 HTTP 代理监听范围|ホストの待受範囲|Где слушает HTTP-прокси",
        "0",
        [
          "127.0.0.1",
          "Loopback + trusted interface|回环与受信任接口|ループバックと信頼済みの接続先|Локально и на доверенном интерфейсе",
          "Unknown|不确定|不明|Неизвестно",
        ],
      ],
      [
        "HTTP / mixed port|HTTP 或混合端口|HTTP・混合ポート|Порт HTTP или mixed",
        "7890",
      ],
    ],
    labels: {
      path: "Route|路径|経路|Путь",
      candidate: "Address to verify|待验证地址|確認する候補|Адрес для проверки",
      remote:
        "Check the remote host’s network first|先核实远程主机网络|先にリモート側を確認|Проверьте сеть удалённого хоста",
      listen:
        "Check bound interfaces before choosing an address|先确认监听接口|待受先を確認|Уточните интерфейс",
      self: "Use the local HTTP listener|使用本机 HTTP 监听端口|ローカルの HTTP ポートを使用|Используйте локальный порт HTTP",
      avd: "Inside the standard AVD only. Not a physical phone.|仅适用于标准 AVD 内部，不适用于真机|標準 AVD 内のみ。実機は対象外|Только внутри стандартного AVD",
      loopOnly:
        "Loopback only. Do not assume the guest can reach it.|仅监听回环，不能假定来宾设备可达|ループバックのみ。外部からの到達は未確認|Только loopback. Доступ из гостевой системы не гарантирован.",
      lan: "Use the host’s trusted LAN IP plus this port|主机受信任的局域网 IP 加此端口|ホストの LAN IP にポートを追加|IP хоста в доверенной сети и порт",
      gateway:
        "Requires a host-gateway mapping for host.docker.internal|需为 host.docker.internal 配置 host-gateway 映射|host.docker.internal の host-gateway 設定が必要|Требуется привязка host.docker.internal к host-gateway",
      desktop:
        "Confirm Docker Desktop resolves this host|确认 Docker Desktop 能解析该主机|Docker Desktop で名前解決を確認|Проверьте разрешение имени в Docker Desktop",
    },
    hint: "localhost belongs to the caller. Verify one new request in the host’s connection list. Keep access limited to trusted clients. No connectivity probe runs here.|localhost 属于发起请求的环境。用一次新请求核对主机连接列表。仅允许可信客户端访问。本工具不发起网络探测。|localhost は接続元自身です。ホスト側の接続一覧で新しい通信を確認し、接続元を信頼できる端末に限定します。通信テストは行いません。|localhost относится к отправителю. Проверьте новый запрос в списке соединений хоста. Разрешайте доступ только доверенным устройствам. Сетевых проверок нет.",
    ref: "https://developer.android.com/studio/run/emulator-networking-address",
    other: "https://docs.docker.com/desktop/features/networking/",
  },
  "curl-timing": {
    title:
      "curl timing waterfall and TTFB comparison|curl 请求耗时瀑布图与首字节时间对比|curl の時間内訳と TTFB 比較|Диаграмма времени curl и сравнение TTFB",
    summary:
      "Compare two curl write-out samples. Split cumulative times into connection, TLS, first byte wait and body transfer.|对比两次 curl -w 输出，将累计秒数拆成建立连接、TLS、等待首字节及传输时间。|curl -w の累積秒数から接続、TLS、最初のバイトまでの待ち時間と転送を比較します。|Сравните два вывода curl -w по этапам соединения, TLS, ожидания первого байта и передачи.",
    guides: ["curlError", "tlsProxy", "stall", "latency"],
    example: "DNS → TCP → TLS → TTFB",
    fields: [
      [
        "A · seconds|A · 累计秒数|A・累積秒数|A · секунды",
        "0.032 0.120 0.235 0.470 0.537",
        "timing",
      ],
      [
        "B · optional|B · 可选|B・任意|B · необязательно",
        "0.021 0.081 0.167 0.312 0.395",
        "timing",
      ],
      [
        "Request type|请求类型|通信の種類|Тип запроса",
        "0",
        [
          "New direct HTTP/1.1 or HTTP/2|直连新建 HTTP/1.1 或 HTTP/2|新規の直接接続 HTTP/1.1・2|Прямое новое HTTP/1.1 или HTTP/2",
          "Proxy / redirect / reuse / other|代理、跳转、复用或其他|プロキシ・転送・再利用など|Прокси, переходы, повторное или иное",
        ],
      ],
    ],
    labels: {
      duration: "Total|总耗时|合計|Всего",
      dns: "DNS|DNS|DNS|DNS",
      connect: "TCP|TCP|TCP|TCP",
      tls: "TLS|TLS|TLS|TLS",
      wait: "Wait until first byte after setup|连接就绪至首字节|接続後から最初のバイトまで|От подключения до первого байта",
      body: "After first byte|首字节之后|受信開始以降|После первого байта",
      aggregate:
        "Total only · phases uncertain|只能确认总耗时 · 阶段不可拆分|分離できないため合計のみ|Только итог · этапы неразделимы",
      order:
        "Check cumulative time order|请检查累计时间顺序|累積時間の順番を確認|Проверьте порядок меток",
      delta: "B − A|B − A|B − A|B − A",
    },
    command:
      "curl -sS -o /dev/null -w '%{time_namelookup} %{time_connect} %{time_appconnect} %{time_starttransfer} %{time_total}\\n' https://example.org/",
    hint: "Paste five seconds values in the order shown above. TTFB is the fourth value, including setup. The wait also includes transit. Zero TLS is normal for HTTP. For proxies or reused connections select totals only.|按上方命令顺序填写五个秒数。第四项 TTFB 包括建连，等待段也含网络往返。普通 HTTP 的 TLS 可为零。使用代理或复用连接时请选择第二项，只比较总时间。|上記の順で秒数を 5 個入力。4 番目の TTFB は接続時間を含み、待ち時間には往復も含まれます。HTTP の TLS は 0 で構いません。プロキシや再利用は合計のみを選択。|Введите пять значений в указанном порядке. Четвёртое — TTFB вместе с подключением. Ожидание включает передачу по сети. Для HTTP время TLS может быть нулевым. Для прокси и повторных соединений выберите второй режим.",
    ref: "https://curl.se/docs/manpage.html",
  },
};
