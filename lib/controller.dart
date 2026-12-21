import 'common/connection_operation.dart';
import 'providers/tool.dart';
import 'common/node_choices.dart';
import 'widgets/nodeunion_glass.dart';
import 'package:jichanglianmeng/plugins/service.dart';
import 'common/proxy.dart';
import 'dart:async';
import 'dart:io';

import 'package:jichanglianmeng/core/core.dart';
import 'package:jichanglianmeng/enum/enum.dart';
import 'package:jichanglianmeng/plugins/app.dart';
import 'package:jichanglianmeng/providers/providers.dart';
import 'package:jichanglianmeng/state.dart';
import 'package:jichanglianmeng/widgets/dialog.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart' show PlatformException;
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'update/dialog.dart';
import 'update/installer.dart';
import 'update/release.dart';

import 'common/common.dart';
import 'database/database.dart';
import 'models/models.dart';
import 'providers/database.dart';

class AppController {
  late final BuildContext _context;
  late final WidgetRef _ref;
  bool isAttach = false;
  final checkingForUpdate = ValueNotifier(false);
  bool _manualCheck = false;
  late final Future<UpdateDownloader> _updates = appPath.cacheDir.future.then((
    cache,
  ) async {
    final downloader = UpdateDownloader(
      request.updates,
      Directory('${cache.path}/updates'),
    );
    await downloader.cleanCache(globalState.packageInfo.version);
    return downloader;
  });
  bool _connectionBusy = false;
  bool isSwitchingProfile = false;
  Future<void> _nodeSelection = Future.value();
  bool _choosingNode = false;
  bool _changingMode = false;
  Future<void> _profileQueue = Future.value();

  Future<T> serializeProfiles<T>(Future<T> Function() work) {
    final result = Completer<T>();
    _profileQueue = _profileQueue.then((_) async {
      toolRuntime.enter();
      try {
        result.complete(await work());
      } catch (error, stack) {
        result.completeError(error, stack);
      } finally {
        toolRuntime.leave();
      }
    });
    return result.future;
  }

  static AppController? _instance;

  AppController._internal();

  factory AppController() {
    _instance ??= AppController._internal();
    return _instance!;
  }

  Future<void> attach(BuildContext context, WidgetRef ref) async {
    _context = context;
    _ref = ref;
    await _init();
    isAttach = true;
  }
}

extension InitControllerExt on AppController {
  Future<void> _init() async {
    FlutterError.onError = (details) {
      NodeUnionGlass.handleRenderingError(details.exception, details.stack);
      commonPrint.log(
        'exception: ${details.exception} stack: ${details.stack}',
        logLevel: LogLevel.warning,
      );
    };
    updateTray();
    unawaited(_updates);
    if (_ref.read(appSettingProvider).autoCheckUpdate) {
      unawaited(checkForUpdate(automatic: true));
    }
    unawaited(_ref.read(brandConfigProvider.notifier).refresh());
    autoLaunch?.updateStatus(_ref.read(appSettingProvider).autoLaunch);
    if (!_ref.read(appSettingProvider).silentLaunch) {
      window?.show();
    } else {
      window?.hide();
    }
    await _handleFailedPreference();
    toolRuntime.enter();
    try {
      await _connectCore().timeout(const Duration(seconds: 30));
      await _initCore().timeout(const Duration(seconds: 30));
      await _initStatus().timeout(const Duration(seconds: 60));
    } catch (error) {
      toolRuntime.phase.value = ConnectionPhase.failed;
      toolRuntime.failure.value = toolText('coreFailed');
      commonPrint.log(error.toString(), logLevel: LogLevel.warning);
    } finally {
      _ref.read(initProvider.notifier).value = true;
      toolRuntime.ready = true;
      toolRuntime.leave();
    }
    unawaited(autoUpdateProfiles());
  }

  Future<void> _handleFailedPreference() async {
    if (await preferences.isInit) {
      return;
    }
    final res = await globalState.showMessage(
      title: appLocalizations.tip,
      message: TextSpan(text: appLocalizations.cacheCorrupt),
    );
    if (res == true) {
      final file = File(await appPath.sharedPreferencesPath);
      await file.safeDelete();
    }
    await handleExit();
  }

  Future<bool> showDisclaimer() async {
    return await globalState.showCommonDialog<bool>(
          dismissible: false,
          child: CommonDialog(
            title: appLocalizations.disclaimer,
            actions: [
              TextButton(
                onPressed: () {
                  Navigator.of(_context).pop<bool>(false);
                },
                child: Text(appLocalizations.exit),
              ),
              TextButton(
                onPressed: () {
                  Navigator.of(_context).pop<bool>(true);
                },
                child: Text(appLocalizations.agree),
              ),
            ],
            child: Text(appLocalizations.disclaimerDesc),
          ),
        ) ??
        false;
  }

  Future<void> _initStatus() async {
    if (!globalState.needInitStatus) {
      commonPrint.log('init status cancel');
      return;
    }
    commonPrint.log('init status');
    if (system.isAndroid) {
      await globalState.updateStartTime();
    }
    final status = globalState.isStart == true
        ? true
        : _ref.read(appSettingProvider).autoRun;
    if (status == true) {
      await updateStatus(true, isInit: true);
    } else {
      await applyProfile(force: true);
    }
  }

  Future<void> checkForUpdate({bool automatic = false}) async {
    if (!automatic) _manualCheck = true;
    if (checkingForUpdate.value) return;
    checkingForUpdate.value = true;
    try {
      final release = await request.checkForUpdate();
      if (release == null) {
        if (_manualCheck) {
          await _updateMessage(appLocalizations.checkUpdateError);
        }
        return;
      }
      final target = await detectUpdateTarget();
      final package = target == null ? null : release.packageFor(target);
      if (target == null || (package == null && target != UpdateTarget.play)) {
        if (_manualCheck) await _updateMessage(toolText('updateMissing'));
        return;
      }

      final exit = await globalState.showCommonDialog<bool>(
        dismissible: false,
        child: AppUpdateDialog(
          release: release,
          package: package,
          desktop: system.isDesktop,
          downloader: await _updates,
          install: (file) => installUpdate(release, target, file),
        ),
      );
      if (exit == true) await handleExit(true);
    } catch (error) {
      commonPrint.log(
        'Update check failed (${error.runtimeType})',
        logLevel: LogLevel.warning,
      );
      if (_manualCheck) {
        final key = error is PlatformException && error.code == 'play'
            ? 'updatePlay'
            : 'updateCheckError';
        await _updateMessage(toolText(key));
      }
    } finally {
      checkingForUpdate.value = false;
      _manualCheck = false;
    }
  }

  Future<void> _updateMessage(String message) async {
    await globalState.showMessage(
      title: appLocalizations.checkUpdate,
      cancelable: false,
      message: TextSpan(text: message),
    );
  }
}

extension StateControllerExt on AppController {
  Config get config {
    return _ref.read(configProvider);
  }

  bool get isMobile {
    return _ref.read(isMobileViewProvider);
  }

  bool get isStart {
    return _ref.read(isStartProvider);
  }

  List<Group> get groups {
    return _ref.read(groupsProvider);
  }

  String get ua => _ref.read(patchClashConfigProvider).globalUa.takeFirstValid([
    globalState.packageInfo.ua,
  ]);

  Profile? get currentProfile {
    return _ref.read(currentProfileProvider);
  }

  String? getSelectedProxyName(String groupName) {
    return _ref.read(getSelectedProxyNameProvider(groupName));
  }

  Future<SetupState> getSetupState(int profileId) async {
    return await _ref.read(setupStateProvider(profileId).future);
  }

  String getRealTestUrl(String? url) {
    return _ref.read(realTestUrlProvider(url));
  }

  int getProxiesColumns() {
    return _ref.read(getProxiesColumnsProvider);
  }

  SharedState get sharedState {
    return _ref.read(sharedStateProvider);
  }

  SetupParams get setupParams {
    final selectedMap = _ref.read(selectedMapProvider);
    final testUrl = _ref.read(
      appSettingProvider.select((state) => state.testUrl),
    );
    return SetupParams(selectedMap: selectedMap, testUrl: testUrl);
  }

  List<Group> getCurrentGroups() {
    return _ref.read(currentGroupsStateProvider.select((state) => state.value));
  }

  String? getCurrentGroupName() {
    final currentGroupName = _ref.read(
      currentProfileProvider.select((state) => state?.currentGroupName),
    );
    return currentGroupName;
  }
}

extension ProfilesControllerExt on AppController {
  Future<void> deleteProfile(int id) => serializeProfiles(() async {
    if (_ref.read(currentProfileIdProvider) == id) {
      final others = _ref
          .read(profilesProvider)
          .where((p) => p.id != id)
          .toList();
      if (others.isNotEmpty) {
        await _applyCandidate(others.first, changeSelection: true);
      } else {
        if (globalState.isStart) {
          await updateStatus(false, isInit: true);
          if (globalState.isStart) throw StateError(toolText('startFailed'));
        }
        isSwitchingProfile = true;
        try {
          _ref.read(currentProfileIdProvider.notifier).value = null;
        } finally {
          isSwitchingProfile = false;
        }
      }
    }
    _ref.read(profilesProvider.notifier).del(id);
    await clearEffect(id);
  });

  Future<void> autoUpdateProfiles() async {
    for (final profile in _ref.read(profilesProvider)) {
      if (!profile.autoUpdate) continue;
      final isNotNeedUpdate = profile.lastUpdateDate
          ?.add(profile.autoUpdateDuration)
          .isBeforeNow;
      if (isNotNeedUpdate == false || profile.type == ProfileType.file) {
        continue;
      }
      try {
        await updateProfile(profile);
      } catch (e) {
        commonPrint.log(e.toString(), logLevel: LogLevel.warning);
      }
    }
  }

  Future<void> putProfile(Profile profile) async {
    _ref.read(profilesProvider.notifier).put(profile);
    if (_ref.read(currentProfileIdProvider) != null) return;
    await _applyCandidate(profile, changeSelection: true);
  }

  Future<void> updateProfiles() async {
    for (final profile in _ref.read(profilesProvider)) {
      if (profile.type == ProfileType.file) {
        continue;
      }
      await updateProfile(profile);
    }
  }

  Future<void> updateProfile(Profile profile, {bool showLoading = false}) =>
      serializeProfiles(
        () => _updateProfile(profile, showLoading: showLoading),
      );

  Future<void> _updateProfile(
    Profile profile, {
    bool showLoading = false,
  }) async {
    final file = await profile.file;
    final old = await file.exists() ? await file.readAsBytes() : null;
    if (showLoading)
      _ref.read(isUpdatingProvider(profile.updatingKey).notifier).value = true;
    try {
      final next = await profile.update();
      if (profile.id == _ref.read(currentProfileIdProvider)) {
        await _applyCandidate(next);
      } else {
        _ref.read(profilesProvider.notifier).put(next);
      }
    } catch (_) {
      if (old != null) await file.safeWriteAsBytes(old);
      _ref.read(profilesProvider.notifier).put(profile);
      rethrow;
    } finally {
      if (showLoading)
        _ref.read(isUpdatingProvider(profile.updatingKey).notifier).value =
            false;
    }
  }

  Future<void> addProfileFormURL(String input) async {
    final url = subscriptionUrl(input);
    if (url == null) {
      globalState.showNotifier(toolText('invalidUrl'));
      return;
    }
    await serializeProfiles(() async {
      final existing = _ref
          .read(profilesProvider)
          .where((p) => subscriptionUrl(p.url) == url)
          .firstOrNull;
      if (existing != null) {
        final update = await globalState.showMessage(
          message: TextSpan(text: toolText('duplicate')),
        );
        if (update != true) return;
        await _updateProfile(existing);
      } else {
        final profile = await loadingRun(
          () async => await Profile.normal(url: url).update(),
          tag: LoadingTag.profiles,
        );
        if (profile != null) {
          _ref.read(profilesProvider.notifier).put(profile);
          if (_ref.read(currentProfileIdProvider) == null)
            await _applyCandidate(profile, changeSelection: true);
        }
      }
      toProfiles();
    });
  }

  void setProfileAndAutoApply(Profile profile) {
    _ref.read(profilesProvider.notifier).put(profile);
    if (profile.id == _ref.read(currentProfileIdProvider)) {
      applyProfileDebounce();
    }
  }

  Future<void> addProfileFormFile() => serializeProfiles(() async {
    final platformFile = await safeRun(picker.pickerFile);
    final bytes = platformFile?.bytes;
    if (bytes == null) {
      return;
    }
    if (!_context.mounted) return;
    globalState.navigatorKey.currentState?.popUntil((route) => route.isFirst);
    toProfiles();
    final profile = await loadingRun(tag: LoadingTag.profiles, () async {
      return await Profile.normal(label: platformFile?.name).saveFile(bytes);
    }, title: appLocalizations.addProfile);
    if (profile != null) {
      await putProfile(profile);
    }
  });

  Future<void> addProfileFormQrCode() async {
    final url = await safeRun(picker.pickerConfigQRCode);
    if (url == null) return;
    await addProfileFormURL(url);
  }

  void reorder(List<Profile> profiles) {
    _ref.read(profilesProvider.notifier).reorder(profiles);
  }

  Future<void> clearEffect(int profileId) async {
    final profilePath = await appPath.getProfilePath(profileId.toString());
    final providersDirPath = await appPath.getProvidersDirPath(
      profileId.toString(),
    );
    final profileFile = File(profilePath);
    final isExists = await profileFile.exists();
    if (isExists) {
      await profileFile.safeDelete(recursive: true);
    }
    await coreController.deleteFile(providersDirPath);
  }
}

extension LogsControllerExt on AppController {
  void addLog(Log log) {
    _ref.read(logsProvider).add(log);
  }

  Future<bool> exportLogs() async {
    final logString = await encodeLogsTask(_ref.read(logsProvider).list);
    final tempFilePath = await appPath.tempFilePath;
    final file = File(tempFilePath);
    await file.safeWriteAsString(redactDiagnosticText(logString));
    bool res = false;
    res = await picker.saveFileWithPath(utils.logFile, tempFilePath) != null;
    return res;
  }
}

extension ProxiesControllerExt on AppController {
  Future<void> chooseNode(
    NodeChoice choice, {
    required int profileId,
    required Mode mode,
  }) async {
    if (_choosingNode || isSwitchingProfile || _connectionBusy)
      throw StateError(toolText('preparing'));
    final id = profileId;
    final gate = Completer<void>();
    _choosingNode = true;
    try {
      await serializeProfiles(() async {
        bool current() =>
            id == _ref.read(currentProfileIdProvider) &&
            mode == _ref.read(patchClashConfigProvider).mode &&
            !isSwitchingProfile;
        if (!current() || !coreController.isCompleted)
          throw StateError(toolText('coreFailed'));
        _nodeSelection = gate.future;
        final profile = _ref.read(currentProfileProvider);
        if (profile == null) return;
        final before = {
          for (final g in groups)
            g.name: g.type.isComputedSelected
                ? profile.selectedMap[g.name] ?? ''
                : g.now ?? profile.selectedMap[g.name] ?? '',
        };
        await applyNodePath(
          path: choice.path,
          previous: before,
          isCurrent: current,
          confirm: () async {
            final selected = {
              ...profile.selectedMap,
              for (final step in choice.path) step.group: step.target,
            };
            final fresh = await coreController.getProxiesGroups(
              sortType: _ref.read(proxiesStyleSettingProvider).sortType,
              delayMap: _ref.read(delayDataSourceProvider),
              selectedMap: selected,
              defaultTestUrl: _ref.read(appSettingProvider).testUrl,
            );
            if (!current() ||
                fresh.isEmpty ||
                choice.path.any(
                  (step) =>
                      step.target.isNotEmpty &&
                      fresh
                              .where((g) => g.name == step.group)
                              .firstOrNull
                              ?.now !=
                          step.target,
                )) {
              throw StateError('Node selection was not applied');
            }
            await _ref
                .read(profilesProvider.notifier)
                .putConfirmed(profile.copyWith(selectedMap: selected));
          },
          apply: (step) async {
            final result = await coreController.changeProxy(
              ChangeProxyParams(groupName: step.group, proxyName: step.target),
            );
            if (result.isNotEmpty) throw StateError('Node selection failed');
          },
        );
        await updateGroups();
        if (_ref.read(appSettingProvider).closeConnections)
          coreController.closeConnections();
        else
          coreController.resetConnections();
        addCheckIp();
      });
    } finally {
      _choosingNode = false;
      gate.complete();
    }
  }

  void updateGroupsDebounce([Duration? duration]) {
    debouncer.call(FunctionTag.updateGroups, updateGroups, duration: duration);
  }

  void changeProxyDebounce(String groupName, String proxyName) {
    debouncer.call(FunctionTag.changeProxy, (
      String groupName,
      String proxyName,
    ) async {
      await changeProxy(groupName: groupName, proxyName: proxyName);
      updateGroupsDebounce();
    }, args: [groupName, proxyName]);
  }

  Future<void> updateGroups({ConnectionOperation? operation}) async {
    try {
      commonPrint.log('updateGroups');
      final groups = await retry(
        task: () async {
          final sortType = _ref.read(
            proxiesStyleSettingProvider.select((state) => state.sortType),
          );
          final delayMap = _ref.read(delayDataSourceProvider);
          final testUrl = _ref.read(
            appSettingProvider.select((state) => state.testUrl),
          );
          final selectedMap = _ref.read(
            currentProfileProvider.select((state) => state?.selectedMap ?? {}),
          );
          return await coreController.getProxiesGroups(
            selectedMap: selectedMap,
            sortType: sortType,
            delayMap: delayMap,
            defaultTestUrl: testUrl,
          );
        },
        retryIf: (res) => res.isEmpty,
      );
      operation?.check();
      _ref.read(groupsProvider.notifier).value = groups;
    } catch (e) {
      if (operation != null && !operation.active) rethrow;
      commonPrint.log('updateGroups error: $e');
      _ref.read(groupsProvider.notifier).value = [];
    }
  }

  void updateCurrentGroupName(String groupName) {
    final profile = _ref.read(currentProfileProvider);
    if (profile == null || profile.currentGroupName == groupName) {
      return;
    }
    _ref
        .read(profilesProvider.notifier)
        .put(profile.copyWith(currentGroupName: groupName));
  }

  void updateCurrentSelectedMap(String groupName, String proxyName) {
    final currentProfile = _ref.read(currentProfileProvider);
    if (currentProfile != null &&
        currentProfile.selectedMap[groupName] != proxyName) {
      final selectedMap = Map<String, String>.from(currentProfile.selectedMap)
        ..[groupName] = proxyName;
      _ref
          .read(profilesProvider.notifier)
          .put(currentProfile.copyWith(selectedMap: selectedMap));
    }
  }

  void updateCurrentUnfoldSet(Set<String> value) {
    final currentProfile = _ref.read(currentProfileProvider);
    if (currentProfile == null) {
      return;
    }
    _ref
        .read(profilesProvider.notifier)
        .put(currentProfile.copyWith(unfoldSet: value));
  }

  void setDelay(Delay delay) {
    _ref.read(delayDataSourceProvider.notifier).setDelay(delay);
  }

  Future<void> changeProxy({
    required String groupName,
    required String proxyName,
  }) async {
    await coreController.changeProxy(
      ChangeProxyParams(groupName: groupName, proxyName: proxyName),
    );
    if (_ref.read(appSettingProvider).closeConnections) {
      coreController.closeConnections();
    } else {
      coreController.resetConnections();
    }
    addCheckIp();
  }

  void setProvider(ExternalProvider? provider) {
    _ref.read(providersProvider.notifier).setProvider(provider);
  }

  Future<void> updateProviders({ConnectionOperation? operation}) async {
    final providers = await coreController.getExternalProviders();
    operation?.check();
    _ref.read(providersProvider.notifier).value = providers;
  }

  Future<String> updateProvider(
    ExternalProvider provider, {
    bool showLoading = false,
  }) async {
    try {
      if (showLoading) {
        _ref.read(isUpdatingProvider(provider.updatingKey).notifier).value =
            true;
      }
      final message = await coreController.updateExternalProvider(
        providerName: provider.name,
      );
      if (message.isNotEmpty) return message;
      setProvider(await coreController.getExternalProvider(provider.name));
      return '';
    } finally {
      _ref.read(isUpdatingProvider(provider.updatingKey).notifier).value =
          false;
    }
  }

  int addSortNum() {
    return _ref.read(sortNumProvider.notifier).add();
  }
}

extension SetupControllerExt on AppController {
  void fullSetup() {
    if (!_ref.read(initProvider)) {
      return;
    }
    _ref.read(delayDataSourceProvider.notifier).value = {};
    applyProfile(force: true);
    _ref.read(logsProvider.notifier).value = FixedList(500);
    _ref.read(requestsProvider.notifier).value = FixedList(500);
  }

  Future<bool> updateStatus(bool start, {bool isInit = false}) async {
    if (_connectionBusy ||
        isSwitchingProfile ||
        (!isInit &&
            (toolRuntime.transitioning || toolRuntime.busy.value > 0))) {
      return false;
    }
    if (toolRuntime.recoveryRequired) start = false;
    _connectionBusy = true;
    final operation = ConnectionOperation();
    toolRuntime.operation = operation;
    toolRuntime.enter();
    toolRuntime.failure.value = null;
    toolRuntime.phase.value = start
        ? ConnectionPhase.preparing
        : ConnectionPhase.disconnecting;
    operation.deadline(
      start ? 'preparing' : 'disconnecting',
      Duration(seconds: start ? 60 : 30),
    );
    try {
      if (start) {
        if (this.currentProfile == null)
          throw StateError(toolText('emptyHint'));
        if (!coreController.isCompleted) {
          await operation.wait(_connectCore());
          await operation.wait(_initCore());
        }
        await _applyCandidate(this.currentProfile, operation: operation);
        operation.deadline('connecting', const Duration(seconds: 30));
        toolRuntime.phase.value = ConnectionPhase.connecting;
        await operation.wait(
          globalState.handleStart([updateRunTime, updateTraffic], () async {
            operation.check();
            if (system.isDesktop &&
                _ref.read(networkSettingProvider).systemProxy) {
              final params = _ref.read(proxyStateProvider);
              final started = await operation.wait(
                proxy!.startProxy(params.port, params.bassDomain),
              );
              if (started != true) throw StateError(toolText('proxyFailed'));
            }
          }, operation),
        );
        operation.check();
        toolRuntime.phase.value = ConnectionPhase.connected;
      } else {
        await operation.wait(_stopConnection());
        operation.check();
        _clearConnectionState();
        toolRuntime.recoveryRequired = false;
        toolRuntime.phase.value = ConnectionPhase.disconnected;
      }
      addCheckIp();
      return true;
    } catch (error, stack) {
      operation.invalidate();
      final recovered = await _recoverConnection();
      toolRuntime.recoveryRequired = !recovered;
      toolRuntime.phase.value = recovered
          ? ConnectionPhase.disconnected
          : ConnectionPhase.failed;
      final message = !recovered
          ? 'recoveryFailed'
          : error is TimeoutException
          ? 'connectionTimeout'
          : start
          ? 'startFailed'
          : 'stopFailed';
      toolRuntime.failure.value = toolText(message);
      commonPrint.log(
        redactDiagnosticText(
          'Connection #${operation.id} ${operation.stage} '
          '${operation.elapsed.elapsedMilliseconds}ms: $error\n$stack',
        ),
        logLevel: LogLevel.warning,
      );
      globalState.showNotifier(toolText(message));
      return false;
    } finally {
      operation.invalidate();
      if (identical(toolRuntime.operation, operation))
        toolRuntime.operation = null;
      _connectionBusy = false;
      toolRuntime.leave();
    }
  }

  Future<void> recoverConnectionAfterCrash() async {
    toolRuntime.operation?.invalidate(StateError('Core disconnected'));
    if (_connectionBusy) return;
    toolRuntime.recoveryRequired = true;
    await updateStatus(false, isInit: true);
  }

  void _clearConnectionState() {
    globalState.startTime = null;
    globalState.stopUpdateTasks();
    _ref.read(trafficsProvider.notifier).clear();
    _ref.read(totalTrafficProvider.notifier).value = Traffic();
    _ref.read(runTimeProvider.notifier).value = null;
  }

  Future<void> _stopConnection() async {
    // Always attempt every resource, even when one fails.
    final results = await Future.wait(
      [
        if (system.isDesktop)
          Future.sync(() async {
            if (await proxy?.stopProxy() != true)
              throw StateError('Proxy stop failed');
          }),
        globalState.handleStop(),
      ].map((future) async {
        try {
          await future;
          return true;
        } catch (_) {
          return false;
        }
      }),
    );
    if (results.contains(false)) throw StateError('Connection cleanup failed');
  }

  Future<bool> _recoverConnection() async {
    try {
      await (() async {
        if (system.isDesktop) {
          final results = await Future.wait(
            [
              coreController.shutdown(false),
              Future.sync(() async {
                if (await proxy?.stopProxy() != true)
                  throw StateError('Proxy stop failed');
              }),
            ].map((task) async {
              try {
                await task;
                return true;
              } catch (_) {
                return false;
              }
            }),
          );
          if (results.contains(false)) throw StateError('Recovery incomplete');
          _ref.read(coreStatusProvider.notifier).value =
              CoreStatus.disconnected;
        } else {
          await _stopConnection();
          if (await service!.getRunTime() != null)
            throw StateError('Service still running');
        }
      })().timeout(const Duration(seconds: 10));
      _clearConnectionState();
      return true;
    } catch (_) {
      globalState.stopUpdateTasks();
      return false;
    }
  }

  Future<bool> needSetup() async {
    final profileId = _ref.read(currentProfileIdProvider);
    if (profileId == null) {
      return false;
    }
    final setupState = await _ref.read(setupStateProvider(profileId).future);
    return setupState.needSetup(globalState.lastSetupState) == true;
  }

  Future<void> updateConfigDebounce() async {
    debouncer.call(FunctionTag.updateConfig, () async {
      await safeRun(() async {
        final updateParams = _ref.read(updateParamsProvider);
        final res = await _requestAdmin(updateParams.tun.enable);
        if (res.isError) {
          return;
        }
        final realTunEnable = _ref.read(realTunEnableProvider);
        final message = await coreController.updateConfig(
          updateParams.copyWith.tun(enable: realTunEnable),
        );
        if (message.isNotEmpty) throw message;
      });
    });
  }

  void addCheckIp() {
    _ref.read(checkIpNumProvider.notifier).add();
  }

  void tryCheckIp() {
    final isTimeout = _ref.read(
      networkDetectionProvider.select(
        (state) => state.ipInfo == null && state.isLoading == false,
      ),
    );
    if (!isTimeout) {
      return;
    }
    _ref.read(checkIpNumProvider.notifier).add();
  }

  void applyProfileDebounce({bool silence = false, bool force = false}) {
    debouncer.call(FunctionTag.applyProfile, (silence, force) {
      applyProfile(silence: silence, force: force);
    }, args: [silence, force]);
  }

  Future<void> changeMode(Mode requested) async {
    if (_choosingNode || _changingMode || isSwitchingProfile || _connectionBusy)
      return;
    _changingMode = true;
    final mode = userMode(requested);
    final previous = _ref.read(patchClashConfigProvider).mode;
    try {
      final profile = _ref.read(currentProfileProvider);
      if (mode == Mode.global && profile != null) {
        final config = await getProfileWithId(profile.id);
        final actual = buildNodeChoices(
          groups: groups,
          mode: previous,
          preferred: profile.currentGroupName,
          finalTarget: defaultExit(config['rules'] as List? ?? []),
          selected: profile.selectedMap,
        ).actualNode;
        final choice = globalModeChoice(
          groups: groups,
          selected: profile.selectedMap,
          preferredActual: actual,
        );
        if (choice != null)
          await chooseNode(choice, profileId: profile.id, mode: previous);
        if (_ref.read(currentProfileIdProvider) != profile.id ||
            isSwitchingProfile)
          return;
      }
      _ref
          .read(patchClashConfigProvider.notifier)
          .update((state) => state.copyWith(mode: mode));
      if (mode == Mode.global) updateCurrentGroupName(GroupName.GLOBAL.name);
      addCheckIp();
    } catch (_) {
      globalState.showNotifier(toolText('nodeFailed'));
    } finally {
      _changingMode = false;
    }
  }

  void autoApplyProfile() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      applyProfile();
    });
  }

  Future<void> applyProfile({
    bool silence = false,
    bool force = false,
    VoidCallback? preloadInvoke,
    bool propagateErrors = false,
  }) async {
    if (!force && !await needSetup()) {
      return;
    }
    if (propagateErrors) {
      await _setupConfig(preloadInvoke);
      await updateGroups();
      await updateProviders();
      return;
    }
    await loadingRun(
      () async {
        await _setupConfig(preloadInvoke);
        await updateGroups();
        await updateProviders();
      },
      silence: true,
      tag: !silence ? LoadingTag.proxies : null,
    );
  }

  Future<Map<String, dynamic>> getProfile({
    required SetupState setupState,
    required ClashConfig patchConfig,
  }) async {
    final profileId = setupState.profileId;
    if (profileId == null) {
      return {};
    }
    final defaultUA = globalState.packageInfo.ua;
    final networkVM2 = _ref.read(
      networkSettingProvider.select(
        (state) => VM2(state.appendSystemDns, state.routeMode),
      ),
    );
    final overrideDns = _ref.read(overrideDnsProvider);
    final appendSystemDns = networkVM2.a;
    final routeMode = networkVM2.b;
    final configMap = await coreController.getConfig(profileId);
    String? scriptContent;
    final List<Rule> addedRules = [];
    if (setupState.overwriteType == OverwriteType.script) {
      scriptContent = await setupState.script?.content;
    } else {
      addedRules.addAll(setupState.addedRules);
    }
    final realPatchConfig = patchConfig.copyWith(
      tun: patchConfig.tun.getRealTun(routeMode),
    );
    Map<String, dynamic> rawConfig = configMap;
    if (scriptContent?.isNotEmpty == true) {
      rawConfig = await globalState.handleEvaluate(scriptContent!, rawConfig);
    }
    final directory = await appPath.profilesPath;
    final res = makeRealProfileTask(
      MakeRealProfileState(
        profilesPath: directory,
        profileId: profileId,
        rawConfig: rawConfig,
        realPatchConfig: realPatchConfig,
        overrideDns: overrideDns,
        appendSystemDns: appendSystemDns,
        addedRules: addedRules,
        defaultUA: defaultUA,
      ),
    );
    return res;
  }

  Future<Map> getProfileWithId(int profileId) async {
    var res = {};
    try {
      final setupState = await _ref.read(setupStateProvider(profileId).future);
      final patchClashConfig = _ref.read(patchClashConfigProvider);
      res = await getProfile(
        setupState: setupState,
        patchConfig: patchClashConfig,
      );
    } catch (e) {
      globalState.showNotifier(redactDiagnosticText(e.toString()));
    }
    return res;
  }

  Future<void> selectProfile(int? id) async {
    if (id == null || id == _ref.read(currentProfileIdProvider)) return;
    await serializeProfiles(() async {
      if (_connectionBusy) throw StateError(toolText('preparing'));
      final profile = _ref.read(profilesProvider).getProfile(id);
      if (profile == null) return;
      await _applyCandidate(profile, changeSelection: true);
    });
  }

  Future<void> _setupConfig([VoidCallback? preloadInvoke]) async {
    await _applyCandidate(_ref.read(currentProfileProvider));
    preloadInvoke?.call();
  }

  Future<void> _applyCandidate(
    Profile? profile, {
    bool changeSelection = false,
    ConnectionOperation? operation,
  }) async {
    Future<T> wait<T>(Future<T> future) => operation?.wait(future) ?? future;
    await wait(_nodeSelection);
    final oldId = _ref.read(currentProfileIdProvider);
    final oldSetup = globalState.lastSetupState;
    final oldParams = globalState.lastSetupParams;
    final oldVpn = globalState.lastVpnState;
    final configFile = File(await wait(appPath.configFilePath));
    final oldBytes = await wait(configFile.exists())
        ? await wait(configFile.readAsBytes())
        : null;
    var replaced = false;
    ProviderSubscription<AsyncValue<SetupState>>? setupSubscription;
    toolRuntime.enter();
    isSwitchingProfile = true;
    try {
      if (!coreController.isCompleted) {
        await wait(_connectCore());
        await wait(_initCore());
      }
      final updated = await wait(
        Future.sync(() => profile?.checkAndUpdateAndCopy()),
      );
      var candidate = updated ?? profile;
      final patch = _ref.read(patchClashConfigProvider);
      await wait(_requestAdmin(patch.tun.enable));
      final realPatch = patch.copyWith.tun(
        enable: _ref.read(realTunEnableProvider),
      );
      final candidateSetup = setupStateProvider(candidate?.id);
      setupSubscription = _ref.listenManual(candidateSetup, (_, _) {});
      final setup = (await wait(_ref.read(candidateSetup.future))).copyWith(
        profileLastUpdateDate:
            candidate?.lastUpdateDate?.millisecondsSinceEpoch,
      );
      final config = await wait(
        getProfile(setupState: setup, patchConfig: realPatch),
      );
      final yaml = await wait(encodeYamlTask(config));
      final validation = await wait(
        coreController.validateConfigWithData(yaml),
      );
      if (validation.isNotEmpty) throw StateError(validation);
      var params = setupParams.copyWith(
        selectedMap: candidate?.selectedMap ?? {},
      );
      await wait(configFile.safeWriteAsString(yaml));
      replaced = true;
      final message = await wait(
        coreController.setupConfig(setupState: setup, params: params),
      );
      if (message.isNotEmpty) throw StateError(message);
      if (realPatch.mode == Mode.global && candidate != null) {
        final fresh = await wait(
          coreController.getProxiesGroups(
            sortType: _ref.read(proxiesStyleSettingProvider).sortType,
            delayMap: _ref.read(delayDataSourceProvider),
            selectedMap: candidate.selectedMap,
            defaultTestUrl: _ref.read(appSettingProvider).testUrl,
          ),
        );
        final actual = buildNodeChoices(
          groups: fresh,
          mode: Mode.rule,
          preferred: candidate.currentGroupName,
          finalTarget: defaultExit(config['rules'] as List? ?? []),
          selected: candidate.selectedMap,
        ).actualNode;
        final choice = globalModeChoice(
          groups: fresh,
          selected: candidate.selectedMap,
          preferredActual: actual,
        );
        if (choice != null) {
          for (final step in choice.path.reversed) {
            final error = await wait(
              Future.sync(
                () => coreController.changeProxy(
                  ChangeProxyParams(
                    groupName: step.group,
                    proxyName: step.target,
                  ),
                ),
              ),
            );
            if (error.isNotEmpty)
              throw StateError('Global proxy could not be selected');
          }
          final selected = {
            ...candidate.selectedMap,
            for (final step in choice.path) step.group: step.target,
          };
          candidate = candidate.copyWith(selectedMap: selected);
          params = params.copyWith(selectedMap: selected);
        }
      }
      if (candidate != null)
        _ref.read(profilesProvider.notifier).put(candidate);
      if (changeSelection)
        _ref.read(currentProfileIdProvider.notifier).value = candidate?.id;
      if (system.isAndroid) {
        final result = await wait(
          Future.sync(() => service!.syncState(this.sharedState)),
        );
        if (result.isNotEmpty) throw StateError(result);
        await wait(preferences.saveShareState(this.sharedState));
        globalState.lastVpnState = _ref.read(vpnStateProvider);
      }
      globalState.lastSetupState = setup;
      globalState.lastSetupParams = params;
      _ref.read(delayDataSourceProvider.notifier).value = {};
      await wait(updateGroups(operation: operation));
      await wait(updateProviders(operation: operation));
      _ref.read(appliedNodeConfigProvider.notifier).publish(candidate?.id);
      addCheckIp();
    } catch (error, stack) {
      if (operation != null && !operation.active) rethrow;
      _ref.read(currentProfileIdProvider.notifier).value = oldId;
      globalState.lastSetupState = oldSetup;
      globalState.lastSetupParams = oldParams;
      globalState.lastVpnState = oldVpn;
      if (replaced) {
        try {
          if (oldBytes != null) {
            await configFile.safeWriteAsBytes(oldBytes);
            if (oldSetup != null && oldParams != null) {
              final restore = await wait(
                coreController.setupConfig(
                  setupState: oldSetup,
                  params: oldParams,
                ),
              );
              if (restore.isNotEmpty) throw StateError(restore);
              if (system.isAndroid)
                await wait(
                  Future.sync(() => service!.syncState(this.sharedState)),
                );
              await wait(updateGroups(operation: operation));
              await wait(updateProviders(operation: operation));
              _ref.read(appliedNodeConfigProvider.notifier).publish(oldId);
            }
          } else {
            await configFile.safeDelete();
            await coreController.stopListener();
          }
        } catch (restoreError) {
          if (operation != null && !operation.active) rethrow;
          _ref.read(appliedNodeConfigProvider.notifier).publish(null);
          toolRuntime.phase.value = ConnectionPhase.failed;
          commonPrint.log(
            'Configuration restoration failed: $restoreError',
            logLevel: LogLevel.error,
          );
          await globalState.handleStop();
          _ref.read(runTimeProvider.notifier).value = null;
        }
      }
      commonPrint.log('$error\n$stack', logLevel: LogLevel.warning);
      throw StateError(toolText('switchFailed'));
    } finally {
      setupSubscription?.close();
      isSwitchingProfile = false;
      toolRuntime.leave();
    }
  }
}

extension CoreControllerExt on AppController {
  Future<void> _initCore() async {
    final isInit = await coreController.isInit;
    final version = _ref.read(versionProvider);
    if (!isInit) {
      if (!await coreController.init(version))
        throw StateError(toolText('coreFailed'));
    } else {
      await updateGroups();
    }
  }

  Future<void> _connectCore() async {
    _ref.read(coreStatusProvider.notifier).value = CoreStatus.connecting;
    final result = await Future.wait([
      coreController.preload(),
      Future.delayed(Duration(milliseconds: 300)),
    ]);
    final String message = result[0];
    if (message.isNotEmpty) {
      _ref.read(coreStatusProvider.notifier).value = CoreStatus.disconnected;
      if (_context.mounted) {
        _context.showNotifier(toolText('coreFailed'));
      }
      throw StateError(toolText('coreFailed'));
    }
    _ref.read(coreStatusProvider.notifier).value = CoreStatus.connected;
  }

  Future<Result<bool>> _requestAdmin(bool enableTun) async {
    if (system.isAndroid) return Result.success(false);
    final realTunEnable = _ref.read(realTunEnableProvider);
    if (enableTun != realTunEnable && realTunEnable == false) {
      final code = await system.authorizeCore();
      switch (code) {
        case AuthorizeCode.success:
          await coreController.shutdown(false);
          await _connectCore();
          await _initCore();
          break;
        case AuthorizeCode.none:
          break;
        case AuthorizeCode.error:
          throw StateError(toolText('tunFailed'));
      }
    }
    _ref.read(realTunEnableProvider.notifier).value = enableTun;
    return Result.success(enableTun);
  }

  Future<void> restartCore([bool start = false]) async {
    toolRuntime.enter();
    toolRuntime.phase.value = ConnectionPhase.preparing;
    try {
      _ref.read(coreStatusProvider.notifier).value = CoreStatus.disconnected;
      await coreController.shutdown(true);
      await _connectCore();
      await _initCore();
      if (start || _ref.read(isStartProvider)) {
        await updateStatus(true, isInit: true);
      } else {
        await applyProfile(force: true, propagateErrors: true);
        toolRuntime.phase.value = ConnectionPhase.disconnected;
      }
    } catch (error) {
      toolRuntime.phase.value = ConnectionPhase.failed;
      toolRuntime.failure.value = toolText('coreFailed');
      commonPrint.log(error.toString(), logLevel: LogLevel.warning);
      globalState.showNotifier(toolText('coreFailed'));
    } finally {
      toolRuntime.leave();
    }
  }

  Future<bool> tryStartCore([bool start = false]) async {
    if (coreController.isCompleted) {
      return false;
    }
    await restartCore(start);
    return true;
  }

  void handleCoreDisconnected() {
    _ref.read(coreStatusProvider.notifier).value = CoreStatus.disconnected;
  }
}

extension SystemControllerExt on AppController {
  Future<List<Package>> getPackages() async {
    if (_ref.read(isMobileViewProvider)) {
      await Future.delayed(commonDuration);
    }
    if (_ref.read(packagesProvider).isEmpty) {
      _ref.read(packagesProvider.notifier).value =
          await app?.getPackages() ?? [];
    }
    return _ref.read(packagesProvider);
  }

  Future<void> handleExit([bool needSave = false]) async {
    Future.delayed(Duration(seconds: 3), () {
      system.exit();
    });
    try {
      await Future.wait([
        if (needSave) preferences.saveConfig(config),
        if (macOS != null) macOS!.updateDns(true),
        if (proxy != null) proxy!.stopProxy(),
        if (tray != null) tray!.destroy(),
      ]);
      await coreController.destroy();
      commonPrint.log('exit');
    } finally {
      system.exit();
    }
  }

  Future<void> handleBackOrExit() async {
    if (_ref.read(backBlockProvider)) {
      return;
    }
    if (_ref.read(appSettingProvider).minimizeOnExit) {
      if (system.isDesktop) {
        await preferences.saveConfig(config);
      }
      await system.back();
    } else {
      await handleExit();
    }
  }

  Future<void> updateVisible() async {
    final visible = await window?.isVisible;
    if (visible != null && !visible) {
      window?.show();
    } else {
      window?.hide();
    }
  }

  void updateBrightness() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _ref.read(systemBrightnessProvider.notifier).value =
          WidgetsBinding.instance.platformDispatcher.platformBrightness;
    });
  }

  void updateViewSize(Size size) {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      _ref.read(viewSizeProvider.notifier).value = size;
    });
  }

  void initLink() {
    linkManager.initAppLinksListen((url) async {
      final host = Uri.tryParse(url)?.host ?? '';
      final parts = toolText('confirmSubscription').split('{host}');
      final res = await globalState.showMessage(
        title: toolText('import'),
        message: TextSpan(
          children: [
            TextSpan(text: parts.first),
            TextSpan(
              text: host,
              style: TextStyle(
                color: _context.colorScheme.primary,
                fontWeight: FontWeight.w600,
              ),
            ),
            TextSpan(text: parts.last),
          ],
        ),
      );

      if (res != true) {
        return;
      }
      await addProfileFormURL(url);
    });
  }

  void updateTun() {
    _ref
        .read(patchClashConfigProvider.notifier)
        .update((state) => state.copyWith.tun(enable: !state.tun.enable));
  }

  void updateSystemProxy() {
    _ref
        .read(networkSettingProvider.notifier)
        .update((state) => state.copyWith(systemProxy: !state.systemProxy));
  }

  void updateAutoLaunch() {
    _ref
        .read(appSettingProvider.notifier)
        .update((state) => state.copyWith(autoLaunch: !state.autoLaunch));
  }

  Future<void> updateTray() async {
    tray?.update(
      trayState: _ref.read(trayStateProvider),
      traffic: _ref.read(
        trafficsProvider.select((state) => state.list.safeLast(Traffic())),
      ),
    );
  }

  Future<void> updateLocalIp() async {
    _ref.read(localIpProvider.notifier).value = null;
    await Future.delayed(commonDuration);
    _ref.read(localIpProvider.notifier).value = await utils.getLocalIpAddress();
  }
}

extension BackupControllerExt on AppController {
  Future<void> shakingStore() async {
    final profileIds = _ref.read(
      profilesProvider.select((state) => state.map((item) => item.id)),
    );
    final scriptIds = await _ref.read(
      scriptsProvider.future.select(
        (state) async => (await state).map((item) => item.id),
      ),
    );
    final pathsToDelete = await shakingProfileTask(VM2(profileIds, scriptIds));
    if (pathsToDelete.isNotEmpty) {
      final deleteFutures = pathsToDelete.map((path) async {
        try {
          final res = await coreController.deleteFile(path);
          if (res.isNotEmpty) {
            throw res;
          }
        } catch (e) {
          rethrow;
        }
      });

      await Future.wait(deleteFutures);
    }
  }

  Future<String> backup() async {
    final profileFileNames = _ref.read(
      profilesProvider.select((state) => state.map((item) => item.fileName)),
    );
    final scriptFileNames = await _ref.read(
      scriptsProvider.future.select(
        (state) async => (await state).map((item) => item.fileName),
      ),
    );
    final configMap = _ref.read(configProvider).toJson();
    configMap['version'] = await preferences.getVersion();
    return await backupTask(configMap, [
      ...profileFileNames,
      ...scriptFileNames,
    ]);
  }

  Future<void> restore(RestoreOption option) async {
    final restoreDirPath = await appPath.restoreDirPath;
    final restoreDir = Directory(restoreDirPath);
    final restoreStrategy = _ref.read(
      appSettingProvider.select((state) => state.restoreStrategy),
    );
    final isOverride = restoreStrategy == RestoreStrategy.override;
    try {
      final migrationData = await restoreTask();
      if (!await restoreDir.exists()) {
        throw appLocalizations.restoreException;
      }
      await database.restore(
        migrationData.profiles,
        migrationData.scripts,
        migrationData.rules,
        migrationData.links,
        isOverride: isOverride,
      );
      final configMap = migrationData.configMap;
      if (option == RestoreOption.onlyProfiles || configMap == null) {
        return;
      }
      final config = Config.fromJson(configMap);
      _ref.read(patchClashConfigProvider.notifier).value =
          config.patchClashConfig;
      _ref.read(appSettingProvider.notifier).value = config.appSettingProps;
      _ref.read(currentProfileIdProvider.notifier).value =
          config.currentProfileId;
      _ref.read(davSettingProvider.notifier).value = config.davProps;
      _ref.read(themeSettingProvider.notifier).value = config.themeProps;
      _ref.read(windowSettingProvider.notifier).value = config.windowProps;
      _ref.read(vpnSettingProvider.notifier).value = config.vpnProps;
      _ref.read(proxiesStyleSettingProvider.notifier).value =
          config.proxiesStyleProps;
      _ref.read(overrideDnsProvider.notifier).value = config.overrideDns;
      _ref.read(networkSettingProvider.notifier).value = config.networkProps;
      _ref.read(hotKeyActionsProvider.notifier).value = config.hotKeyActions;
      return;
    } finally {
      await restoreDir.safeDelete(recursive: true);
    }
  }
}

extension BackBlockControllExt on AppController {
  void backBlock() {
    _ref.read(backBlockProvider.notifier).value = true;
  }

  void unBackBlock() {
    _ref.read(backBlockProvider.notifier).value = false;
  }
}

extension StoreControllerExt on AppController {
  void savePreferencesDebounce() {
    debouncer.call(FunctionTag.savePreferences, () async {
      await preferences.saveConfig(config);
    });
  }

  Future handleClear() async {
    await preferences.clearPreferences();
    commonPrint.log('clear preferences');
    await database.close();
    await File(await appPath.databasePath).safeDelete(recursive: true);
    final homeDir = Directory(await appPath.profilesPath);
    await for (final file in homeDir.list(recursive: true)) {
      await coreController.deleteFile(file.path);
    }
    await preferences.clearPreferences();
    handleExit(false);
  }
}

extension CommonControllerExt on AppController {
  void toPage(PageLabel pageLabel) {
    _ref.read(currentPageLabelProvider.notifier).value = pageLabel;
  }

  void toProfiles() {
    toPage(PageLabel.profiles);
  }

  void updateStart() {
    updateStatus(!_ref.read(isStartProvider));
  }

  void updateSpeedStatistics() {
    _ref
        .read(appSettingProvider.notifier)
        .update((state) => state.copyWith(showTrayTitle: !state.showTrayTitle));
  }

  void updateMode() {
    final current = userMode(_ref.read(patchClashConfigProvider).mode);
    changeMode(userModes[(userModes.indexOf(current) + 1) % userModes.length]);
  }

  void updateRunTime() {
    final startTime = globalState.startTime;
    if (startTime != null) {
      final startTimeStamp = startTime.millisecondsSinceEpoch;
      final nowTimeStamp = DateTime.now().millisecondsSinceEpoch;
      _ref.read(runTimeProvider.notifier).value = nowTimeStamp - startTimeStamp;
    } else {
      _ref.read(runTimeProvider.notifier).value = null;
    }
  }

  Future<void> updateTraffic() async {
    final generation = globalState.updateGeneration;
    final onlyStatisticsProxy = _ref.read(
      appSettingProvider.select((state) => state.onlyStatisticsProxy),
    );
    final traffic = await coreController.getTraffic(onlyStatisticsProxy);
    if (generation != globalState.updateGeneration) return;
    _ref.read(trafficsProvider.notifier).addTraffic(traffic);
    final total = await coreController.getTotalTraffic(onlyStatisticsProxy);
    if (generation != globalState.updateGeneration) return;
    _ref.read(totalTrafficProvider.notifier).value = total;
  }

  Future<T?> loadingRun<T>(
    FutureOr<T> Function() futureFunction, {
    String? title,
    required LoadingTag? tag,
    bool silence = false,
  }) async {
    return safeRun(
      futureFunction,
      silence: silence,
      title: title,
      onStart: () {
        if (tag == null) {
          return;
        }
        _ref.read(loadingProvider(tag).notifier).start();
      },
      onEnd: () {
        if (tag == null) {
          return;
        }
        _ref.read(loadingProvider(tag).notifier).stop();
      },
    );
  }

  Future<T?> safeRun<T>(
    FutureOr<T> Function() futureFunction, {
    String? title,
    VoidCallback? onStart,
    VoidCallback? onEnd,
    bool silence = true,
  }) async {
    try {
      if (onStart != null) {
        onStart();
      }
      final res = await futureFunction();
      return res;
    } catch (e, s) {
      commonPrint.log('$title ===> $e, $s', logLevel: LogLevel.warning);
      if (silence) {
        globalState.showNotifier(redactDiagnosticText(e.toString()));
      } else {
        globalState.showMessage(
          title: title ?? appLocalizations.tip,
          message: TextSpan(text: redactDiagnosticText(e.toString())),
        );
      }
      return null;
    } finally {
      if (onEnd != null) {
        onEnd();
      }
    }
  }
}

final appController = AppController();
