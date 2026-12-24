import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors, fonts, radius, space } from '@/config/theme';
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
        <Raised pressed={pressed} contentStyle={styles.card}>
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
          <View style={styles.body}>
            <AppText variant="smallStrong" numberOfLines={2} style={styles.name}>
              {product.name}
            </AppText>
            <AppText variant="small" numberOfLines={1}>
              {product.purity} · {product.netWeight} g
            </AppText>
            <AppText variant="bodyStrong" color={colors.primary} style={styles.price}>
              {formatINR(product.price.total)}
            </AppText>
          </View>
        </Raised>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.lg },
  price: { fontFamily: fonts.bold },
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
  body: { padding: space.md, gap: 2 },
  photo: { alignSelf: 'stretch', height: 128, marginVertical: -space.sm },
  name: { minHeight: 42 },
});
