/**
 * Contact service: WhatsApp enquiries and phone calls.
 * These hand over to other apps on the phone; nothing is sent by this app itself.
 */
import { Linking, Platform } from 'react-native';

import { brand } from '@/config/brand';
import { formatGrams, formatINR } from '@/lib/format';

/** Opens a WhatsApp chat with the jeweller with a prefilled message. Returns false if it could not open. */
export async function openWhatsApp(message: string): Promise<boolean> {
  const text = encodeURIComponent(message);
  const number = brand.contact.whatsapp;
  const urls = [`whatsapp://send?phone=${number}&text=${text}`, `https://wa.me/${number}?text=${text}`];
  for (const url of urls) {
    try {
      await Linking.openURL(url);
      return true;
    } catch {
      // try the next option
    }
  }
  return false;
}

/** Opens the phone dialer. Returns false if it could not open (for example on a simulator). */
export async function callNumber(phone: string): Promise<boolean> {
  try {
    await Linking.openURL(`tel:${phone.replace(/[^\d+]/g, '')}`);
    return true;
  } catch {
    return false;
  }
}

/** Opens the email app with the shop's care address. Returns false if it could not open. */
export async function openEmail(address: string = brand.contact.email): Promise<boolean> {
  try {
    await Linking.openURL(`mailto:${address}`);
    return true;
  } catch {
    return false;
  }
}

/** Opens the phone's maps app at a showroom. Returns false if it could not open. */
export async function openDirections(store: {
  name: string;
  city: string;
  latitude: number;
  longitude: number;
}): Promise<boolean> {
  const label = encodeURIComponent(`${brand.name}, ${store.name}, ${store.city}`);
  const { latitude: lat, longitude: lng } = store;
  const urls =
    Platform.OS === 'ios'
      ? [`maps:0,0?q=${label}&ll=${lat},${lng}`, `https://maps.apple.com/?q=${label}&ll=${lat},${lng}`]
      : Platform.OS === 'android'
        ? [`geo:${lat},${lng}?q=${lat},${lng}(${label})`, `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`]
        : [`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`];
  for (const url of urls) {
    try {
      await Linking.openURL(url);
      return true;
    } catch {
      // try the next option
    }
  }
  return false;
}

export function productEnquiryMessage(product: {
  name: string;
  id: string;
  purity: string;
  netWeight: number;
  price: { total: number };
}): string {
  return `Hello ${brand.name}, I would like to know more about the ${product.name} (${product.purity}, ${formatGrams(product.netWeight)}, ref ${product.id}). The app shows ${formatINR(product.price.total)} at today's rate.`;
}

export function schemeEnquiryMessage(schemeName: string): string {
  return `Hello ${brand.name}, I would like to know more about the ${schemeName} scheme.`;
}
