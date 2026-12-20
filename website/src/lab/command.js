export function commands(port, shell) {
  if (!/^[1-9]\d{3,4}$/.test(port) || +port < 1024 || +port > 49151)
    return null;
  const http = "http://127.0.0.1:" + port;
  const socks = "socks5h://127.0.0.1:" + port;
  const curl = shell === "unix" ? "curl" : "curl.exe";
  const probe =
    curl +
    ' -q -I --max-time 10 --noproxy "example.invalid" --proxy ' +
    http +
    " https://example.org/";
  // Child shell preserves the caller's entire proxy environment, including unset values.
  const child = {
    unix: "env http_proxy=" + http + " https_proxy=" + http + ' "$SHELL" -i',
    ps:
      "powershell.exe -NoLogo -NoProfile -NoExit -Command '$env:http_proxy=''" +
      http +
      "''; $env:https_proxy=''" +
      http +
      "'''",
    cmd:
      'cmd.exe /d /k "set http_proxy=' +
      http +
      "&& set https_proxy=" +
      http +
      '"',
  };
  return [http, socks, probe, child[shell], "exit"];
}
