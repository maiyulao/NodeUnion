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
