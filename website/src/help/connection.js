export default {
  "zh-CN": {
    permission: {
      title: "Android 取消 VPN 授权后一直在连接中",
      summary:
        "先看连接按钮显示等待授权、连接中还是操作超时。通知权限和 VPN 授权是两个独立步骤。",
      menu: "连接 → 等待授权",
      steps: [
        "回到 NodeUnion 前台，查看是否仍有系统弹窗。确认申请方后再选择允许或取消，不要连续点连接。",
        "v0.2.3 的 Android 原生授权等待每阶段最多约 90 秒，客户端另有约 95 秒的阶段保护。它们不是整次连接的预计耗时。",
        "取消后让本轮操作结束。若系统仍显示其他 VPN，先核对当前使用的服务和设备管理策略。不要绕过企业限制。",
      ],
      verify:
        "按钮恢复可用后只重试一次。记录卡在等待授权还是已进入连接阶段，后者还需检查配置与节点。",
      nextStep:
        "若出现重试恢复，先完成清理。保留系统版本和提示文字即可，无需发送订阅。",
    },
    recovery: {
      title: "断开超时后为什么要先点重试恢复",
      summary:
        "断开请求超时后，应用可能仍无法确认系统代理或 VPN 服务是否停止。直接再启动会让状态更难判断。",
      menu: "连接 → 重试恢复",
      steps: [
        "停止连续操作，记录最后显示的阶段。配置准备、连接和断开使用不同计时，切换页面并不会证明服务已经停止。",
        "出现重试恢复时点一次。桌面端会分别尝试关闭内核和停止系统代理，Android 会停止连接并确认服务不再报告运行时间。",
        "一次恢复尝试有约 10 秒的保护时间。若仍提示失败，先检查系统代理或 VPN 状态，避免同时开启另一套客户端。",
      ],
      verify:
        "恢复完成后确认按钮回到可连接状态，再测试一次连接和断开。仅看流量停止变化不足以证明清理完成。",
      nextStep:
        "若每次都在同一阶段失败，导出已检查隐私的日志，注明平台、操作顺序和错误时间。",
    },
    core: {
      title: "内核暂不可用，如何从诊断工具重启",
      summary:
        "先区分内核未启动与节点不通。即使订阅列表仍然存在，内核进程也可能已经退出。",
      menu: "设置 → 诊断工具 → 网络检测",
      steps: [
        "退出仪表盘编辑状态，找核心状态按钮。连接过程中先等待结果，绿色对勾表示核心已连接，此时重启会影响现有会话。",
        "如果核心断开，点击重启按钮并阅读确认提示。等待状态变化，不要同时切换订阅。",
        "若 Windows 便携版启动后立刻退出，核对解压目录是否包含 NodeUnionCore.exe。重新完整解压官方 ZIP，避免单独复制主程序。",
      ],
      verify:
        "先看核心状态能否保持已连接，再选原节点建立新请求。核心正常而网站不可达时转到网络诊断。",
      nextStep:
        "完整安装仍无法启动时记录错误和安装来源。不要从陌生网站下载单独的核心文件。",
    },
    offline: {
      title: "Windows 退出代理客户端后无法上网",
      summary:
        "如果启动客户端就能联网，退出后多个程序同时失败，先核对 Windows 是否仍把请求交给已经停止的本地监听端口。",
      menu: "Windows → 设置 → 网络和 Internet → 代理",
      steps: [
        "先记录手动代理、设置脚本和组织要求。公司管理的地址、自动配置脚本和不明来源的设置请交由管理员确认。",
        "在 NodeUnion 正常断开。若出现重试恢复，先完成它。对照系统里的地址和端口与原客户端设置，127.0.0.1 也可能属于其他程序。",
        "仅在确认是这次会话遗留的手动代理且原先关闭时，才将该选项恢复为关闭。不要重置整个网络或删除组织策略。",
      ],
      verify:
        "关闭旧连接，分别用浏览器和另一个应用测试。仅一个程序失败时检查其独立代理设置。",
      nextStep:
        "没有改善就恢复记录的值。若直连也异常，检查当前网络并请管理员协助。",
    },
    uwp: {
      title: "浏览器正常，Windows 商店应用连不上本地代理",
      summary:
        "只有部分 UWP 应用受本机回环限制。先确认应用类型、目标地址和权限，避免把所有商店错误都归因于代理。",
      menu: "设置 → 高级设置 → 回环解锁工具",
      steps: [
        "确认桌面浏览器确实通过同一个本地代理访问成功。若所有程序都失败，先处理监听端口或连接。商店安装的应用也可能是普通桌面程序。",
        "核对应用是否为受隔离的 UWP 应用，以及它是否需要访问本机回环地址。受组织管理的电脑请让管理员检查策略。",
        "v0.2.3 官方 Windows ZIP 的根目录含 EnableLoopback.exe。入口会请求提升权限，只有来源可靠、权限允许时才审查目标应用的例外状态，不要批量放开。",
      ],
      verify:
        "仅比较同一个应用在获准调整前后的新请求。若网页也同时失败，或只出现账户错误，回环限制不足以解释问题。",
      nextStep:
        "撤销无效的临时例外，保留原策略。若按钮没有响应，先检查完整安装目录。",
    },
    diagnose: {
      title: "显示已连接却打不开网页，怎么定位问题",
      summary:
        "用两次对照判断应该查网络、节点还是应用设置。无需输入网址或订阅，选择你看到的现象即可。",
      menu: "连接 → 节点 → 设置 → 诊断工具",
      steps: [
        "所有网站都失败时，先确认当前网络是否可用。保持同一个网站，更换一个已知可用的节点，检查是否只有一个节点失败。",
        "只有部分网站失败时，保持节点不变，在智能分流和全部代理下分别建立新连接。只有后者成功时优先检查域名规则。",
        "只有某个应用失败时，先看 Android 访问控制或桌面程序的系统代理支持。不要同时改 DNS、节点与分流模式。",
      ],
      verify:
        "用另一个应用打开相同目标，再用原应用打开另一个目标。记录失败是否随应用、网站或节点移动。",
      nextStep:
        "恢复原设置，再带着最小复现步骤查看对应专题。诊断只根据选择提供建议，不探测你的设备。",
    },
  },
  en: {
    permission: {
      title: "Android stuck connecting after cancelling VPN permission",
      summary:
        "Read the current stage first. A notification prompt and Android’s VPN confirmation are separate steps with separate waits.",
      menu: "Connect → Waiting for permission",
      steps: [
        "Bring NodeUnion to the foreground. Look for a system dialog and verify the requesting app before accepting or cancelling. Avoid repeated taps.",
        "On Android v0.2.3 each native permission wait can last about 90 seconds. The app has a separate 95-second stage guard. These are not an estimate for the whole connection.",
        "After cancellation let that attempt finish. If another VPN appears in system settings, check which service is active and whether the device is managed. Respect administrator restrictions.",
      ],
      verify:
        "Retry once after the control is available. Record whether it stalls at permission or after connecting begins. The latter can also involve the profile or node.",
      nextStep:
        "If Retry recovery appears, finish cleanup first. Share the Android version and prompt text without subscription details.",
    },
    recovery: {
      title: "Why Retry recovery appears after a disconnect timeout",
      summary:
        "After a timeout the client may not know whether the VPN service or system proxy stopped. Resolve that state before starting again.",
      menu: "Connect → Retry recovery",
      steps: [
        "Pause further attempts and record the last stage. Preparation, connection and disconnection have different timers. Leaving the screen does not stop a service.",
        "Select Retry recovery once. Desktop checks core shutdown and proxy cleanup separately. Android stops the connection and checks whether the service still reports runtime.",
        "One recovery attempt has a guard of about ten seconds. If it fails, inspect the system proxy or VPN status before opening a second client.",
      ],
      verify:
        "Confirm the connect control returns, then try one connect and disconnect cycle. A quiet traffic counter alone cannot confirm cleanup.",
      nextStep:
        "If failure repeats at the same stage, collect reviewed logs with the platform, sequence and time.",
    },
    core: {
      title: "Restart an unavailable NodeUnion core",
      summary:
        "A saved profile can remain visible after the core process exits. Check the process before replacing working nodes.",
      menu: "Settings → Diagnostics → Network detection",
      steps: [
        "Leave dashboard editing mode and locate Core status. Wait if it is connecting. A green check means the core is connected and a forced restart can interrupt traffic.",
        "If disconnected, select restart and review the confirmation. Wait for the indicator to settle without switching profiles.",
        "If the Windows portable build exits immediately, look for NodeUnionCore.exe in the extracted folder. Extract the complete official ZIP again rather than copying only the launcher.",
      ],
      verify:
        "Check that the core stays connected, then send a new request on the original node. If only the website fails, use network diagnostics.",
      nextStep:
        "If a full installation still fails, note the error and installation source. Avoid standalone core downloads from unknown sites.",
    },
    offline: {
      title: "Windows loses internet after closing the proxy client",
      summary:
        "If several programs work only with the client open, Windows may still be forwarding requests to a local listener that has stopped.",
      menu: "Windows → Settings → Network & internet → Proxy",
      steps: [
        "Note the original manual settings, setup script and organization requirements. Leave managed or unfamiliar settings for your administrator.",
        "Disconnect normally in NodeUnion and complete Retry recovery if offered. Compare the host and port with the client. Other programs can also use 127.0.0.1.",
        "Only restore the manual switch to off if this session left it on and it was previously off. Avoid resetting the entire network or removing policies.",
      ],
      verify:
        "Close old connections and test a browser and a second program. If just one fails, inspect that program’s own proxy settings.",
      nextStep:
        "If nothing improves, restore the recorded settings and check the underlying network with your administrator.",
    },
    uwp: {
      title: "A Windows Store app cannot reach a local proxy",
      summary:
        "Some isolated UWP apps have loopback restrictions. Check the package type and local destination before assuming every Store error has this cause.",
      menu: "Settings → Advanced settings → Loopback unlock tool",
      steps: [
        "Verify a desktop browser works through the same local proxy. If every program fails, check the listener first. A Store install can also be a regular desktop app.",
        "Confirm the affected app runs as an isolated UWP package and needs a loopback address. On managed devices ask the administrator to review policy.",
        "The official Windows v0.2.3 ZIP includes EnableLoopback.exe at its root. The menu requests elevation. Review only the relevant app when authorized and the source is trusted. Avoid blanket exemptions.",
      ],
      verify:
        "Compare fresh requests in that app before and after an approved change. Simultaneous browser failures or account errors suggest a different issue.",
      nextStep:
        "Remove ineffective temporary exceptions and preserve policy. If the tool does not open, check that the installation is complete.",
    },
    diagnose: {
      title: "Connected but websites will not load",
      summary:
        "Run two comparisons to separate network, node and app problems. Choose what you observe without entering a URL or subscription.",
      menu: "Connect → Nodes → Settings → Diagnostics",
      steps: [
        "If every site fails, check the underlying connection. Keep the destination fixed and try a known working node to see whether just one fails.",
        "For a few sites, compare Smart routing and All traffic on the same node with fresh connections. Success only in All traffic suggests a domain rule to review.",
        "For a single app, check Android access control or desktop proxy support. Avoid changing DNS, node and mode at once.",
      ],
      verify:
        "Open the same destination in another app and a second destination in the first app. Record whether the failure follows the app, site or node.",
      nextStep:
        "Restore your settings and follow the matching guide. The assistant uses your choices only and does not probe your device.",
    },
  },
  ja: {
    permission: {
      title: "Android で VPN の許可を取り消した後に接続が進まない",
      summary:
        "通知の許可と VPN の確認は別の段階です。まずボタンが許可待ちか接続中かを確認します。",
      menu: "接続 → 許可待ち",
      steps: [
        "アプリを前面に戻し、OS の確認画面を探します。要求元を確認して許可またはキャンセルし、連打は避けます。",
        "v0.2.3 の Android 側は許可ごとに約 90 秒待機し、アプリ側には約 95 秒の監視があります。接続全体の所要時間ではありません。",
        "キャンセル後は処理が終わるまで待ちます。別の VPN が表示されたら利用中のサービスと管理方針を確認します。",
      ],
      verify:
        "操作可能になったら一度だけ再試行します。許可待ちを過ぎてから止まる場合は設定やノードも確認します。",
      nextStep:
        "復旧の表示が出たら先に完了させます。相談時には OS と表示文を伝え、購読情報を伏せます。",
    },
    recovery: {
      title: "切断がタイムアウトして復旧を求められる理由",
      summary:
        "切断後も VPN サービスやシステムプロキシの停止が確認できない場合、再接続の前に復旧が必要です。",
      menu: "接続 → 復旧を再試行",
      steps: [
        "操作を止め、最後に表示された段階を控えます。準備、接続、切断の制限時間は別です。画面を閉じても停止を確認したことにはなりません。",
        "復旧を一度実行します。PC はコアとシステムプロキシを別々に停止し、Android は停止後にサービスが稼働時間を返すか確認します。",
        "復旧の監視時間は 1 回約 10 秒です。失敗したら別のクライアントを開く前に OS のプロキシや VPN 状態を調べます。",
      ],
      verify:
        "接続操作に戻ったら接続と切断を一度ずつ試します。通信量が増えないだけでは停止を確認できません。",
      nextStep:
        "同じ段階で失敗するなら、機種、操作順、時刻と確認済みのログを用意します。",
    },
    core: {
      title: "コアが利用できないときに診断から再起動する",
      summary:
        "コアが終了しても購読一覧は残ります。ノードを入れ替える前にコアの状態を確認します。",
      menu: "設定 → 診断 → ネットワーク検出",
      steps: [
        "ダッシュボードの編集を終了し、コアステータスを探します。接続中は待ちます。緑のチェックは接続済みで、強制再起動は通信に影響します。",
        "切断状態なら再起動を選び、確認文を読みます。結果が出るまで設定を切り替えません。",
        "Windows のポータブル版がすぐ終了した場合は展開先の NodeUnionCore.exe を確認します。公式 ZIP の全体を展開し直します。",
      ],
      verify:
        "コアが接続状態を保つことを確認してから元のノードで新規通信を試します。サイトだけ開けなければネットワーク診断へ進みます。",
      nextStep:
        "完全なインストールでも失敗する場合は配布元と表示文を控えます。不明なサイトから単体のコアを取得しないでください。",
    },
    offline: {
      title: "Windows でプロキシ終了後に通信できない",
      summary:
        "アプリ起動中だけ複数のプログラムで通信できる場合、停止したローカルポートが指定されたままか確認します。",
      menu: "Windows → 設定 → ネットワークとインターネット → プロキシ",
      steps: [
        "手動設定、設定スクリプト、組織の指定を控えます。管理対象や不明な設定は変更せず管理者に確認します。",
        "NodeUnion で通常の切断を行い、必要なら先に復旧します。アドレスとポートを照合します。127.0.0.1 は他のアプリも使います。",
        "今回の手動設定だけが残り、以前はオフだったと確認できた場合だけオフに戻します。ネットワーク全体の初期化やポリシー削除は避けます。",
      ],
      verify:
        "既存の通信を閉じ、ブラウザーと別のアプリで試します。一つだけ失敗する場合はそのアプリの設定を調べます。",
      nextStep:
        "改善しなければ控えた値に戻して元の回線を確認し、管理者に相談します。",
    },
    uwp: {
      title: "Windows のストアアプリだけがローカルプロキシに接続できない",
      summary:
        "分離された UWP アプリではループバックが制限されることがあります。アプリの種類と接続先を先に確認します。",
      menu: "設定 → 詳細設定 → ループバック解除ツール",
      steps: [
        "同じローカルプロキシでブラウザーが動くか確認します。全アプリで失敗する場合は先に待受ポートを調べます。ストア配布でも通常のデスクトップアプリの場合があります。",
        "分離された UWP パッケージでローカル接続が必要か確認します。管理端末では管理者にポリシーの確認を依頼します。",
        "公式 Windows 版 v0.2.3 の ZIP 直下には EnableLoopback.exe があります。昇格を求めるので配布元と権限を確認し、対象だけを調べます。一括許可は避けます。",
      ],
      verify:
        "許可された変更の前後で同じアプリの新規通信を比較します。ブラウザーも失敗する場合やアカウントのエラーは別の原因を調べます。",
      nextStep:
        "効果のない一時例外は解除し、元のポリシーを保ちます。起動しない場合は展開先を確認します。",
    },
    diagnose: {
      title: "接続済みなのにサイトを開けないときの切り分け",
      summary:
        "二つの比較でネットワーク、ノード、アプリを切り分けます。URL や購読情報を入力する必要はありません。",
      menu: "接続 → ノード → 設定 → 診断",
      steps: [
        "全サイトで失敗する場合は回線を確認します。同じサイトのまま別の正常なノードに切り替え、一つだけ失敗するか調べます。",
        "一部のサイトだけなら同じノードでスマート振り分けとすべてプロキシを比較します。後者だけ成功するならドメインルールを調べます。",
        "特定のアプリだけなら Android のアクセス制御や PC アプリのプロキシ対応を確認します。複数の設定を同時に変えません。",
      ],
      verify:
        "同じサイトを別アプリで開き、元のアプリでは別サイトを試します。どの条件で失敗するか控えます。",
      nextStep:
        "元の設定に戻して該当ガイドへ進みます。選択した内容だけで案内し、端末を検査しません。",
    },
  },
  ru: {
    permission: {
      title: "Android зависает после отмены разрешения VPN",
      summary:
        "Разрешение уведомлений и подтверждение VPN — два отдельных этапа. Сначала прочитайте статус на кнопке.",
      menu: "Подключение → Ожидание разрешения",
      steps: [
        "Вернитесь в приложение и проверьте системный диалог. Сверьте имя программы перед подтверждением или отменой. Не нажимайте кнопку повторно.",
        "В версии 0.2.3 ожидание каждого разрешения на Android занимает до 90 секунд. Отдельный контроль этапа рассчитан примерно на 95 секунд. Это не длительность всего подключения.",
        "Дождитесь завершения отмены. Если система показывает другую VPN, проверьте активную службу и правила управления устройством. Соблюдайте ограничения администратора.",
      ],
      verify:
        "Когда кнопка станет доступна, повторите один раз. Если ожидание разрешения уже закончилось, проверьте также профиль и узел.",
      nextStep:
        "Если предложено восстановление, завершите его. Для обращения достаточно версии Android и текста сообщения без подписки.",
    },
    recovery: {
      title: "Зачем повторять восстановление после тайм-аута отключения",
      summary:
        "Клиенту нужно убедиться, что служба VPN и системный прокси остановлены. До этого повторный запуск может быть недоступен.",
      menu: "Подключение → Повторить восстановление",
      steps: [
        "Запишите последний этап. У подготовки, подключения и отключения разные таймеры. Уход с экрана не подтверждает остановку.",
        "Запустите восстановление один раз. На компьютере отдельно проверяются завершение ядра и отключение прокси. На Android клиент проверяет, сообщает ли служба время работы после остановки.",
        "На попытку восстановления отводится около десяти секунд. При ошибке проверьте состояние прокси или VPN в системе до запуска второго клиента.",
      ],
      verify:
        "Дождитесь возвращения кнопки подключения и выполните один цикл подключения и отключения. Нулевой трафик сам по себе не подтверждает остановку.",
      nextStep:
        "Если сбой повторяется, укажите систему, порядок действий и время, приложив проверенный фрагмент журнала.",
    },
    core: {
      title: "Как перезапустить недоступное ядро NodeUnion",
      summary:
        "Сохранённые профили видны и после завершения процесса. Сначала проверьте ядро, затем узел.",
      menu: "Настройки → Диагностика → Обнаружение сети",
      steps: [
        "Закройте редактирование панели и найдите статус ядра. Во время подключения подождите. Зелёная галочка означает, что ядро подключено и перезапуск может прервать трафик.",
        "Если ядро отключено, нажмите перезапуск и прочитайте подтверждение. Не переключайте профиль до завершения.",
        "Если портативная версия Windows сразу закрывается, проверьте наличие NodeUnionCore.exe. Распакуйте официальный ZIP целиком, не копируйте только основной файл.",
      ],
      verify:
        "Проверьте стабильность статуса и новый запрос через прежний узел. Если проблема лишь с сайтом, перейдите к диагностике сети.",
      nextStep:
        "Если полная установка не помогла, запишите ошибку и источник программы. Не скачивайте отдельное ядро с неизвестных сайтов.",
    },
    offline: {
      title: "В Windows пропал интернет после закрытия прокси",
      summary:
        "Если несколько программ работают лишь при открытом клиенте, проверьте, не отправляет ли Windows трафик на уже закрытый локальный порт.",
      menu: "Windows → Параметры → Сеть и Интернет → Прокси-сервер",
      steps: [
        "Запишите прежние ручные параметры и сценарий настройки. Управляемые и незнакомые параметры уточните у администратора.",
        "Отключитесь в NodeUnion и завершите восстановление, если оно предложено. Сверьте адрес и порт. Адрес 127.0.0.1 используют и другие программы.",
        "Верните ручной прокси в выключенное состояние только если он остался от этой сессии и раньше был выключен. Не сбрасывайте всю сеть и не удаляйте политики.",
      ],
      verify:
        "Закройте старые соединения и проверьте браузер и другую программу. Если сбой только в одной, проверьте её собственные настройки.",
      nextStep:
        "Если улучшения нет, верните записанные значения и уточните состояние сети у администратора.",
    },
    uwp: {
      title: "Приложение Microsoft Store не видит локальный прокси",
      summary:
        "У некоторых изолированных приложений UWP ограничен доступ к локальному компьютеру. Уточните тип приложения и адрес назначения.",
      menu: "Настройки → Расширенные настройки → Инструмент разблокировки Loopback",
      steps: [
        "Убедитесь, что браузер работает через тот же прокси. Если сбой общий, проверьте порт. В Store бывают и обычные настольные программы.",
        "Уточните, работает ли программа в изоляции UWP и требуется ли ей доступ к локальному адресу. На управляемом устройстве обратитесь к администратору.",
        "В корне официального ZIP для Windows v0.2.3 есть EnableLoopback.exe. Запуск требует повышения прав. При наличии разрешения и проверенного источника изучите только нужный пакет. Не разрешайте доступ всем сразу.",
      ],
      verify:
        "Сравните новые запросы в одной программе до и после согласованного изменения. Общая ошибка браузера или проблема с учётной записью требует другой проверки.",
      nextStep:
        "Отмените бесполезные временные исключения. Если утилита не открывается, проверьте полноту установки.",
    },
    diagnose: {
      title: "Подключение есть, но сайты не открываются",
      summary:
        "Два сравнения помогут отделить сбой сети от ошибки узла или программы. Выберите симптомы без ввода адресов и подписок.",
      menu: "Подключение → Узлы → Настройки → Диагностика",
      steps: [
        "Если не работает ни один сайт, проверьте исходную сеть. Оставьте тот же сайт и смените узел на заведомо рабочий.",
        "Если недоступны отдельные сайты, сравните два режима на одном узле с новыми соединениями. Если помогает только «Весь трафик», проверьте правило домена.",
        "Если сбой в одной программе, проверьте контроль доступа Android или поддержку системного прокси на компьютере. Не меняйте DNS, узел и режим одновременно.",
      ],
      verify:
        "Откройте цель в другой программе, затем другой сайт в исходной программе. Запишите, за чем следует сбой — приложением, сайтом или узлом.",
      nextStep:
        "Верните прежние настройки и откройте подходящую инструкцию. Помощник учитывает только ответы и не проверяет устройство.",
    },
  },
};
