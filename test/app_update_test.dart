import 'dart:async';
import 'dart:io';

import 'package:crypto/crypto.dart';
import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jichanglianmeng/common/request.dart';
import 'package:jichanglianmeng/l10n/l10n.dart';
import 'package:jichanglianmeng/state.dart';
import 'package:package_info_plus/package_info_plus.dart';
import 'package:jichanglianmeng/providers/app.dart';
import 'package:jichanglianmeng/update/dialog.dart';
import 'package:jichanglianmeng/update/installer.dart';
import 'package:jichanglianmeng/update/release.dart';

const _bytes = [2, 4, 6, 8];
const _repo = 'maiyulao/nodeunion';
const _prefix = 'NodeUnion-0.2.4-';
const _url = 'https://github.com/maiyulao/NodeUnion/releases/download/v0.2.4/';
const _suffixes = {
  UpdateTarget.arm64: 'android-arm64-v8a.apk',
  UpdateTarget.arm32: 'android-armeabi-v7a.apk',
  UpdateTarget.x86_64: 'android-x86_64.apk',
  UpdateTarget.setup: 'windows-amd64-setup.exe',
  UpdateTarget.portable: 'windows-amd64.zip',
  UpdateTarget.mac: 'macos-universal-adhoc.dmg',
  UpdateTarget.deb: 'linux-x64.deb',
  UpdateTarget.rpm: 'linux-x64.rpm',
  UpdateTarget.appImage: 'linux-x64.AppImage',
};

Map<String, dynamic> _asset(String suffix) => {
  'name': '$_prefix$suffix',
  'size': _bytes.length,
  'browser_download_url': '$_url$_prefix$suffix',
  'digest': 'sha256:${sha256.convert(_bytes)}',
};

UpdateRelease _release({List<Map>? assets, String tag = 'v0.2.4'}) =>
    UpdateRelease.fromGitHub({
      'tag_name': tag,
      'body': '## NodeUnion\r\n- **First**\r\n- Second\n',
      'assets':
          assets ?? [_asset('android.aab'), ..._suffixes.values.map(_asset)],
    }, _repo);

void main() {
  test(
    'only a newer GitHub release is offered and an outage is not up to date',
    () async {
      globalState.packageInfo = PackageInfo(
        appName: 'NodeUnion',
        packageName: 'com.jichanglianmeng.app',
        version: '0.2.3',
        buildNumber: '202612200',
      );
      final client = Request();
      var tag = 'v0.2.3';
      client.updates.interceptors.add(
        InterceptorsWrapper(
          onRequest: (options, handler) {
            expect(
              options.uri.toString(),
              'https://api.github.com/repos/$_repo/releases/latest',
            );
            if (tag.isEmpty) {
              handler.reject(DioException(requestOptions: options));
              return;
            }
            handler.resolve(
              Response<Map<String, dynamic>>(
                requestOptions: options,
                statusCode: 200,
                data: {'tag_name': tag, 'assets': []},
              ),
            );
          },
        ),
      );
      expect(await client.checkForUpdate(), isNull);
      tag = 'v0.2.2';
      expect(await client.checkForUpdate(), isNull);
      tag = 'v0.2.10';
      expect((await client.checkForUpdate())?.version, '0.2.10');
      tag = '';
      await expectLater(client.checkForUpdate(), throwsA(isA<DioException>()));
    },
  );

  test('all nine release packages match the current installation only', () {
    final release = _release();
    expect(release.notes, ['First', 'Second']);
    expect(UpdateTarget.android('arm64-v8a'), UpdateTarget.arm64);
    expect(UpdateTarget.android('armeabi-v7a'), UpdateTarget.arm32);
    expect(UpdateTarget.android('x86_64'), UpdateTarget.x86_64);
    expect(UpdateTarget.android('x86'), isNull);
    expect(UpdateTarget.android('play'), UpdateTarget.play);
    expect(release.packageFor(UpdateTarget.play), isNull);
    for (final entry in _suffixes.entries) {
      expect(release.packageFor(entry.key)!.name, '$_prefix${entry.value}');
    }
    final mac = _release(assets: [_asset('macos-universal.dmg')]);
    expect(
      mac.packageFor(UpdateTarget.mac)!.name,
      '${_prefix}macos-universal.dmg',
    );
  });

  test(
    'rejects an invalid tag, wrong ABI, duplicate, unrelated URL or missing digest',
    () {
      expect(() => _release(tag: 'v0.2.4-dev'), throwsFormatException);
      final apk = _asset('android-arm64-v8a.apk');
      for (final assets in [
        [_asset('android.aab'), _asset('android-armeabi-v7a.apk')],
        [apk, apk],
        [
          {
            ...apk,
            'browser_download_url':
                'https://github.com/user/repo/download/x.apk',
          },
        ],
        [
          {
            ...apk,
            'browser_download_url': '${apk["browser_download_url"]}?raw=1',
          },
        ],
        [
          {...apk, 'digest': null},
        ],
        [
          {...apk, 'size': -1},
        ],
      ]) {
        expect(_release(assets: assets).packageFor(UpdateTarget.arm64), isNull);
      }
    },
  );

  group('download', () {
    late Directory directory;
    late Dio dio;
    final package = _release().packageFor(UpdateTarget.arm64)!;
    late List<int> bytes;
    late String redirect;
    late int calls;
    setUp(() async {
      directory = await Directory.systemTemp.createTemp('nu-test-');
      bytes = _bytes;
      redirect = 'https://release-assets.githubusercontent.com/assets/signed';
      calls = 0;
      dio = Dio()
        ..interceptors.add(
          InterceptorsWrapper(
            onRequest: (options, handler) {
              calls++;
              expect(options.followRedirects, isFalse);
              final first = options.uri.host == 'github.com';
              handler.resolve(
                Response<ResponseBody>(
                  requestOptions: options,
                  statusCode: first ? 302 : 200,
                  data: ResponseBody.fromBytes(
                    first ? [] : bytes,
                    first ? 302 : 200,
                  ),
                  headers: Headers.fromMap({
                    if (first) 'location': [redirect],
                  }),
                ),
              );
            },
          ),
        );
    });
    tearDown(() async {
      dio.close(force: true);
      await directory.delete(recursive: true);
    });
    Future<File> download({CancelToken? token, void Function(int)? progress}) =>
        UpdateDownloader(dio, directory).download(
          package,
          token: token ?? CancelToken(),
          onProgress: progress ?? (_) {},
          onVerify: () {},
        );

    test(
      'cleans interrupted and installed packages, keeps retry and unrelated files',
      () async {
        await download();
        for (final name in [
          'NodeUnion-0.2.3-android-arm64-v8a.apk',
          'NodeUnion-0.2.4-linux-x64.deb.part',
          'other.txt',
        ]) {
          await File('${directory.path}/$name').create();
        }
        await UpdateDownloader(dio, directory).cleanCache('0.2.3');
        expect(await directory.list().length, 2);
        expect(
          await File('${directory.path}/${package.name}').exists(),
          isTrue,
        );
        expect(await File('${directory.path}/other.txt').exists(), isTrue);
      },
    );
    test(
      'follows GitHub asset redirect, verifies and rechecks cache on retry',
      () async {
        final progress = <int>[];
        final file = await download(progress: progress.add);
        expect(progress, [0, 4]);
        expect(await file.readAsBytes(), _bytes);
        expect((await download()).path, file.path);
        expect(calls, 2);
        await file.writeAsBytes([1, 2, 3, 4]);
        expect(await (await download()).readAsBytes(), _bytes);
        expect(calls, 4);
      },
    );

    test(
      'refuses non-GitHub and insecure redirects before following them',
      () async {
        for (final url in [
          'https://example.org/download',
          'http://github.com/download',
        ]) {
          redirect = url;
          await expectLater(download(), throwsFormatException);
          expect(await directory.list().isEmpty, isTrue);
        }
        expect(calls, 2);
      },
    );

    test(
      'truncation, excess bytes and corrupt content leave no installer',
      () async {
        for (final invalid in [
          [2],
          [1, 2, 3, 4, 5],
          [0, 0, 0, 0],
        ]) {
          bytes = invalid;
          await expectLater(download(), throwsA(isA<UpdateIntegrityError>()));
          expect(await directory.list().isEmpty, isTrue);
        }
      },
    );

    test('cancelling during transfer removes the partial file', () async {
      final token = CancelToken();
      await expectLater(
        download(
          token: token,
          progress: (n) {
            if (n > 0) token.cancel();
          },
        ),
        throwsA(isA<DioException>()),
      );
      expect(await directory.list().isEmpty, isTrue);
    });
  });

  test(
    'AppImage replacement restores the previous binary if restart fails',
    () async {
      final dir = await Directory.systemTemp.createTemp('nu test ');
      addTearDown(() => dir.delete(recursive: true));
      final old = await File('${dir.path}/old image').writeAsString('old');
      final next = await File('${dir.path}/next').writeAsString('new');
      await expectLater(
        replaceAppImage(next, old, (_, _) async {
          expect(await old.readAsString(), 'new');
          throw StateError('restart');
        }),
        throwsStateError,
      );
      expect(await old.readAsString(), 'old');
      await replaceAppImage(next, old, (_, _) async {});
      expect(await old.readAsString(), 'new');
      expect(await dir.list().length, 2);
    },
    skip: Platform.isWindows,
  );

  testWidgets(
    'Play uses the in-app store flow once and never downloads an APK',
    (tester) async {
      await AppLocalizations.load(const Locale('zh', 'CN'));
      var calls = 0;
      final result = Completer<bool>();
      await tester.pumpWidget(
        ProviderScope(
          overrides: [
            viewSizeProvider.overrideWithBuild((_, _) => const Size(380, 700)),
          ],
          child: MaterialApp(
            home: Builder(
              builder: (context) => Scaffold(
                body: TextButton(
                  onPressed: () => showDialog<bool>(
                    context: context,
                    builder: (_) => AppUpdateDialog(
                      release: _release(),
                      package: null,
                      desktop: false,
                      downloader: UpdateDownloader(Dio(), Directory.systemTemp),
                      install: (file) {
                        calls++;
                        expect(file, isNull);
                        return result.future;
                      },
                    ),
                  ),
                  child: const Text('open'),
                ),
              ),
            ),
          ),
        ),
      );
      await tester.tap(find.text('open'));
      await tester.pumpAndSettle();
      expect(find.text('Google Play'), findsOneWidget);
      expect(find.text('• First'), findsOneWidget);
      await tester.tap(find.byType(FilledButton));
      await tester.tap(find.byType(FilledButton));
      await tester.pump();
      expect(calls, 1);
      result.complete(false);
      await tester.pumpAndSettle();
      expect(find.byType(AppUpdateDialog), findsNothing);
    },
  );
}
