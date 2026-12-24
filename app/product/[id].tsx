import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/AppText';
import { StatusPill } from '@/components/Badges';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { showMessage } from '@/components/dialogs';
import { EmptyState } from '@/components/Illustrations';
import { Note } from '@/components/Misc';
import { ProductArt } from '@/components/ProductArt';
import { productCaption } from '@/components/ProductCard';
import { Divider, KeyValue, SectionHeader } from '@/components/Rows';
import { Photo } from '@/components/Photo';
import { Raised } from '@/components/Raised';
import { Screen } from '@/components/Screen';
import { colors, radius, space } from '@/config/theme';
import { formatINR, formatRate } from '@/lib/format';
import { openWhatsApp, productEnquiryMessage } from '@/services/contact';
import { getProductPhoto } from '@/services/media';
import { GST_PERCENT, toggleWishlist, useIsWishlisted, useProduct } from '@/services/products';

export default function ProductPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = useProduct(id);
  const wishlisted = useIsWishlisted(id ?? '');
  const { width } = useWindowDimensions();

  if (!product) {
    return (
      <Screen>
        <EmptyState
          icon="diamond-outline"
          title="Design not found"
          body="This design is no longer in the catalogue."
          action="Back to shop"
          onAction={() => router.navigate('/shop')}
        />
      </Screen>
    );
  }

  const metalLabel = product.purity === 'Silver' ? 'Silver value' : 'Gold value';
  const enquire = async () => {
    const ok = await openWhatsApp(productEnquiryMessage(product));
    if (!ok) showMessage('WhatsApp is not available', 'Please call the showroom or book a store visit instead.');
  };

  const heart = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      accessibilityState={{ selected: wishlisted }}
      onPress={() => toggleWishlist(product.id)}
      hitSlop={10}
      style={styles.headerHeart}
    >
      <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={26} color={colors.primary} />
    </Pressable>
  );

  return (
    <Screen
      footer={
        <>
          <Button title="Enquire on WhatsApp" icon="logo-whatsapp" onPress={enquire} />
          <Button
            title="Book a store visit"
            variant="secondary"
            icon="calendar-outline"
            onPress={() => router.push({ pathname: '/visit', params: { productId: product.id } })}
          />
        </>
      }
    >
      <Stack.Screen options={{ headerRight: () => heart }} />

      <Raised background={colors.surfaceAlt} contentStyle={styles.art}>
        <Photo source={getProductPhoto(product.id)} style={styles.photo} accessibilityLabel={product.name}>
          <ProductArt
            category={product.category}
            variant={product.artVariant}
            size={Math.min(width - 96, 240)}
            silver={product.purity === 'Silver'}
            caption={productCaption(product)}
          />
        </Photo>
      </Raised>

      <View style={styles.titleBlock}>
        <AppText variant="label" color={colors.primary}>
          {product.category.toUpperCase()}
        </AppText>
        <AppText variant="title" accessibilityRole="header">
          {product.name}
        </AppText>
        <View style={styles.meta}>
          <StatusPill label={product.purity === 'Silver' ? 'Silver 999' : `${product.purity} gold`} tone="primary" />
          <AppText variant="body" color={colors.textMuted}>
            Net weight {product.netWeight} g
          </AppText>
        </View>
        <AppText variant="number" color={colors.primary} style={styles.price}>
          {formatINR(product.price.total)}
        </AppText>
        <AppText variant="small">
          At today’s {product.purity} rate of {formatRate(product.ratePerGram)}, including GST
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: wishlisted }}
          onPress={() => toggleWishlist(product.id)}
          style={({ pressed }) => [styles.wish, wishlisted ? styles.wishOn : null, pressed ? styles.wishPressed : null]}
        >
          <Ionicons name={wishlisted ? 'heart' : 'heart-outline'} size={20} color={colors.primary} />
          <AppText variant="smallStrong" color={colors.primary}>
            {wishlisted ? 'In your wishlist' : 'Save to wishlist'}
          </AppText>
        </Pressable>
      </View>

      <SectionHeader title="Price breakdown" />
      <Card>
        <KeyValue
          label={metalLabel}
          hint={`${product.netWeight} g × ${formatRate(product.ratePerGram)}`}
          value={formatINR(product.price.goldValue)}
        />
        <KeyValue
          label="Making charge"
          hint={`${product.makingChargePct}% of ${metalLabel.toLowerCase()}`}
          value={formatINR(product.price.makingCharge)}
        />
        <KeyValue label="Stone charge" value={formatINR(product.price.stoneCharge)} />
        <KeyValue label={`GST (${GST_PERCENT}%)`} value={formatINR(product.price.gst)} />
        <Divider />
        <KeyValue label="Final price" value={formatINR(product.price.total)} emphasis valueColor={colors.primary} />
      </Card>

      <SectionHeader title="About this design" />
      <AppText variant="body">{product.description}</AppText>
      <Card style={styles.details}>
        <KeyValue label="Category" value={product.category} />
        <KeyValue label="Purity" value={product.purity === 'Silver' ? 'Silver 999' : product.purity} />
        <KeyValue label="Net weight" value={`${product.netWeight} g`} />
        <KeyValue label="Design code" value={product.id.toUpperCase()} />
      </Card>
      <View style={styles.note}>
        <Note>Prices change with the day’s rate. The final price is confirmed at the showroom after weighing.</Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerHeart: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  art: { alignItems: 'center', justifyContent: 'center', paddingVertical: space.xl, minHeight: 240 },
  photo: { alignSelf: 'stretch', height: 300, marginVertical: -space.xl },
  titleBlock: { marginTop: space.lg, gap: space.sm },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
  price: { marginTop: space.sm },
  wish: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: space.sm,
    minHeight: 44,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.ink,
    marginTop: space.sm,
  },
  wishOn: { backgroundColor: colors.primarySoft },
  wishPressed: { opacity: 0.7 },
  details: { marginTop: space.md },
  note: { marginTop: space.lg },
});
