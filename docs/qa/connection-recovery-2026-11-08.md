# Connection recovery validation — 2026-11-08

## Behavior

- Configuration preparation has a 60-second deadline; connection and disconnection have 30-second deadlines. Recovery has a 10-second deadline.
- Android retains separate native 90-second notification/VPN permission waits. Matching Dart stage notifications use a 95-second watchdog to allow native timeout results to arrive.
- Every connection operation owns an ID. Expired operations and native stage notifications from previous operations cannot commit a new connection state.
- Independent cleanup attempts run even if another resource fails. Unknown cleanup results show a recovery error and a retry-recovery button; a new start is blocked until recovery succeeds.
- Desktop recovery shuts down the core and clears pending RPCs, and independently disables the system proxy. Proxy command generations prevent superseded command sequences from continuing.
- Update tasks use a generation so a previous session cannot replace the current timer or publish stale traffic.

## Automated results

- `flutter test --no-pub test/connection_operation_test.dart test/widget_test.dart test/node_choices_test.dart test/page_background_test.dart test/desktop_sidebar_test.dart`: 60 tests passed.
- Fault injection covers a response that never arrives, a late successful response, independent permission deadlines, stale native stages after failure/retry, cleanup with hanging/failing resources, and an old update task completing after reconnecting.
- Existing core process tests cover missing executables, early exit, and startup timeout termination.
- Android `./gradlew :app:compileDebugKotlin :service:compileDebugKotlin --console=plain`: passed. This verifies compilation, not VPN operation on a physical device.

## Device acceptance still required

Run on Android, Windows, and macOS/Linux where available:

1. Repeat normal connect/disconnect and check that runtime/traffic reset after disconnect.
2. Deny/cancel Android VPN permission; leave a permission dialog pending, switch to another app, then return. Verify the deadline releases the connection operation and late stages cannot disable controls again.
3. Terminate the desktop core during a connection, then reconnect. Check system proxy cleanup and that the next connection starts a fresh core.
4. Simulate a service or system proxy timeout. Confirm a specific error appears; recovery remains available if state is unknown, and no second start is issued before recovery succeeds.
5. Reconnect while an old traffic refresh is pending. Confirm the current timer and counters remain associated with the new session.

No physical-device, installed desktop, or release-package acceptance is claimed by these checks.
