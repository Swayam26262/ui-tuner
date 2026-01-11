export function generateCssTokens(input: {
  styleChoice: string;
  colors: { background: string; foreground: string; primary: string; secondary: string };
}) {
  const { colors } = input;

  const css = `:root{--ui-bg:${colors.background};--ui-fg:${colors.foreground};--ui-primary:${colors.primary};--ui-secondary:${colors.secondary};}`;

  const tokens = {
    colors: {
      background: colors.background,
      foreground: colors.foreground,
      primary: colors.primary,
      secondary: colors.secondary,
    },
  };

  const tailwind = `bg-[var(--ui-bg)] text-[var(--ui-fg)]`;

  return { css, tokens, tailwind };
}
