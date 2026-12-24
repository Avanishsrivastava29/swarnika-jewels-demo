import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts, space } from '@/config/theme';
import { formatINR } from '@/lib/format';
import type { Product } from '@/lib/types';
import { getProductPhoto } from '@/services/media';

import { AppText } from './AppText';
import { Photo } from './Photo';
import { Raised } from './Raised';
import { ProductArt } from './ProductArt';

type CardProduct = Pick<Product, 'id' | 'name' | 'category' | 'artVariant' | 'purity' | 'netWeight'> & {
  price: { total: number };
};

export function productCaption(p: Pick<Product, 'category' | 'purity' | 'netWeight'>): string | undefined {
  if (p.category !== 'Coins') return undefined;
  return `${p.netWeight} g · ${p.purity === 'Silver' ? '999' : p.purity}`;
}

/** Product tile for grids and carousels */
export function ProductCard({
  product,
  onPress,
  width,
  wishlisted = false,
}: {
  product: CardProduct;
  onPress: () => void;
  width?: number;
  wishlisted?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${product.purity}, ${product.netWeight} grams, ${formatINR(product.price.total)}`}
      onPress={onPress}
      style={width ? { width } : styles.flex}
    >
      {({ pressed }) => (
        <Raised pressed={pressed}>
          <View style={styles.art}>
            <Photo source={getProductPhoto(product.id)} style={styles.photo}>
              <ProductArt
                category={product.category}
                variant={product.artVariant}
                size={104}
                silver={product.purity === 'Silver'}
                caption={productCaption(product)}
              />
            </Photo>
            {wishlisted ? (
              <View style={styles.heart}>
                <Ionicons name="heart" size={16} color={colors.primary} />
              </View>
            ) : null}
          </View>
          <View style={[styles.body, width ? styles.bodyCarousel : null]}>
            <AppText variant="bodyStrong" color={colors.primary} style={styles.price} numberOfLines={1}>
              {formatINR(product.price.total)}
            </AppText>
            <AppText variant="smallStrong" numberOfLines={width ? 1 : 2}>
              {product.name}
            </AppText>
            <AppText variant="label" numberOfLines={1} style={styles.meta}>
              {product.purity} · {product.netWeight} g
            </AppText>
          </View>
        </Raised>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  price: { fontFamily: fonts.bold },
  meta: { fontFamily: fonts.body },
  flex: { flex: 1 },
  art: { backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center', paddingVertical: space.sm },
  heart: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Room for a two-line name, so tiles in one row have the same height
  body: { minHeight: 108, paddingHorizontal: space.md, paddingTop: 10, paddingBottom: space.md, gap: 2 },
  bodyCarousel: { minHeight: 0 },
  photo: { alignSelf: 'stretch', height: 132, marginVertical: -space.sm },
});
