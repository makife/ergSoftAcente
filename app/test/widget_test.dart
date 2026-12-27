import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:app/src/app.dart';

void main() {
  testWidgets('Quotes screen renders the quote form', (WidgetTester tester) async {
    await tester.pumpWidget(const ProviderScope(child: ErgSoftAcenteApp()));

    expect(find.text('Teklif Al'), findsWidgets);
    expect(find.text('Plaka'), findsOneWidget);
    expect(find.text('Teklifleri Getir'), findsOneWidget);
  });
}
