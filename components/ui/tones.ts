export type Tone = "red" | "orange" | "amber" | "green" | "pink" | "violet" | "brand" | "gray";

export const toneClasses: Record<Tone, { bg: string; fg: string; solid: string; text: string }> = {
  red: {
    bg: "bg-red-100 dark:bg-red-900/40",
    fg: "text-red-800 dark:text-red-200",
    solid: "bg-red-600 dark:bg-red-500",
    text: "text-red-600 dark:text-red-400",
  },
  orange: {
    bg: "bg-orange-100 dark:bg-orange-900/40",
    fg: "text-orange-800 dark:text-orange-200",
    solid: "bg-orange-500",
    text: "text-orange-600 dark:text-orange-400",
  },
  amber: {
    bg: "bg-amber-100 dark:bg-amber-900/40",
    fg: "text-amber-800 dark:text-amber-200",
    solid: "bg-amber-500",
    text: "text-amber-600 dark:text-amber-400",
  },
  green: {
    bg: "bg-emerald-100 dark:bg-emerald-900/40",
    fg: "text-emerald-800 dark:text-emerald-200",
    solid: "bg-emerald-600 dark:bg-emerald-500",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  pink: {
    bg: "bg-pink-100 dark:bg-pink-900/40",
    fg: "text-pink-800 dark:text-pink-200",
    solid: "bg-pink-600 dark:bg-pink-500",
    text: "text-pink-600 dark:text-pink-400",
  },
  violet: {
    bg: "bg-violet-100 dark:bg-violet-900/40",
    fg: "text-violet-800 dark:text-violet-200",
    solid: "bg-violet-600 dark:bg-violet-500",
    text: "text-violet-600 dark:text-violet-400",
  },
  brand: {
    bg: "bg-brand-100 dark:bg-brand-900/40",
    fg: "text-brand-800 dark:text-brand-200",
    solid: "bg-brand-600",
    text: "text-brand-600 dark:text-brand-300",
  },
  gray: {
    bg: "bg-gray-200 dark:bg-gray-800",
    fg: "text-gray-700 dark:text-gray-300",
    solid: "bg-gray-500",
    text: "text-gray-500 dark:text-gray-400",
  },
};
