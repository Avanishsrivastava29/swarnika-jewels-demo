/**
 * Products service (demo).
 * Real version: product catalogue and wishlist in Supabase Postgres.
 * Prices are always calculated from today's rate and never stored.
 */
import { useMemo } from 'react';

import { demoConfig } from '@/config/demo';
import { CATEGORIES, PRODUCTS } from '@/data/products';
import { priceBreakdown } from '@/lib/calculations';
import type { PriceBreakdown, Product, ProductCategory, Rates } from '@/lib/types';
import { useAppStore } from '@/store/appStore';

export const PRODUCT_CATEGORIES: ProductCategory[] = CATEGORIES;
export const GST_PERCENT = demoConfig.gstPercent;

export type PricedProduct = Product & { ratePerGram: number; price: PriceBreakdown };
export type SortOption = 'featured' | 'price-asc' | 'price-desc';

export const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

function withPrice(product: Product, rates: Rates): PricedProduct {
  const ratePerGram = rates[product.purity];
  return {
    ...product,
    ratePerGram,
    price: priceBreakdown({
      netWeight: product.netWeight,
      ratePerGram,
      makingChargePct: product.makingChargePct,
      stoneCharge: product.stoneCharge,
      gstPercent: GST_PERCENT,
    }),
  };
}

function usePricedCatalogue(): PricedProduct[] {
  const today = useAppStore((s) => s.rates.today);
  return useMemo(() => PRODUCTS.map((p) => withPrice(p, today)), [today]);
}

/** Search, filter and sort the catalogue */
export function useProducts(filter: { query: string; category: ProductCategory | 'All'; sort: SortOption }): PricedProduct[] {
  const catalogue = usePricedCatalogue();
  return useMemo(() => {
    const q = filter.query.trim().toLowerCase();
    const list = catalogue.filter((p) => {
      if (filter.category !== 'All' && p.category !== filter.category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.purity.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
    if (filter.sort === 'price-asc') return [...list].sort((a, b) => a.price.total - b.price.total);
    if (filter.sort === 'price-desc') return [...list].sort((a, b) => b.price.total - a.price.total);
    // Featured first, then catalogue order
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [catalogue, filter.query, filter.category, filter.sort]);
}

export function useProduct(id: string | undefined): PricedProduct | undefined {
  const catalogue = usePricedCatalogue();
  return useMemo(() => catalogue.find((p) => p.id === id), [catalogue, id]);
}

export function useFeaturedProducts(): PricedProduct[] {
  const catalogue = usePricedCatalogue();
  return useMemo(() => catalogue.filter((p) => p.featured), [catalogue]);
}

/** Product name without prices, for bookings and messages */
export function getProductName(id: string | undefined): string | undefined {
  return PRODUCTS.find((p) => p.id === id)?.name;
}

export function useWishlist(): PricedProduct[] {
  const ids = useAppStore((s) => s.wishlist);
  const catalogue = usePricedCatalogue();
  return useMemo(
    () => ids.map((id) => catalogue.find((p) => p.id === id)).filter((p): p is PricedProduct => !!p),
    [ids, catalogue],
  );
}

export function useIsWishlisted(id: string): boolean {
  return useAppStore((s) => s.wishlist.includes(id));
}

export function toggleWishlist(id: string): void {
  useAppStore.setState((s) => ({
    wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id],
  }));
}

/** The designs of one category, cheapest first: the slides of its story on Home */
export function useCollection(category: ProductCategory): PricedProduct[] {
  const catalogue = usePricedCatalogue();
  return useMemo(
    () => catalogue.filter((p) => p.category === category).sort((a, b) => a.price.total - b.price.total),
    [catalogue, category],
  );
}

/** Lowest price in each category at today's rate, for "Starting at" lines */
export function useStartingPrices(): Record<ProductCategory, number> {
  const catalogue = usePricedCatalogue();
  return useMemo(() => {
    const out = {} as Record<ProductCategory, number>;
    for (const p of catalogue) {
      const current = out[p.category];
      if (current === undefined || p.price.total < current) out[p.category] = p.price.total;
    }
    return out;
  }, [catalogue]);
}

export function isProductCategory(value: string | undefined): value is ProductCategory {
  return !!value && (PRODUCT_CATEGORIES as string[]).includes(value);
}
