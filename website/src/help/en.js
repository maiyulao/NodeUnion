export default {
  hub: "Help center",
  intro:
    "Find a setting, try a change and check the result. Start with your device or the connection problem you want to solve.",
  labels: [
    "Steps",
    "Check the result",
    "Undo the change",
    "Related guides",
    "Platforms",
    "In the app",
    "Desktop",
    "All platforms",
    "New to NodeUnion?",
    "Connection problems?",
  ],
  apps: {
    title: "Use a proxy for selected Android apps",
    summary:
      "Route one browser through NodeUnion while keeping other apps on their usual connection. You can also exclude just a few apps.",
    menu: "Settings → AccessControl",
    steps: [
      "Enable access control and open its settings. Whitelist mode captures only selected apps. Blacklist mode leaves selected apps outside the VPN.",
      "Search for your browser and select it. If it is missing, check the filters for system apps and apps without internet permission. Review the list again if you switch modes.",
      "Save and reconnect the Android VPN. To exclude a single app instead, choose Blacklist mode and select only that app.",
    ],
    verify:
      "Open the same IP check page in two browsers, one selected and one unselected. Use a domain routed through a proxy. Identical results can mean a direct routing rule matched.",
    undo: "Disable access control, save and reconnect. Apps previously excluded may now use the VPN.",
  },
  tun: {
    title: "System proxy or TUN on desktop?",
    summary:
      "If a browser connects but a desktop program ignores your proxy, check how that program sends traffic before changing nodes.",
    menu: "Settings → Advanced settings → Advanced configuration → Network",
    steps: [
      "Note existing switches and bypass domains. Test the system proxy on its own first. It covers programs that honor the operating system’s proxy preferences. Avoid layering a second manual proxy inside the test app.",
      "Restart the program and make a fresh request. If only the browser changes route, check whether the program maintains its own network settings.",
      "For broader coverage, turn off the system proxy and test TUN separately. It uses a virtual network interface and may require system permission. Avoid changing routes during remote administration.",
    ],
    verify:
      "Keep the node and routing mode fixed. If the client sees the request but sends it direct, inspect routing rules. TUN decides which traffic enters the client. All traffic determines its onward route.",
    undo: "Turn TUN off, restore the previous proxy, bypass list and program settings. Reconnect and check local services.",
  },
  routing: {
    title: "Smart routing vs. All traffic",
    summary:
      "Test one site in both modes to find out whether a node or a routing rule is responsible for a failed connection.",
    menu: "Connect → Smart routing / All traffic",
    steps: [
      "Select a working node. Smart routing checks requests against the active profile’s rules. Some destinations go direct and others may use different proxy groups.",
      "Close existing connections to the test site, reopen it and note the result. Check the connection status in network diagnostics.",
      "Choose All traffic, confirm the selected exit and open the same site again. This applies only to traffic already reaching NodeUnion. An excluded Android app stays excluded.",
    ],
    verify:
      "If only All traffic works, inspect the matching domain rule and group in Smart routing. If both fail, repeat with another node.",
    undo: "Restore your original mode and node. Reopen the page or app to avoid reusing a connection from the test.",
  },
  rules: {
    title: "Add a domain rule to a proxy profile",
    summary:
      "Test a rule for one hostname before applying it to a whole domain. Check the target group and which rule takes precedence.",
    menu: "Subscriptions → Profile menu → More → Override",
    steps: [
      "These steps use the standard override mode. If a script is active, preserve it and review its behavior first. Under Added rules, choose Add.",
      "Select DOMAIN and enter a hostname such as docs.example.com. Replace it with your own host and omit the scheme and path. DOMAIN-SUFFIX also includes subdomains.",
      "Confirm the target. DIRECT connects without a proxy. Where a final MATCH rule exists, the MATCH target inherits the last such rule’s destination, which may be a group. Put specific entries before broader ones.",
    ],
    verify:
      "Preview the rules and compare the test host with a sibling in Smart routing using new connections. Check the selected node in the target group under Advanced settings.",
    undo: "Remove only your test entry and restore the order. If other profiles changed too, review global Added rules in Advanced configuration.",
  },
  updates: {
    title: "Set a subscription refresh interval",
    summary:
      "An interval of 60 minutes does not promise a refresh on the hour. Learn when NodeUnion checks the subscription and how to sync immediately.",
    menu: "Subscriptions → Profile menu → Edit",
    steps: [
      "Check that this is a URL subscription. A local file has no remote source to fetch. Import it again when you have a new copy.",
      "Enable Auto update. Enter a positive number of minutes, for example 360 for six hours, respecting your provider’s limits. Save and reopen the editor to confirm.",
      "Version 0.2.3 checks on launch and schedules the next check about 20 minutes after each pass. Eligibility depends on the last update plus your interval. App suspension can delay a check.",
    ],
    verify:
      "For an immediate refresh, choose Sync in the profile menu. Check the update time and node list. If manual sync also fails, check link expiry and the HTTPS certificate.",
    undo: "Turn off Auto update for this profile or restore the previous interval. Keep a copy of local edits before syncing remote data.",
  },
  backup: {
    title: "Move profiles with a local or WebDAV backup",
    summary:
      "Keep a recovery copy on the old device first. Decide whether to bring over configuration files alone or all saved data.",
    menu: "Settings → Advanced settings → Backup and Restore",
    steps: [
      "Choose Backup under Local on the old device. Store the archive privately. It may contain subscription credentials, so keep it out of public links and group chats.",
      "For a one-time move, transfer the archive privately. For WebDAV, connect a trusted HTTPS endpoint, check the filename and run the remote backup. Use separate filenames for different devices.",
      "Back up existing data on the destination and review the restore strategy. Choose local or WebDAV restore. Select configuration files only unless you need the other saved data.",
    ],
    verify:
      "Check the profile count, active subscription and node list. Test a connection. VPN or desktop permissions may need granting again. Keep the original device intact until the test passes.",
    undo: "If anything is missing, pause syncing and restore the destination’s pre-migration copy. Ask the provider to replace a subscription link if the archive was exposed.",
  },
  dns: {
    title: "Troubleshoot DNS overrides and Fake-IP filters",
    summary:
      "When a local service works by address but fails by name, isolate the resolver problem before adding a DNS exception.",
    menu: "Settings → Advanced settings → Advanced configuration → DNS",
    steps: [
      "Record the override switch, DNS status, mode and filter list. If overrides are off, inspect the subscription’s DNS configuration before changing anything.",
      "Compare the local hostname with its real address. Check whether your local resolver knows the name. In Fake-IP mode, a synthetic address can represent a domain inside the client.",
      "Only if Fake-IP is already active and the app requires a real address, inspect the filter list. Confirm how the profile interprets the list and test one hostname using its existing format. Avoid a catch-all.",
    ],
    verify:
      "Reconnect and clear the test program’s cache. Retry the local service and an ordinary website. If the real address also fails, check LAN routing and the firewall.",
    undo: "Remove the test entry and restore the original DNS mode and override switch. A full reset can change unrelated settings.",
  },
  startup: {
    title: "Launch at login and set desktop hotkeys",
    summary:
      "Open NodeUnion silently, connect automatically or simply show the window. Each action has its own control.",
    menu: "Settings → Application",
    steps: [
      "Auto launch starts the client with the system. SilentLaunch controls window visibility. Leave the window visible until you have confirmed that startup works.",
      "AutoRun attempts to start the proxy when the app opens. Verify the active profile manually first. Leave AutoRun off if you only want the window to open.",
      "Go to Settings → Advanced settings → Hotkey Management. Choose an action, record an unused key combination and save. Avoid system shortcuts and common editing commands. Include a modifier such as Ctrl and a regular key.",
    ],
    verify:
      "Quit completely and reopen to check connection behavior. Sign out and back in to test launch at login. Look in the tray or menu bar if the window is hidden.",
    undo: "Remove the recorded shortcut in Hotkey Management and disable unwanted startup options separately. Turning off SilentLaunch alone does not stop automatic connection.",
  },
  lan: {
    title: "Use a desktop proxy from a phone on the same LAN",
    summary:
      "Point your phone’s Wi-Fi HTTP proxy at the mixed port on your computer. Use a trusted private network.",
    menu: "Desktop Settings → Basic configuration",
    steps: [
      "Connect the desktop client and check a website. Join both devices to the same trusted LAN. Find the computer’s active LAN IPv4 address, for example 192.168.1.20.",
      "Read the current Mixed Port under the port settings and enable AllowLan. Restrict access to trusted devices. Avoid public Wi-Fi and never forward this port from the internet.",
      "Choose manual proxy settings for the phone’s current Wi-Fi network. Enter the computer’s LAN address and mixed port. On the phone, 127.0.0.1 points back to the phone itself.",
    ],
    verify:
      "Test in a browser that respects Wi-Fi proxy settings. For timeouts, check guest isolation, firewall rules and address changes. Some apps ignore HTTP proxies.",
    undo: "Restore the phone’s previous Wi-Fi proxy first. Then disable AllowLan on the computer and remove temporary firewall exceptions.",
  },
};
