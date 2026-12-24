import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/Illustrations';
import { Photo } from '@/components/Photo';
import { ProductArt } from '@/components/ProductArt';
import { productCaption } from '@/components/ProductCard';
import { Screen } from '@/components/Screen';
import { colors, hardEdge, radius, space } from '@/config/theme';
import { formatINR } from '@/lib/format';
import { getProductPhoto } from '@/services/media';
import { toggleWishlist, useWishlist } from '@/services/products';

export default function Wishlist() {
  const items = useWishlist();

  if (items.length === 0) {
    return (
      <Screen title="Wishlist">
        <EmptyState
          icon="heart-outline"
          title="Your wishlist is empty"
          body="Tap the heart on any design to save it here."
          action="Browse jewellery"
          onAction={() => router.navigate('/shop')}
        />
      </Screen>
    );
  }

  return (
    <Screen title="Wishlist">
      <AppText variant="small" style={styles.summary}>
        {items.length} saved {items.length === 1 ? 'design' : 'designs'} · prices at today’s rate
      </AppText>
      <View style={styles.list}>
        {items.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            accessibilityLabel={`${p.name}, ${formatINR(p.price.total)}`}
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: p.id } })}
            style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]}
          >
            <View style={styles.art}>
              <Photo source={getProductPhoto(p.id)} style={styles.photo}>
                <ProductArt
                  category={p.category}
                  variant={p.artVariant}
                  size={72}
                  silver={p.purity === 'Silver'}
                  caption={productCaption(p)}
                />
              </Photo>
            </View>
            <View style={styles.flex}>
              <AppText variant="bodyStrong">{p.name}</AppText>
              <AppText variant="small">
                {p.purity} · {p.netWeight} g
              </AppText>
              <AppText variant="bodyStrong" color={colors.primary}>
                {formatINR(p.price.total)}
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Remove ${p.name} from wishlist`}
              onPress={() => toggleWishlist(p.id)}
              hitSlop={8}
              style={styles.remove}
            >
              <Ionicons name="heart" size={24} color={colors.primary} />
            </Pressable>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  summary: { marginBottom: space.md },
  list: { gap: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.lg,
    ...hardEdge,
    backgroundColor: colors.surface,
  },
  pressed: { backgroundColor: colors.primarySoft },
  art: { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 4, overflow: 'hidden' },
  photo: { width: 80, height: 80, margin: -4 },
  remove: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
