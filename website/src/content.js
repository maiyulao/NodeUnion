import {toolPaths} from "./lab/catalog.js";
import { helpPaths } from "./help/index.js";
export const platforms = ["Android", "Windows", "macOS", "Linux"];
export const paths = [
  "",
  "download",
  "guide",
  "troubleshooting",
  "providers",
  "android",
  "windows",
  "macos",
  "linux",
  "nodes",
  ...helpPaths,...toolPaths,
];
export const locales = [
  {
    lang: "en",
    name: "English",
    prefix: "",
    nav: [
      "Features",
      "Downloads",
      "Quick start",
      "Help",
      "Download",
      "All platforms",
      "Service providers",
      "Privacy",
      "Theme",
      "Language",
      "Support",
      "Release notes",
    ],
    hero: [
      "One client.",
      "Every node.",
      "Manage proxy subscriptions, compare latency and switch nodes across Android, Windows, macOS and Linux.",
      "Cross-platform proxy client",
    ],
    lead: "Bring your own subscription or local configuration. NodeUnion does not supply proxy servers.",
    features: [
      "Your connection, in focus",
      "Multiple subscriptions",
      "Import a link, scan a QR code or open a local file. Keep profiles from different providers together.",
      "Node selection",
      "Compare response times and check the exit region of another node without changing your connection.",
      "Routing controls",
      "Use profile rules for smart routing, or send all supported traffic through the selected proxy.",
    ],
    titles: [
      "NodeUnion — Open-source cross-platform proxy client",
      "Download NodeUnion",
      "Import a proxy subscription and connect",
      "Fix subscription and connection issues",
      "NodeUnion for service providers",
      "Download NodeUnion for Android",
      "Download NodeUnion for Windows",
      "Download NodeUnion for macOS",
      "Download NodeUnion for Linux",
      "Test latency and check a proxy exit IP",
    ],
    install: [
      "Choose ARM64 for most recent phones, ARMv7 for 32-bit devices or x86_64 for a compatible emulator. Open the APK and review the Android installer prompt.",
      "Run the x64 installer for a regular installation. For a portable copy, extract the entire ZIP to a writable folder before opening NodeUnion.",
      "Requires macOS 12 or later. The universal DMG supports Apple silicon and Intel. This build is ad-hoc signed. macOS may block it. Verify the source and checksum before installation.",
      "On x64, open the DEB on Debian or Ubuntu, or the RPM on Fedora. For AppImage, allow execution in file properties and open the file.",
    ],
    steps: [
      [
        "Get the subscription link",
        "Copy the private subscription URL from your provider. A link to the account dashboard usually returns a sign-in page. Keep the URL and QR code out of screenshots.",
      ],
      [
        "Open Subscriptions and add a profile",
        "Choose Clipboard or URL. On Android, choose QR code and point the camera at the code on another screen. For a saved configuration, choose File.",
      ],
      [
        "Select a node and connect",
        "Activate the imported profile, open Nodes and select a server. Start with Smart routing in Connect. Review the system VPN request on Android. Open a site covered by your rules to verify the route.",
      ],
    ],
    help: [
      [
        "The subscription will not update",
        "Check that your link is current and that your device clock is correct. For HTTPS errors, ask the provider to check the certificate chain, expiry and hostname. Keep the working profile while you test.",
      ],
      [
        "The node list is empty",
        "Wait for the profile to finish loading. Check the active subscription, clear search and select all regions. Under Settings → Advanced, inspect the proxy groups for selectable servers.",
      ],
      [
        "Connected, but a site fails",
        "Check network diagnostics in Settings and test another node. Compare Smart routing with All traffic. If only the latter works, review which rule handles the domain.",
      ],
    ],
    provider: [
      [
        "Brand configuration",
        "Build from the open-source project and supply your own branding. Keep signing keys, remote configuration secrets and real subscription URLs out of public repositories.",
      ],
      [
        "Service entry",
        "A configured service appears in navigation. Linux opens it in the system browser. Explain who operates the portal and how it handles user data.",
      ],
    ],
    nodes: [
      [
        "Compare like with like",
        "Open Nodes, clear filters and test latency twice on the same network. A lower time means a faster response to the test, not necessarily more download bandwidth.",
      ],
      [
        "Inspect a different exit",
        "Tap the lock beside a node. The check shows the exit IP, region and responses from public service pages without switching the current connection. A response cannot confirm access for a particular account.",
      ],
    ],
    choose: "Choose your platform",
    verified:
      "Compare the SHA-256 hash of the downloaded file with the value below.",
    source: "Source code",
    screen: "NodeUnion interface",
    latest: "Latest release",
  },
  {
    lang: "zh-CN",
    name: "简体中文",
    prefix: "zh-cn/",
    nav: [
      "功能",
      "下载中心",
      "快速上手",
      "常见问题",
      "立即下载",
      "全部平台",
      "服务商指南",
      "隐私政策",
      "切换主题",
      "选择语言",
      "技术支持",
      "更新日志",
    ],
    hero: [
      "一个客户端",
      "管理所有节点",
      "集中管理多个代理订阅，测试延迟，随时切换节点。支持 Android、Windows、macOS 和 Linux。",
      "开源跨平台代理客户端",
    ],
    lead: "请自备订阅链接或本地配置。NodeUnion 本身不提供代理线路。",
    features: [
      "从导入订阅到选择线路",
      "多订阅管理",
      "粘贴链接、扫描二维码或导入本地文件，在同一处管理不同服务商的订阅。",
      "节点测速与检测",
      "比较节点延迟，查看其他节点的出口地区，检测时保持当前连接。",
      "按需分流",
      "智能分流按配置规则决定流量走向。需要统一出口时，可切换为全部代理。",
    ],
    titles: [
      "NodeUnion 官网｜开源跨平台代理客户端",
      "下载 NodeUnion 客户端",
      "如何导入代理订阅并连接节点",
      "订阅更新失败、没有节点或连接异常怎么办",
      "NodeUnion 服务商品牌配置指南",
      "NodeUnion 安卓版 APK 下载",
      "NodeUnion Windows 版下载",
      "NodeUnion macOS 版下载",
      "NodeUnion Linux 版下载",
      "如何测试节点延迟并查看出口 IP",
    ],
    install: [
      "大多数新款手机选 ARM64，32 位设备选 ARMv7，兼容的模拟器可选 x86_64。打开 APK，核对安卓系统显示的安装信息。",
      "日常使用选 x64 安装程序。需要便携版时，先把 ZIP 完整解压到可写目录，再打开 NodeUnion。",
      "支持 macOS 12 及以上。通用 DMG 适用于 Apple 芯片和 Intel。当前版本使用临时签名，系统可能阻止打开，请先核对来源和校验值。",
      "适用于 x64。Debian 和 Ubuntu 选择 DEB，Fedora 选择 RPM。使用 AppImage 时，在文件属性中允许执行后打开。",
    ],
    steps: [
      [
        "获取订阅链接",
        "在服务商后台复制专用订阅地址。直接复制浏览器地址栏里的账户页通常会得到登录页面。截图时请遮住订阅地址和二维码。",
      ],
      [
        "打开「订阅」并添加配置",
        "选择剪贴板或 URL 导入。安卓手机可选择二维码，对准另一块屏幕上的订阅码。已有本地配置时，选择文件导入。",
      ],
      [
        "选择节点并连接",
        "启用刚导入的订阅，在「节点」中选一条线路。回到「连接」，先用智能分流。安卓首次连接时请核对系统 VPN 授权提示。打开一条应走代理的网站验证。",
      ],
    ],
    help: [
      [
        "订阅更新失败",
        "确认订阅链接仍有效，检查设备时间。若提示 HTTPS 证书错误，请服务商核对证书链、有效期和域名。排查时保留原来可用的配置。",
      ],
      [
        "导入后没有节点",
        "等配置加载完成，确认当前订阅，清空搜索并选择全部地区。仍为空时，在「设置 → 高级设置 → 代理组与规则」检查是否有可选服务器。",
      ],
      [
        "已经连接，个别网站打不开",
        "在设置中查看网络诊断，再换一个节点测试。对比智能分流和全部代理，若只有全部代理可用，请检查对应域名匹配的规则。",
      ],
    ],
    provider: [
      [
        "品牌配置",
        "基于开源项目构建自己的发行版。签名密钥、远程配置密钥和真实订阅地址应保存在公开仓库之外。",
      ],
      [
        "服务入口",
        "配置服务后，导航中会显示相应入口。Linux 使用系统浏览器打开。请向用户说明服务运营方和数据处理方式。",
      ],
    ],
    nodes: [
      [
        "在同一网络比较延迟",
        "打开「节点」，清空筛选条件，在同一网络下连续测两次延迟。数值越低代表测试请求响应越快，下载速度还取决于带宽和负载。",
      ],
      [
        "保持连接，检查其他节点",
        "点击节点旁的锁图标，查看出口 IP、地区和多个服务公开页面的响应。检测不会切换当前连接。具体账号能否使用服务仍需登录确认。",
      ],
    ],
    choose: "选择你的平台",
    verified: "下载后请计算文件的 SHA-256，并与下方数值核对。",
    source: "源代码",
    screen: "NodeUnion 应用界面",
    latest: "最新版本",
  },
  {
    lang: "ja",
    name: "日本語",
    prefix: "ja/",
    nav: [
      "機能",
      "ダウンロード",
      "使い方",
      "よくある質問",
      "ダウンロード",
      "全機種を見る",
      "事業者向け",
      "プライバシー",
      "テーマ切替",
      "言語",
      "サポート",
      "更新履歴",
    ],
    hero: [
      "ひとつのアプリで",
      "ノードを一括管理",
      "複数のプロキシ設定を取り込み、遅延を比べて接続先を選べます。Android、Windows、macOS、Linux に対応。",
      "オープンソースのプロキシクライアント",
    ],
    lead: "ご自身のサブスクリプションまたは設定ファイルをご用意ください。NodeUnion はプロキシ回線を提供していません。",
    features: [
      "接続先を選ぶための機能",
      "サブスクリプション管理",
      "URL、QR コード、ローカルファイルから設定を取り込み、事業者ごとに管理できます。",
      "ノードの確認",
      "接続を維持したまま遅延を比較し、別のノードの出口 IP と地域を確認できます。",
      "ルーティング",
      "設定のルールに従って通信を振り分けるか、対象の通信をすべて選択したプロキシに送ります。",
    ],
    titles: [
      "NodeUnion｜オープンソースのプロキシクライアント",
      "NodeUnion をダウンロード",
      "サブスクリプションを追加して接続する方法",
      "更新エラーや接続トラブルの解決方法",
      "事業者向けのブランド設定",
      "Android 版 NodeUnion の APK",
      "Windows 版 NodeUnion のダウンロード",
      "Mac 版 NodeUnion のダウンロード",
      "Linux 版 NodeUnion のダウンロード",
      "ノードの遅延と出口 IP を確認する方法",
    ],
    install: [
      "最近の端末は通常 ARM64、32 ビット端末は ARMv7、対応エミュレーターは x86_64 を選びます。APK を開き、インストール画面の表示を確認します。",
      "通常は x64 インストーラーを実行します。ポータブル版は書き込み可能なフォルダーに ZIP 全体を展開してから起動します。",
      "macOS 12 以降の Apple シリコンと Intel に対応した共通 DMG です。アドホック署名のため起動が制限される場合があります。配布元とハッシュ値をご確認ください。",
      "x64 向けです。Debian と Ubuntu は DEB、Fedora は RPM を開きます。AppImage はファイルのプロパティで実行を許可してから開きます。",
    ],
    steps: [
      [
        "専用の URL を用意する",
        "提供元でサブスクリプション URL をコピーします。会員ページの URL ではログイン画面が返されることがあります。URL と QR コードは公開しないでください。",
      ],
      [
        "サブスクリプションを追加する",
        "クリップボードまたは URL を選びます。Android では QR コードを選び、別の画面に表示したコードを読み取れます。保存済みの設定にはファイルを選びます。",
      ],
      [
        "ノードを選んで接続する",
        "追加した設定を有効にしてノードを選択します。接続画面でまずルールに従うモードを使います。Android では VPN の確認画面を読み、対象サイトを開いて接続を確かめます。",
      ],
    ],
    help: [
      [
        "更新できない",
        "URL の有効期限と端末の時計を確認します。HTTPS エラーの場合は、証明書チェーン、期限、ホスト名の確認を提供元に依頼します。使える設定は残しておきます。",
      ],
      [
        "ノードが表示されない",
        "読み込みを待ち、使用中の設定を確認します。検索を消して全地域を選びます。設定の詳細メニューでプロキシグループの候補を確認します。",
      ],
      [
        "一部のサイトが開かない",
        "設定からネットワーク診断を開き、別のノードでも試します。全通信をプロキシに送った場合だけ開けるなら、そのドメインのルールを確認します。",
      ],
    ],
    provider: [
      [
        "独自ブランドで配布する",
        "ソースからビルドしてブランドを設定します。署名鍵、リモート設定の秘密鍵、利用者の URL は公開リポジトリに含めないでください。",
      ],
      [
        "サービスへの導線",
        "設定したサービスがナビゲーションに表示されます。Linux では既定のブラウザーが開きます。運営者とデータの取り扱いを利用者に明示してください。",
      ],
    ],
    nodes: [
      [
        "同じ条件で遅延を測る",
        "ノード一覧で絞り込みを解除し、同じネットワークで 2 回測ります。値は応答時間を示します。転送速度は回線の混雑にも左右されます。",
      ],
      [
        "別の出口を確認する",
        "ノードの横の鍵を押すと、接続を変えずに出口 IP、地域、公開ページの応答を確認できます。個別アカウントでの利用可否はログインして確認してください。",
      ],
    ],
    choose: "お使いの端末を選択",
    verified:
      "ダウンロードしたファイルの SHA-256 を下記の値と照合してください。",
    source: "ソースコード",
    screen: "NodeUnion の画面",
    latest: "最新版",
  },
  {
    lang: "ru",
    name: "Русский",
    prefix: "ru/",
    nav: [
      "Возможности",
      "Загрузки",
      "Как начать",
      "Помощь",
      "Скачать",
      "Все платформы",
      "Провайдерам",
      "Конфиденциальность",
      "Сменить тему",
      "Язык",
      "Поддержка",
      "Что нового",
    ],
    hero: [
      "Один клиент.",
      "Все узлы.",
      "Управляйте подписками, сравнивайте задержку и меняйте прокси на Android, Windows, macOS и Linux.",
      "Прокси-клиент с открытым кодом",
    ],
    lead: "Понадобится своя подписка или файл конфигурации. NodeUnion не предоставляет прокси-серверы.",
    features: [
      "Настройка подключения",
      "Управление подписками",
      "Добавляйте профили разных провайдеров по ссылке, с помощью QR-кода или из файла.",
      "Выбор узла",
      "Сравнивайте задержку и проверяйте регион выхода другого узла без смены подключения.",
      "Маршрутизация",
      "Используйте правила профиля или направьте весь поддерживаемый трафик через выбранный прокси.",
    ],
    titles: [
      "NodeUnion — кроссплатформенный прокси-клиент",
      "Скачать NodeUnion",
      "Как добавить подписку и подключить прокси",
      "Ошибки обновления подписки и подключения",
      "Настройка NodeUnion для провайдеров",
      "Скачать APK NodeUnion для Android",
      "Скачать NodeUnion для Windows",
      "Скачать NodeUnion для macOS",
      "Скачать NodeUnion для Linux",
      "Как проверить задержку и выходной IP узла",
    ],
    install: [
      "Для большинства современных телефонов выберите ARM64, для 32-битных устройств — ARMv7, для совместимых эмуляторов — x86_64. Откройте APK и проверьте сведения в окне установки.",
      "Запустите установщик x64. Для портативной версии распакуйте весь ZIP в папку с правом записи и откройте NodeUnion.",
      "Универсальный DMG для Apple Silicon и Intel требует macOS 12 или новее. Из-за подписи ad hoc система может заблокировать запуск. Проверьте источник и контрольную сумму.",
      "Для x64. Откройте DEB в Debian или Ubuntu, RPM в Fedora. Для AppImage разрешите выполнение в свойствах файла и запустите его.",
    ],
    steps: [
      [
        "Скопируйте ссылку",
        "В личном кабинете провайдера найдите ссылку на подписку. Адрес самого кабинета обычно ведёт на страницу входа. Не публикуйте ссылку и QR-код.",
      ],
      [
        "Добавьте профиль в разделе подписок",
        "Выберите буфер обмена или URL. На Android можно выбрать QR-код и навести камеру на другой экран. Для локальной конфигурации выберите файл.",
      ],
      [
        "Выберите узел и подключитесь",
        "Активируйте профиль и выберите сервер в списке узлов. Начните с маршрутизации по правилам. На Android проверьте запрос на подключение VPN. Откройте сайт, который должен идти через прокси.",
      ],
    ],
    help: [
      [
        "Подписка не обновляется",
        "Проверьте срок действия ссылки и время на устройстве. При ошибке HTTPS попросите провайдера проверить цепочку сертификатов, срок действия и имя хоста. Сохраните рабочий профиль.",
      ],
      [
        "Список узлов пуст",
        "Дождитесь загрузки и проверьте активный профиль. Очистите поиск и выберите все регионы. В расширенных настройках проверьте доступные серверы в группах прокси.",
      ],
      [
        "Не открывается один сайт",
        "Откройте диагностику сети в настройках и попробуйте другой узел. Если сайт работает только при проксировании всего трафика, проверьте правило для его домена.",
      ],
    ],
    provider: [
      [
        "Свой бренд",
        "Соберите приложение из исходного кода со своими настройками. Не размещайте ключи подписи, секреты удалённой конфигурации и ссылки пользователей в открытом репозитории.",
      ],
      [
        "Портал провайдера",
        "После настройки сервиса в меню появится ссылка. В Linux она открывается в системном браузере. Сообщите пользователям, кто управляет порталом и как обрабатываются данные.",
      ],
    ],
    nodes: [
      [
        "Сравните задержку",
        "Сбросьте фильтры в списке узлов и дважды проверьте задержку в одной сети. Меньшее время означает более быстрый отклик, но не гарантирует высокую скорость загрузки.",
      ],
      [
        "Проверьте другой узел",
        "Нажмите на замок у узла. Вы увидите выходной IP, регион и отклик общедоступных страниц без смены подключения. Доступ для конкретной учётной записи проверяется отдельно.",
      ],
    ],
    choose: "Выберите платформу",
    verified: "Сравните SHA-256 скачанного файла со значением ниже.",
    source: "Исходный код",
    screen: "Интерфейс NodeUnion",
    latest: "Новая версия",
  },
];
