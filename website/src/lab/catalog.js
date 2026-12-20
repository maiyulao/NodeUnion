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
  "proxy-command": {
    title:
      "Terminal proxy command generator|终端代理命令生成器|ターミナル用プロキシ設定コマンド生成|Генератор команд прокси для терминала",
    summary:
      "Test a local proxy with curl, then use it in a temporary PowerShell, CMD, Bash or Zsh session.|先用 curl 测试本机代理，再为 PowerShell、CMD、Bash 或 Zsh 生成临时设置和恢复命令。|curl でローカルプロキシを試し、PowerShell・CMD・Bash・Zsh の一時設定と解除コマンドを作ります。|Проверьте локальный прокси через curl и получите команды для временной настройки PowerShell, CMD, Bash или Zsh.",
    example: "7890 → http://127.0.0.1:7890",
    guides: ["git", "wsl", "docker", "port", "tun", "lan"],
  },
  "file-check": {
    title:
      "SHA-256 file checker|文件 SHA-256 在线校验|ファイルの SHA-256 照合|Проверка SHA-256 файла",
    summary:
      "Hash any local file and compare your APK, ZIP or installer with the official NodeUnion release.|本地计算任意文件的摘要，自动比对 NodeUnion 官方 APK、ZIP 和安装包。|端末上でハッシュを計算し、APK や ZIP を NodeUnion 公式配布版と照合します。|Вычислите хеш локального файла и сравните APK, ZIP или установщик с выпуском NodeUnion.",
    example: "APK / ZIP / DMG → SHA-256",
    guides: ["abi", "fuse", "download", "android", "windows", "macos", "linux"],
  },
};
export const toolPaths = [
  "tools",
  ...Object.keys(toolbox).map((k) => "tools/" + k),
];
