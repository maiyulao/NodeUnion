import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jichanglianmeng/widgets/desktop_sidebar.dart';

void main() {
  for (final brightness in Brightness.values) {
    for (final expanded in [true, false]) {
      testWidgets('sidebar fills $brightness background, expanded=$expanded', (
        tester,
      ) async {
        tester.view.physicalSize = const Size(1200, 900);
        tester.view.devicePixelRatio = 1;
        addTearDown(tester.view.resetPhysicalSize);
        addTearDown(tester.view.resetDevicePixelRatio);
        var selected = -1;
        final labels = ['连接', 'Nodes', 'Подписки', 'とても長いサービス名の表示テスト', '设置'];
        await tester.pumpWidget(
          MaterialApp(
            theme: ThemeData(
              colorScheme: ColorScheme.fromSeed(
                seedColor: const Color(0xff0078D4),
                brightness: brightness,
              ),
            ),
            home: Scaffold(
              body: MediaQuery(
                data: const MediaQueryData(textScaler: TextScaler.linear(1.6)),
                child: Row(
                  children: [
                    NodeUnionDesktopSidebar(
                      icons: List.generate(5, (_) => const Icon(Icons.public)),
                      labels: labels,
                      selected: 1,
                      expanded: expanded,
                      header: const SizedBox(height: 56),
                      onSelected: (i) => selected = i,
                    ),
                    const Expanded(child: Text('content')),
                  ],
                ),
              ),
            ),
          ),
        );
        expect(
          tester.getSize(find.byType(NodeUnionDesktopSidebar)).width,
          expanded ? 176 : 72,
        );
        expect(find.byIcon(Icons.menu), findsNothing);
        final surface = tester.widget<Container>(
          find
              .descendant(
                of: find.byType(NodeUnionDesktopSidebar),
                matching: find.byType(Container),
              )
              .first,
        );
        final decoration = surface.decoration as BoxDecoration;
        expect(decoration.color, isNotNull);
        expect(decoration.borderRadius, isNull);
        expect(tester.takeException(), isNull);
        await tester.tap(find.byType(InkWell).first);
        await tester.pump();
        expect(selected, 0);
      });
    }
  }
}
