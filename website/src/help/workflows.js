// Each row is one localized unit, in catalog order: en, zh-CN, ja, ru.
export const workflows = {},
  guides = { en: {}, "zh-CN": {}, ja: {}, ru: {} };
function guide(key, slug, next, ref, menu, sample, terms, ...lines) {
  workflows[key] = { slug, next, ref, platform: "desktop", sample, terms };
  if (lines.length !== 7 || lines.some((line) => line.split("|").length !== 4))
    throw Error(key);
  Object.values(guides).forEach((book, i) => {
    const [title, summary, a, b, c, verify, undo] = lines.map(
      (line) => line.split("|")[i],
    );
    book[key] = { title, summary, menu, steps: [a, b, c], verify, undo };
  });
}
guide(
  "buildProxy",
  "docker-build-run-proxy",
  ["docker", "aptProxy", "tlsProxy"],
  "https://docs.docker.com/engine/cli/proxy/",
  "Dockerfile → BuildKit → RUN",
  'docker buildx ls\ndocker build --progress=plain --no-cache .\nRUN test -n "$HTTPS_PROXY" && echo proxy-set',
  "BuildKit docker build proxy not working Dockerfile RUN timeout 构建代理",
  "Docker pull works but RUN times out during build|docker pull 成功，为什么构建时 RUN 超时|docker pull は成功するのにビルド中の RUN がタイムアウトする|Образ скачивается, но RUN зависает при сборке Docker",
  "Compare the builder with the daemon. An image already in cache can hide which process needed the network.|镜像缓存可能掩盖网络问题。从失败步骤判断是守护进程还是构建器需要代理。|イメージのキャッシュで通信元が見えなくなることがあります。失敗した工程から切り分けます。|Кеш образов может скрыть источник запроса. Найдите этап, которому нужен доступ в сеть.",
  "Read the first failing step. A failure loading FROM metadata happens before RUN. Find the active builder marked * in buildx ls.|看首个失败步骤。FROM 元数据报错发生在 RUN 之前。用 buildx ls 找出带星号的构建器。|最初の失敗行を確認します。FROM のメタデータ取得は RUN より前です。buildx ls の * が現在のビルダーです。|Найдите первый сбой. Загрузка метаданных FROM идёт до RUN. В buildx ls активный сборщик отмечен звёздочкой.",
  "For a disposable test with a shell-based image, insert the sample RUN before the failing line. It tests only whether the variable is nonempty and fails if missing.|用带 shell 的临时测试镜像，在失败行前加示例 RUN。它只检查变量是否非空，空值会中止构建，不打印地址。|シェルのある検証用イメージで直前に例の RUN を追加。空なら停止し、値は表示しません。|Во временном образе с оболочкой добавьте показанный RUN перед сбоем. Пустая переменная остановит сборку, значение не выводится.",
  "With a known reachable proxy already exported, retry the test build with --build-arg HTTPS_PROXY before the dot. A remote builder cannot use your laptop’s loopback.|先确认终端已导出构建器可达的 HTTPS_PROXY，再在命令末尾的点之前加入 --build-arg HTTPS_PROXY。远程构建器的回环地址不指向你的电脑。|ビルダーから届く HTTPS_PROXY を export し、末尾の点の前に --build-arg HTTPS_PROXY を追加します。リモート側の localhost は手元の PC ではありません。|Задайте доступный сборщику HTTPS_PROXY и перед точкой добавьте --build-arg HTTPS_PROXY. У удалённого сборщика свой localhost.",
  "Look for proxy-set and a successful fetch in the next RUN. The marker alone proves no connectivity.|确认出现 proxy-set 且下一步下载成功。仅出现标记只能证明变量存在。|proxy-set の後で実際に取得できることまで確認します。|После proxy-set проверьте загрузку в следующем RUN. Сам маркер показывает только наличие переменной.",
  "Remove the diagnostic line and temporary argument. Avoid persisting proxy credentials in ENV.|移除测试行和临时参数。不要把代理凭据写进镜像 ENV。|検証行と引数を削除し、認証情報を ENV に保存しません。|Уберите тестовую строку и аргумент. Не сохраняйте данные доступа в ENV.",
);
guide(
  "emulator",
  "android-emulator-app-proxy",
  ["gradle", "lan", "apps"],
  "https://developer.android.com/studio/run/emulator-networking-proxy",
  "AVD → Wi-Fi → HTTP",
  "AVD app → 10.0.2.2:7890 → host 127.0.0.1:7890\nExtended Controls → Settings → Proxy",
  "Android emulator proxy 10.0.2.2 localhost AVD 模拟器 代理",
  "Android emulator browser works but the app ignores the proxy|Android 模拟器浏览器走代理，应用却不走|Android エミュレータでブラウザだけプロキシが効く|В эмуляторе Android прокси работает только в браузере",
  "Separate the Wi-Fi proxy inside Android from the emulator’s TCP proxy. Use one at a time.|区分 Android 内的 Wi-Fi 代理与模拟器自身的 TCP 代理。一次只启用一种。|Android 内の Wi-Fi とエミュレータ側の TCP プロキシを分け、一方だけを使います。|Различайте прокси Wi-Fi внутри Android и TCP-прокси эмулятора. Выберите один механизм.",
  "Record both settings. Verify the host’s HTTP port in NodeUnion with a fresh browser request. The sample assumes 7890.|记录两处原值。在主机上用浏览器新请求确认 NodeUnion 的 HTTP 端口，示例用 7890。|両方の設定を記録し、ホストで新しい通信を行って NodeUnion の HTTP ポートを確認。例では 7890 です。|Запишите обе настройки. Новым запросом на хосте проверьте порт HTTP в NodeUnion. В примере это 7890.",
  "With the emulator proxy off, set the virtual Wi-Fi proxy to 10.0.2.2 and the host port. Compare a new browser request with one in your own test app.|关闭模拟器自身代理，在虚拟 Wi-Fi 代理里填 10.0.2.2 和主机端口。对比浏览器和自己的测试应用各一次新请求。|エミュレータ側をオフにし、仮想 Wi-Fi に 10.0.2.2 とホストのポートを指定。ブラウザと自作アプリで通信します。|Отключите прокси эмулятора. В виртуальной Wi-Fi сети задайте 10.0.2.2 и порт хоста. Сравните браузер и своё приложение.",
  "If only the browser appears, check whether the app honors system HTTP settings. For a TCP comparison remove Wi-Fi proxy first, then use Extended Controls with the address as seen by the host.|仅浏览器出现时，确认应用是否采用系统 HTTP 设置。要对照 TCP 路径，先移除 Wi-Fi 代理，再在 Extended Controls 使用主机视角的地址。|ブラウザだけならアプリがシステム設定を使うか確認。TCP を比較する際は Wi-Fi 設定を解除し、Extended Controls にホスト側のアドレスを指定します。|Если виден лишь браузер, проверьте поддержку системного прокси приложением. Для сравнения TCP сначала уберите прокси Wi-Fi, затем в Extended Controls задайте адрес со стороны хоста.",
  "Match timestamps in Connections. UDP traffic cannot validate a TCP proxy. A physical phone needs a different address.|按时间核对连接列表。UDP 请求无法验证 TCP 代理，真机也不能照搬这个地址。|接続時刻を比較します。UDP では TCP プロキシを検証できません。実機は別のアドレスです。|Сверьте время подключений. UDP не проверяет TCP-прокси. Для реального телефона нужен другой адрес.",
  "Restore the original mode and restart the emulator if prompted.|恢复原来的代理方式，按提示重启模拟器。|元の方式に戻し、必要なら再起動します。|Верните прежний режим и при необходимости перезапустите эмулятор.",
);
guide(
  "gradle",
  "gradle-stale-proxy",
  ["emulator", "port", "auth"],
  "https://docs.gradle.org/current/userguide/networking.html",
  "Android Studio → Gradle → JVM",
  "GRADLE_USER_HOME/gradle.properties\n<project>/gradle.properties\nsystemProp.https.proxyHost\nsystemProp.https.proxyPort",
  "Gradle sync failed connection refused gradle.properties proxyHost remove Android Studio",
  "Gradle still connects to an old proxy after disabling it in Android Studio|Android Studio 已关闭代理，Gradle 仍连接旧端口|Android Studio で無効にしても Gradle が以前のプロキシを使う|После отключения прокси в Android Studio Gradle обращается к старому порту",
  "Use the same project to compare IDE sync and the Gradle wrapper. Record the destination port before editing.|用同一项目对照 IDE 同步与命令行 Wrapper。先记录错误指向的旧端口。|同じプロジェクトで IDE 同期と Wrapper を比較。変更前にエラーの接続先を控えます。|Сравните синхронизацию IDE и Gradle Wrapper в одном проекте. Запишите старый порт из ошибки.",
  "Check HTTP Proxy in the IDE. Note whether the failing request downloads Gradle itself or a dependency after startup.|核对 IDE 的 HTTP Proxy。分清失败的是 Gradle 本体下载还是启动后的依赖下载。|IDE の HTTP Proxy を確認。Gradle 本体の取得か起動後の依存関係かを区別します。|Проверьте HTTP Proxy в IDE. Различите скачивание самого Gradle и зависимостей после запуска.",
  "Inspect the user properties file first, normally under ~/.gradle, then the project root. Check both http and https host/port pairs. A user value can override the project.|先看用户目录，默认 ~/.gradle，再看项目根目录。分别检查 http 和 https 的主机与端口。用户级配置可能覆盖项目值。|通常 ~/.gradle にあるユーザー設定、次にプロジェクト直下で http と https のホストとポートを確認。ユーザー設定が優先されます。|Сначала проверьте пользовательский файл в ~/.gradle, затем корень проекта. Сравните пары адреса и порта для http и https. Приоритет у пользователя.",
  "Back up the file and comment out only the obsolete pair. Rerun the failed task with --no-daemon and repeat IDE sync.|备份后只注释过期的一对设置。用 --no-daemon 重跑失败任务，再执行 IDE 同步。|バックアップ後に古いペアだけコメントアウトし、失敗タスクを --no-daemon で実行して再同期します。|Сделайте копию и закомментируйте устаревшую пару. Повторите задачу с --no-daemon и синхронизацию IDE.",
  "If only the IDE still uses the old port, check its JVM options and Gradle user home. A cached build is inconclusive.|若仅 IDE 仍用旧端口，核对 JVM 参数和 Gradle 用户目录。命中缓存不能证明网络已恢复。|IDE のみ失敗なら JVM オプションとユーザーディレクトリを確認。キャッシュ成功は通信の証明になりません。|Если старый порт остался только в IDE, сверьте параметры JVM и каталог Gradle. Кеш не доказывает доступность сети.",
  "Restore the pair if needed. Keep proxy passwords out of shared project files.|需要时恢复这对设置。代理密码不要提交到项目文件。|必要なら設定を復元。パスワードは共有ファイルに入れません。|При необходимости верните пару. Не храните пароль в общем файле проекта.",
);
guide(
  "tlsProxy",
  "curl-35-proxy-scheme",
  ["curlError", "auth", "buildProxy"],
  "https://curl.se/docs/manpage.html",
  "curl → HTTP CONNECT → TLS",
  "curl: (35) wrong version number\ncurl -I -x http://127.0.0.1:7890 https://example.org/",
  "HTTPS_PROXY http or https error 35 SSL routines",
  "curl error 35 and wrong version number with HTTPS_PROXY|curl 报错 35 和 wrong version number，先查哪段连接|curl エラー 35 と HTTPS_PROXY の方式を確認する|Ошибка curl 35 и wrong version number при HTTPS_PROXY",
  "HTTPS_PROXY selects requests to HTTPS sites. Its value describes how curl contacts the proxy itself.|HTTPS_PROXY 选择发往 HTTPS 站点的请求，变量值的协议描述 curl 如何连接代理本身。|HTTPS_PROXY は HTTPS 宛ての指定です。値の方式はプロキシまでの接続を表します。|HTTPS_PROXY выбирает запросы к HTTPS-сайтам. Схема в значении описывает соединение с самим прокси.",
  "Confirm the listener type and port. For a local plain HTTP or HTTP-compatible mixed port, TLS sent directly to that port can fail before CONNECT.|先核实监听类型和端口。向普通 HTTP 或兼容 HTTP 的混合端口直接发送 TLS，可能在 CONNECT 之前就失败。|待受の種類とポートを確認。通常の HTTP または HTTP 対応の混合ポートに直接 TLS を送ると CONNECT 前に失敗することがあります。|Уточните тип и порт. Попытка TLS к обычному HTTP-порту или совместимому mixed-порту может завершиться до CONNECT.",
  "Try the example once with the confirmed HTTP port. Keep the destination HTTPS. Check Connections to ensure NO_PROXY did not skip the proxy.|把示例端口换成已确认的 HTTP 端口试一次，目标仍用 HTTPS。核对连接列表，排除 NO_PROXY 使请求直连。|確認した HTTP ポートで例を実行し、宛先は HTTPS のままにします。NO_PROXY で直通していないか接続一覧を見ます。|Подставьте проверенный HTTP-порт. Оставьте сайт HTTPS. Проверьте список соединений на случай обхода через NO_PROXY.",
  "Compare with the original request to the same site. If CONNECT succeeded but the next handshake failed, check the destination and its TLS settings separately.|与原来访问同站的结果对照。若 CONNECT 已成功而下一次握手失败，单独排查目标站和 TLS 设置。|元の同じ宛先と比較。CONNECT 成功後の失敗なら宛先の TLS も調べます。|Сравните с прежним запросом к тому же сайту. Если CONNECT успешен, а следующее рукопожатие нет, проверьте TLS сайта.",
  "Only the HTTP proxy scheme works on a verified plain listener? Correct that value. Error 35 alone does not identify the cause.|已确认普通 HTTP 监听且只有 http 方案成功时，再修正变量值。单凭错误 35 无法定因。|通常の HTTP 待受で http だけ成功した場合に値を修正。35 だけでは原因を特定できません。|Исправляйте схему, если на проверенном HTTP-порту сработал только http. Код 35 сам по себе не указывает причину.",
  "Remove -x after testing. Keep certificate checks on and preserve HTTPS for an actual TLS proxy.|测试后移除 -x。保留证书校验，真正的 TLS 代理仍用 HTTPS。|試験後は -x を外します。証明書検証を維持し、TLS プロキシには HTTPS を使います。|После теста уберите -x. Не отключайте проверку сертификатов и сохраняйте HTTPS для TLS-прокси.",
);
guide(
  "aptProxy",
  "apt-update-proxy",
  ["buildProxy", "tlsProxy", "auth"],
  "https://manpages.debian.org/stable/apt/apt-transport-http.1.en.html",
  "Shell → sudo → APT",
  "apt-config dump | grep -i proxy | cut -d' ' -f1\nsudo apt-get -o Acquire::https::Proxy=http://127.0.0.1:7890 update",
  "Ubuntu sudo apt update proxy could not handshake apt.conf.d Debian",
  "curl works but sudo apt update cannot connect|curl 正常，sudo apt update 却连不上|curl は成功しても sudo apt update が失敗する|curl работает, но sudo apt update не подключается",
  "Check the failing repository scheme and APT’s own proxy settings before changing the whole system.|先核对失败仓库的协议与 APT 自己的代理来源，避免改动整个系统。|システム全体を変える前に失敗した配布元の方式と APT 独自の設定を確認します。|Сначала уточните протокол репозитория и собственные настройки APT.",
  "Find the first failing repository. Note http or https and the host. A signature error after download is a different problem.|找到第一个失败仓库，记录 http 或 https 和主机名。下载后的签名错误另行处理。|最初に失敗した配布元の http または https とホストを記録。取得後の署名エラーは別問題です。|Запишите http или https и имя первого проблемного репозитория. Ошибка подписи после загрузки требует другой проверки.",
  "List proxy keys with the first command. Check host-specific entries in apt.conf.d. sudo may not preserve the proxy variables used by curl.|第一条命令列出代理配置键。检查 apt.conf.d 的主机专用配置。sudo 可能没有继承 curl 所用的代理变量。|最初のコマンドでキーを表示。apt.conf.d のホスト別設定も確認します。sudo が curl の変数を引き継がない場合があります。|Первой командой выведите ключи. Проверьте параметры отдельных хостов в apt.conf.d. sudo может не наследовать переменные curl.",
  "On a managed machine ask the administrator first. The example refreshes package indexes once via a local HTTP proxy for HTTPS repositories. For HTTP use Acquire::http::Proxy.|受管设备先遵循管理员要求。示例通过本机 HTTP 代理为 HTTPS 仓库执行一次索引更新。HTTP 仓库用 Acquire::http::Proxy。|管理端末では管理者に確認。例は HTTPS 配布元向けにローカル HTTP プロキシで索引を更新します。HTTP なら Acquire::http::Proxy です。|На рабочей машине согласуйте тест. Пример обновляет индексы HTTPS-репозиториев через локальный HTTP-прокси. Для HTTP используйте Acquire::http::Proxy.",
  "Check the exact repository line. Warnings about old indexes mean cached data may still be in use.|核对同一仓库行。若警告沿用旧索引，可能仍在使用缓存。|同じ配布元の行を確認。古い索引の警告があればキャッシュの可能性があります。|Проверьте строку того же репозитория. Предупреждения о старых индексах означают возможное использование кеша.",
  "The -o setting ends with this command. Leave repository verification enabled.|-o 仅本次生效。保留仓库签名校验。|-o は今回限りです。署名検証は維持します。|Опция -o действует один раз. Не отключайте проверку подписей.",
);
guide(
  "switching",
  "url-test-tolerance",
  ["auto", "latency", "exit"],
  "https://wiki.metacubex.one/config/proxy-groups/url-test/",
  "URLTest → tolerance → interval",
  "tolerance: 50\n10:00  A 120 ms  B  90 ms   Δ 30 ms\n10:05  A 120 ms  B  55 ms   Δ 65 ms",
  "mihomo clash url-test lazy tolerance interval 自动切换 延迟最低",
  "Why a faster node may not win a Mihomo url-test|Mihomo url-test 为什么不切换到最低延迟节点|Mihomo の url-test が最速のノードに切り替わらない理由|Почему url-test в Mihomo не выбирает самый быстрый узел",
  "Follow two rounds with the same test URL. Compare the improvement with the group’s tolerance in milliseconds.|用同一测试地址观察两轮结果，比较延迟改善幅度与组内毫秒容差。|同じ URL で 2 回測定し、短縮時間とグループの許容値をミリ秒で比較します。|Сравните два замера по одному URL и выигрыш относительно допуска группы в миллисекундах.",
  "Confirm the active path uses url-test, not fallback. Check for a pinned selection. An available manually selected node can take priority.|先确认当前链路使用 url-test 而非 fallback，并检查是否手动指定了节点。手动选择的可用节点可能优先。|経路が fallback でなく url-test か確認。有効な手動指定が優先されることがあります。|Проверьте, что в цепочке url-test, а не fallback. Доступный узел, выбранный вручную, может иметь приоритет.",
  "Assume A is the healthy incumbent and tolerance applies. At 10:00 a 30 ms gain is within 50 ms. At 10:05 the 65 ms gain exceeds it. This is a threshold example, not a switch timer.|假设 A 是健康的当前节点且本轮应用容差。10:00 快 30 ms 仍在 50 ms 内，10:05 快 65 ms 才超过阈值。示例解释阈值，不承诺切换时间。|A が正常で許容値が適用される場合、10:00 の差 30 ms は 50 ms 以内、10:05 の 65 ms は超えます。切替時刻を保証する例ではありません。|Пусть A доступен и применяется допуск. В 10:00 разница 30 мс в пределах 50 мс. В 10:05 выигрыш 65 мс превышает порог. Это пример порога, а не расписание.",
  "Read interval and lazy together. Idle groups can skip a round. Compare fresh values for the group URL rather than unrelated manual tests.|一起看 interval 和 lazy，闲置时可能跳过检查。核对组测速地址的最新结果，不要混用其他地址的手动测速值。|interval と lazy を確認。未使用時は検査を省く場合があります。グループと同じ URL の新しい結果で比較します。|Проверьте interval и lazy. При простое проверка может пропускаться. Берите свежие значения для URL этой группы.",
  "Open a new request after the next check and inspect its chain. Existing downloads may stay on the old node.|下一轮检查后新建请求并查看链路，原有下载可能继续用旧节点。|次の検査後に新規通信の経路を確認。既存の転送はそのままの場合があります。|После проверки создайте новый запрос и проверьте цепочку. Старые загрузки могут остаться на A.",
  "Restore your initial selection. Node order, availability and core version can change the outcome.|恢复原来的选择。节点顺序、可用性与内核版本都可能影响结果。|元の選択に戻します。並び順、可用性、コアのバージョンでも変わります。|Верните прежний выбор. Порядок, доступность и версия ядра влияют на результат.",
);
workflows.switching.platform = "all";
guide(
  "serviceEnv",
  "systemd-service-proxy",
  ["aptProxy", "docker", "tlsProxy"],
  "https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html",
  "Shell → systemd → Service",
  'systemctl show demo.service -p FragmentPath -p DropInPaths\n[Service]\nEnvironment="HTTPS_PROXY=http://127.0.0.1:7890"',
  "systemd proxy environment variables Linux systemctl daemon-reload service EnvironmentFile",
  "Proxy works in a terminal but not in a systemd service|终端代理正常，systemd 服务为什么连不上|端末で使えるプロキシが systemd サービスに反映されない|Прокси работает в терминале, но не в службе systemd",
  "Compare the same program in two launch contexts. A shell export does not update an already running service.|对照同一程序的两种启动方式。终端 export 不会更新已运行服务的环境。|同じプログラムを 2 通りで起動した場合を比較。端末の export は起動中のサービスに反映されません。|Сравните одну программу при двух способах запуска. export в оболочке не меняет уже работающий процесс.",
  "Replace demo.service with your unit. Add --user for a user unit. Locate overrides without dumping the environment. Check whether the program reads HTTPS_PROXY at all.|把 demo.service 换成实际单元，用户服务加 --user。先定位覆盖文件，不输出完整环境。确认程序本身支持 HTTPS_PROXY。|実際のユニット名に置換し、ユーザー用なら --user を追加。環境全体を出さず設定場所と HTTPS_PROXY 対応を確認します。|Подставьте имя службы, для пользовательской добавьте --user. Найдите файлы без вывода среды. Уточните поддержку HTTPS_PROXY.",
  "In a test unit you control, log only whether the variable exists. Compare with the terminal. Check EnvironmentFile and PrivateNetwork if the service sees a different localhost.|在可控测试单元中只记录变量是否存在，与终端对照。检查 EnvironmentFile，若回环地址不同再核对 PrivateNetwork。|検証用ユニットで変数の有無だけ記録し端末と比較。EnvironmentFile と、localhost が違う場合は PrivateNetwork を確認。|В тестовой службе запишите только наличие переменной. Сверьте EnvironmentFile и PrivateNetwork, если localhost отличается.",
  "For an isolated test, put the two lines starting with [Service] in a dedicated drop-in. Reload the manager with systemctl daemon-reload and restart the test unit. Do not add passwords.|仅在独立测试服务的专用 drop-in 写入从 [Service] 开始的两行。用 systemctl daemon-reload 重载后重启测试单元。不要写入密码。|検証用の専用ドロップインに [Service] 以下の 2 行だけを追加。systemctl daemon-reload 後にテスト用ユニットを再起動。パスワードは書きません。|В отдельный drop-in тестовой службы внесите две строки с [Service]. Выполните systemctl daemon-reload и перезапустите тестовую службу. Не добавляйте пароли.",
  "Match one new service request in Connections. A visible variable alone is insufficient.|用连接列表核对一条新服务请求，仅有变量不能证明代理生效。|新しいサービス通信を接続一覧で確認。変数だけでは判断できません。|Найдите новый запрос службы в списке соединений. Одной переменной недостаточно.",
  "Remove only the test drop-in, reload the same manager and restart the test unit.|仅移除本次测试文件，重载同一管理器并重启测试单元。|検証用ファイルだけ削除し、同じマネージャーを再読込して再起動。|Удалите только тестовый файл, перечитайте конфигурацию и перезапустите тестовую службу.",
);
guide(
  "brew",
  "homebrew-fetch-proxy",
  ["git", "tlsProxy", "curlError"],
  "https://docs.brew.sh/Manpage",
  "brew → fetch → Cache",
  "brew --version\nbrew fetch hello\nbrew --cache hello\nhello--2.12.2.tar.gz",
  "brew install failed download bottle ghcr.io brew update proxy macOS Homebrew",
  "brew update works but brew install cannot download a package|brew update 成功，brew install 为什么下载失败|brew update 後に brew install の取得だけ失敗する|brew update работает, но brew install не может скачать пакет",
  "Separate catalog updates from package downloads. Use fetch to check a small package without installing it.|把索引更新和软件包下载分开。用 fetch 测一个小包，无需安装。|一覧更新とパッケージ取得を分けます。fetch でインストールせず小さなパッケージを確認します。|Разделите обновление каталога и загрузку пакета. fetch проверяет загрузку без установки.",
  "Record the failing host and phase, omitting signed paths. API metadata, a Git tap and a binary bottle can use different hosts.|记录错误主机与阶段，隐去带签名的路径。API 元数据、Git 仓库和预编译 bottle 可能使用不同主机。|署名付きパスを除きホストと工程を記録。API、Git tap、bottle は取得先が異なります。|Запишите этап и хост без подписанных путей. У API, Git tap и готового bottle могут быть разные адреса.",
  "Run brew fetch hello and note whether it downloads, uses a cached file or fails. In our Homebrew 5.0.16 test with local formula metadata we received hello--2.12.2.tar.gz.|运行 brew fetch hello，区分实际下载、复用缓存与报错。本站使用 Homebrew 5.0.16 和本地配方元数据测试时拿到 hello--2.12.2.tar.gz。|brew fetch hello の取得、キャッシュ、失敗を区別。Homebrew 5.0.16 とローカルの定義での検証では hello--2.12.2.tar.gz を取得しました。|Запустите brew fetch hello. Отличайте скачивание от кеша. В нашем тесте с Homebrew 5.0.16 и локальными формулами получен hello--2.12.2.tar.gz.",
  "Repeat fetch for the affected formula if its size is acceptable. Compare the actual download hosts in Connections. Do not infer bottle access from a source archive.|确认大小合适后，对失败配方执行 fetch。对比连接列表里的下载主机。源码包成功不能证明 bottle 仓库可用。|容量を確認後、対象でも fetch を実行し接続先を比較。ソースの成功だけでは bottle の可否は分かりません。|Если позволяет размер, повторите fetch для нужной формулы. Сравните хосты. Получение исходников не доказывает доступ к bottle.",
  "Use the first failed download, not the final install summary. A checksum mismatch needs separate investigation.|以首次下载失败为准，别只看安装结尾。校验不匹配应单独排查。|最初の取得エラーを確認。チェックサム不一致は別に調べます。|Ищите первую ошибку загрузки. Несовпадение контрольной суммы проверяйте отдельно.",
  "Close the test shell. fetch leaves a cached package, so avoid clearing the whole cache just to retry.|关闭临时终端即可。fetch 会留下缓存，无需为了重试清空所有缓存。|検証用端末を閉じます。取得物は残りますが全キャッシュ削除は不要です。|Закройте тестовую оболочку. Файл останется в кеше, очищать весь кеш не нужно.",
);
guide(
  "hubDownload",
  "hf-download-xet-timeout",
  ["stall", "curlError", "serviceEnv"],
  "https://huggingface.co/docs/huggingface_hub/en/guides/download",
  "hf → Metadata → Transfer",
  "hf version\nhf download gpt2 config.json --dry-run\nhf download gpt2 config.json\nhf download gpt2 config.json --dry-run",
  "hf download Hugging Face xet CAS proxy timeout 模型下载 huggingface_hub",
  "Hugging Face opens but hf download stalls during transfer|Hugging Face 能打开，hf download 下载模型却超时|Hugging Face は開くのに hf download が途中で止まる|Hugging Face открывается, но hf download зависает",
  "Compare metadata, local cache and actual transfers with a tiny public file. No model weights are needed for this test.|用一个公开小文件区分元数据、缓存和真实传输。无需下载模型权重。|公開の小さなファイルでメタデータ、キャッシュ、実転送を比較。重みの取得は不要です。|Различите метаданные, кеш и передачу на небольшом открытом файле. Веса модели не нужны.",
  "Record hf version and check hf download --help for --dry-run. Use the first preview to see which files are missing. A 401 or 403 requires checking access first.|记录 hf version，确认 hf download --help 支持 --dry-run。先看预览缺哪些文件。遇到 401 或 403 优先核对访问权限。|hf version と hf download --help で --dry-run の有無を確認。最初のプレビューで不足分を調べ、401・403 は先に権限を確認します。|Проверьте hf version и поддержку --dry-run в hf download --help. Посмотрите, чего не хватает. При 401 или 403 сначала проверьте доступ.",
  "Fetch only config.json and repeat the preview. On hf 2.8.0 in a fresh cache our GPT-2 test went from one file (665 bytes) to zero pending files.|仅下载 config.json，再次预览。本站在 hf 2.8.0 的独立空缓存中测试 GPT-2，待下载量从 1 个文件（665 字节）变为 0。|config.json のみ取得して再度確認。hf 2.8.0 の空キャッシュで GPT-2 を試すと 1 件（665 バイト）から 0 件になりました。|Загрузите только config.json и повторите проверку. В нашем тесте GPT-2 с hf 2.8.0 и пустым кешем оставалось сначала 665 байт, затем 0 файлов.",
  "For a stalled weight file compare the last successful stage and the hostname in the error. If it names Xet or CAS, check that transfer path separately. Never share signed URLs or tokens.|权重卡住时，对比最后成功阶段和报错主机。若出现 Xet 或 CAS，单独核对该传输路径。不要分享签名链接或令牌。|重みの停止時は最後の成功工程とエラーのホストを比較。Xet や CAS ならその経路を確認。署名 URL やトークンは共有しません。|Для весов сравните последний успешный этап и хост ошибки. Если упомянут Xet или CAS, проверьте этот путь отдельно. Не публикуйте подписанные URL и токены.",
  "A zero-file preview can be a cache hit. Only progress on the affected file confirms that transfer resumed.|预览为零可能只是命中缓存。只有目标文件继续传输才能确认恢复。|0 件はキャッシュの可能性があります。対象ファイルの進行で復旧を確認します。|Ноль файлов может означать попадание в кеш. Проверьте прогресс именно нужного файла.",
  "Close the test session. Keep existing model caches and restore any temporary cache path.|退出测试会话，保留原有模型缓存，恢复临时修改的缓存目录。|検証を終了し、元のモデルを消さずにキャッシュ先を戻します。|Закройте сеанс и восстановите прежний путь, не удаляя кеш моделей.",
);
workflows.serviceEnv.platform = "linux";
workflows.aptProxy.platform = "linux";
workflows.brew.platform = "macos";

function qualityGuide(platform, key, ...args) {
  guide(key, ...args);
  Object.assign(workflows[key], { platform, quality: true });
}
qualityGuide(
  "all",
  "load",
  "latency-under-load",
  ["latency", "obs", "stall"],
  "https://developer.apple.com/videos/play/wwdc2022/10078/",
  "A → B → A′",
  "A   20 ms   ↑ 0 Mbps\nB  380 ms   ↑ 9.8 Mbps\nA′  23 ms   ↑ 0 Mbps\nΔ +360 ms",
  "Bufferbloat ping spikes gaming 上传跑满 游戏卡 网络抖动 loaded latency networkQuality RPM",
  "Why ping spikes during uploads and games start lagging|上传跑满后游戏延迟飙升，怎么判断排队延迟|アップロード中だけゲームの Ping が跳ね上がるとき|Почему при отдаче файлов растёт пинг в игре",
  "Compare idle, upload and recovery. A fast speed test can coexist with long waits when small packets queue behind transfers.|对照空闲、上传和恢复三个阶段。即使测速很快，小数据包排在上传流量后面时仍可能长时间等待。|待機、アップロード、停止後を比較。速度が出ても小さなパケットが送信待ちになることがあります。|Сравните простой, отдачу и восстановление. Даже при высокой скорости маленькие пакеты могут ждать в очереди.",
  "Keep the same server, route, device and sample interval. Pause cloud backup and record a minute of in-game latency. Use the same metric throughout.|固定服务器、线路、设备和采样间隔。暂停云备份，记录一分钟游戏内延迟，三轮都用同一指标。|サーバー、経路、端末、間隔を固定し、バックアップを一時停止。ゲーム内の遅延を 1 分記録し、同じ指標を使います。|Зафиксируйте сервер, маршрут, устройство и интервал. Приостановите резервное копирование и запишите минуту задержек в игре. Не меняйте метрику.",
  "Resume just one upload for a minute, then pause it for another minute. Compare medians and P95. In the example the rise is 380 − 20 = 360 ms and almost disappears after stopping.|仅恢复一项上传一分钟，再暂停一分钟。比较中位数和 P95。示例中延迟增加 380 − 20 = 360 ms，暂停后接近原值。|送信を 1 件だけ 1 分再開し、再度 1 分停止。中央値と P95 を比較します。例では 360 ms 増え、停止後はほぼ元通りです。|Возобновите одну передачу на минуту и снова остановите на минуту. Сравните медиану и P95. В примере прирост 360 мс почти исчезает после остановки.",
  "Repeat with a lower upload limit in that app. Then compare wired and Wi-Fi separately. On macOS, networkQuality RPM measures responsiveness under load. Keep RPM separate from ping in ms.|在该应用中临时降低上传上限再测，随后单独对比有线与 Wi-Fi。macOS 的 networkQuality 可观察负载下的响应性，RPM 不能当成毫秒填进 Ping 图。|アプリの送信上限を一時的に下げて再測定。次に有線と Wi-Fi を比較します。macOS の networkQuality の RPM はミリ秒と別の指標です。|Повторите с меньшим лимитом отдачи в приложении. Отдельно сравните кабель и Wi-Fi. RPM в networkQuality на macOS — показатель отзывчивости, не пинг в мс.",
  "If limiting uploads repeatedly reduces spikes, investigate queueing. If only Wi-Fi suffers, check radio conditions first. A single run cannot locate the queue.|多次限速后尖峰都减小，值得排查排队问题。仅 Wi-Fi 异常时先查无线环境。单次结果无法确定队列位置。|送信制限で繰り返し改善すれば待ち行列を調査。Wi-Fi のみなら電波環境を確認します。1 回では場所を特定できません。|Если ограничение стабильно помогает, проверьте очереди. Если сбой лишь по Wi-Fi, сначала проверьте радиоканал. Один тест не локализует очередь.",
  "Restore the previous limit and resume paused backups. Avoid changing router settings during the comparison.|恢复原限速和备份任务。对照期间避免同时改路由器配置。|上限とバックアップを戻します。比較中はルーター設定を変えません。|Верните лимит и резервное копирование. Не меняйте настройки роутера во время сравнения.",
);
qualityGuide(
  "desktop",
  "obs",
  "obs-dropped-frames",
  ["load", "discord", "stall"],
  "https://obsproject.com/kb/stream-connection-troubleshooting",
  "OBS → Stats → Δ",
  "60 s          A      B      Δ\nNetwork       3     39    +36\nRendering     1      1      0\nEncoding      0      0      0",
  "OBS dropped frames skipped frames encoding lag rendering lag 网络丢帧 配信 コマ落ち",
  "OBS dropped frames: network, rendering or encoding?|OBS 直播掉帧，如何区分网络、渲染和编码问题|OBS 配信のコマ落ちを回線・描画・エンコードに切り分ける|OBS теряет кадры из-за сети, отрисовки или кодирования?",
  "Read the changes in three OBS Stats counters during the same minute. A high historic total may describe an earlier scene.|看 OBS 统计窗口同一分钟内三个计数的增量。累计数可能来自之前的场景。|OBS の統計で同じ 1 分間の 3 項目の増分を確認。累計には前のシーンも含まれます。|Смотрите прирост трёх счётчиков статистики OBS за одну минуту. Накопленное число может относиться к прошлой сцене.",
  "Use a private test stream with a non-sensitive scene. Note the ingest server, bitrate and counters at the start and after 60 seconds. Subtract the start values.|使用不含私人内容的场景做非公开测试。记录推流服务器、码率和起始计数，60 秒后用新值减去原值。|個人情報を含まない非公開テストで配信先とレートを記録。60 秒後の値から開始値を引きます。|Используйте закрытый тест с нейтральной сценой. Запишите сервер, битрейт и счётчики. Через 60 секунд вычтите исходные значения.",
  "If only network drops rise, keep the scene and server fixed. Reduce video bitrate one step and repeat. Include audio and overhead when checking upload capacity.|若只有网络丢帧增长，保持场景与服务器不变，视频码率下调一档再测。估计上行需求时计入音频和额外开销。|回線のドロップのみ増加ならシーンと配信先を固定し映像レートを一段下げます。音声と追加分も考慮します。|Если растут только сетевые потери, снизьте видеобитрейт на шаг без смены сцены и сервера. Учтите звук и накладные расходы.",
  "For rendering lag, simplify one scene source. For encoding lag, try a lighter encoder preset. Change one variable per run and note the affected counter.|渲染延迟增长时简化一个场景源。编码延迟增长时试用负担更低的编码预设。每次只改一项，记录对应增量。|描画遅延ならソースを一つ簡素化。エンコード遅延なら軽いプリセットを試します。一度に変えるのは 1 項目です。|При задержке отрисовки упростите один источник. При задержке кодирования выберите более лёгкий пресет. Меняйте один параметр за раз.",
  "The sample has 36 new network drops. If all three stay flat but viewers buffer, compare playback devices and platform status.|示例只有网络新增 36 帧。若三项都没增长但观众仍缓冲，再对比播放设备与平台状态。|例では回線のみ 36 増加。全項目が一定でも視聴が止まるなら再生機器と配信側の状態を確認します。|В примере сеть потеряла ещё 36 кадров. Если счётчики не растут, а у зрителей паузы, проверьте устройства воспроизведения и платформу.",
  "Restore the saved profile. Keep stream keys and full server URLs out of screenshots.|恢复原配置，截图不要包含推流密钥和完整服务器链接。|元の設定に戻し、キーや配信 URL は画像から除きます。|Верните прежние настройки. Скройте ключ и полный URL трансляции.",
);
qualityGuide(
  "android",
  "hotspot",
  "android-hotspot-vpn",
  ["lan", "exit", "apps"],
  "https://developer.android.com/reference/android/net/VpnService",
  "Android → Hotspot → Laptop",
  "A  App → VPN? → Internet\nB  Laptop → Hotspot → Uplink?",
  "Android hotspot VPN not shared 热点 不走 VPN tethering テザリング раздача",
  "Why a laptop on an Android hotspot can have a different VPN exit|安卓手机已连 VPN，热点下的电脑为什么出口不同|Android の VPN がテザリング先に反映されない理由|Почему у ноутбука через точку доступа Android другой выход в сеть",
  "Check the phone app and the tethered device separately. A VPN icon on the phone does not establish the route of forwarded traffic.|分别核对手机应用和热点下游设备。手机的 VPN 图标无法说明转发流量经过哪条路径。|スマホのアプリと接続端末を分けて確認。スマホの VPN 表示だけでは転送先の経路は分かりません。|Проверьте приложение телефона и подключённое устройство отдельно. Значок VPN не показывает путь пересылаемого трафика.",
  "Confirm the laptop uses that hotspot. Record phone model, Android version, uplink and any separate laptop proxy. Avoid posting your public IP.|确认电脑正在用这个热点，记录手机型号、Android 版本、上游网络以及电脑是否另设代理。无需公开 IP。|接続先が対象のテザリングかを確認。機種、Android 版、上流回線、PC の独自プロキシを記録。IP は公開しません。|Проверьте подключение к нужной точке. Запишите модель, версию Android, канал и отдельный прокси ноутбука. Не публикуйте IP.",
  "Open a new request to the same trusted IP display service on each device, a few seconds apart. Compare the same address family and note the times.|两端相隔几秒向同一可信出口查询服务发起新请求，记录时间，只比较同一地址族。|同じ信頼できる IP 確認先へ数秒ずらして新規接続し、同じアドレス種別で時刻を記録します。|С интервалом в несколько секунд создайте новые запросы к одному доверенному сервису проверки адреса. Сравните адреса одного семейства и время.",
  "Check NodeUnion Connections by time. Look for the phone request first, then the laptop request. Check whether the phone OS explicitly supports sharing its VPN with tethered clients.|按时间查看 NodeUnion 连接记录，先找手机请求，再找电脑请求。核实手机系统是否明确支持把 VPN 共享给下游设备。|NodeUnion の接続時刻からスマホと PC の順に探します。端末の OS が VPN 共有を明示的にサポートするか確認します。|В соединениях NodeUnion найдите по времени оба запроса. Уточните поддержку передачи VPN клиентам точки доступа в ОС телефона.",
  "Different exits suggest different paths. Identical exits can also result from shared NAT. Missing log entries alone do not prove a route.|出口不同提示路径可能不同。相同也可能只是共享 NAT。仅凭缺少一条日志无法确定路由。|異なる出口は経路差の手掛かりです。同じでも NAT 共有の可能性があり、ログの欠落だけでは判定できません。|Разные адреса указывают на возможную разницу маршрутов. Одинаковые возможны при общем NAT. Отсутствия записи недостаточно.",
  "Reconnect to your original network. If you need a managed connection on the laptop, use its own authorized client.|恢复原网络。电脑需要独立管理连接时，使用该设备上经授权的客户端。|元の回線に戻し、PC 側で管理が必要なら許可されたクライアントを使います。|Вернитесь к исходной сети. Для отдельного управления используйте разрешённый клиент ноутбука.",
);
qualityGuide(
  "windows",
  "winUpdate",
  "windows-update-proxy",
  ["uwp", "offline", "auth"],
  "https://learn.microsoft.com/en-us/troubleshoot/windows-server/installing-updates-features-roles/windows-update-client-determines-proxy-server-connect",
  "Windows Update → WinHTTP → Download",
  "netsh winhttp show proxy\nWinHTTP · Direct access\nBrowser · 127.0.0.1:7890",
  "WinHTTP Windows Update proxy scan WPAD BITS 更新失败 プロキシ обновления",
  "Browser online but Windows Update cannot connect|浏览器正常，Windows Update 却连不上|ブラウザは使えるのに Windows Update が接続できない|Браузер работает, а Windows Update не подключается",
  "Separate update discovery from downloading a package. The browser’s user settings do not describe every Windows service.|分开检查更新扫描与包下载。浏览器的用户设置不能代表所有 Windows 服务。|更新の検出とパッケージの取得を分けます。ブラウザの設定はすべてのサービスを表しません。|Разделите поиск обновлений и загрузку пакета. Настройки браузера не описывают все службы Windows.",
  "Record the Windows version, error code and time. Did Check for updates fail, or did an identified package stop downloading? Check whether updates are managed.|记录 Windows 版本、错误码和时间。区分检查更新失败与已列出更新包但下载中止，核对是否由组织管理。|Windows の版、エラー、時刻を記録。更新の確認で失敗したか、表示済みの更新の取得で止まったか、組織管理かを確認します。|Запишите версию Windows, код и время. Сбой при поиске или при скачивании найденного пакета? Уточните, управляет ли обновлениями организация.",
  "Run the read-only command shown above. Compare WinHTTP with Settings, Network & Internet, Proxy. Direct access here does not exclude automatic discovery or policy.|运行上面的只读命令，对照“设置 → 网络和 Internet → 代理”。显示直接访问也不能排除自动发现和策略影响。|上の参照コマンドと設定のネットワークとインターネットのプロキシを比較。直接接続と表示されても自動検出やポリシーは別です。|Сравните вывод команды с разделом «Сеть и Интернет → Прокси». Прямой доступ не исключает автообнаружение и политики.",
  "Correlate the time with WindowsUpdateClient events. For a scan failure inspect WinHTTP and discovery first. For a stalled download check transfer events and disk space separately.|对照 WindowsUpdateClient 事件时间。扫描失败先看 WinHTTP 和自动发现。下载停滞另查传输事件及磁盘空间。|WindowsUpdateClient の時刻と照合。検出失敗では WinHTTP と自動検出、取得停止では転送イベントと空き容量を確認します。|Сверьте время событий WindowsUpdateClient. Для поиска проверьте WinHTTP и обнаружение, для загрузки — события передачи и место на диске.",
  "Confirm the same stage succeeds. A successful browser visit does not verify the update service.|以原失败阶段能否通过为准。浏览器打开网站不能验证更新服务。|失敗した工程が通るか確認します。ブラウザだけでは判定できません。|Проверьте именно проблемный этап. Открытая страница не проверяет службу обновления.",
  "No change is required for these checks. Do not replace managed proxy settings with browser settings.|上述检查无需改配置。不要用浏览器设置覆盖受管设备的代理策略。|設定変更は不要です。管理下の設定をブラウザの値で上書きしません。|Проверки не меняют систему. Не заменяйте управляемые настройки параметрами браузера.",
);
