// §4.12 Historique.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';

import '../../core/theme.dart';
import '../../data/providers.dart';
import '../../domain/dates.dart';
import '../../domain/models.dart';
import '../../domain/selectors.dart';
import '../../domain/text.dart';
import '../../ui/forms.dart';
import '../../ui/kit.dart';
import '../../ui/rows.dart';
import '../../ui/scaffold.dart';
import 'calendar.dart';
import 'history_map.dart';
import '../../ads/ads.dart';
import '../onboarding/coach.dart';
import '../../core/i18n.dart';

enum _View { list, month, map }

class HistoryScreen extends ConsumerStatefulWidget {
  const HistoryScreen({super.key});
  @override
  ConsumerState<HistoryScreen> createState() => _HistoryScreenState();
}

class _HistoryScreenState extends ConsumerState<HistoryScreen> {
  RdvStatus? _filter;
  _View _view = _View.list;
  final _q = TextEditingController();

  @override
  void dispose() {
    _q.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    final history = ref.watch(historyProvider);
    return AppScaffold(
      title: tr.historyTitle,
      actions: [
        CoachTarget(
          tip: Tip.historyViews,
          padding: 3,
          // Narrow phones: a little room left for the title next to the "?".
          child: SizedBox(
            width: MediaQuery.sizeOf(context).width < 400 ? 160 : 186,
            child: SegmentedControl<_View>(
              options: [(_View.list, tr.historyList), (_View.month, tr.historyMonth), (_View.map, tr.historyMap)],
              value: _view,
              onChanged: (v) => setState(() => _view = v),
            ),
          ),
        ),
      ],
      body: _view == _View.map
          ? const HistoryMap()
          : _view == _View.month
          ? PageList(
              onRefresh: () async => refreshData(ref),
              children: const [SizedBox(height: 8), HistoryCalendar()],
            )
          : AsyncBody(
              value: history,
              onRetry: () => ref.invalidate(historyProvider),
              builder: (all) {
                if (all.isEmpty) {
                  return PageList(
                    children: [
                      EmptyState(
                        icon: LucideIcons.clock,
                        title: tr.historyEmptyTitle,
                        message: tr.historyEmptyMessage,
                      ),
                    ],
                  );
                }
                final filtered = all
                    .where((r) => _filter == null || r.status == _filter)
                    .where(
                      (r) => matchesAny([
                        r.title,
                        r.location,
                        ...r.contacts.map((x) => x.name),
                      ], _q.text),
                    )
                    .toList();
                final done = all
                    .where((r) => r.status == RdvStatus.valide)
                    .length;
                final cancelled = all
                    .where((r) => r.status == RdvStatus.annule)
                    .length;
                final months = groupOrdered(
                  filtered,
                  (Rendezvous r) =>
                      DateTime(r.appointmentAt.year, r.appointmentAt.month),
                );
                return PageList(
                  onRefresh: () => ref.refresh(historyProvider.future),
                  children: [
                    const SizedBox(height: 12),
                    CoachTarget(
                      tip: Tip.historyFilter,
                      child: SegmentedControl<RdvStatus?>(
                        options: [
                          (null, tr.filterAll),
                          (RdvStatus.valide, tr.filterDone),
                          (RdvStatus.annule, tr.filterCancelled),
                        ],
                        value: _filter,
                        onChanged: (v) => setState(() => _filter = v),
                      ),
                    ),
                    const SizedBox(height: 12),
                    SearchField(
                      controller: _q,
                      hint: tr.historySearchHint,
                      onChanged: (_) => setState(() {}),
                    ),
                    const SizedBox(height: 14),
                    Text(
                      tr.historyCounts(done, cancelled),
                      style: TextStyle(color: c.textMuted, fontSize: 15),
                    ),
                    if (filtered.isEmpty)
                      EmptyState(
                        icon: LucideIcons.searchX,
                        title: tr.noResults,
                      )
                    else
                      for (final (i, (month, list)) in months.indexed) ...[
                        SectionTitle(monthLabel(month), count: list.length),
                        RowsCard(
                          children: [for (final r in list) RdvRow(rdv: r)],
                        ),
                        // after the first month, whatever the number of months
                        if (i == 0) const AdTile(AdPlacement.history),
                      ],
                  ],
                );
              },
            ),
    );
  }
}
