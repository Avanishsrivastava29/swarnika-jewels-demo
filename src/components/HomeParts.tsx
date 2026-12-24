import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { colors, fonts, radius, space } from '@/config/theme';
import type { ProductCategory } from '@/lib/types';
import { getBannerPhoto, getCollectionPhoto } from '@/services/media';

import { AppText } from './AppText';
import { Button } from './Button';
import { Photo } from './Photo';
import { ProductArt } from './ProductArt';
import { Raised } from './Raised';

/** One gold bar seen from the front: a trapezoid with a bright top edge */
function Bar({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Path
        d={`M${x + 3.5} ${y} H${x + 15.5} L${x + 19} ${y + 10} H${x} Z`}
        fill="#F0B429"
        stroke={colors.ink}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path d={`M${x + 5.5} ${y + 3} H${x + 11}`} stroke="#FFF0BD" strokeWidth={1.8} strokeLinecap="round" />
    </>
  );
}

/** Pyramid of six gold bars with sparkles, for the Gold Rate card */
export function GoldBars({ size = 52 }: { size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Bar x={2} y={50} />
      <Bar x={22.5} y={50} />
      <Bar x={43} y={50} />
      <Bar x={12.25} y={39} />
      <Bar x={32.75} y={39} />
      <Bar x={22.5} y={28} />
      <Circle cx="25" cy="16" r="3" fill="none" stroke={colors.primary} strokeWidth={1.8} />
      <Circle cx="47" cy="23" r="3" fill="none" stroke={colors.primary} strokeWidth={1.8} />
      <Path d="M38 9 V16 M34.5 12.5 H41.5" stroke={colors.primary} strokeWidth={1.8} strokeLinecap="round" />
      <Path d="M15 24 V30 M12 27 H18" stroke={colors.primary} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

/** Round collection button with a gradient ring, like a story */
export function StoryCircle({
  category,
  variant,
  label,
  onPress,
  size = 74,
}: {
  category: ProductCategory;
  variant: number;
  label: string;
  onPress: () => void;
  size?: number;
}) {
  const [from, to] = colors.storyRing;
  const r = size / 2;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label} collection`} onPress={onPress} style={styles.story}>
      {({ pressed }) => (
        <>
          <View style={{ width: size, height: size, opacity: pressed ? 0.8 : 1 }}>
            <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id={`ring-${category}`} x1="0" y1="1" x2="1" y2="0">
                  <Stop offset="0" stopColor={from} />
                  <Stop offset="1" stopColor={to} />
                </LinearGradient>
              </Defs>
              <Circle cx={r} cy={r} r={r - 2} stroke={`url(#ring-${category})`} strokeWidth={3} fill={colors.surface} />
            </Svg>
            <View style={[styles.storyInner, { margin: 6, borderRadius: r - 6 }]}>
              <Photo source={getCollectionPhoto(category)} style={StyleSheet.absoluteFill}>
                <ProductArt category={category} variant={variant} size={size - 18} />
              </Photo>
            </View>
          </View>
          <AppText style={styles.storyLabel} numberOfLines={2} align="center">
            {label}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

/**
 * Big "Schemes" banner on Home. The title has the full width of the banner and a size taken
 * from the screen width, so the word is never cut off, whatever the phone or text size.
 */
export function SchemesBanner({ onPress }: { onPress: () => void }) {
  const { width } = useWindowDimensions();
  const titleSize = Math.round(Math.min(54, Math.max(40, width * 0.135)));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Schemes. See our savings plans." onPress={onPress}>
      {({ pressed }) => (
        <Raised background="#4A2416" pressed={pressed} contentStyle={styles.banner}>
          <Photo source={getBannerPhoto('schemes')} style={StyleSheet.absoluteFill} shadeSide="right">
            <View style={styles.bannerArt}>
              <ProductArt category="Necklaces" variant={1} size={112} />
            </View>
          </Photo>
          <AppText
            style={{ fontFamily: fonts.serifSemi, fontSize: titleSize, lineHeight: Math.round(titleSize * 1.12) }}
            color={colors.textOnPrimary}
            align="right"
            maxFontSizeMultiplier={1}
          >
            Schemes
          </AppText>
          <AppText variant="smallStrong" color={colors.accentOnPrimary} align="right" maxFontSizeMultiplier={1.1}>
            Save a little every month
          </AppText>
        </Raised>
      )}
    </Pressable>
  );
}

/** Small centred label with lines either side, e.g. ── Trending ── */
export function DividerLabel({ label }: { label: string }) {
  return (
    <View style={styles.dividerRow}>
      <View style={styles.dividerLine} />
      <AppText variant="label" color={colors.text} style={styles.dividerText}>
        {label}
      </AppText>
      <View style={styles.dividerLine} />
    </View>
  );
}

/** Pinned panel above the tabs on Home for guests: "You are not logged in!  [Login]" */
export function LoginBar({ onLogin }: { onLogin: () => void }) {
  return (
    <View style={styles.loginBar}>
      <View style={styles.shield}>
        <Ionicons name="shield-outline" size={30} color={colors.ink} />
        <View style={styles.shieldMark}>
          <Ionicons name="close" size={11} color={colors.textOnPrimary} />
        </View>
      </View>
      <AppText variant="bodyStrong" style={styles.loginText}>
        You are not logged in!
      </AppText>
      <Button title="Login" onPress={onLogin} small />
    </View>
  );
}

/** Pop-up shown once each time the app opens */
export function LaunchPromo({
  visible,
  eyebrow,
  title,
  body,
  cta,
  onCta,
  onClose,
}: {
  visible: boolean;
  eyebrow: string;
  title: string;
  body: string;
  cta: string;
  onCta: () => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.promoBackdrop}>
        <SafeAreaView style={styles.promo} edges={['top', 'bottom']}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={onClose}
            hitSlop={12}
            style={styles.promoClose}
          >
            <Ionicons name="close" size={30} color={colors.ink} />
          </Pressable>
          <View style={styles.promoTop}>
            <AppText style={styles.promoEyebrow} align="center">
              {eyebrow.toUpperCase()}
            </AppText>
            <AppText style={styles.promoTitle} align="center">
              {title.toUpperCase()}
            </AppText>
            <AppText variant="body" align="center" color={colors.textMuted} style={styles.promoBody}>
              {body}
            </AppText>
          </View>
          <View style={styles.promoArt}>
            <Photo source={getBannerPhoto('launch')} style={styles.promoPhoto}>
              <ProductArt category="Necklaces" variant={3} size={210} />
            </Photo>
          </View>
          <View style={styles.promoCta}>
            <Button title={cta} onPress={onCta} variant="secondary" compact />
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  story: { width: 84, alignItems: 'center', gap: 6 },
  storyInner: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  storyLabel: { fontFamily: fonts.boldItalic, fontSize: 13, lineHeight: 16, color: colors.text },
  banner: { minHeight: 124, justifyContent: 'center', paddingHorizontal: space.xl, paddingVertical: space.md },
  bannerArt: { position: 'absolute', left: space.md, top: 6 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginVertical: space.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { paddingHorizontal: space.xs },
  loginBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingVertical: 14,
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderColor: colors.border,
    boxShadow: '0px -4px 12px rgba(0,0,0,0.08)',
  },
  shield: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  shieldMark: {
    position: 'absolute',
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginText: { flex: 1 },
  promoBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  promo: { flex: 1, backgroundColor: '#F7F1E3', margin: 0 },
  promoClose: { alignSelf: 'flex-end', padding: space.lg },
  promoTop: { paddingHorizontal: space.xxl, gap: space.sm, marginTop: space.lg },
  promoEyebrow: { fontFamily: fonts.body, fontSize: 26, lineHeight: 34, letterSpacing: 1.5, color: '#3B3B3B' },
  promoTitle: { fontFamily: fonts.bold, fontSize: 30, lineHeight: 36, letterSpacing: 1, color: '#3B3B3B' },
  promoBody: { marginTop: space.md },
  promoArt: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  promoPhoto: { width: '86%', height: '92%', borderRadius: radius.xl },
  promoCta: { alignItems: 'center', paddingBottom: space.xxl },
});
