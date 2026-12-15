/// Build-time configuration, passed with `--dart-define-from-file=config/env.json`
/// (see config/env.example.json and the README).
abstract final class Config {
  static const supabaseUrl = String.fromEnvironment('SUPABASE_URL');
  static const supabaseKey = String.fromEnvironment('SUPABASE_PUBLISHABLE_KEY');

  /// Deep link used by auth emails (magic link, password reset, confirmation).
  /// Must be listed in Supabase → Authentication → URL Configuration.
  static const authRedirect = String.fromEnvironment('AUTH_REDIRECT', defaultValue: 'seeu://auth-callback');

  /// The SeeU website (no trailing slash): shared links are https links to it
  /// (`https://<site>/@andrea`, `https://<site>/j/<token>`). The site shows the
  /// page, then opens the app with the same path on `seeu://app` (or the stores).
  /// Currently https://see-u-web-site.vercel.app. If it changes: WEBSITE_URL in config/env.json, and the
  /// same host in android/gradle.properties (seeu.linkHost) and Xcode
  /// (Associated Domains). See docs/WEBSITE.md.
  static const websiteUrl = String.fromEnvironment('WEBSITE_URL', defaultValue: 'https://see-u-web-site.vercel.app');

  /// Link sent to people who don't have the app yet.
  static const appDownloadUrl = String.fromEnvironment('APP_DOWNLOAD_URL', defaultValue: 'https://see-u-web-site.vercel.app');

  /// Cloudflare Turnstile site key (public). Empty: no captcha. Set it BEFORE
  /// switching the captcha on in Supabase, or nobody can sign in. See docs/SECURITE.md.
  static const turnstileSiteKey = String.fromEnvironment('TURNSTILE_SITE_KEY');

  static bool get isConfigured => supabaseUrl.isNotEmpty && supabaseKey.isNotEmpty;
}
