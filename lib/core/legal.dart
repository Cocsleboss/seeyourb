import 'package:url_launcher/url_launcher.dart';

import 'config.dart';

/// Legal pages, hosted on the website (SeeU_WebSite, src/app/(site)/…).
enum LegalPage {
  privacy('/confidentialite'),
  terms('/conditions'),
  notice('/mentions-legales');

  const LegalPage(this.path);
  final String path;

  Uri get uri => Uri.parse('${Config.websiteUrl}$path');
}

Future<void> openLegalPage(LegalPage page) => launchUrl(page.uri, mode: LaunchMode.externalApplication).then((_) {}, onError: (_) {});
