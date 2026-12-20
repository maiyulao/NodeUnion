import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:jichanglianmeng/widgets/nodeunion_glass.dart';

void main() {
  for (final brightness in Brightness.values) {
    for (final mode in ['fallback', 'lightweight', 'highContrast', 'native']) {
      testWidgets('standalone page paints $brightness background in $mode', (
        tester,
      ) async {
        final previousAvailable = NodeUnionGlass.available;
        final previousLight = NodeUnionGlass.light.value;
        NodeUnionGlass.available = mode != 'fallback';
        NodeUnionGlass.light.value = mode == 'lightweight';
        addTearDown(() {
          NodeUnionGlass.available = previousAvailable;
          NodeUnionGlass.light.value = previousLight;
        });
        final colors = ColorScheme.fromSeed(
          seedColor: Colors.blue,
          brightness: brightness,
        );
        final boundaryKey = GlobalKey();
        await tester.pumpWidget(
          MaterialApp(
            theme: ThemeData(colorScheme: colors),
            home: ColoredBox(
              color: Colors.black,
              child: RepaintBoundary(
                key: boundaryKey,
                child: MediaQuery(
                  data: MediaQueryData(highContrast: mode == 'highContrast'),
                  child: NodeUnionPage(
                    nativeContent: mode == 'native',
                    child: Scaffold(
                      backgroundColor: Colors.transparent,
                      appBar: AppBar(title: const Text('Diagnostics')),
                      body: const Align(
                        alignment: Alignment.topCenter,
                        child: Card(child: SizedBox(width: 200, height: 80)),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        );
        final boundary =
            boundaryKey.currentContext!.findRenderObject()
                as RenderRepaintBoundary;
        await tester.runAsync(() async {
          final image = await boundary.toImage(pixelRatio: 1);
          final bytes = (await image.toByteData(
            format: ui.ImageByteFormat.rawRgba,
          ))!;
          final pixel = bytes.getUint32(
            (image.width * (image.height - 20) + 20) * 4,
          );
          final expected = ((colors.surface.toARGB32() & 0xffffff) << 8) | 0xff;
          expect(
            pixel,
            expected,
            reason: 'Blank space must paint the theme surface',
          );
          image.dispose();
        });
        expect(tester.takeException(), isNull);
      });
    }
  }
}
