/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface VehicleRecord {
  id: string;
  customerName: string;
  mobile: string;
  vehicleNumber: string;
  vehicleType: '2-Wheeler' | 'Car' | 'Auto' | 'Commercial/Truck' | 'Tractor' | 'Other';
  insuranceCompany: string;
  policyType: 'Third Party' | 'Comprehensive';
  expiryDate: string; // YYYY-MM-DD
  pucExpiryDate?: string;
  fitnessDate?: string;
  permitDate?: string;
  premiumAmount?: number;
  commissionAmount?: number;
  paymentStatus?: 'Paid' | 'Pending';
  policyLink?: string; // Google Drive link or URL
  notes?: string;
  createdAt: string;
  renewalsCount?: number;
  lastRenewedDate?: string;
}

export type FilterTab = 'all' | 'expired' | 'next7' | 'next30' | 'safe';
export type SortOption = 'expiry_asc' | 'expiry_desc' | 'name_asc' | 'recent';
