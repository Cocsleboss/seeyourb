// Sharing my profile (and an event): copy the link, the phone's share sheet
// (Instagram, WhatsApp, Messenger…), or a QR code to scan.
//
// One rule everywhere (Settings, my profile, "Ajouter un ami SeeU"): my
// profile has a link only when my public page is on. Then "Partager mon
// profil" shares that link. Otherwise there's nothing to open: "Copier
// @andrea" copies my username, to paste in any message (people find me from
// the app's search).
import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:qr_flutter/qr_flutter.dart';
import 'package:share_plus/share_plus.dart';

import '../../core/i18n.dart';
import '../../core/links.dart';
import '../../core/theme.dart';
import '../../ui/feedback.dart';
import '../../ui/copy_link.dart';
import '../../ui/kit.dart';

/// My public profile's link (only when my public page is on).
Future<void> shareProfile(String username) => SharePlus.instance.share(ShareParams(text: tr.shareProfileText(username, profileLink(username))));

/// "Partager mon profil" (public page on) or "Copier @andrea" (off).
class ShareMyProfileButton extends StatelessWidget {
  const ShareMyProfileButton({
    super.key,
    required this.username,
    required this.public,
    this.size = ButtonSize.md,
    this.primary = false,
    this.full = true,
    this.short = false,
  });
  final String username;
  final bool public;
  final ButtonSize size;
  final bool primary;
  final bool full;

  /// "Partager" instead of "Partager mon profil" (next to my @username).
  final bool short;

  @override
  Widget build(BuildContext context) => public
      ? AppButton(short ? tr.share : tr.shareMyProfile,
          icon: LucideIcons.share2,
          variant: primary ? ButtonVariant.primary : ButtonVariant.secondary,
          size: size,
          full: full,
          onPressed: () => shareProfile(username))
      : CopyLinkButton(link: '@$username', label: short ? tr.copy : tr.copyMyUsername(username), size: size, full: full);
}

Future<void> shareEvent(String eventId, String title) =>
    SharePlus.instance.share(ShareParams(text: tr.shareEventText(title, eventLink(eventId))));

Future<void> showProfileQr(BuildContext context, String username) => showAppSheet(
      context,
      title: tr.qrCodeTitle,
      subtitle: tr.qrCodeHelp,
      builder: (_) => _QrBody(username: username),
    );

class _QrBody extends StatelessWidget {
  const _QrBody({required this.username});
  final String username;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Center(
        child: Container(
          padding: const EdgeInsets.all(16),
          // Always dark on white: scanners need the contrast, also in dark mode.
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20)),
          child: QrImageView(
            data: profileLink(username),
            size: 220,
            backgroundColor: Colors.white,
            eyeStyle: const QrEyeStyle(eyeShape: QrEyeShape.square, color: Palette.gray900),
            dataModuleStyle: const QrDataModuleStyle(dataModuleShape: QrDataModuleShape.square, color: Palette.gray900),
          ),
        ),
      ),
      const SizedBox(height: 12),
      Text('@$username', textAlign: TextAlign.center, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 17, color: c.text)),
      const SizedBox(height: 16),
      AppButton(tr.share, icon: LucideIcons.share2, full: true, onPressed: () => shareProfile(username)),
    ]);
  }
}

/// "Votre lien de profil" card: the link, Copy / Share / QR code.
class ProfileLinkCard extends StatelessWidget {
  const ProfileLinkCard({super.key, required this.username});
  final String username;

  @override
  Widget build(BuildContext context) {
    final c = context.colors;
    return AppCard(
      child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(tr.myProfileLink, style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15.5, color: c.text)),
        const SizedBox(height: 8),
        CopyLinkBox(link: profileLink(username)),
        const SizedBox(height: 6),
        Text(tr.myProfileLinkHelp, style: TextStyle(color: c.textMuted, fontSize: 13, height: 1.35)),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(
            child: CopyLinkButton(link: profileLink(username)),
          ),
          const SizedBox(width: 8),
          Expanded(
            child: AppButton(tr.share, icon: LucideIcons.share2, size: ButtonSize.sm, full: true, onPressed: () => shareProfile(username)),
          ),
        ]),
        const SizedBox(height: 8),
        AppButton(tr.showQrCode,
            icon: LucideIcons.qrCode, variant: ButtonVariant.secondary, size: ButtonSize.sm, full: true, onPressed: () => showProfileQr(context, username)),
      ]),
    );
  }
}
