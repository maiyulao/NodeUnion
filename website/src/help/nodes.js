export default {
  "zh-CN": {
    latency: {
      title: "节点测速超时，为什么网页还能打开",
      summary:
        "延迟测试访问的是指定测试地址。网页请求可能走不同规则，也可能使用旧连接。用两轮对比找出差异。",
      menu: "节点 → 测试延迟",
      steps: [
        "记下网络、节点、模式和测试地址。在同一网络连续测两次，另外新开浏览器窗口访问平时使用的网站，确认它确实走目标节点。",
        "保持节点不变，在设置 → 基本配置 → 测速链接中记录原值，再换一个可信、响应较小的测试地址。节点或组自带的测试地址可能优先，请核对实际生效值。",
        "固定测试地址，换第二个节点。两个节点只在同一地址超时，优先查该地址可达性。只有一个节点在多个目标失败，再查节点。",
      ],
      verify:
        "例如 A 和 B 测同一地址都超时，但新请求均正常，不能据此断定两个节点都离线。延迟也不能代表下载带宽。",
      nextStep:
        "恢复原测速链接和节点。若配置指定的地址始终异常，请服务商核对测试目标。",
    },
    auto: {
      title: "节点列表里为什么没有自动选择",
      summary:
        "是否显示自动选择取决于当前出口经过的代理组。订阅里的节点数量再多，也不一定存在自动策略。",
      menu: "设置 → 高级设置 → 代理组与规则",
      steps: [
        "先记下连接页的分流模式与当前生效节点。找出当前出口使用的组，别把刚浏览过的其他组当作默认选择。",
        "只有手动选择器时，需要自己选节点。路径中具有 URLTest 或 Fallback 能力时，才可能显示自动选择。两种策略的切换条件并不相同。",
        "负载均衡或链式策略可能需要在高级页面管理。若界面提示当前配置没有可选节点，先清空筛选并核对订阅是否已应用。",
      ],
      verify:
        "对比两个配置的组类型。一个只有手动列表，另一个含自动策略时，两边按钮不同是合理结果。",
      nextStep:
        "保留可用的手动节点。需要自动切换时请服务商说明订阅是否提供相应组，不要靠给节点改名来启用功能。",
    },
    exit: {
      title: "切换节点后出口 IP 为什么没变",
      summary:
        "区分三个结果：你点击的节点、内核实际采用的路径，以及目标网站使用的出口。多个节点也可能共享出口。",
      menu: "节点 → 当前生效节点",
      steps: [
        "保持订阅和模式不变，选择另一个节点，等操作完成后核对当前生效节点。切换期间若提示失败，不要只看刚点过的行。",
        "在智能分流下，查询 IP 的网站也可能被直连或交给其他代理组。在代理组与规则中检查实际匹配，重新建立连接再测。",
        "通过具体节点旁的锁图标查询该节点的出口。分别记录节点 A、B 的检测结果，再与浏览器查询结果对照，注意这两种测试的路径不同。",
      ],
      verify:
        "若 A、B 检测地址不同而浏览器不变，优先检查应用接管和分流。若两者相同，可能共用上游出口，不能单凭 IP 判断切换失败。",
      nextStep:
        "切回原模式。若生效节点仍不符合预期，记录切换前后的组和模式，隐藏真实 IP 后求助。",
    },
    unlock: {
      title: "检测显示页面可达，为什么仍无法使用 ChatGPT 或 Netflix",
      summary:
        "NodeUnion 通过指定节点检查公开页面。下表解释八种状态，帮助你区分网络、区域提示、验证与账号权限。",
      menu: "节点 → 具体节点旁的锁 → 解锁检测",
      steps: [
        "选择一条具体节点，先确认出口 IP 和地区。检测通过这条节点发出，不需要它成为当前浏览器使用的默认线路。",
        "Netflix 检查的是特定片目页面，YouTube Premium 和 Disney+ 检查公开产品页面。能看到页面不代表能播放指定节目或完成订阅。",
        "ChatGPT、Claude 和 Gemini 使用公开页面信号。即使显示可能已解锁，也没有执行登录、发送消息或检查你的账号配额。",
      ],
      verify:
        "同一服务的登录状态、账号权限和实际应用路由都可能影响结果。若所有项目均超时，先查节点与网络。仅一个项目异常时查看该服务的官方状态。",
      nextStep:
        "看到验证或限流时暂停重试，按服务提示处理。不要把登录凭据交给第三方检测工具。",
    },
    usage: {
      title: "订阅额度和本机流量为什么对不上",
      summary:
        "一个数字来自服务商上次返回的订阅信息，另一个来自设备上的流量计数。先统一统计范围再比较。",
      menu: "连接 → 本机流量 / 订阅额度",
      steps: [
        "区分速率和累计值。带 /s 的上下箭头表示速率，本机累计值为本机上传与下载之和。",
        "URL 订阅的额度来自服务端 subscription-userinfo 信息。客户端将上报的上传和下载相加，再与总额度比较。总量缺失或不大于零时显示未知。",
        "假设本机上传 100 MB、下载 400 MB，则本机合计 500 MB。若订阅上次报告已用 2 GB，不能直接把差额当作异常扣费。",
      ],
      verify:
        "记录更新时间、使用该订阅的设备和统计周期，手动同步一次。未提供到期时间不等于永久有效。本地文件没有远程额度卡片。",
      nextStep:
        "账单问题请服务商解释计费周期和计量规则。不要公开完整订阅链接或账户截图。",
    },
    logs: {
      title: "如何导出 NodeUnion 日志并检查隐私信息",
      summary:
        "导出的文本会隐藏部分敏感字段，但域名、端口和其他上下文仍可能识别你的服务。先检查副本再求助。",
      menu: "设置 → 诊断工具 → 日志",
      steps: [
        "记下问题时间，只复现一次。打开日志页，点击另存图标。导出处理的是日志列表，不要假设屏幕搜索条件会限制导出内容。",
        "用本地文本编辑器打开副本。虚构示例 https://demo.invalid:8443/sub?id=123 会缩为 https://demo.invalid:8443/…，主机和端口仍在。",
        "仅保留报错前后必要的几行。检查 IP、域名、邮箱、设备路径、节点名、凭据及截图。用一致的代号替换，例如节点 A 和节点 B。",
      ],
      verify:
        "重新打开待发送的副本，搜索原域名及敏感词。确认别人能看到出错阶段和提示，却无法还原订阅地址。",
      nextStep:
        "下方模板只用你选择的设备与现象生成，不读取日志。复制后自行补充时间并复核，再决定是否发给支持人员。",
    },
  },
  en: {
    latency: {
      title: "Why a node times out but websites still work",
      summary:
        "A latency probe uses a chosen test URL. A browser may follow another rule or reuse an old connection. Compare two nodes and two targets.",
      menu: "Nodes → Test latency",
      steps: [
        "Note your network, node, mode and test URL. Repeat the test twice and open a fresh browser connection to a familiar website that actually uses this node.",
        "Keep the node fixed. Under Settings → Basic configuration → Test url, note the original and try a small trusted endpoint. A node or group can supply its own preferred test URL, so confirm which target is effective.",
        "Keep the target fixed and switch nodes. If both fail only on the same target, investigate that endpoint. One node failing across targets points back to that node.",
      ],
      verify:
        "If A and B both time out on one test but new requests succeed, the test alone cannot label both offline. Response time also cannot measure bandwidth.",
      nextStep:
        "Restore the original test URL and node. Ask the provider to check any fixed profile target that consistently fails.",
    },
    auto: {
      title: "Why automatic node selection is missing",
      summary:
        "The active exit path determines whether an automatic choice is available. A long node list alone does not imply an automatic strategy.",
      menu: "Settings → Advanced settings → Proxy groups and rules",
      steps: [
        "Note the routing mode and active node. Find the group used by the current exit, not just the last group you browsed.",
        "A manual selector requires a choice. A path containing URLTest or Fallback can offer automatic selection. Their switching conditions differ.",
        "Load balancing or relay strategies may require the advanced view. If there are no selectable nodes, clear filters and confirm the current profile was applied.",
      ],
      verify:
        "Compare a manual-only profile with one containing an automatic strategy. Different controls are expected even if both have the same node names.",
      nextStep:
        "Keep a working manual selection. Ask whether your provider offers an automatic group. Renaming a node does not enable a strategy.",
    },
    exit: {
      title: "Exit IP unchanged after switching nodes",
      summary:
        "Separate the node you tapped, the path accepted by the core and the route the website actually uses. Two nodes can share one exit.",
      menu: "Nodes → Active node",
      steps: [
        "Keep the profile and mode fixed. Choose another node, wait and read back the active node. A failed selection can leave the previous path in place.",
        "In Smart routing, the IP check site may go direct or through another group. Review the matching rule and create a new connection before testing.",
        "Use the lock next to each concrete node to check its exit separately. Compare A and B with the browser result. A direct node probe and a browser request can take different routes.",
      ],
      verify:
        "If A and B differ but the browser does not, review app capture and routing. If the probes agree, shared upstream egress is possible. IP alone cannot prove a failed switch.",
      nextStep:
        "Restore the original mode. If selection is still inconsistent, note the group and mode before and after the switch, hiding real IP addresses.",
    },
    unlock: {
      title: "ChatGPT or Netflix still unavailable after a positive node check",
      summary:
        "NodeUnion checks public pages through a specific node. Eight result types distinguish network errors, location messages, challenges and page access.",
      menu: "Nodes → Lock beside a node → Unlock check",
      steps: [
        "Select a concrete node and inspect its exit IP and region. Probing that node does not make it the browser’s default route.",
        "Netflix uses a particular title page. YouTube Premium and Disney+ use public product pages. Seeing those pages cannot establish playback rights or subscription eligibility.",
        "ChatGPT, Claude and Gemini use public page signals. A likely result does not sign in, send a prompt or test your account quota.",
      ],
      verify:
        "Account state, entitlements and app routing can differ. If all checks time out, inspect the node first. For a single service failure, review its official status.",
      nextStep:
        "Pause on a challenge or rate limit and follow service instructions. Keep account credentials out of third-party checkers.",
    },
    usage: {
      title: "Why device traffic differs from subscription usage",
      summary:
        "The device counter and the provider’s last usage report cover different scopes. Check units and timestamps before comparing them.",
      menu: "Connect → Device traffic / Subscription allowance",
      steps: [
        "Arrows marked /s show a rate. The device total adds uploaded and downloaded data, not the instantaneous rates.",
        "URL profiles can receive a subscription-userinfo header. NodeUnion adds reported upload and download and compares them with the reported total. Missing or nonpositive totals show as unknown.",
        "For example, 100 MB uploaded plus 400 MB downloaded gives 500 MB locally. A previous provider report of 2 GB used cannot by itself establish a billing discrepancy.",
      ],
      verify:
        "Note when the profile updated, other devices and the reporting period. Sync once. Unknown expiry does not mean perpetual access. Local files lack the remote allowance card.",
      nextStep:
        "Ask the provider how it counts usage and defines the period. Keep account screenshots and subscription URLs private.",
    },
    logs: {
      title: "Export NodeUnion logs and remove private information",
      summary:
        "Export masks some sensitive fields. Hosts, ports and surrounding context can still identify your service. Review a local copy first.",
      menu: "Settings → Diagnostics → Logs",
      steps: [
        "Record the time and reproduce once. Use the save icon on the Logs page. Export reads the log list, so a screen search is not a guarantee that only matching lines are saved.",
        "Open a copy in a local text editor. For example, https://demo.invalid:8443/sub?id=123 becomes https://demo.invalid:8443/… and still reveals a host and port.",
        "Keep only the relevant lines. Check IPs, domains, emails, file paths, node labels, credentials and screenshots. Use consistent substitutes like Node A and Node B.",
      ],
      verify:
        "Reopen the exact copy you intend to send and search for the original host and private fields. The failure stage should remain clear without exposing the URL.",
      nextStep:
        "The template below uses only device and symptom choices. It never reads logs. Add the time after copying and review before sharing with support.",
    },
  },
  ja: {
    latency: {
      title: "遅延テストがタイムアウトしてもサイトが開く理由",
      summary:
        "測定先と実際の閲覧先は異なります。二つのノードと二つの宛先で違いを確認します。",
      menu: "ノード → 遅延テスト",
      steps: [
        "ネットワーク、ノード、モード、測定先を控えます。二度測定し、対象ノードを使うサイトに新しい接続を作ります。",
        "ノードを固定し、設定 → 基本設定 → URLテストで元の値を控えてから軽量で信頼できる宛先を試します。グループ固有の URL が優先される場合は適用先を確認します。",
        "宛先を固定して別のノードを試します。同じ宛先だけ両方失敗するなら測定先を調べます。複数の宛先で一つだけ失敗するならそのノードを調べます。",
      ],
      verify:
        "A と B が同じ測定先で失敗しても新しい通信が成功するなら両方停止とは断定できません。応答時間から帯域幅も判断できません。",
      nextStep:
        "元の URL とノードに戻します。指定された測定先だけ失敗するなら提供元に確認します。",
    },
    auto: {
      title: "自動選択がノード一覧に表示されない理由",
      summary:
        "自動選択の有無は使用中の出口が通るグループで決まります。ノードが多くても手動のみの場合があります。",
      menu: "設定 → 詳細設定 → プロキシグループとルール",
      steps: [
        "接続モードと使用中のノードを控えます。最後に見たグループと実際の出口のグループを区別します。",
        "手動選択だけなら自分でノードを決めます。URLTest や Fallback が経路にある場合は自動選択が使えることがあります。切り替え条件は別です。",
        "負荷分散やリレーは詳細画面で扱う場合があります。候補がないときは絞り込みを解除し、設定の適用を確認します。",
      ],
      verify:
        "手動のみの設定と自動機能のある設定を比べます。同じノード名でも選択肢が異なることがあります。",
      nextStep:
        "動作する手動ノードを残します。自動グループが必要なら提供元に確認します。名前の変更だけでは有効になりません。",
    },
    exit: {
      title: "ノードを変更しても出口 IP が変わらない",
      summary:
        "選んだノード、コアが適用した経路、サイトへの実際の経路を分けます。複数のノードが出口を共有することもあります。",
      menu: "ノード → 使用中のノード",
      steps: [
        "設定とモードを固定して別のノードを選びます。完了後に適用中の表示を確認します。失敗時には以前の経路が残ることがあります。",
        "スマート振り分けでは IP 確認サイトが直接接続や別グループになる場合があります。一致するルールを確認し、新しい接続を作ります。",
        "各ノードの鍵から出口を個別に確認します。A と B の結果をブラウザーと比べます。個別検査とブラウザーの経路は異なる場合があります。",
      ],
      verify:
        "A と B が異なりブラウザーだけ変わらなければ対象アプリとルールを調べます。同じ出口なら共有の可能性もあり、IP だけでは失敗と断定できません。",
      nextStep:
        "元のモードに戻します。選択が合わない場合は前後のグループとモードを控え、実際の IP は伏せて相談します。",
    },
    unlock: {
      title: "ChatGPT や Netflix が到達可能でも使えない理由",
      summary:
        "指定ノードから公開ページを確認する機能です。八つの結果から通信エラー、地域表示、認証、ページ到達を区別します。",
      menu: "ノード → 鍵アイコン → 利用制限チェック",
      steps: [
        "個別ノードの出口 IP と地域を確認します。検査対象を選んでもブラウザーの既定の経路は変わりません。",
        "Netflix は特定作品、YouTube Premium と Disney+ は公開サービスページを確認します。再生権や契約資格までは確認できません。",
        "ChatGPT、Claude、Gemini は公開ページの特徴を調べます。利用できる見込みがあってもログイン、送信、利用枠の確認は行いません。",
      ],
      verify:
        "アカウントや実際の経路で結果が変わります。全件タイムアウトならノードを、一つだけなら公式の稼働状況を確認します。",
      nextStep:
        "認証や回数制限では再試行を控え、サービスの案内に従います。外部の検査サイトにパスワードを渡さないでください。",
    },
    usage: {
      title: "端末の通信量と契約データ容量が合わない理由",
      summary:
        "端末のカウンターと提供元から最後に取得した利用量は対象が異なります。単位と時刻をそろえて確認します。",
      menu: "接続 → 端末の通信量 / 契約データ容量",
      steps: [
        "矢印の /s は速度です。端末の合計は送信量と受信量を足した値です。",
        "URL 購読は subscription-userinfo から提供元の送受信量と総枠を取得できます。総枠がない場合や 0 以下の場合は不明になります。",
        "例として端末の送信 100 MB と受信 400 MB で合計 500 MB です。提供元の前回報告が 2 GB でも差だけで請求ミスとは判断できません。",
      ],
      verify:
        "更新時刻、他の端末、集計期間を確認し、一度同期します。期限不明は無期限の意味ではありません。ローカルファイルには契約枠の表示がありません。",
      nextStep:
        "集計期間と計量方法は提供元に確認します。購読 URL やアカウント画像の公開は避けます。",
    },
    logs: {
      title: "ログの書き出しと個人情報の確認方法",
      summary:
        "一部の値は自動で隠れますが、ホストやポートから提供元が分かる場合があります。共有前にコピーを確認します。",
      menu: "設定 → 診断 → ログ",
      steps: [
        "発生時刻を控えて一度再現し、ログ画面の保存アイコンを押します。書き出しはログ一覧が対象のため、画面の検索条件だけに頼らないでください。",
        "ローカルのエディターでコピーを開きます。例の https://demo.invalid:8443/sub?id=123 は https://demo.invalid:8443/… になってもホストとポートは残ります。",
        "必要な前後の行だけを残し、IP、ドメイン、メール、パス、ノード名、認証情報、画像を確認します。ノード A と B のように一貫した仮名にします。",
      ],
      verify:
        "送信予定のコピーを開き直し、元のホスト名や秘密情報を検索します。エラーの段階だけが伝わるか確認します。",
      nextStep:
        "下のテンプレートは端末と症状の選択だけを使い、ログは読みません。コピー後に時刻を補い、送信前に見直します。",
    },
  },
  ru: {
    latency: {
      title: "Почему тест узла выдаёт тайм-аут, а сайты работают",
      summary:
        "Проверка задержки обращается к тестовому URL. Браузер может использовать другое правило или старое соединение. Сравните два узла и два адреса.",
      menu: "Узлы → Проверить задержку",
      steps: [
        "Запишите сеть, узел, режим и адрес теста. Измерьте дважды и создайте новое соединение с сайтом, который действительно идёт через этот узел.",
        "Сохраните значение в разделе Настройки → Базовая конфигурация → Тест URL. Попробуйте небольшой доверенный ресурс на том же узле. Проверьте, не задан ли приоритетный URL в группе.",
        "Оставьте тот же адрес и смените узел. Если оба не отвечают лишь на одном адресе, проверьте его доступность. Если на разных адресах не работает один узел, проверьте узел.",
      ],
      verify:
        "Тайм-аут у A и B при успешных новых запросах не доказывает отключение обоих. Задержка также не измеряет пропускную способность.",
      nextStep:
        "Верните исходные настройки. Если сбой касается заданного провайдером адреса, уточните его у провайдера.",
    },
    auto: {
      title: "Почему нет автоматического выбора узла",
      summary:
        "Возможность автовыбора зависит от группы на активном пути. Даже длинный список серверов может предлагать только ручной выбор.",
      menu: "Настройки → Расширенные настройки → Группы прокси и правила",
      steps: [
        "Запишите режим и активный узел. Найдите группу действующего выхода. Последняя открытая группа может относиться к другому пути.",
        "В ручной группе узел выбирается вручную. Группы URLTest и Fallback могут дать автоматический вариант, но условия переключения различаются.",
        "Балансировка нагрузки и цепочки могут требовать расширенного экрана. Если список пуст, уберите фильтры и проверьте применение профиля.",
      ],
      verify:
        "Сравните ручной профиль и профиль с автоматической группой. При одинаковых названиях узлов элементы управления могут отличаться.",
      nextStep:
        "Оставьте рабочий узел. Уточните наличие автоматической группы у провайдера. Переименование узла не меняет стратегию.",
    },
    exit: {
      title: "Почему выходной IP не изменился после смены узла",
      summary:
        "Сравните выбранный узел, принятый ядром путь и маршрут сайта. У двух узлов может быть общий выход.",
      menu: "Узлы → Активный узел",
      steps: [
        "Не меняя профиль и режим, выберите другой узел. Дождитесь завершения и проверьте активную строку. При ошибке может сохраниться прежний путь.",
        "В умном режиме сайт проверки IP может идти напрямую или через другую группу. Проверьте правило и создайте новое соединение.",
        "Нажмите замок у каждого конкретного узла. Сравните результаты A и B с браузером. Проверка через узел и запрос браузера могут идти разными путями.",
      ],
      verify:
        "Если A и B различаются, а браузер нет, проверьте перехват и правила. Если адреса совпали, возможен общий выход. По одному IP нельзя доказать сбой.",
      nextStep:
        "Верните прежний режим. Для обращения запишите группу и режим до и после смены, скрыв реальные адреса.",
    },
    unlock: {
      title: "Почему ChatGPT или Netflix недоступны после проверки узла",
      summary:
        "NodeUnion проверяет открытые страницы через конкретный узел. Восемь результатов помогают отличить сетевую ошибку от ограничений и проверок.",
      menu: "Узлы → Замок у узла → Проверка доступа",
      steps: [
        "Выберите конкретный узел и проверьте IP и регион выхода. Проверка не меняет маршрут браузера.",
        "Для Netflix используется страница определённого фильма, для YouTube Premium и Disney+ — открытые страницы продукта. Они не подтверждают право просмотра или подписки.",
        "Для ChatGPT, Claude и Gemini анализируются признаки открытых страниц. Клиент не входит в аккаунт, не отправляет запрос в чат и не проверяет квоту.",
      ],
      verify:
        "Права аккаунта и маршруты могут отличаться. При общем тайм-ауте проверьте узел. При сбое одного сервиса посмотрите его официальный статус.",
      nextStep:
        "При проверке или лимите сделайте паузу и следуйте указаниям сервиса. Не передавайте пароль сторонним инструментам.",
    },
    usage: {
      title: "Почему трафик устройства отличается от расхода подписки",
      summary:
        "Устройство и провайдер измеряют разные объёмы. Сверьте единицы и время последнего отчёта, прежде чем сравнивать числа.",
      menu: "Подключение → Трафик устройства / Лимит подписки",
      steps: [
        "Стрелки с /s показывают скорость. Общий объём на устройстве равен сумме отправленных и полученных данных.",
        "Для URL-профиля провайдер может передать subscription-userinfo. Клиент складывает входящий и исходящий трафик и сравнивает с лимитом. Если лимит отсутствует или не больше нуля, он неизвестен.",
        "Например, 100 МБ отправлено и 400 МБ получено — всего 500 МБ. Если провайдер ранее указал 2 ГБ, разница сама по себе не доказывает ошибку начисления.",
      ],
      verify:
        "Проверьте время обновления, другие устройства и период. Синхронизируйте один раз. Неизвестная дата окончания не означает бессрочный доступ. У локального файла нет карточки квоты.",
      nextStep:
        "Уточните правила подсчёта у провайдера. Не публикуйте адрес подписки или снимок личного кабинета.",
    },
    logs: {
      title: "Как экспортировать логи и убрать личные данные",
      summary:
        "Экспорт скрывает отдельные поля, но адрес сервера и порт могут остаться. Перед обращением проверьте копию на устройстве.",
      menu: "Настройки → Диагностика → Логи",
      steps: [
        "Запишите время и повторите ошибку один раз. Нажмите значок сохранения в журнале. Экспорт обрабатывает список логов, поэтому не рассчитывайте, что экранный поиск ограничит файл.",
        "Откройте копию в локальном редакторе. Пример https://demo.invalid:8443/sub?id=123 превращается в https://demo.invalid:8443/… и по-прежнему показывает хост и порт.",
        "Оставьте только нужные строки. Проверьте IP, домены, почту, пути, названия узлов, ключи и снимки экрана. Заменяйте имена последовательно, например узел A и узел B.",
      ],
      verify:
        "Ещё раз откройте именно отправляемую копию и найдите исходный домен и личные сведения. Этап ошибки должен остаться понятным без раскрытия ссылки.",
      nextStep:
        "Шаблон ниже использует только выбор устройства и симптома. Логи не читаются. Добавьте время после копирования и проверьте текст перед отправкой.",
    },
  },
};
