/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VehicleRecord } from '../types';

export type WhatsAppTemplateType = '7day' | 'today' | 'expired';

export function getWhatsAppMessage(v: VehicleRecord, templateType: WhatsAppTemplateType): string {
  const formattedDate = new Date(v.expiryDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });

  const shopSig = 'Dipali Computer (9270272900)';

  switch (templateType) {
    case '7day':
      return `Namaste ${v.customerName} ji, aapki gadi (${v.vehicleNumber}) ka insurance ${formattedDate} ko khatam ho raha hai (agle 7 dino me). Bina penalty ke timely renewal ke liye aaj hi sampark karein - ${shopSig}.`;
    
    case 'today':
      return `Zaroori Suchna: Namaste ${v.customerName} ji, aapki gadi (${v.vehicleNumber}) ka insurance AAJ ${formattedDate} ko khatam ho raha hai! Penalty se bachne ke liye abhi call karein - ${shopSig}.`;
    
    case 'expired':
      return `Namaste ${v.customerName} ji, aapki gadi (${v.vehicleNumber}) ka insurance ${formattedDate} ko expire ho chuka hai. Urgent renewal ke liye Dipali Computer me sampark karein - ${shopSig}.`;
    
    default:
      return `Namaste ${v.customerName} ji, aapki gadi (${v.vehicleNumber}) ka insurance ${formattedDate} ko khatam ho raha hai. Renewal ke liye sampark karein - ${shopSig}.`;
  }
}

export function getWhatsAppLink(v: VehicleRecord, templateType: WhatsAppTemplateType = '7day'): string {
  const message = getWhatsAppMessage(v, templateType);
  const encoded = encodeURIComponent(message);
  const cleanMobile = v.mobile.replace(/\D/g, '');
  return `https://wa.me/91${cleanMobile}?text=${encoded}`;
}
