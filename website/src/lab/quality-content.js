export const qualityTools = {
  "ping-stability": {
    title:
      "Ping stability, jitter and packet loss calculator|Ping 稳定性、抖动和丢包率对比分析器|Ping の安定性・揺らぎ・損失率を比較|Сравнение пинга, джиттера и потерь пакетов",
    summary:
      "Compare two series on one scale. Find spikes hidden by averages, P95 latency and consecutive timeouts.|用同一刻度对比两组延迟，找出平均值掩盖的尖峰、P95 延迟和连续超时。|同じ目盛で 2 組の遅延を比較。平均値では見えない急上昇、P95、連続タイムアウトを確認します。|Сравните две серии в одном масштабе. Найдите скачки, P95 задержки и серии пропущенных ответов.",
    example: "20 20 20 20 20 ↔ 5 5 5 5 80",
    guides: ["load", "latency", "obs", "discord"],
    fields: [
      ["A · ms|A · 毫秒|A・ミリ秒|A · мс", "20 20 20 20 20", "timing"],
      [
        "B · optional (ms)|B · 可选（毫秒）|B・任意（ミリ秒）|B · необязательно (мс)",
        "5 5 5 5 80",
        "timing",
      ],
      [
        "Same target and interval?|目标和采样间隔是否一致？|宛先と測定間隔は同じですか？|Узел и интервал совпадают?",
        "0",
        [
          "No / unsure|否或不确定|いいえ・不明|Нет или неизвестно",
          "Yes|是|はい|Да",
        ],
      ],
    ],
    intro:
      "Enter 1–300 times per series in milliseconds, separated by spaces. Use * for a timeout (orange). Both examples average 20 ms. Only B spikes to 80.|每组填 1 至 300 个毫秒数，用空格分隔，超时填 *（图中橙线）。两组示例均值都是 20 ms，只有 B 飙到 80。|各組 1〜300 個のミリ秒値を空白区切りで入力。タイムアウトは *（オレンジ線）。例の平均は両方 20 ms ですが B のみ 80 ms に上昇します。|Введите от 1 до 300 значений в мс через пробел. Пропуск — * (оранжевая черта). В примере среднее 20 мс у обеих серий, только B достигает 80.",
    labels: {
      timeline: "Response time|响应时间|応答時間|Время ответа",
      replies:
        "Replies / samples|有效回应 / 样本数|応答数 / 標本数|Ответы / пробы",
      loss: "Timeout rate|超时占比|タイムアウト率|Доля пропусков",
      longest:
        "Longest timeout streak|最长连续超时次数|連続タイムアウト最大回数|Максимум пропусков подряд",
      mean: "Mean|平均值|平均|Среднее",
      median: "Median|中位数|中央値|Медиана",
      p95: "95th percentile|第 95 百分位|95 パーセンタイル|95-й процентиль",
      range: "Minimum – maximum|最小值 – 最大值|最小 – 最大|Минимум – максимум",
      variation:
        "Mean absolute change|相邻有效样本平均绝对差|隣接する値の平均絶対差|Среднее изменение по модулю",
      noReply:
        "No valid replies. Latency unknown.|没有有效回应，无法确定延迟。|応答なし。遅延は不明です。|Нет ответов. Задержка неизвестна.",
      few: "Under 20 replies. P95 equals the maximum here.|有效回应不足 20 个，本组 P95 等于最大值。|応答が 20 未満のため P95 は最大値です。|Менее 20 ответов. P95 равен максимуму.",
      compare:
        "Compare equal-length runs to the same target at the same interval.|请用相同目标、间隔和样本数复测后比较。|宛先、間隔、標本数をそろえて比較してください。|Для сравнения нужны одинаковые адресат, интервал и число проб.",
    },
    hint: "P95 uses sorted reply number ⌈0.95 × replies⌉. Jitter here means the average absolute difference between consecutive replies, without bridging gaps. A dash means no pair. Missing ICMP replies alone do not prove game packet loss.|将有效值升序排列，P95 取第 ⌈0.95 × 有效数⌉ 项。这里的抖动取相邻延迟之差的绝对值再平均，不跨超时计算。没有有效对时显示横线。ICMP 无回应不能直接证明游戏丢包。|P95 は応答を昇順にした ⌈0.95 × 応答数⌉ 番目。揺らぎは連続する応答の絶対差の平均です。欠測をまたがず、組がなければ横線を表示。ICMP 欠測だけでゲームの損失は判断できません。|P95 — значение на позиции ⌈0,95 × число ответов⌉ после сортировки. Джиттер здесь — средняя абсолютная разница соседних ответов без пропусков. Тире означает отсутствие пар. Потери ICMP не доказывают потери в игре.",
    ref: "https://developer.apple.com/videos/play/wwdc2022/10078/",
  },
  "mtr-loss": {
    title:
      "MTR and WinMTR packet loss interpreter|MTR 与 WinMTR 丢包结果解读器|MTR・WinMTR のパケットロスを読み解く|Анализ потерь пакетов в MTR и WinMTR",
    summary:
      "Check whether missing responses continue to the destination. Compare hop percentages without exposing hostnames or IPs.|中间跳丢包 100% 代表线路有问题吗？只填统计数字，比较沿途与终点的回应情况。|途中の損失が宛先まで続くかを確認。IP やホスト名を入力せず、応答を比較できます。|Сравните потери на промежуточных узлах и конечном адресате без передачи имён и IP.",
    guides: ["load", "latency", "obs", "stall"],
    example: "0% → 80% → 0% → 0%",
    intro:
      "One row per hop: number, sent count, loss %. Use spaces. Up to 64 rows. No IPs. Try changing the last three percentages to 8.|每行依次填跳号、发包数、丢包百分比，用空格隔开。最多 64 行，无需 IP。试着把后三跳的丢包率都改为 8。|各行にホップ番号、送信数、損失率％を空白区切りで入力。64 行まで。IP は不要。後半 3 行を 8％ にしてみましょう。|В каждой строке через пробел укажите номер узла, число проб и процент потерь. До 64 строк, без IP. Измените последние три процента на 8.",
    fields: [
      [
        "Hop · Sent · Loss %|跳号 · 发包数 · 丢包率 %|ホップ · 送信数 · 損失率 %|Узел · Отправлено · Потери %",
        "1 100 0\n2 100 80\n3 100 0\n4 100 0",
        "text",
      ],
      [
        "Last row|末行身份|最終行|Последняя строка",
        "1",
        [
          "Unknown / missing destination|未知或缺少终点|不明・宛先なし|Неизвестно или цель отсутствует",
          "Confirmed destination|确认为目标|宛先を確認済み|Подтверждённая цель",
        ],
      ],
    ],
    labels: {
      hop: "Hop|中间跳|経由|Узел",
      target: "Destination|终点|宛先|Цель",
      middle:
        "Earlier replies missing, no final loss observed. A router may limit replies.|中间跳缺少回应，但终点未见丢包。中间设备可能限制回应。|途中で応答が欠けても宛先の損失は 0 です。応答制限の可能性があります。|На промежуточных узлах есть пропуски, на цели нет. Возможен лимит ответов.",
      uncertain:
        "Destination unconfirmed or silent. End-to-end loss is unknown.|终点不明或完全无回应，无法判断端到端丢包。|宛先が不明または無応答。経路全体の損失は判定できません。|Цель не подтверждена или не отвечает. Сквозные потери неизвестны.",
      persistent:
        "Both final rows show missing replies. Repeat during the symptom and at idle.|最后两行均有部分回应缺失。分别在故障时和空闲时复测。|最後の 2 行で一部欠測。症状発生時とアイドル時に再確認します。|Пропуски в двух последних строках. Сравните при сбое и в покое.",
      endLoss:
        "Some destination replies missing. Compare application errors at the same time.|部分终点回应缺失。对照同时段的应用错误。|宛先の応答が一部欠けています。同時刻のアプリのエラーと比較してください。|Нет части ответов цели. Сверьте ошибки приложения за тот же период.",
      clean:
        "No reported loss in this sample.|本次样本未报告丢包。|今回の標本に損失はありません。|В этой выборке потерь нет.",
      fewHops:
        "Fewer than 20 probes on a row. Treat percentages cautiously.|有行不足 20 次，百分比容易波动。|20 回未満の行があり、割合が変動しやすいです。|Есть строки с числом проб менее 20. Доля нестабильна.",
      unequal:
        "Different sent counts. Check the measurement windows.|各行发包数不同，请核对采样时段。|送信数が異なります。測定期間を確認してください。|Разное число проб. Сверьте периоды измерения.",
    },
    hint: "Each bar is that row’s missing response rate. Never add these percentages. A single report cannot identify a faulty operator. Confirm the last hop before interpreting it.|横条表示该行未回应比例，不能逐跳相加。单份报告不能锁定故障运营商。请先核实末行确为目标。|棒は各行の欠測率です。合計せず、単一の結果で事業者を断定しないでください。最終行が宛先か確認します。|Полоса показывает долю пропусков строки. Проценты не суммируют. Один отчёт не определяет виновного оператора. Убедитесь, что последняя строка — цель.",
    ref: "https://www.cloudflare.com/learning/network-layer/what-is-mtr/",
  },
  "stream-data": {
    title:
      "Stream bitrate, data usage and time calculator|直播码率、视频流量与可用时长计算器|配信ビットレート・通信量・視聴時間の計算|Калькулятор битрейта, трафика и времени стрима",
    summary:
      "Estimate OBS data per hour, hours left on a data cap, or a video bitrate that leaves room for audio.|OBS 直播 6000 码率一小时多少流量？按音视频码率、时长和额外开销计算，也能按额度反推。|OBS 配信の 1 時間の通信量、残り時間、音声を含めて上限に収まる映像ビットレートを計算。|Рассчитайте расход OBS в час, доступное время по лимиту или битрейт видео с учётом звука.",
    example: "6000 + 160 kbps → 2.772 GB/h",
    guides: ["obs", "usage", "load"],
    fields: [
      [
        "Calculate|计算目标|計算対象|Рассчитать",
        "0",
        [
          "Data used|预计流量|通信量|Трафик",
          "Time left|可用时长|残り時間|Время",
          "Video bitrate limit|视频码率上限|映像の上限|Битрейт видео",
        ],
      ],
      [
        "Video · kbps|视频 · kbps|映像 · kbps|Видео · кбит/с",
        "6000",
        null,
        "2",
      ],
      ["Audio · kbps|音频 · kbps|音声 · kbps|Звук · кбит/с", "160"],
      ["Hours per day|每天小时数|時間/日|Часов в день", "3"],
      ["Days (1–366)|天数（1–366）|日数（1〜366）|Дней (1–366)", "20"],
      ["Data cap|可用额度|容量上限|Лимит", "100", null, "0"],
      ["Data unit|流量单位|単位|Единица", "0", ["GB", "GiB"]],
      ["Overhead %|额外开销 %|追加分 %|Накладные расходы %", "0"],
      [
        "Upper video rate · optional kbps|可选视频上限 · kbps|映像上限・任意 kbps|Верхняя граница видео · кбит/с (необязательно)",
        "",
        null,
        "2",
      ],
    ],
    labels: {
      minute: "Per minute|每分钟|毎分|В минуту",
      hour: "Per hour|每小时|毎時|В час",
      day: "Per day|每天|1 日|В день",
      need: "Planned total|计划总用量|合計|За период",
      videoShare:
        "Video share at base rate|基准码率下视频占比|基準値での映像比率|Доля видео при базовом битрейте",
      hours: "Hours left|可用小时数|残り時間|Осталось часов",
      daily:
        "Days at this pace|按当前计划可用天数|この条件での日数|Дней при этом режиме",
      maxVideo:
        "Maximum average video rate|视频平均码率上限|平均映像レート上限|Предел среднего битрейта видео",
      period: "Total time|计划时长|合計時間|Длительность",
      totalRate:
        "Audio + video budget|音视频总码率预算|音声と映像の合計|Бюджет видео и звука",
      audioOnly:
        "Audio alone uses the budget. Reduce hours or audio bitrate.|仅音频已用尽预算，请缩短时长或降低音频码率。|音声だけで上限です。時間か音声レートを下げてください。|Лимит исчерпан звуком. Сократите время или битрейт звука.",
    },
    hint: "GB/h = (video + audio in kbps) × 0.00045 × (1 + overhead % ÷ 100). 1 GiB = 2³⁰ bytes. Add an upper video rate to see a range. Resolution alone cannot determine traffic. Excludes other apps.|每小时 GB = 音视频总 kbps × 0.00045 × (1 + 开销百分数 ÷ 100)。1 GiB = 2³⁰ 字节。填写视频上限可看区间。仅凭分辨率无法定量，未计其他应用。|毎時 GB = 合計 kbps × 0.00045 × (1 + 追加率 ÷ 100)。1 GiB = 2³⁰ バイト。上限入力で範囲を表示。解像度だけでは決まりません。他のアプリは含みません。|ГБ в час = сумма кбит/с × 0,00045 × (1 + процент расходов ÷ 100). 1 GiB = 2³⁰ байт. Задайте верхнюю границу для диапазона. Одного разрешения недостаточно. Другие приложения не учтены.",
    ref: "https://obsproject.com/kb/stream-connection-troubleshooting",
  },
};

qualityTools["system-proxy-exceptions"] = {
  title:
    "System proxy exception checker for hostnames|系统代理例外与域名通配符检查器|システムプロキシの除外ドメインを確認|Проверка исключений системного прокси",
  summary:
    "Compare manual proxy exclusions in Chromium, macOS CFNetwork and GLib. See which entries could explain a missing connection.|对比 Chromium、macOS CFNetwork 和 GLib 对例外域名的处理，定位可能让网站绕过系统代理的条目。|Chromium、macOS CFNetwork、GLib の除外リストを比較し、一致する項目を確認します。|Сравните правила исключений Chromium, macOS CFNetwork и GLib и найдите совпадающие записи.",
  guides: ["macService", "tun", "firefox", "winUpdate", "chromeTunnel"],
  example: "*.example.org ↔ example.org",
  fields: [
    [
      "Proxy mode|代理方式|プロキシ方式|Режим",
      "0",
      [
        "Manual|手动代理|手動|Вручную",
        "PAC / WPAD",
        "App-specific / unknown|应用独立配置或未知|アプリ独自・不明|Приложение или неизвестно",
        "Off|关闭|オフ|Выключен",
      ],
    ],
    [
      "Platform and resolver|平台与匹配方式|環境と判定方式|Система и обработчик",
      "0",
      [
        "Windows / Chromium · manual list|Windows 等 / Chromium 手动列表|Windows 等 / Chromium 手動|Windows и др. / Chromium вручную",
        "macOS · CFNetwork",
        "Linux · GLib GSimpleProxyResolver",
        "WinHTTP / KDE / other|WinHTTP、KDE 或其他|WinHTTP・KDE など|WinHTTP, KDE и прочие",
      ],
    ],
    [
      "Host without scheme or port|纯域名，不填协议和端口|ホスト名のみ|Только домен",
      "api.example.org",
    ],
    [
      "Exceptions · one per line|例外列表 · 每行一项|除外項目・1 行 1 件|По одному исключению в строке",
      "*.example.org\nfiles.example.net",
      "text",
    ],
  ],
  intro:
    "Try example.org without api. Our local test matched *.example.org at the root only in GLib. Compare the resolver used by your app.|删掉 api. 再试。我们的本地样例中，只有 GLib 用 *.example.org 匹配了根域 example.org。请选应用实际使用的匹配方式。|api. を外して比較。検証では *.example.org で親ドメインに一致したのは GLib のみ。アプリの方式を選んでください。|Уберите api. В нашем тесте только GLib сопоставил *.example.org с самим example.org. Выберите обработчик приложения.",
  labels: {
    match:
      "Possible exception · entry number|可能命中的例外序号|一致候補の番号|Номера совпадений",
    miss: "No match in the supplied list|所填列表未命中|入力リストに一致なし|В списке совпадений нет",
    unsupported:
      "Entries outside this model|不能推演的条目|対象外の項目|Неподдерживаемые записи",
    domainOnly:
      "Use an ASCII domain with a dot. IPs and local aliases are out of scope.|请输入带点的 ASCII 域名。IP 与本机别名不在范围内。|ドット付き ASCII ドメインのみ。IP やローカル別名は対象外です。|Введите домен ASCII с точкой, без IP и локальных псевдонимов.",
    scope:
      "Only a supported manual list can be evaluated. No PAC runs here.|仅推演支持的手动列表。不会执行 PAC 脚本。|対応する手動設定だけ判定します。PAC は実行しません。|Доступны только указанные ручные списки. PAC не запускается.",
    chrome:
      "Chromium manual rules · *example.org can include badexample.org. This is not a WinHTTP test.|Chromium 手动规则中 *example.org 也能匹配 badexample.org。结果不适用于 WinHTTP。|Chromium の *example.org は badexample.org も含みます。WinHTTP の判定ではありません。|В Chromium *example.org охватывает и badexample.org. Результат не относится к WinHTTP.",
    mac: "CFNetwork · plain names match exactly. *.example.org covers subdomains.|CFNetwork 中普通名称精确匹配，*.example.org 覆盖子域。|CFNetwork では通常名は完全一致、*.example.org はサブドメイン用です。|CFNetwork сравнивает обычные имена точно. *.example.org задаёт поддомены.",
    glib: "GLib · example.org and *.example.org both include the root and subdomains.|GLib 中 example.org 与 *.example.org 都包含根域及子域。|GLib は example.org と *.example.org の両方で親と子に一致します。|GLib включает сам домен и поддомены для обеих форм example.org и *.example.org.",
  },
  hint: "Offline examples: Chrome 159 manual rules on macOS, CFNetwork on macOS 27.3 and GLib 2.82.4. Up to 80 entries. Test a new connection separately. The OS, application and TUN can apply different rules.|离线样例基于 macOS 上的 Chrome 159 手动规则、macOS 27.3 CFNetwork 与 GLib 2.82.4。最多 80 项。实际路径请用新连接确认，系统、应用和 TUN 可各自处理流量。|macOS 上の Chrome 159 手動設定、macOS 27.3 CFNetwork、GLib 2.82.4 で確認した例です。80 件まで。OS、アプリ、TUN の経路は新しい接続で確認します。|Примеры проверены с Chrome 159 на macOS, CFNetwork macOS 27.3 и GLib 2.82.4. До 80 записей. Проверьте реальный путь новым соединением с учётом ОС, приложения и TUN.",
  ref: "https://chromium.googlesource.com/chromium/src/+/HEAD/net/docs/proxy.md",
  other: "https://docs.gtk.org/gio/class.SimpleProxyResolver.html",
};
