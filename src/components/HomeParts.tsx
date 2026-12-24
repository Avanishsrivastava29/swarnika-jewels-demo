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

/** Three stacked gold bars with sparkles, for the Gold Rate card */
export function GoldBars({ size = 64 }: { size?: number }) {
  const bar = (x: number, y: number, key: string) => (
    <Path
      key={key}
      d={`M${x + 4} ${y} H${x + 18} L${x + 22} ${y + 9} H${x} Z`}
      fill="#F2B632"
      stroke={colors.ink}
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
  );
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {bar(9, 44, 'b1')}
      {bar(33, 44, 'b2')}
      {bar(21, 33, 'b3')}
      {bar(15, 22, 'b4')}
      {bar(27, 22, 'b5')}
      <Path d="M14 46 H24 M38 46 H48 M26 35 H36 M20 24 H30 M32 24 H42" stroke="#FFE08A" strokeWidth={1.2} strokeLinecap="round" />
      <Circle cx="18" cy="12" r="2.6" fill="none" stroke={colors.primary} strokeWidth={1.5} />
      <Circle cx="46" cy="13" r="2.6" fill="none" stroke={colors.primary} strokeWidth={1.5} />
      <Path d="M32 5 V11 M29 8 H35" stroke={colors.primary} strokeWidth={1.6} strokeLinecap="round" />
      <Path d="M8 22 V26 M6 24 H10" stroke={colors.primary} strokeWidth={1.4} strokeLinecap="round" />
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

/** Big "Schemes" banner on Home */
export function SchemesBanner({ onPress }: { onPress: () => void }) {
  const { width } = useWindowDimensions();
  const narrow = width < 360;
  const bannerPhoto = getBannerPhoto('schemes');
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Schemes. See our savings plans." onPress={onPress}>
      {({ pressed }) => (
        <Raised background="#4A2416" radius={radius.lg} pressed={pressed} contentStyle={styles.banner}>
          {bannerPhoto ? <Photo source={bannerPhoto} style={StyleSheet.absoluteFill} shade={0.48} /> : null}
          <View style={[styles.bannerArt, narrow ? styles.bannerArtNarrow : null]}>
            {bannerPhoto ? null : <ProductArt category="Necklaces" variant={1} size={narrow ? 92 : 120} />}
          </View>
          <View style={styles.bannerText}>
            <AppText
              style={[styles.bannerTitle, narrow ? styles.bannerTitleNarrow : null]}
              color={colors.textOnPrimary}
              numberOfLines={1}
            >
              Schemes
            </AppText>
            {narrow ? null : (
              <AppText variant="small" color={colors.accentOnPrimary}>
                Save a little every month
              </AppText>
            )}
          </View>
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
  banner: { minHeight: 128, flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md },
  bannerArt: { width: 120, alignItems: 'center' },
  bannerArtNarrow: { width: 92 },
  bannerTitleNarrow: { fontSize: 38, lineHeight: 44 },
  bannerText: { flex: 1, alignItems: 'flex-end', paddingRight: space.md },
  bannerTitle: { fontFamily: fonts.serifSemi, fontSize: 48, lineHeight: 54 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginVertical: space.md },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { paddingHorizontal: space.xs },
  loginBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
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
