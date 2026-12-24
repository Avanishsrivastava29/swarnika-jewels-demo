/**
 * Photos for products, collections, plans and banners (from src/config/photos.ts).
 * Returns undefined when there is no photo, so the screen shows the drawing instead.
 * Real version: image URLs from the product catalogue.
 */
import type { ImageSourcePropType } from 'react-native';

import { bannerPhotos, collectionPhotos, planPhotos, productPhotos } from '@/config/photos';
import type { ProductCategory, SchemeId } from '@/lib/types';

export function getProductPhoto(productId: string): ImageSourcePropType | undefined {
  return productPhotos[productId];
}

export function getCollectionPhoto(category: ProductCategory): ImageSourcePropType | undefined {
  return collectionPhotos[category];
}

export function getPlanPhoto(schemeId: SchemeId): ImageSourcePropType | undefined {
  return planPhotos[schemeId];
}

export function getBannerPhoto(key: string): ImageSourcePropType | undefined {
  return bannerPhotos[key];
}
