/**
 * Typography scale for consistent text hierarchy across the app.
 * Font family: Inter (loaded via expo-font in root layout).
 */

export const typography = {
  fontFamily: {
    regular: "Inter-Regular",
    medium: "Inter-Medium",
    semibold: "Inter-SemiBold",
    bold: "Inter-Bold",
  },
  fontSize: {
    displayLg: 32,
    displayMd: 28,
    headingLg: 24,
    headingMd: 20,
    headingSm: 18,
    bodyLg: 16,
    bodyMd: 14,
    bodySm: 12,
    labelMd: 14,
    labelSm: 12,
  },
  lineHeight: {
    displayLg: 40,
    displayMd: 36,
    headingLg: 32,
    headingMd: 28,
    headingSm: 24,
    bodyLg: 24,
    bodyMd: 20,
    bodySm: 16,
    labelMd: 20,
    labelSm: 16,
  },
} as const;

export type TypographyVariant =
  | "display-lg"
  | "display-md"
  | "heading-lg"
  | "heading-md"
  | "heading-sm"
  | "body-lg"
  | "body-md"
  | "body-sm"
  | "label-md"
  | "label-sm";

export const typographyVariants: Record<
  TypographyVariant,
  { className: string; fontFamily: string }
> = {
  "display-lg": {
    className: "text-display-lg text-neutral-900",
    fontFamily: typography.fontFamily.bold,
  },
  "display-md": {
    className: "text-display-md text-neutral-900",
    fontFamily: typography.fontFamily.bold,
  },
  "heading-lg": {
    className: "text-heading-lg text-neutral-900",
    fontFamily: typography.fontFamily.semibold,
  },
  "heading-md": {
    className: "text-heading-md text-neutral-900",
    fontFamily: typography.fontFamily.semibold,
  },
  "heading-sm": {
    className: "text-heading-sm text-neutral-900",
    fontFamily: typography.fontFamily.semibold,
  },
  "body-lg": {
    className: "text-body-lg text-neutral-700",
    fontFamily: typography.fontFamily.regular,
  },
  "body-md": {
    className: "text-body-md text-neutral-600",
    fontFamily: typography.fontFamily.regular,
  },
  "body-sm": {
    className: "text-body-sm text-neutral-500",
    fontFamily: typography.fontFamily.regular,
  },
  "label-md": {
    className: "text-label-md text-neutral-700",
    fontFamily: typography.fontFamily.medium,
  },
  "label-sm": {
    className: "text-label-sm text-neutral-500",
    fontFamily: typography.fontFamily.medium,
  },
};
