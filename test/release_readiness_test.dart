import 'package:dio/dio.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jichanglianmeng/common/request.dart';
import 'package:jichanglianmeng/models/brand_config_ads.dart';

void main() {
  test('release cannot fall back to a demo ad unit', () {
    const demo = 'ca-app-pub-3940256099942544/6300978111';
    for (final id in [null, '', '  ', demo]) {
      expect(BrandConfigAds.resolveUnit(id, demo, debug: false), isNull);
    }
    expect(BrandConfigAds.resolveUnit(null, demo, debug: true), demo);
    expect(
      BrandConfigAds.resolveUnit(' custom ', demo, debug: false),
      'custom',
    );
  });

  test('fast IP lookup stops before other providers are contacted', () async {
    final client = Request();
    final calls = <Uri>[];
    client.dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          calls.add(options.uri);
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: {'ip': '192.0.2.1', 'country_code': 'JP'},
            ),
          );
        },
      ),
    );
    final result = await client.checkIp();
    expect(result.data?.ip, '192.0.2.1');
    expect(calls.single.scheme, 'https');
  });

  test('invalid IP fails over and all failed probes finish', () async {
    final client = Request();
    var calls = 0;
    client.dio.interceptors.add(
      InterceptorsWrapper(
        onRequest: (options, handler) {
          calls++;
          handler.resolve(
            Response<Map<String, dynamic>>(
              requestOptions: options,
              statusCode: 200,
              data: {'ip': 'bad', 'country_code': 'XX'},
            ),
          );
        },
      ),
    );
    final result = await client.checkIp().timeout(const Duration(seconds: 6));
    expect(result.data, isNull);
    expect(calls, 6);
  });

  test('cancelled lookup makes no network request', () async {
    final client = Request();
    final token = CancelToken()..cancel();
    final result = await client.checkIp(cancelToken: token);
    expect(result.message, 'cancelled');
  });
}
