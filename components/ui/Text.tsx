import { Text as RNText, TextProps as RNTextProps } from "react-native";
import { typographyVariants, TypographyVariant } from "@/constants/typography";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/utils/cn";

export interface TextProps extends RNTextProps {
  variant?: TypographyVariant;
  className?: string;
}

export function Text({
  variant = "body-md",
  className,
  style,
  ...props
}: TextProps) {
  const { colors } = useTheme();
  const config = typographyVariants[variant];

  return (
    <RNText
      className={cn(config.className, className)}
      style={[{ fontFamily: config.fontFamily, color: colors.text }, style]}
      {...props}
    />
  );
}
