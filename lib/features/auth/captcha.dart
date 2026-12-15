// Captcha (Cloudflare Turnstile) asked by Supabase Auth: sign-up, sign-in,
// magic link and password reset all need a token once it's switched on in
// Supabase → Authentication → Attack Protection (it's all or nothing there).
//
// Turnstile has no native SDK: its widget runs in a small web view, in a sheet
// opened when the form is sent. Most people only see it flash by. A token is
// good for one request and 5 minutes, hence one per attempt.
// Off while TURNSTILE_SITE_KEY is empty. See docs/SECURITE.md.
import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:lucide_icons_flutter/lucide_icons.dart';
import 'package:url_launcher/url_launcher.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../../core/config.dart';
import '../../core/i18n.dart';
import '../../core/theme.dart';
import '../../ui/feedback.dart';
import '../../ui/kit.dart';

/// Shows the check and returns its token; null if the user closed the sheet.
Future<String?> solveCaptcha(BuildContext context) => showAppSheet<String>(
      context,
      title: tr.captchaTitle,
      subtitle: tr.captchaText,
      builder: (_) => const _Captcha(),
    );

/// The page of the web view. It reports through the `Captcha` channel:
/// `token:<token>` or `error`.
String captchaHtml({required String siteKey, required String language, required bool dark}) {
  final options = jsonEncode({'sitekey': siteKey, 'language': language, 'theme': dark ? 'dark' : 'light', 'size': 'flexible'});
  return '''
<!doctype html>
<html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>html,body{margin:0;background:transparent}#box{min-height:65px}</style>
<script>
  function send(m) { Captcha.postMessage(m); }
  function ready() {
    var o = $options;
    o.callback = function (t) { send('token:' + t); };
    o['error-callback'] = function () { send('error'); return true; };
    o['unsupported-callback'] = function () { send('error'); };
    turnstile.render('#box', o);
  }
</script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=ready" async defer onerror="send('error')"></script>
</head><body><div id="box"></div></body></html>''';
}

class _Captcha extends StatefulWidget {
  const _Captcha();
  @override
  State<_Captcha> createState() => _CaptchaState();
}

class _CaptchaState extends State<_Captcha> {
  WebViewController? _web;
  bool _failed = false;
  bool _done = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_web == null) _start();
  }

  void _start() {
    final dark = context.colors.isDark;
    _failed = false;
    _web = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.transparent)
      ..addJavaScriptChannel('Captcha', onMessageReceived: (m) => _onMessage(m.message))
      ..setNavigationDelegate(NavigationDelegate(
        // The widget's "Privacy" / "Terms" links open in the browser.
        onNavigationRequest: (r) {
          if (!r.isMainFrame || r.url.startsWith(Config.websiteUrl) || r.url.startsWith('about:')) return NavigationDecision.navigate;
          unawaited(launchUrl(Uri.parse(r.url), mode: LaunchMode.externalApplication).catchError((_) => false));
          return NavigationDecision.prevent;
        },
      ))
      // Turnstile checks the page's address: the website's host must be listed in the widget's hostnames.
      ..loadHtmlString(
        captchaHtml(siteKey: Config.turnstileSiteKey, language: currentLanguage, dark: dark),
        baseUrl: '${Config.websiteUrl}/',
      );
  }

  void _onMessage(String m) {
    if (!mounted || _done) return;
    if (m.startsWith('token:')) {
      _done = true;
      Navigator.pop(context, m.substring('token:'.length));
    } else {
      setState(() => _failed = true);
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_failed) {
      return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        InfoBox(tone: Tone.red, child: Text(tr.errCaptcha)),
        const SizedBox(height: 12),
        AppButton(tr.retry, icon: LucideIcons.refreshCw, full: true, onPressed: () => setState(_start)),
      ]);
    }
    return SizedBox(height: 80, child: WebViewWidget(key: ValueKey(_web), controller: _web!));
  }
}
