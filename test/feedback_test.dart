import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:go_router/go_router.dart';
import 'package:seeu/ui/feedback.dart';

void main() {
  // Deleting the account signs out while the spinner is up: the login page
  // replaces every page. Closing the spinner must not close the login page too
  // (that left a black screen).
  testWidgets('withProgress: when the pages change under it, only its spinner goes', (tester) async {
    final router = GoRouter(navigatorKey: rootNavigatorKey, initialLocation: '/settings', routes: [
      GoRoute(path: '/settings', builder: (_, _) => const Scaffold(body: Text('SETTINGS'))),
      GoRoute(path: '/login', builder: (_, _) => const Scaffold(body: Text('LOGIN'))),
    ]);
    await tester.pumpWidget(MaterialApp.router(routerConfig: router));
    final done = withProgress(() async {
      await Future<void>.delayed(const Duration(milliseconds: 50));
      router.go('/login');
      await Future<void>.delayed(const Duration(milliseconds: 50));
    });
    await tester.pump();
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 60));
    await tester.pump(const Duration(milliseconds: 60));
    await done;
    await tester.pumpAndSettle();
    expect(find.text('LOGIN'), findsOneWidget);
    expect(find.byType(CircularProgressIndicator), findsNothing);
    expect(tester.takeException(), isNull);
  });

  testWidgets('withProgress: the spinner closes, the page stays', (tester) async {
    final router = GoRouter(navigatorKey: rootNavigatorKey, initialLocation: '/a', routes: [
      GoRoute(path: '/a', builder: (_, _) => const Scaffold(body: Text('A'))),
    ]);
    await tester.pumpWidget(MaterialApp.router(routerConfig: router));
    final done = withProgress(() => Future<void>.delayed(const Duration(milliseconds: 50)));
    await tester.pump();
    expect(find.byType(CircularProgressIndicator), findsOneWidget);
    await tester.pump(const Duration(milliseconds: 60));
    await done;
    await tester.pumpAndSettle();
    expect(find.text('A'), findsOneWidget);
    expect(find.byType(CircularProgressIndicator), findsNothing);
  });
}
