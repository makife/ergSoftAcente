import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import 'features/quotes/quotes_screen.dart';
import 'shell/app_shell.dart';
import 'shell/placeholder_screen.dart';

final _router = GoRouter(
  routes: [
    ShellRoute(
      builder: (context, state, child) {
        final index = switch (state.uri.path) {
          '/portfoy' => 1,
          '/ayarlar' => 2,
          _ => 0,
        };
        return AppShell(currentIndex: index, child: child);
      },
      routes: [
        GoRoute(path: '/', builder: (context, state) => const QuotesScreen()),
        GoRoute(
          path: '/portfoy',
          builder: (context, state) => const PlaceholderScreen(title: 'Portföy'),
        ),
        GoRoute(
          path: '/ayarlar',
          builder: (context, state) => const PlaceholderScreen(title: 'Ayarlar'),
        ),
      ],
    ),
  ],
);

class ErgSoftAcenteApp extends StatelessWidget {
  const ErgSoftAcenteApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'ErgSoft Acente',
      theme: ThemeData(colorSchemeSeed: Colors.indigo, useMaterial3: true),
      routerConfig: _router,
    );
  }
}
