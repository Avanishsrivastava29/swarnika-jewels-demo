import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';

import { colors } from '@/config/theme';

export type TabIconName = 'home' | 'stores' | 'care' | 'profile';

/**
 * Line icons for the bottom tabs, drawn for this app: black outlines with crimson details.
 * The selected tab is drawn in crimson with a gold detail.
 */
export function TabIcon({ name, active, size = 30 }: { name: TabIconName; active: boolean; size?: number }) {
  const line = active ? colors.primary : colors.ink;
  const accent = active ? colors.accent : colors.primary;
  const fill = active ? colors.primarySoft : 'none';
  const common = { stroke: line, strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      {name === 'home' ? (
        <>
          <Path d="M4 15.5 L15 6 L26 15.5" fill="none" {...common} />
          <Path d="M7 13.5 V26 H19" fill={fill} {...common} />
          <Path d="M23 15 V18" fill="none" {...common} />
          <Circle cx="23.5" cy="23.5" r="5.5" fill={accent} stroke={line} strokeWidth={1.4} />
          <SvgText x="23.5" y="26.3" fontSize="7.5" fontWeight="bold" fill="#FFFFFF" textAnchor="middle">
            ₹
          </SvgText>
        </>
      ) : null}
      {name === 'stores' ? (
        <>
          <Path d="M4 8 L11 5.5 L18 8 L26 5.5 V24 L18 26.5 L11 24 L4 26.5 Z" fill={fill} {...common} />
          <Path d="M11 5.5 V24 M18 8 V26.5" fill="none" {...common} strokeWidth={1.2} />
          <Path
            d="M6.5 18 C9 15 12 20 15 16 S20 13 23.5 15"
            fill="none"
            stroke={accent}
            strokeWidth={1.4}
            strokeLinecap="round"
          />
          <Path
            d="M21.5 16.8 C21.5 14.3 25.5 14.3 25.5 16.8 C25.5 18.6 23.5 20.8 23.5 20.8 C23.5 20.8 21.5 18.6 21.5 16.8 Z"
            fill={accent}
            stroke={line}
            strokeWidth={1.1}
          />
        </>
      ) : null}
      {name === 'care' ? (
        <>
          <Circle cx="10" cy="17" r="3" fill={fill} {...common} />
          <Path d="M4.5 27 C4.5 23 7 21.5 10 21.5 C13 21.5 15.5 23 15.5 27" fill="none" {...common} />
          <Circle cx="20" cy="17" r="3" fill={fill} {...common} />
          <Path d="M15 27 C15 23 17 21.5 20 21.5 C23 21.5 25.5 23 25.5 27" fill="none" {...common} />
          <Rect x="15.5" y="4" width="12" height="8" rx="2" fill="#FFFFFF" {...common} />
          <Path d="M18 12 L17 14.5 L20.5 12" fill="#FFFFFF" {...common} />
          <Circle cx="19" cy="8" r="0.9" fill={accent} />
          <Circle cx="21.5" cy="8" r="0.9" fill={accent} />
          <Circle cx="24" cy="8" r="0.9" fill={accent} />
          <Rect x="4" y="6" width="9" height="6" rx="1.8" fill={accent} stroke={line} strokeWidth={1.2} />
        </>
      ) : null}
      {name === 'profile' ? (
        <>
          <Circle cx="15" cy="15" r="11" fill={fill} {...common} />
          <Circle cx="15" cy="12.5" r="3.8" fill="none" {...common} />
          <Path d="M8.2 23.5 C9.5 20 12 18.7 15 18.7 C18 18.7 20.5 20 21.8 23.5" fill="none" {...common} />
          <Circle cx="24.5" cy="24.5" r="4.5" fill="#FFFFFF" stroke={accent} strokeWidth={1.5} />
          <Path d="M24.5 22.4 V26.6 M22.4 24.5 H26.6" stroke={accent} strokeWidth={1.5} strokeLinecap="round" />
        </>
      ) : null}
    </Svg>
  );
}
