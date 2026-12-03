// A one-time tip inside a screen (import, new rendezvous…), closed with ✕.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../core/i18n.dart';
import '../../core/theme.dart';
import '../../ui/kit.dart';
import 'onboarding_state.dart';

class TipCard extends ConsumerWidget {
  const TipCard({super.key, required this.tip, required this.text, this.padding = const EdgeInsets.only(bottom: 12)});
  final Tip tip;
  final String text;
  final EdgeInsetsGeometry padding;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    if (!ref.watch(onboardingProvider.select((s) => s.shows(tip)))) return const SizedBox.shrink();
    final c = context.colors;
    return Padding(
      padding: padding,
      child: InfoBox(
        tone: Tone.brand,
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Padding(
            padding: const EdgeInsets.only(top: 1),
            child: Icon(LucideIcons.lightbulb, size: 18, color: c.brandText),
          ),
          const SizedBox(width: 10),
          Expanded(child: Text(text, style: const TextStyle(fontSize: 14.5, height: 1.4))),
          const SizedBox(width: 4),
          InkResponse(
            onTap: () => ref.read(onboardingProvider.notifier).markDone(tip),
            radius: 18,
            child: Semantics(
              button: true,
              label: tr.close,
              child: Icon(LucideIcons.x, size: 18, color: c.textMuted),
            ),
          ),
        ]),
      ),
    );
  }
}
