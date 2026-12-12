import 'package:flutter/material.dart';

/// Color palettes to try out. Pick one in `active_palette.dart`.
///
/// Each palette has:
/// - a brand scale `s50`..`s900` (600 = main color: buttons, links, selected
///   items; 50/100 = soft backgrounds; 300 = brand text in dark mode),
/// - `soft`: brand 900 at 40% opacity (dark-mode tints),
/// - a matching gray scale `g50`..`g900`, `night` (dark-mode background) and
///   `line70`/`line80` (light-mode borders).
///
/// Every main color (600) keeps a contrast of at least 4.5:1 with white, so
/// white text on buttons and colored links stay readable.

// ── Gray scales ─────────────────────────────────────────────────────────

/// Cool gray (the original).
abstract final class Gray {
  static const g50 = Color(0xFFF9FAFB);
  static const g100 = Color(0xFFF3F4F6);
  static const g200 = Color(0xFFE5E7EB);
  static const g300 = Color(0xFFD1D5DB);
  static const g400 = Color(0xFF9CA3AF);
  static const g500 = Color(0xFF6B7280);
  static const g600 = Color(0xFF4B5563);
  static const g700 = Color(0xFF374151);
  static const g800 = Color(0xFF1F2937);
  static const g900 = Color(0xFF111827);
  static const night = Color(0xFF0B0B0F);
  static const line70 = Color(0xB3E5E7EB); // g200 at 70%
  static const line80 = Color(0xCCE5E7EB); // g200 at 80%
}

/// Blue-tinted gray, goes with blues and greens.
abstract final class Slate {
  static const g50 = Color(0xFFF8FAFC);
  static const g100 = Color(0xFFF1F5F9);
  static const g200 = Color(0xFFE2E8F0);
  static const g300 = Color(0xFFCBD5E1);
  static const g400 = Color(0xFF94A3B8);
  static const g500 = Color(0xFF64748B);
  static const g600 = Color(0xFF475569);
  static const g700 = Color(0xFF334155);
  static const g800 = Color(0xFF1E293B);
  static const g900 = Color(0xFF0F172A);
  static const night = Color(0xFF0A0F1C);
  static const line70 = Color(0xB3E2E8F0); // g200 at 70%
  static const line80 = Color(0xCCE2E8F0); // g200 at 80%
}

/// Pure neutral gray, goes with purples and pinks.
abstract final class Zinc {
  static const g50 = Color(0xFFFAFAFA);
  static const g100 = Color(0xFFF4F4F5);
  static const g200 = Color(0xFFE4E4E7);
  static const g300 = Color(0xFFD4D4D8);
  static const g400 = Color(0xFFA1A1AA);
  static const g500 = Color(0xFF71717A);
  static const g600 = Color(0xFF52525B);
  static const g700 = Color(0xFF3F3F46);
  static const g800 = Color(0xFF27272A);
  static const g900 = Color(0xFF18181B);
  static const night = Color(0xFF09090B);
  static const line70 = Color(0xB3E4E4E7); // g200 at 70%
  static const line80 = Color(0xCCE4E4E7); // g200 at 80%
}

/// Warm gray, goes with oranges and reds.
abstract final class Stone {
  static const g50 = Color(0xFFFAFAF9);
  static const g100 = Color(0xFFF5F5F4);
  static const g200 = Color(0xFFE7E5E4);
  static const g300 = Color(0xFFD6D3D1);
  static const g400 = Color(0xFFA8A29E);
  static const g500 = Color(0xFF78716C);
  static const g600 = Color(0xFF57534E);
  static const g700 = Color(0xFF44403C);
  static const g800 = Color(0xFF292524);
  static const g900 = Color(0xFF1C1917);
  static const night = Color(0xFF0C0A09);
  static const line70 = Color(0xB3E7E5E4); // g200 at 70%
  static const line80 = Color(0xCCE7E5E4); // g200 at 80%
}

/// Creamy warm gray, makes earthy colors feel cozy.
abstract final class Linen {
  static const g50 = Color(0xFFFCF9F4);
  static const g100 = Color(0xFFF7F2EC);
  static const g200 = Color(0xFFE9E3DB);
  static const g300 = Color(0xFFD8D1C7);
  static const g400 = Color(0xFFA8A196);
  static const g500 = Color(0xFF787167);
  static const g600 = Color(0xFF59534A);
  static const g700 = Color(0xFF454039);
  static const g800 = Color(0xFF2C2823);
  static const g900 = Color(0xFF1F1C18);
  static const night = Color(0xFF110F0C);
  static const line70 = Color(0xB3E9E3DB); // g200 at 70%
  static const line80 = Color(0xCCE9E3DB); // g200 at 80%
}

/// Soft rosy gray, cozy with pinks, reds and purples.
abstract final class Taupe {
  static const g50 = Color(0xFFFDF8F6);
  static const g100 = Color(0xFFF9F1EF);
  static const g200 = Color(0xFFECE1DE);
  static const g300 = Color(0xFFDCCFCB);
  static const g400 = Color(0xFFAC9F9B);
  static const g500 = Color(0xFF7C6F6B);
  static const g600 = Color(0xFF5C514E);
  static const g700 = Color(0xFF473F3C);
  static const g800 = Color(0xFF2E2725);
  static const g900 = Color(0xFF201B1A);
  static const night = Color(0xFF110E0D);
  static const line70 = Color(0xB3ECE1DE); // g200 at 70%
  static const line80 = Color(0xCCECE1DE); // g200 at 80%
}

// ── Palettes ────────────────────────────────────────────────────────────

/// The original SeeU indigo.
abstract final class Indigo {
  static const s50 = Color(0xFFEEF2FF);
  static const s100 = Color(0xFFE0E7FF);
  static const s200 = Color(0xFFC7D2FE);
  static const s300 = Color(0xFFA5B4FC);
  static const s400 = Color(0xFF818CF8);
  static const s500 = Color(0xFF6366F1);
  static const s600 = Color(0xFF4F46E5);
  static const s700 = Color(0xFF4338CA);
  static const s800 = Color(0xFF3730A3);
  static const s900 = Color(0xFF312E81);
  static const soft = Color(0x66312E81);

  static const g50 = Gray.g50;
  static const g100 = Gray.g100;
  static const g200 = Gray.g200;
  static const g300 = Gray.g300;
  static const g400 = Gray.g400;
  static const g500 = Gray.g500;
  static const g600 = Gray.g600;
  static const g700 = Gray.g700;
  static const g800 = Gray.g800;
  static const g900 = Gray.g900;
  static const night = Gray.night;
  static const line70 = Gray.line70;
  static const line80 = Gray.line80;
}

/// Bold royal blue on cool slate grays.
abstract final class Electric {
  static const s50 = Color(0xFFEEF3FF);
  static const s100 = Color(0xFFDFE7FF);
  static const s200 = Color(0xFFC3D3FF);
  static const s300 = Color(0xFF9BB4FF);
  static const s400 = Color(0xFF6A8BFF);
  static const s500 = Color(0xFF4466FB);
  static const s600 = Color(0xFF2747F5);
  static const s700 = Color(0xFF1F38D4);
  static const s800 = Color(0xFF1F32AA);
  static const s900 = Color(0xFF1E2F85);
  static const soft = Color(0x661E2F85);

  static const g50 = Slate.g50;
  static const g100 = Slate.g100;
  static const g200 = Slate.g200;
  static const g300 = Slate.g300;
  static const g400 = Slate.g400;
  static const g500 = Slate.g500;
  static const g600 = Slate.g600;
  static const g700 = Slate.g700;
  static const g800 = Slate.g800;
  static const g900 = Slate.g900;
  static const night = Slate.night;
  static const line70 = Slate.line70;
  static const line80 = Slate.line80;
}

/// Fresh green on cool slate grays.
abstract final class Mint {
  static const s50 = Color(0xFFECFDF6);
  static const s100 = Color(0xFFD0FAEA);
  static const s200 = Color(0xFFA3F2D6);
  static const s300 = Color(0xFF67E3BD);
  static const s400 = Color(0xFF2ECBA0);
  static const s500 = Color(0xFF0E9F7E);
  static const s600 = Color(0xFF08826A);
  static const s700 = Color(0xFF0A6A57);
  static const s800 = Color(0xFF0C5547);
  static const s900 = Color(0xFF0C463C);
  static const soft = Color(0x660C463C);

  static const g50 = Slate.g50;
  static const g100 = Slate.g100;
  static const g200 = Slate.g200;
  static const g300 = Slate.g300;
  static const g400 = Slate.g400;
  static const g500 = Slate.g500;
  static const g600 = Slate.g600;
  static const g700 = Slate.g700;
  static const g800 = Slate.g800;
  static const g900 = Slate.g900;
  static const night = Slate.night;
  static const line70 = Slate.line70;
  static const line80 = Slate.line80;
}

/// Warm peach-red on warm stone grays.
abstract final class Coral {
  static const s50 = Color(0xFFFFF4F1);
  static const s100 = Color(0xFFFFE5DE);
  static const s200 = Color(0xFFFFCBBE);
  static const s300 = Color(0xFFFFA592);
  static const s400 = Color(0xFFFF785F);
  static const s500 = Color(0xFFF25536);
  static const s600 = Color(0xFFD43D25);
  static const s700 = Color(0xFFB0301D);
  static const s800 = Color(0xFF8F2B1D);
  static const s900 = Color(0xFF75281D);
  static const soft = Color(0x6675281D);

  static const g50 = Stone.g50;
  static const g100 = Stone.g100;
  static const g200 = Stone.g200;
  static const g300 = Stone.g300;
  static const g400 = Stone.g400;
  static const g500 = Stone.g500;
  static const g600 = Stone.g600;
  static const g700 = Stone.g700;
  static const g800 = Stone.g800;
  static const g900 = Stone.g900;
  static const night = Stone.night;
  static const line70 = Stone.line70;
  static const line80 = Stone.line80;
}

/// Playful violet on neutral zinc grays.
abstract final class Grape {
  static const s50 = Color(0xFFF5F3FF);
  static const s100 = Color(0xFFEDE9FE);
  static const s200 = Color(0xFFDDD6FE);
  static const s300 = Color(0xFFC4B5FD);
  static const s400 = Color(0xFFA78BFA);
  static const s500 = Color(0xFF8B5CF6);
  static const s600 = Color(0xFF7C3AED);
  static const s700 = Color(0xFF6D28D9);
  static const s800 = Color(0xFF5B21B6);
  static const s900 = Color(0xFF4C1D95);
  static const soft = Color(0x664C1D95);

  static const g50 = Zinc.g50;
  static const g100 = Zinc.g100;
  static const g200 = Zinc.g200;
  static const g300 = Zinc.g300;
  static const g400 = Zinc.g400;
  static const g500 = Zinc.g500;
  static const g600 = Zinc.g600;
  static const g700 = Zinc.g700;
  static const g800 = Zinc.g800;
  static const g900 = Zinc.g900;
  static const night = Zinc.night;
  static const line70 = Zinc.line70;
  static const line80 = Zinc.line80;
}

/// Bold pink on neutral zinc grays.
abstract final class Bubblegum {
  static const s50 = Color(0xFFFFF0F7);
  static const s100 = Color(0xFFFFE2F0);
  static const s200 = Color(0xFFFFC6E2);
  static const s300 = Color(0xFFFF9BCB);
  static const s400 = Color(0xFFFA65AC);
  static const s500 = Color(0xFFEE3C8E);
  static const s600 = Color(0xFFD0246F);
  static const s700 = Color(0xFFAE1B5C);
  static const s800 = Color(0xFF8F1A4D);
  static const s900 = Color(0xFF771A44);
  static const soft = Color(0x66771A44);

  static const g50 = Zinc.g50;
  static const g100 = Zinc.g100;
  static const g200 = Zinc.g200;
  static const g300 = Zinc.g300;
  static const g400 = Zinc.g400;
  static const g500 = Zinc.g500;
  static const g600 = Zinc.g600;
  static const g700 = Zinc.g700;
  static const g800 = Zinc.g800;
  static const g900 = Zinc.g900;
  static const night = Zinc.night;
  static const line70 = Zinc.line70;
  static const line80 = Zinc.line80;
}

/// Ocean blue on cool slate grays.
abstract final class Lagoon {
  static const s50 = Color(0xFFEFF9FF);
  static const s100 = Color(0xFFDDF2FE);
  static const s200 = Color(0xFFB6E5FC);
  static const s300 = Color(0xFF7DD3FC);
  static const s400 = Color(0xFF38BCF5);
  static const s500 = Color(0xFF0EA0E0);
  static const s600 = Color(0xFF0A78B8);
  static const s700 = Color(0xFF0B6396);
  static const s800 = Color(0xFF0F527A);
  static const s900 = Color(0xFF124566);
  static const soft = Color(0x66124566);

  static const g50 = Slate.g50;
  static const g100 = Slate.g100;
  static const g200 = Slate.g200;
  static const g300 = Slate.g300;
  static const g400 = Slate.g400;
  static const g500 = Slate.g500;
  static const g600 = Slate.g600;
  static const g700 = Slate.g700;
  static const g800 = Slate.g800;
  static const g900 = Slate.g900;
  static const night = Slate.night;
  static const line70 = Slate.line70;
  static const line80 = Slate.line80;
}

// ── More palettes ───────────────────────────────────────────────────────

/// Juicy orange on warm stone grays.
abstract final class Tangerine {
  static const s50 = Color(0xFFFFF5EC);
  static const s100 = Color(0xFFFFE8D1);
  static const s200 = Color(0xFFFFCDA0);
  static const s300 = Color(0xFFFFAD6B);
  static const s400 = Color(0xFFFF8A33);
  static const s500 = Color(0xFFF56E0F);
  static const s600 = Color(0xFFBD4F0A);
  static const s700 = Color(0xFF9C3F0A);
  static const s800 = Color(0xFF7D350E);
  static const s900 = Color(0xFF66300F);
  static const soft = Color(0x6666300F);

  static const g50 = Stone.g50;
  static const g100 = Stone.g100;
  static const g200 = Stone.g200;
  static const g300 = Stone.g300;
  static const g400 = Stone.g400;
  static const g500 = Stone.g500;
  static const g600 = Stone.g600;
  static const g700 = Stone.g700;
  static const g800 = Stone.g800;
  static const g900 = Stone.g900;
  static const night = Stone.night;
  static const line70 = Stone.line70;
  static const line80 = Stone.line80;
}

/// Golden amber on warm stone grays.
abstract final class Honey {
  static const s50 = Color(0xFFFFFBEB);
  static const s100 = Color(0xFFFEF3C7);
  static const s200 = Color(0xFFFDE68A);
  static const s300 = Color(0xFFFCD34D);
  static const s400 = Color(0xFFFBBF24);
  static const s500 = Color(0xFFF59E0B);
  static const s600 = Color(0xFFB45309);
  static const s700 = Color(0xFF963F0B);
  static const s800 = Color(0xFF7A350F);
  static const s900 = Color(0xFF6B3410);
  static const soft = Color(0x666B3410);

  static const g50 = Stone.g50;
  static const g100 = Stone.g100;
  static const g200 = Stone.g200;
  static const g300 = Stone.g300;
  static const g400 = Stone.g400;
  static const g500 = Stone.g500;
  static const g600 = Stone.g600;
  static const g700 = Stone.g700;
  static const g800 = Stone.g800;
  static const g900 = Stone.g900;
  static const night = Stone.night;
  static const line70 = Stone.line70;
  static const line80 = Stone.line80;
}

/// Lime green on neutral zinc grays.
abstract final class Matcha {
  static const s50 = Color(0xFFF7FEE7);
  static const s100 = Color(0xFFECFCCB);
  static const s200 = Color(0xFFD9F99D);
  static const s300 = Color(0xFFBEF264);
  static const s400 = Color(0xFFA3E635);
  static const s500 = Color(0xFF84CC16);
  static const s600 = Color(0xFF4D7C0F);
  static const s700 = Color(0xFF3F6212);
  static const s800 = Color(0xFF365314);
  static const s900 = Color(0xFF2E4A12);
  static const soft = Color(0x662E4A12);

  static const g50 = Zinc.g50;
  static const g100 = Zinc.g100;
  static const g200 = Zinc.g200;
  static const g300 = Zinc.g300;
  static const g400 = Zinc.g400;
  static const g500 = Zinc.g500;
  static const g600 = Zinc.g600;
  static const g700 = Zinc.g700;
  static const g800 = Zinc.g800;
  static const g900 = Zinc.g900;
  static const night = Zinc.night;
  static const line70 = Zinc.line70;
  static const line80 = Zinc.line80;
}

/// Teal on cool slate grays.
abstract final class Aqua {
  static const s50 = Color(0xFFF0FDFA);
  static const s100 = Color(0xFFCCFBF1);
  static const s200 = Color(0xFF99F6E4);
  static const s300 = Color(0xFF5EEAD4);
  static const s400 = Color(0xFF2DD4BF);
  static const s500 = Color(0xFF14B8A6);
  static const s600 = Color(0xFF0F7A70);
  static const s700 = Color(0xFF0F665F);
  static const s800 = Color(0xFF115E59);
  static const s900 = Color(0xFF134E4A);
  static const soft = Color(0x66134E4A);

  static const g50 = Slate.g50;
  static const g100 = Slate.g100;
  static const g200 = Slate.g200;
  static const g300 = Slate.g300;
  static const g400 = Slate.g400;
  static const g500 = Slate.g500;
  static const g600 = Slate.g600;
  static const g700 = Slate.g700;
  static const g800 = Slate.g800;
  static const g900 = Slate.g900;
  static const night = Slate.night;
  static const line70 = Slate.line70;
  static const line80 = Slate.line80;
}

/// Clean red on neutral zinc grays.
abstract final class Cherry {
  static const s50 = Color(0xFFFFF1F2);
  static const s100 = Color(0xFFFFE1E3);
  static const s200 = Color(0xFFFFC7CB);
  static const s300 = Color(0xFFFF9CA3);
  static const s400 = Color(0xFFFB6470);
  static const s500 = Color(0xFFF23847);
  static const s600 = Color(0xFFD11A2D);
  static const s700 = Color(0xFFB01325);
  static const s800 = Color(0xFF911424);
  static const s900 = Color(0xFF7A1623);
  static const soft = Color(0x667A1623);

  static const g50 = Zinc.g50;
  static const g100 = Zinc.g100;
  static const g200 = Zinc.g200;
  static const g300 = Zinc.g300;
  static const g400 = Zinc.g400;
  static const g500 = Zinc.g500;
  static const g600 = Zinc.g600;
  static const g700 = Zinc.g700;
  static const g800 = Zinc.g800;
  static const g900 = Zinc.g900;
  static const night = Zinc.night;
  static const line70 = Zinc.line70;
  static const line80 = Zinc.line80;
}

/// Electric magenta on neutral zinc grays.
abstract final class Fuchsia {
  static const s50 = Color(0xFFFDF4FF);
  static const s100 = Color(0xFFFAE8FF);
  static const s200 = Color(0xFFF5D0FE);
  static const s300 = Color(0xFFF0ABFC);
  static const s400 = Color(0xFFE879F9);
  static const s500 = Color(0xFFD946EF);
  static const s600 = Color(0xFFA21CAF);
  static const s700 = Color(0xFF86198F);
  static const s800 = Color(0xFF701A75);
  static const s900 = Color(0xFF5B175F);
  static const soft = Color(0x665B175F);

  static const g50 = Zinc.g50;
  static const g100 = Zinc.g100;
  static const g200 = Zinc.g200;
  static const g300 = Zinc.g300;
  static const g400 = Zinc.g400;
  static const g500 = Zinc.g500;
  static const g600 = Zinc.g600;
  static const g700 = Zinc.g700;
  static const g800 = Zinc.g800;
  static const g900 = Zinc.g900;
  static const night = Zinc.night;
  static const line70 = Zinc.line70;
  static const line80 = Zinc.line80;
}

/// Coffee brown on warm stone grays.
abstract final class Mocha {
  static const s50 = Color(0xFFFBF7F4);
  static const s100 = Color(0xFFF5ECE4);
  static const s200 = Color(0xFFEAD7C7);
  static const s300 = Color(0xFFD9B9A0);
  static const s400 = Color(0xFFC29373);
  static const s500 = Color(0xFFA87553);
  static const s600 = Color(0xFF8A5A3B);
  static const s700 = Color(0xFF704830);
  static const s800 = Color(0xFF5A3A28);
  static const s900 = Color(0xFF4A3022);
  static const soft = Color(0x664A3022);

  static const g50 = Stone.g50;
  static const g100 = Stone.g100;
  static const g200 = Stone.g200;
  static const g300 = Stone.g300;
  static const g400 = Stone.g400;
  static const g500 = Stone.g500;
  static const g600 = Stone.g600;
  static const g700 = Stone.g700;
  static const g800 = Stone.g800;
  static const g900 = Stone.g900;
  static const night = Stone.night;
  static const line70 = Stone.line70;
  static const line80 = Stone.line80;
}

// ── Cozy palettes ───────────────────────────────────────────────────────
// Softer, earthier colors on creamy warm grays, with a warm dark mode too.

/// Sun-baked clay on creamy linen grays.
abstract final class Terracotta {
  static const s50 = Color(0xFFFFF5F0);
  static const s100 = Color(0xFFFFEADF);
  static const s200 = Color(0xFFFFD3BF);
  static const s300 = Color(0xFFFBB699);
  static const s400 = Color(0xFFEA9371);
  static const s500 = Color(0xFFD27250);
  static const s600 = Color(0xFFB25838);
  static const s700 = Color(0xFF964429);
  static const s800 = Color(0xFF7E3722);
  static const s900 = Color(0xFF6A2D1C);
  static const soft = Color(0x666A2D1C);

  static const g50 = Linen.g50;
  static const g100 = Linen.g100;
  static const g200 = Linen.g200;
  static const g300 = Linen.g300;
  static const g400 = Linen.g400;
  static const g500 = Linen.g500;
  static const g600 = Linen.g600;
  static const g700 = Linen.g700;
  static const g800 = Linen.g800;
  static const g900 = Linen.g900;
  static const night = Linen.night;
  static const line70 = Linen.line70;
  static const line80 = Linen.line80;
}

/// Golden ochre on creamy linen grays.
abstract final class Mustard {
  static const s50 = Color(0xFFFCF7ED);
  static const s100 = Color(0xFFF8EDD8);
  static const s200 = Color(0xFFF1DBB5);
  static const s300 = Color(0xFFE5C48B);
  static const s400 = Color(0xFFD1A45B);
  static const s500 = Color(0xFFBA852E);
  static const s600 = Color(0xFF986804);
  static const s700 = Color(0xFF7F5300);
  static const s800 = Color(0xFF6A4300);
  static const s900 = Color(0xFF5A3600);
  static const soft = Color(0x665A3600);

  static const g50 = Linen.g50;
  static const g100 = Linen.g100;
  static const g200 = Linen.g200;
  static const g300 = Linen.g300;
  static const g400 = Linen.g400;
  static const g500 = Linen.g500;
  static const g600 = Linen.g600;
  static const g700 = Linen.g700;
  static const g800 = Linen.g800;
  static const g900 = Linen.g900;
  static const night = Linen.night;
  static const line70 = Linen.line70;
  static const line80 = Linen.line80;
}

/// Earthy olive green on creamy linen grays.
abstract final class Olive {
  static const s50 = Color(0xFFF7F8F0);
  static const s100 = Color(0xFFEEF1DE);
  static const s200 = Color(0xFFDDE2C0);
  static const s300 = Color(0xFFC8CF9B);
  static const s400 = Color(0xFFABB372);
  static const s500 = Color(0xFF90974D);
  static const s600 = Color(0xFF6F752E);
  static const s700 = Color(0xFF5B5F1B);
  static const s800 = Color(0xFF4C4D11);
  static const s900 = Color(0xFF403F0B);
  static const soft = Color(0x66403F0B);

  static const g50 = Linen.g50;
  static const g100 = Linen.g100;
  static const g200 = Linen.g200;
  static const g300 = Linen.g300;
  static const g400 = Linen.g400;
  static const g500 = Linen.g500;
  static const g600 = Linen.g600;
  static const g700 = Linen.g700;
  static const g800 = Linen.g800;
  static const g900 = Linen.g900;
  static const night = Linen.night;
  static const line70 = Linen.line70;
  static const line80 = Linen.line80;
}

/// Soft herb green on creamy linen grays.
abstract final class Sage {
  static const s50 = Color(0xFFF4F9F5);
  static const s100 = Color(0xFFE8F1EA);
  static const s200 = Color(0xFFD2E3D6);
  static const s300 = Color(0xFFB7D1BC);
  static const s400 = Color(0xFF95B69D);
  static const s500 = Color(0xFF779B80);
  static const s600 = Color(0xFF587A61);
  static const s700 = Color(0xFF44644E);
  static const s800 = Color(0xFF365340);
  static const s900 = Color(0xFF2B4435);
  static const soft = Color(0x662B4435);

  static const g50 = Linen.g50;
  static const g100 = Linen.g100;
  static const g200 = Linen.g200;
  static const g300 = Linen.g300;
  static const g400 = Linen.g400;
  static const g500 = Linen.g500;
  static const g600 = Linen.g600;
  static const g700 = Linen.g700;
  static const g800 = Linen.g800;
  static const g900 = Linen.g900;
  static const night = Linen.night;
  static const line70 = Linen.line70;
  static const line80 = Linen.line80;
}

/// Deep forest teal on creamy linen grays.
abstract final class Spruce {
  static const s50 = Color(0xFFF2F9F9);
  static const s100 = Color(0xFFE2F2F2);
  static const s200 = Color(0xFFC7E5E6);
  static const s300 = Color(0xFFA6D3D5);
  static const s400 = Color(0xFF7FB8BC);
  static const s500 = Color(0xFF5B9DA2);
  static const s600 = Color(0xFF2D6C71);
  static const s700 = Color(0xFF19565C);
  static const s800 = Color(0xFF0F454A);
  static const s900 = Color(0xFF08373C);
  static const soft = Color(0x6608373C);

  static const g50 = Linen.g50;
  static const g100 = Linen.g100;
  static const g200 = Linen.g200;
  static const g300 = Linen.g300;
  static const g400 = Linen.g400;
  static const g500 = Linen.g500;
  static const g600 = Linen.g600;
  static const g700 = Linen.g700;
  static const g800 = Linen.g800;
  static const g900 = Linen.g900;
  static const night = Linen.night;
  static const line70 = Linen.line70;
  static const line80 = Linen.line80;
}

/// Faded-jeans blue on creamy linen grays.
abstract final class Denim {
  static const s50 = Color(0xFFF2F8FF);
  static const s100 = Color(0xFFE4F0FE);
  static const s200 = Color(0xFFCAE0FB);
  static const s300 = Color(0xFFACCCF3);
  static const s400 = Color(0xFF89AFE0);
  static const s500 = Color(0xFF6A93C9);
  static const s600 = Color(0xFF476D9F);
  static const s700 = Color(0xFF365785);
  static const s800 = Color(0xFF2B466E);
  static const s900 = Color(0xFF23395B);
  static const soft = Color(0x6623395B);

  static const g50 = Linen.g50;
  static const g100 = Linen.g100;
  static const g200 = Linen.g200;
  static const g300 = Linen.g300;
  static const g400 = Linen.g400;
  static const g500 = Linen.g500;
  static const g600 = Linen.g600;
  static const g700 = Linen.g700;
  static const g800 = Linen.g800;
  static const g900 = Linen.g900;
  static const night = Linen.night;
  static const line70 = Linen.line70;
  static const line80 = Linen.line80;
}

/// Dreamy purple on soft taupe grays.
abstract final class Lavender {
  static const s50 = Color(0xFFF8F6FF);
  static const s100 = Color(0xFFF0EBFF);
  static const s200 = Color(0xFFE1D7FF);
  static const s300 = Color(0xFFCDBEFB);
  static const s400 = Color(0xFFB29EEA);
  static const s500 = Color(0xFF9880D4);
  static const s600 = Color(0xFF7962B0);
  static const s700 = Color(0xFF654D94);
  static const s800 = Color(0xFF543F7C);
  static const s900 = Color(0xFF463367);
  static const soft = Color(0x66463367);

  static const g50 = Taupe.g50;
  static const g100 = Taupe.g100;
  static const g200 = Taupe.g200;
  static const g300 = Taupe.g300;
  static const g400 = Taupe.g400;
  static const g500 = Taupe.g500;
  static const g600 = Taupe.g600;
  static const g700 = Taupe.g700;
  static const g800 = Taupe.g800;
  static const g900 = Taupe.g900;
  static const night = Taupe.night;
  static const line70 = Taupe.line70;
  static const line80 = Taupe.line80;
}

/// Deep juicy purple on soft taupe grays.
abstract final class Plum {
  static const s50 = Color(0xFFFDF4FD);
  static const s100 = Color(0xFFFAE8FA);
  static const s200 = Color(0xFFF3D1F2);
  static const s300 = Color(0xFFE9B5E5);
  static const s400 = Color(0xFFCF8DC8);
  static const s500 = Color(0xFFB269A8);
  static const s600 = Color(0xFF813E79);
  static const s700 = Color(0xFF6D3066);
  static const s800 = Color(0xFF5B2655);
  static const s900 = Color(0xFF4C1F47);
  static const soft = Color(0x664C1F47);

  static const g50 = Taupe.g50;
  static const g100 = Taupe.g100;
  static const g200 = Taupe.g200;
  static const g300 = Taupe.g300;
  static const g400 = Taupe.g400;
  static const g500 = Taupe.g500;
  static const g600 = Taupe.g600;
  static const g700 = Taupe.g700;
  static const g800 = Taupe.g800;
  static const g900 = Taupe.g900;
  static const night = Taupe.night;
  static const line70 = Taupe.line70;
  static const line80 = Taupe.line80;
}

/// Dusty pink on soft taupe grays.
abstract final class Rose {
  static const s50 = Color(0xFFFFF4F6);
  static const s100 = Color(0xFFFFE8EC);
  static const s200 = Color(0xFFFBD1D9);
  static const s300 = Color(0xFFF3B6C2);
  static const s400 = Color(0xFFDF94A3);
  static const s500 = Color(0xFFC67587);
  static const s600 = Color(0xFFA75B6D);
  static const s700 = Color(0xFF8D4857);
  static const s800 = Color(0xFF763B46);
  static const s900 = Color(0xFF633039);
  static const soft = Color(0x66633039);

  static const g50 = Taupe.g50;
  static const g100 = Taupe.g100;
  static const g200 = Taupe.g200;
  static const g300 = Taupe.g300;
  static const g400 = Taupe.g400;
  static const g500 = Taupe.g500;
  static const g600 = Taupe.g600;
  static const g700 = Taupe.g700;
  static const g800 = Taupe.g800;
  static const g900 = Taupe.g900;
  static const night = Taupe.night;
  static const line70 = Taupe.line70;
  static const line80 = Taupe.line80;
}

/// Deep wine red on soft taupe grays.
abstract final class Burgundy {
  static const s50 = Color(0xFFFFF4F6);
  static const s100 = Color(0xFFFFE8EA);
  static const s200 = Color(0xFFFFD0D4);
  static const s300 = Color(0xFFFFB1B6);
  static const s400 = Color(0xFFE38288);
  static const s500 = Color(0xFFC1585F);
  static const s600 = Color(0xFF8D2C37);
  static const s700 = Color(0xFF771E28);
  static const s800 = Color(0xFF62151E);
  static const s900 = Color(0xFF521017);
  static const soft = Color(0x66521017);

  static const g50 = Taupe.g50;
  static const g100 = Taupe.g100;
  static const g200 = Taupe.g200;
  static const g300 = Taupe.g300;
  static const g400 = Taupe.g400;
  static const g500 = Taupe.g500;
  static const g600 = Taupe.g600;
  static const g700 = Taupe.g700;
  static const g800 = Taupe.g800;
  static const g900 = Taupe.g900;
  static const night = Taupe.night;
  static const line70 = Taupe.line70;
  static const line80 = Taupe.line80;
}
