/**
 * Contact service: WhatsApp enquiries and phone calls.
 * These hand over to other apps on the phone; nothing is sent by this app itself.
 */
import { Linking } from 'react-native';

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
