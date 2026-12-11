import 'package:flutter/material.dart';

/// Brand color scales to try out. Each one has 10 shades, from very light (50)
/// to very dark (900), like the original indigo. Pick the one the app uses in
/// `active_palette.dart`.
///
/// To add an idea: copy a class, rename it, change the colors. Shade 600 is
/// the main color (buttons, links, selected items); 50/100 are soft
/// backgrounds; 300 is used for text in dark mode; 900 for dark-mode tints.
/// `soft` is shade 900 at 40% opacity (alpha 0x66), used behind brand text in
/// dark mode.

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
}

/// Warm orange.
abstract final class Sunset {
  static const s50 = Color(0xFFFFF7ED);
  static const s100 = Color(0xFFFFEDD5);
  static const s200 = Color(0xFFFED7AA);
  static const s300 = Color(0xFFFDBA74);
  static const s400 = Color(0xFFFB923C);
  static const s500 = Color(0xFFF97316);
  static const s600 = Color(0xFFEA580C);
  static const s700 = Color(0xFFC2410C);
  static const s800 = Color(0xFF9A3412);
  static const s900 = Color(0xFF7C2D12);
  static const soft = Color(0x667C2D12);
}

/// Green.
abstract final class Forest {
  static const s50 = Color(0xFFECFDF5);
  static const s100 = Color(0xFFD1FAE5);
  static const s200 = Color(0xFFA7F3D0);
  static const s300 = Color(0xFF6EE7B7);
  static const s400 = Color(0xFF34D399);
  static const s500 = Color(0xFF10B981);
  static const s600 = Color(0xFF059669);
  static const s700 = Color(0xFF047857);
  static const s800 = Color(0xFF065F46);
  static const s900 = Color(0xFF064E3B);
  static const soft = Color(0x66064E3B);
}

/// Sky blue.
abstract final class Ocean {
  static const s50 = Color(0xFFF0F9FF);
  static const s100 = Color(0xFFE0F2FE);
  static const s200 = Color(0xFFBAE6FD);
  static const s300 = Color(0xFF7DD3FC);
  static const s400 = Color(0xFF38BDF8);
  static const s500 = Color(0xFF0EA5E9);
  static const s600 = Color(0xFF0284C7);
  static const s700 = Color(0xFF0369A1);
  static const s800 = Color(0xFF075985);
  static const s900 = Color(0xFF0C4A6E);
  static const soft = Color(0x660C4A6E);
}

/// Pink-red.
abstract final class Berry {
  static const s50 = Color(0xFFFFF1F2);
  static const s100 = Color(0xFFFFE4E6);
  static const s200 = Color(0xFFFECDD3);
  static const s300 = Color(0xFFFDA4AF);
  static const s400 = Color(0xFFFB7185);
  static const s500 = Color(0xFFF43F5E);
  static const s600 = Color(0xFFE11D48);
  static const s700 = Color(0xFFBE123C);
  static const s800 = Color(0xFF9F1239);
  static const s900 = Color(0xFF881337);
  static const soft = Color(0x66881337);
}

/// Purple.
abstract final class Lavender {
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
}

/// Blue-green.
abstract final class Teal {
  static const s50 = Color(0xFFF0FDFA);
  static const s100 = Color(0xFFCCFBF1);
  static const s200 = Color(0xFF99F6E4);
  static const s300 = Color(0xFF5EEAD4);
  static const s400 = Color(0xFF2DD4BF);
  static const s500 = Color(0xFF14B8A6);
  static const s600 = Color(0xFF0D9488);
  static const s700 = Color(0xFF0F766E);
  static const s800 = Color(0xFF115E59);
  static const s900 = Color(0xFF134E4A);
  static const soft = Color(0x66134E4A);
}
