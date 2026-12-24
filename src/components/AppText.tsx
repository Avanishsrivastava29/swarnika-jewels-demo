import { Text, type TextProps } from 'react-native';

import { type, type TypeVariant } from '@/config/theme';

type Props = TextProps & {
  variant?: TypeVariant;
  color?: string;
  align?: 'left' | 'center' | 'right';
};

/**
 * Text with the app's type scale. Font scaling is allowed (older customers often
 * enlarge text) but capped so layouts stay intact.
 */
export function AppText({ variant = 'body', color, align, style, maxFontSizeMultiplier = 1.35, ...rest }: Props) {
  return (
    <Text
      {...rest}
      maxFontSizeMultiplier={maxFontSizeMultiplier}
      // `color` and `align` are applied last, so they win over anything in `style`
      style={[type[variant], style, color ? { color } : null, align ? { textAlign: align } : null]}
    />
  );
}
