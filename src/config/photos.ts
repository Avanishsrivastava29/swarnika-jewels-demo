/**
 * PHOTOS — real photos used in place of the drawn jewellery artwork.
 *
 * Put the image in assets/photos and add a line below. Anything without a photo
 * keeps its drawing, so you can add or remove photos one at a time.
 * Use only photos you have the right to use: the jeweller's own, or stock photos
 * with a licence that allows commercial use. The demo photos are from Pexels
 * (free for commercial use); see assets/photos/CREDITS.md. Replace them with the
 * jeweller's own product photos before launch.
 */
import type { ImageSourcePropType } from 'react-native';

import type { ProductCategory, SchemeId } from '@/lib/types';

/** One photo per design, by product id (see src/data/products.ts). Coins keep their drawings. */
export const productPhotos: Partial<Record<string, ImageSourcePropType>> = {
  'ring-lotus-band': require('../../assets/photos/products/ring-lotus-band.jpg'),
  'ring-kemp-stone': require('../../assets/photos/products/ring-kemp-stone.jpg'),
  'ring-solitaire-promise': require('../../assets/photos/products/ring-solitaire-promise.jpg'),
  'ring-twisted-vine': require('../../assets/photos/products/ring-twisted-vine.jpg'),
  'necklace-mango-mala': require('../../assets/photos/products/necklace-mango-mala.jpg'),
  'necklace-kundan-choker': require('../../assets/photos/products/necklace-kundan-choker.jpg'),
  'necklace-pearl-drop': require('../../assets/photos/products/necklace-pearl-drop.jpg'),
  'necklace-delicate-leaf': require('../../assets/photos/products/necklace-delicate-leaf.jpg'),
  'earring-temple-bell': require('../../assets/photos/products/earring-temple-bell.jpg'),
  'earring-petal-studs': require('../../assets/photos/products/earring-petal-studs.jpg'),
  'earring-chandbali': require('../../assets/photos/products/earring-chandbali.jpg'),
  'earring-everyday-hoops': require('../../assets/photos/products/earring-everyday-hoops.jpg'),
  'bangle-classic-pair': require('../../assets/photos/products/bangle-classic-pair.jpg'),
  'bangle-filigree-kada': require('../../assets/photos/products/bangle-filigree-kada.jpg'),
  'bangle-ruby-line': require('../../assets/photos/products/bangle-ruby-line.jpg'),
  'bangle-slim-daily': require('../../assets/photos/products/bangle-slim-daily.jpg'),
  'chain-everyday-rope': require('../../assets/photos/products/chain-everyday-rope.jpg'),
  'chain-box-link': require('../../assets/photos/products/chain-box-link.jpg'),
  'chain-singapore-twist': require('../../assets/photos/products/chain-singapore-twist.jpg'),
  'chain-fine-cable': require('../../assets/photos/products/chain-fine-cable.jpg'),
};

/** Photo inside each collection circle on Home, and on the first slide of that collection's story */
export const collectionPhotos: Partial<Record<ProductCategory, ImageSourcePropType>> = {
  Rings: require('../../assets/photos/products/ring-solitaire-promise.jpg'),
  Necklaces: require('../../assets/photos/products/necklace-pearl-drop.jpg'),
  Earrings: require('../../assets/photos/products/earring-temple-bell.jpg'),
  Bangles: require('../../assets/photos/products/bangle-classic-pair.jpg'),
  Chains: require('../../assets/photos/products/chain-everyday-rope.jpg'),
  Coins: require('../../assets/photos/banners/collection-coins.jpg'),
};

/** Background of each plan card in "Our Plans" */
export const planPhotos: Partial<Record<SchemeId, ImageSourcePropType>> = {
  'swarna-monthly': require('../../assets/photos/banners/plan-swarna-monthly.jpg'),
  'bonus-plus': require('../../assets/photos/banners/plan-bonus-plus.jpg'),
  'gold-booking': require('../../assets/photos/banners/plan-gold-booking.jpg'),
};

/** Banners: 'schemes' (Home banner), 'launch' (pop-up), onboarding slides, and offer ids from src/data/content.ts */
export const bannerPhotos: Partial<Record<string, ImageSourcePropType>> = {
  schemes: require('../../assets/photos/banners/schemes.jpg'),
  launch: require('../../assets/photos/banners/launch.jpg'),
  'bangle-week': require('../../assets/photos/banners/bangle-week.jpg'),
  'start-saving': require('../../assets/photos/banners/start-saving.jpg'),
  'gift-coins': require('../../assets/photos/banners/gift-coins.jpg'),
  // Onboarding slides: live rates, saving monthly, buying jewellery
  'onboarding-rates': require('../../assets/photos/banners/plan-gold-booking.jpg'),
  'onboarding-save': require('../../assets/photos/banners/collection-coins.jpg'),
  'onboarding-buy': require('../../assets/photos/banners/launch.jpg'),
};
