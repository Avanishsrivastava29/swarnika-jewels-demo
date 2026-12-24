import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/Illustrations';
import { TextField } from '@/components/Inputs';
import { ProductCard } from '@/components/ProductCard';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import type { ProductCategory } from '@/lib/types';
import { PRODUCT_CATEGORIES, SORT_OPTIONS, useProducts, type PricedProduct, type SortOption } from '@/services/products';
import { useRates } from '@/services/rates';
import { formatRate } from '@/lib/format';

type CategoryFilter = ProductCategory | 'All';

function isCategory(value: string | undefined): value is ProductCategory {
  return !!value && (PRODUCT_CATEGORIES as string[]).includes(value);
}

/** All designs, with search, category filter and price sort. Opened from Home (collections, Trending, Featured). */
export default function Shop() {
  const params = useLocalSearchParams<{ category?: string }>();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>(isCategory(params.category) ? params.category : 'All');
  const [sort, setSort] = useState<SortOption>('featured');
  const [sorting, setSorting] = useState(false);
  const sortLabel = SORT_OPTIONS.find((o) => o.id === sort)?.label ?? '';
  const products = useProducts({ query, category, sort });
  const rates = useRates();

  // A banner on Home can open this tab on a category
  useEffect(() => {
    if (isCategory(params.category)) setCategory(params.category);
  }, [params.category]);

  const rows: PricedProduct[][] = [];
  for (let i = 0; i < products.length; i += 2) rows.push(products.slice(i, i + 2));

  return (
    <Screen
      title={category === 'All' ? 'Collections' : category}
      subtitle={`Prices at today’s rate · 22K ${formatRate(rates.today['22K'])}`}
    >
      <TextField
        label="Search designs"
        hideLabel
        leftIcon="search"
        value={query}
        onChangeText={setQuery}
        placeholder="Rings, jhumka, coin…"
        returnKeyType="search"
        autoCorrect={false}
        right={
          query ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} hitSlop={10}>
              <Ionicons name="close-circle" size={22} color={colors.textMuted} />
            </Pressable>
          ) : undefined
        }
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.bleed} contentContainerStyle={styles.chips}>
        {(['All', ...PRODUCT_CATEGORIES] as CategoryFilter[]).map((c) => (
          <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      <View style={styles.countRow}>
        <AppText variant="small" style={styles.flex} numberOfLines={1}>
          {products.length} {products.length === 1 ? 'design' : 'designs'}
          {query ? ` matching “${query}”` : ''}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sort: ${sortLabel}`}
          accessibilityState={{ expanded: sorting }}
          onPress={() => setSorting((v) => !v)}
          hitSlop={10}
          style={styles.sortButton}
        >
          <Ionicons name="swap-vertical" size={17} color={colors.text} />
          <AppText variant="smallStrong">{sortLabel}</AppText>
          <Ionicons name={sorting ? 'chevron-up' : 'chevron-down'} size={15} color={colors.text} />
        </Pressable>
      </View>
      {sorting ? (
        <View style={styles.sortChips}>
          {SORT_OPTIONS.map((o) => (
            <Chip
              key={o.id}
              label={o.label}
              selected={sort === o.id}
              onPress={() => {
                setSort(o.id);
                setSorting(false);
              }}
            />
          ))}
        </View>
      ) : null}

      {products.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No designs found"
          body="Try another word or category."
          action="Clear filters"
          onAction={() => {
            setQuery('');
            setCategory('All');
          }}
        />
      ) : (
        <View style={styles.grid}>
          {rows.map((row) => (
            <View key={row.map((p) => p.id).join('-')} style={styles.gridRow}>
              {row.map((p) => (
                <ProductCard
                  key={p.id}
                  product={p}
                  onPress={() => router.push({ pathname: '/product/[id]', params: { id: p.id } })}
                />
              ))}
              {row.length === 1 ? <View style={styles.flex} /> : null}
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bleed: { marginHorizontal: -space.xl, marginTop: space.md },
  chips: { paddingHorizontal: space.xl, gap: space.sm, paddingBottom: 4 },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    marginTop: space.md,
    marginBottom: space.sm,
    minHeight: 32,
  },
  sortButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sortChips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  grid: { gap: space.md },
  gridRow: { flexDirection: 'row', gap: space.md },
});
