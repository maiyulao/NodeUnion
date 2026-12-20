import { definitions } from "./definitions.js";
export const languages = ["en", "zh-CN", "ja", "ru"];
export function local(lang) {
  const i = languages.indexOf(lang);
  return (text) => text.split("|")[i];
}
export const hub = {
  title: "Practical tools|实用工具|便利ツール|Инструменты",
  summary:
    "Choose a task. Try the example, check your result and follow the related guide.|从一个具体问题开始，用示例试算，再按结果进入对应的排查指南。|目的に合うツールを選び、例を試してから結果に応じた手順に進めます。|Выберите задачу, изучите пример и перейдите от результата к нужной инструкции.",
};
export const toolbox = {
  ...definitions,
  "proxy-command": {
    title:
      "Terminal proxy command generator|终端代理命令生成器|ターミナル用プロキシ設定コマンド生成|Генератор команд прокси для терминала",
    summary:
      "Test a local proxy with curl, then use it in a temporary PowerShell, CMD, Bash or Zsh session.|先用 curl 测试本机代理，再为 PowerShell、CMD、Bash 或 Zsh 生成临时设置和恢复命令。|curl でローカルプロキシを試し、PowerShell・CMD・Bash・Zsh の一時設定と解除コマンドを作ります。|Проверьте локальный прокси через curl и получите команды для временной настройки PowerShell, CMD, Bash или Zsh.",
    example: "7890 → http://127.0.0.1:7890",
    guides: [
      "git",
      "wsl",
      "docker",
      "port",
      "tun",
      "lan",
      "npm",
      "pip",
      "firefox",
      "telegram",
      "vscode",
    ],
  },
  "file-check": {
    title:
      "SHA-256 file checker|文件 SHA-256 在线校验|ファイルの SHA-256 照合|Проверка SHA-256 файла",
    summary:
      "Hash any local file and compare your APK, ZIP or installer with the official NodeUnion release.|本地计算任意文件的摘要，自动比对 NodeUnion 官方 APK、ZIP 和安装包。|端末上でハッシュを計算し、APK や ZIP を NodeUnion 公式配布版と照合します。|Вычислите хеш локального файла и сравните APK, ZIP или установщик с выпуском NodeUnion.",
    example: "APK / ZIP / DMG → SHA-256",
    guides: ["abi", "fuse", "download", "android", "windows", "macos", "linux"],
  },
  "rule-preview": {
    title:
      "Clash and Mihomo rule tester|Clash / Mihomo 分流规则模拟器|Clash・Mihomo ルール判定ツール|Проверка правил Clash и Mihomo",
    summary:
      "Trace a hostname through domain rules and compare the winning line after reordering.|输入主机名，逐行查看命中、遮挡与未知条件，对比调整顺序前后的结果。|ホスト名と規則を照合し、順番を変えたときの一致と競合を比較します。|Проверьте совпадения домена и сравните результат после перестановки строк.",
    example: "api.example.org → DOMAIN-SUFFIX",
    guides: ["rules", "routing", "dns"],
  },
  "connection-reader": {
    title:
      "Proxy connection record explained|代理连接记录解读器|プロキシ接続履歴の読み方|Разбор записи подключения",
    summary:
      "Read MATCH, DIRECT and proxy chains alongside TCP or UDP using three sample connections.|用三条示例对照 MATCH、DIRECT、代理链和 TCP / UDP，找出下一步需要验证的字段。|3 件の例で MATCH、DIRECT、プロキシチェーンと TCP・UDP の関係を読み解きます。|Разберите MATCH, DIRECT, цепочки прокси и транспорт TCP или UDP на трёх примерах.",
    example: "MATCH · UDP · DIRECT",
    guides: ["exit", "logs", "diagnose", "nodes", "discord", "http3"],
  },
  "traffic-budget": {
    title:
      "Daily data allowance calculator|剩余流量每天能用多少|残りデータ通信量の計算機|Калькулятор остатка трафика",
    summary:
      "Plan a GB or GiB allowance until reset and estimate when your balance runs out.|根据重置日期、时区和预留比例，计算每天可用流量与预计用尽日期。|更新日と時間帯、予備の割合から 1 日の通信量と使い切る日を計算します。|Узнайте, сколько ГБ в день можно потратить до сброса и когда закончится пакет.",
    example: "120 GB ÷ 20 → 6 GB",
    guides: ["usage", "updates"],
  },
};
export const toolPaths = [
  "tools",
  ...Object.keys(toolbox).map((k) => "tools/" + k),
];
