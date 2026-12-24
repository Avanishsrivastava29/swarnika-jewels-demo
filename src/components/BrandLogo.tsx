import { SvgXml } from 'react-native-svg';

import { brand } from '@/config/brand';
import { colors } from '@/config/theme';

/**
 * Renders the logo defined in src/config/brand.ts.
 * Use `onDark` on maroon backgrounds to swap the disc to ivory.
 */
export function BrandLogo({ size = 48, onDark = false }: { size?: number; onDark?: boolean }) {
  const xml = onDark ? brand.logoSvg(colors.background, colors.primary) : brand.logoSvg(colors.primary, colors.accent);
  return <SvgXml xml={xml} width={size} height={size} accessibilityLabel={`${brand.name} logo`} />;
}
