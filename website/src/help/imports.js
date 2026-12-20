export default {
  "zh-CN": {
    formats: {
      title: "订阅链接、单节点链接和 YAML 文件怎么导入",
      summary:
        "同样是从服务商复制的内容，网页地址、单节点分享串和完整配置文件需要走不同入口。",
      menu: "订阅 → 添加",
      steps: [
        "先看来源。https://example.org/sub 是地址形式示例，实际需要服务商的专用订阅地址。不要把登录页或带说明的整段消息粘进去。",
        "若拿到的是保存在设备上的完整 YAML 配置，选文件。仅把一行分享串改名为 .yaml 不会补齐配置。",
        "以 vmess:// 或 ss:// 开头的是单节点分享串，不能直接当作 HTTP 订阅。请向提供方索取兼容的订阅地址或完整配置。",
      ],
      verify:
        "地址通过校验后还要成功下载和解析。核对新条目的名称、可选节点和当前启用的配置。",
      nextStep:
        "保留原配置。若链接可能含凭据，不要交给在线转换站，先在服务商后台核对格式。",
    },
    gallery: {
      title: "安卓如何从相册导入订阅二维码截图",
      summary:
        "二维码就在这台手机上时，可以直接选图。截图含多个二维码时，第一个有效网址可能与预期不同。",
      menu: "订阅 → 添加 → 二维码",
      steps: [
        "先在相册复制截图，只保留订阅码及四周白边。若同时有付款码或社群码，先裁掉它们。",
        "进入扫码页，点图片入口选择副本。v0.2.3 按识别结果顺序寻找第一个有效订阅网址，顺序不保证从左到右。",
        "若没有有效网址，检查截图是否完整、清晰。单节点二维码或普通文本码可能不适用于此入口。",
      ],
      verify:
        "回到订阅列表检查条目与服务商是否一致。截图能被识别，不代表地址一定返回有效配置。",
      nextStep:
        "若来源不明，取消导入。改用服务商的订阅 URL，妥善删除或保存含私密信息的截图。",
    },
    links: {
      title: "网页一键导入没有打开 NodeUnion",
      summary:
        "根据客户端是否被唤起，区分浏览器交接、重复点击和订阅下载三个环节。",
      menu: "服务商页面 → 导入 → 订阅",
      steps: [
        "外部浏览器需要把安装链接交给系统。若内置聊天浏览器没有反应，在可信的系统浏览器打开同一服务商页面再试一次。",
        "若客户端已打开，先处理已有的导入窗口。外部链接监听器会忽略处理中或约五秒内重复收到的同一地址。",
        "应用内服务页可直接处理支持的 install-config 链接。按钮缺失或参数为空时，复制原始 HTTP(S) 订阅地址，在订阅页手动添加。",
      ],
      verify:
        "手动导入成功说明地址可用，问题更可能出在网页交接。若已经出现下载错误，改查订阅响应。",
      nextStep:
        "不要为了测试反复添加或公开安装链接。核对服务商域名后再决定是否确认。",
    },
    duplicate: {
      title: "为什么换了链接备注仍提示订阅已存在",
      summary:
        "同一订阅加上不同的井号备注，仍可能对应同一条记录。先判断想要更新还是新增。",
      menu: "订阅 → 添加 → URL",
      steps: [
        "对比虚构地址 https://example.org/s#A 和 https://example.org/s#B。客户端比较前会去除片段，两者都变为 /s。",
        "查询部分不同，例如 /s?id=1 和 /s?id=2，会保留在比较中。不要自行改动真实链接中的签名参数。",
        "确认更新会刷新已有订阅，取消则不更新。真正新增一条时，只有尚无当前配置才会自动尝试应用。",
      ],
      verify:
        "对比列表数量、更新时间和当前配置。条目数不变且更新时间改变，符合更新原记录的结果。",
      nextStep:
        "不确定时先取消。若只想改变显示名称，在已有订阅的编辑页修改名称并保留原地址。",
    },
    parse: {
      title: "订阅地址能打开，为什么解析失败",
      summary:
        "浏览器能显示内容，只说明收到了响应。按实际提示区分登录页、证书问题和配置格式。",
      menu: "订阅 → 菜单 → 同步",
      steps: [
        "若出现登录表单或验证码，核对是否复制了账户页面。浏览器已登录时的内容可能和客户端请求得到的不同。",
        "若提示 HTTPS 证书错误，先核对设备时间和服务商域名。让服务商检查证书链和有效期，不要关闭校验。",
        "若下载已完成但配置报错，记录行号和错误类型。向服务商确认该地址返回兼容配置，避免直接发送包含凭据的整行。",
      ],
      verify:
        "同步一次并核对更新时间，再打开节点列表。解析成功而列表空时，检查当前订阅和地区筛选。",
      nextStep:
        "保留上一份可用配置。若返回的是过期提示，先核对订阅状态，反复同步不会改变权限。",
    },
    rollback: {
      title: "配置切换失败后，怎样判断旧订阅仍在生效",
      summary:
        "切换失败时客户端会尝试恢复。列表仍选中原订阅，不能单独证明内核和连接已经恢复。",
      menu: "订阅 → 连接 → 节点",
      steps: [
        "先记录切换前的订阅与节点。失败后确认当前条目的名称，暂时不要删除旧文件或反复切换。",
        "回到连接页。若仍在运行，检查节点页的当前生效节点，再新建一次访问。旧网页可能沿用已有连接。",
        "若已停止或提示恢复失败，先按恢复提示处理。v0.2.3 在恢复旧配置也失败时会清除已应用标记并停止运行。",
      ],
      verify:
        "原配置、可选节点和新请求都正常时，再单独检查候选配置。若恢复后仍未连接，手动选择已知可用的配置。",
      nextStep:
        "保留两份配置，记录失败阶段。不要在没有备份时用问题配置覆盖旧文件。",
    },
  },
  en: {
    formats: {
      title: "Subscription URL, proxy link or YAML file?",
      summary:
        "Identify what your provider sent before choosing an import method. The URL field expects a network address, while a local profile is read from disk.",
      menu: "Subscriptions → Add",
      steps: [
        "A URL looks like https://example.org/sub. Copy the private subscription address alone, without the surrounding message or account sign-in page.",
        "Choose File for a complete local YAML profile. Renaming a line of text to .yaml does not create the missing configuration.",
        "A string beginning with vmess:// or ss:// describes a single node. The HTTP subscription field cannot fetch it. Request a compatible URL or complete profile from the provider.",
      ],
      verify:
        "A valid address still has to download and parse. Check the new entry, available nodes and active profile separately.",
      nextStep:
        "Keep the working profile. Confirm the format with the provider before sharing anything. Avoid sending private links to online converters.",
    },
    gallery: {
      title: "Import a subscription QR screenshot on Android",
      summary:
        "Use an image already on your phone. When several codes share a screenshot, the first valid URL may belong to a different service.",
      menu: "Subscriptions → Add → QR code",
      steps: [
        "Make a copy of the screenshot. Crop out payment and community codes, leaving the complete subscription code with a quiet border.",
        "Open the image picker on the scanner screen. Version 0.2.3 takes the first acceptable URL returned by recognition. This order need not follow the layout.",
        "If recognition fails, try the original resolution. A QR containing plain text or a single node might not contain a subscription URL.",
      ],
      verify:
        "Check the resulting profile against your provider. Recognizing the code does not guarantee the address returns a valid configuration.",
      nextStep:
        "Cancel if the source is unclear. Use the provider’s subscription URL instead and protect or remove the private screenshot.",
    },
    links: {
      title: "One-click import does not open NodeUnion",
      summary:
        "Locate the break between the browser, the app handoff and the profile download before trying another subscription.",
      menu: "Provider portal → Import → Subscriptions",
      steps: [
        "An external browser asks the system to open an installation link. If a chat browser does nothing, open the trusted provider page in your regular browser once.",
        "If NodeUnion came forward, finish the pending prompt. Its external listener ignores a URL already in progress or received again within roughly five seconds.",
        "The in-app portal can handle supported install-config links directly. For a missing button or empty parameter, copy the underlying HTTP(S) subscription URL and add it manually.",
      ],
      verify:
        "If manual import succeeds, investigate the portal handoff. A download error after launch points to a different stage.",
      nextStep:
        "Avoid repeated imports or posting the install link. Verify the provider domain before confirming.",
    },
    duplicate: {
      title: "Why does NodeUnion say this subscription already exists?",
      summary:
        "Changing a label after a hash can still point to the same saved profile. Decide whether you need a refresh or another entry.",
      menu: "Subscriptions → Add → URL",
      steps: [
        "Compare https://example.org/s#A and https://example.org/s#B. NodeUnion removes the fragment before comparison, leaving the same /s path.",
        "Query values such as /s?id=1 and /s?id=2 remain distinct. Never edit signed parameters on a real subscription just to create a copy.",
        "Confirming refreshes the existing profile. Cancel leaves it alone. A newly added profile is applied automatically only if none was active.",
      ],
      verify:
        "Check the list count, last update and active selection. An unchanged count with a newer timestamp is consistent with a refresh.",
      nextStep:
        "Cancel if unsure. To change a display label, edit the existing name without changing its address.",
    },
    parse: {
      title: "Subscription opens in a browser but fails to parse",
      summary:
        "A browser can display a sign-in page just as easily as a configuration. Use the error stage to decide what to check.",
      menu: "Subscriptions → Profile menu → Sync",
      steps: [
        "A login form or challenge suggests an account page or a session-dependent link. A signed-in browser may receive different content from the client.",
        "For HTTPS certificate errors, check the device clock and host. Ask the provider to verify expiry and the certificate chain. Keep verification enabled.",
        "If the download completes but parsing fails, note the error type and line number. Ask which compatible format the URL returns without sending the entire private line.",
      ],
      verify:
        "Sync once, check the timestamp and open Nodes. A valid profile with an empty list calls for checking selection and region filters.",
      nextStep:
        "Keep the previous profile. An expiration message calls for checking account status before trying again.",
    },
    rollback: {
      title: "Did the old profile survive a failed switch?",
      summary:
        "A highlighted subscription is only one signal. Check the selected profile, running core and a new request before assuming recovery worked.",
      menu: "Subscriptions → Connect → Nodes",
      steps: [
        "Note the previous profile and node. After failure, check the selected name. Avoid deleting the old file or repeatedly switching.",
        "If Connect still shows a running session, inspect the active node and make a new request. An old tab can reuse its previous connection.",
        "If the session stopped or recovery failed, follow the recovery prompt first. Version 0.2.3 clears its applied status and stops when restoration itself fails.",
      ],
      verify:
        "When the old selection, nodes and a fresh request agree, investigate the candidate separately. If disconnected after recovery, select a known working profile.",
      nextStep:
        "Keep both copies and record the failed stage. Avoid replacing a working file without a backup.",
    },
  },
  ja: {
    formats: {
      title: "購読 URL・単体ノード・YAML の取り込み方",
      summary:
        "提供元から届いた内容がリンクか設定ファイルかで、使う入口が変わります。",
      menu: "サブスクリプション → 追加",
      steps: [
        "https://example.org/sub は形式の例です。ログインページや案内文を含めず、提供元の購読専用 URL だけをコピーします。",
        "保存済みの完全な YAML 設定にはファイルを選びます。共有用の文字列に .yaml を付けても設定の不足は補えません。",
        "vmess:// や ss:// で始まる文字列は個別ノード用です。HTTP の購読欄には入力せず、対応する URL か完全な設定を提供元から入手します。",
      ],
      verify:
        "URL が受理されても取得と解析が必要です。新しい項目、選べるノード、使用中の設定をそれぞれ確認します。",
      nextStep:
        "動作中の設定を残し、提供元で形式を確認します。認証情報を含む URL を外部の変換サイトに渡さないでください。",
    },
    gallery: {
      title: "Android で保存済みの QR 画像を取り込む",
      summary:
        "同じスマホに表示された購読コードは画像から読み取れます。複数のコードがある場合は先に対象を絞ります。",
      menu: "サブスクリプション → 追加 → QR コード",
      steps: [
        "画像のコピーを作り、購読用コードと周囲の余白だけを残します。決済や案内用のコードは切り取ります。",
        "スキャン画面の画像ボタンからコピーを選びます。v0.2.3 は認識された順に最初の有効な URL を使います。左から順とは限りません。",
        "失敗したら元の解像度で試します。文章や単体ノードを含むコードは購読 URL として扱えない場合があります。",
      ],
      verify:
        "提供元と追加された設定を照合します。コードの認識後に設定の取得と解析も必要です。",
      nextStep:
        "出所が不明なら中止し、提供元の URL を使います。認証情報を含む画像は非公開で保管するか削除します。",
    },
    links: {
      title: "ワンタップ登録で NodeUnion が開かない",
      summary:
        "ブラウザーからの受け渡し、重複クリック、取得失敗のどこで止まったか確認します。",
      menu: "提供元のページ → インポート → サブスクリプション",
      steps: [
        "外部ブラウザーは OS にリンクを渡します。チャット内で反応しない場合は、信頼できる提供元のページを通常のブラウザーで一度開きます。",
        "アプリが開いたら確認画面を先に処理します。処理中または約 5 秒以内に再受信した同じ URL は外部リンクの処理から除外されます。",
        "アプリ内のサービス画面は対応する install-config を直接処理できます。ボタンや引数がない場合は元の HTTP(S) 購読 URL を手動で追加します。",
      ],
      verify:
        "手動で成功する場合はページからの受け渡しを調べます。起動後に取得エラーが出るなら応答を確認します。",
      nextStep:
        "リンクの連打や公開を避け、確認前に提供元のドメインを照合します。",
    },
    duplicate: {
      title: "購読 URL の末尾を変えても登録済みになる理由",
      summary:
        "シャープ記号の後ろに別の名前を付けても、同じ登録として扱われることがあります。",
      menu: "サブスクリプション → 追加 → URL",
      steps: [
        "例として https://example.org/s#A と https://example.org/s#B を比べます。比較前にフラグメントを除くため、どちらも同じ /s になります。",
        "/s?id=1 と /s?id=2 のようなクエリは残ります。実際の署名付きパラメーターは変更しないでください。",
        "確認すると既存の購読を更新し、キャンセルすると変更しません。新規登録の自動適用は使用中の設定がない場合だけです。",
      ],
      verify:
        "登録数と更新時刻、使用中の項目を確認します。件数が変わらず更新時刻が新しくなれば既存項目の更新と考えられます。",
      nextStep:
        "迷ったらキャンセルします。表示名だけを変える場合は既存項目の編集で URL を残して名前を変更します。",
    },
    parse: {
      title: "ブラウザーで開けるのに購読の解析に失敗する",
      summary:
        "ブラウザーにはログイン画面も設定も表示されます。どの段階で止まったかで原因を絞ります。",
      menu: "サブスクリプション → メニュー → 同期",
      steps: [
        "ログイン欄や認証が表示される場合、会員ページやセッション依存の URL を疑います。アプリの取得結果は異なる場合があります。",
        "HTTPS 証明書のエラーでは端末の時刻とドメインを照合し、期限と証明書チェーンを提供元に確認します。検証は無効にしません。",
        "取得後に解析で止まる場合は行番号とエラーの種類を控えます。秘密情報を含む行は渡さず、対応する形式か確認します。",
      ],
      verify:
        "一度同期して時刻とノード一覧を確認します。空なら選択中の設定と地域の絞り込みを確認します。",
      nextStep:
        "元の設定を残します。期限切れの案内が出たら再試行の前に契約状態を確認します。",
    },
    rollback: {
      title: "設定の切り替えに失敗した後、元の購読を確認する",
      summary:
        "一覧の選択表示だけでは復元の成否を判断できません。稼働状態と新しい通信も照合します。",
      menu: "サブスクリプション → 接続 → ノード",
      steps: [
        "切り替え前の設定とノードを控え、失敗後に選択中の名前を確認します。古いファイルの削除や連続操作を避けます。",
        "接続が続いていれば使用中のノードを確認し、新しい通信を試します。既存のタブは以前の接続を再利用することがあります。",
        "停止や復旧エラーが出たら先に復旧します。v0.2.3 は復元にも失敗すると適用済みの状態を解除し、動作を停止します。",
      ],
      verify:
        "元の設定、ノード、新規通信を確認できたら候補の設定を個別に調べます。未接続なら動作実績のある設定を選びます。",
      nextStep:
        "両方の設定と失敗した段階を残します。控えを取る前に古いファイルを上書きしないでください。",
    },
  },
  ru: {
    formats: {
      title: "Как отличить ссылку на подписку от узла и файла YAML",
      summary:
        "Выбор способа импорта зависит от того, что вы получили от провайдера. У ссылки и локального файла разные поля ввода.",
      menu: "Подписки → Добавить",
      steps: [
        "Пример формата адреса — https://example.org/sub. Скопируйте только личный URL подписки без текста сообщения и ссылки на вход в кабинет.",
        "Для полного профиля YAML на устройстве выберите файл. Если переименовать строку в .yaml, недостающие настройки не появятся.",
        "Строки vmess:// и ss:// описывают отдельные узлы. Поле подписки HTTP не загружает их. Запросите совместимый URL или готовый профиль.",
      ],
      verify:
        "После проверки адреса клиент должен скачать и разобрать данные. Сверьте название профиля, список узлов и активную подписку.",
      nextStep:
        "Сохраните рабочий профиль и уточните формат у провайдера. Не передавайте личные ссылки онлайн-конвертерам.",
    },
    gallery: {
      title: "Как импортировать QR-код подписки из галереи Android",
      summary:
        "Если код уже на телефоне, откройте снимок из сканера. При нескольких кодах можно случайно выбрать другой адрес.",
      menu: "Подписки → Добавить → QR-код",
      steps: [
        "Сделайте копию снимка и оставьте код подписки целиком со светлой рамкой. Уберите коды оплаты и чатов.",
        "Откройте выбор изображения на экране сканера. Версия 0.2.3 берёт первый подходящий адрес в порядке распознавания, который может не совпадать с порядком на экране.",
        "Если код не читается, попробуйте исходное разрешение. Код отдельного узла или текст могут не содержать URL подписки.",
      ],
      verify:
        "Сравните добавленный профиль с данными провайдера. Успешное чтение кода ещё не означает, что адрес возвращает конфигурацию.",
      nextStep:
        "При сомнениях отмените импорт и возьмите URL у провайдера. Снимок с личной ссылкой удалите или храните приватно.",
    },
    links: {
      title: "Кнопка импорта на сайте не открывает NodeUnion",
      summary:
        "Определите, где прервался процесс — в браузере, при переходе в приложение или при загрузке профиля.",
      menu: "Портал провайдера → Импорт → Подписки",
      steps: [
        "Внешний браузер передаёт ссылку системе. Если встроенный браузер чата не реагирует, откройте страницу проверенного провайдера в обычном браузере.",
        "Если клиент открылся, завершите текущий запрос. Обработчик внешних ссылок игнорирует адрес во время обработки и повторы в течение примерно пяти секунд.",
        "Встроенный портал может сам обработать поддерживаемые ссылки install-config. Если кнопка отсутствует или параметр пуст, добавьте исходный HTTP(S) URL подписки вручную.",
      ],
      verify:
        "Успешный ручной импорт указывает на проблему перехода. Если появилась ошибка загрузки, проверьте ответ сервера.",
      nextStep:
        "Не публикуйте ссылку и не нажимайте кнопку многократно. Сверьте домен провайдера перед подтверждением.",
    },
    duplicate: {
      title: "Почему подписка уже существует после смены метки",
      summary:
        "Разные подписи после решётки могут вести к одной записи. Проверьте, нужно ли обновить профиль или добавить новый.",
      menu: "Подписки → Добавить → URL",
      steps: [
        "Сравните https://example.org/s#A и https://example.org/s#B. Перед сравнением клиент удаляет фрагмент, оставляя один и тот же путь /s.",
        "Параметры /s?id=1 и /s?id=2 сохраняются и различаются. Не меняйте параметры подписанной ссылки ради копии.",
        "Подтверждение обновляет текущую запись. Отмена оставляет её без изменений. Новый профиль применяется автоматически только при отсутствии активного.",
      ],
      verify:
        "Сверьте число записей, время обновления и активный профиль. Если изменилось только время, обновилась прежняя запись.",
      nextStep:
        "При сомнениях отмените действие. Для переименования отредактируйте имя профиля, сохранив адрес.",
    },
    parse: {
      title: "Ссылка открывается, но профиль не удаётся разобрать",
      summary:
        "Браузер показывает и страницу входа, и конфигурацию. Найдите этап ошибки, прежде чем менять настройки сети.",
      menu: "Подписки → Меню профиля → Синхронизация",
      steps: [
        "Если видите форму входа или проверку, уточните адрес. Браузер с активным сеансом и клиент могут получать разные ответы.",
        "При ошибке сертификата HTTPS проверьте часы и домен. Попросите провайдера проверить срок и цепочку сертификатов. Оставьте проверку включённой.",
        "Если файл получен, но разбор не удался, запишите тип ошибки и номер строки. Уточните формат у провайдера, не отправляя строку с личными данными.",
      ],
      verify:
        "Выполните синхронизацию один раз и проверьте время и список узлов. Если ошибок нет, но список пуст, проверьте профиль и фильтры региона.",
      nextStep:
        "Сохраните прежнюю конфигурацию. При сообщении об истечении срока проверьте состояние подписки до повтора.",
    },
    rollback: {
      title: "Как проверить возврат к прежнему профилю после ошибки",
      summary:
        "Выделенная подписка сама по себе не подтверждает восстановление. Сверьте состояние ядра и новое соединение.",
      menu: "Подписки → Подключение → Узлы",
      steps: [
        "Запомните исходный профиль и узел. После ошибки проверьте выбранное имя. Не удаляйте старый файл и не переключайте профили подряд.",
        "Если клиент работает, проверьте активный узел и создайте новый запрос. Старая вкладка может повторно использовать соединение.",
        "При остановке или ошибке восстановления сначала выполните восстановление. В версии 0.2.3 при неудачном откате клиент снимает отметку о применении и останавливается.",
      ],
      verify:
        "Если прежний профиль, узлы и новый запрос в порядке, проверьте новый профиль отдельно. Если связи нет, выберите рабочий профиль после восстановления.",
      nextStep:
        "Сохраните обе копии и запишите этап ошибки. Не заменяйте рабочий файл без резервной копии.",
    },
  },
};
