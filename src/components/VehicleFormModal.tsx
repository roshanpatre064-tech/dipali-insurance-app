/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Car, Calendar, FileText, IndianRupee, Link as LinkIcon } from 'lucide-react';
import { VehicleRecord } from '../types';

interface VehicleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (vehicle: Omit<VehicleRecord, 'id' | 'createdAt'> & { id?: string }) => void;
  editingVehicle: VehicleRecord | null;
}

const INSURANCE_COMPANIES = [
  'Turtlemint',
  'Reliance',
  'Go Digit',
  'ICICI Lombard',
  'Future Generali',
  'HDFC ERGO',
  'Bajaj Allianz',
  'Tata AIG',
  'SBI General',
  'Other'
];

const VEHICLE_TYPES: VehicleRecord['vehicleType'][] = [
  '2-Wheeler',
  'Car',
  'Auto',
  'Commercial/Truck',
  'Tractor',
  'Other'
];

export const VehicleFormModal: React.FC<VehicleFormModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingVehicle
}) => {
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formVehicleNo, setFormVehicleNo] = useState('');
  const [formVehicleType, setFormVehicleType] = useState<VehicleRecord['vehicleType']>('2-Wheeler');
  const [formInsuranceCo, setFormInsuranceCo] = useState('Turtlemint');
  const [formPolicyType, setFormPolicyType] = useState<VehicleRecord['policyType']>('Comprehensive');
  const [formExpiryDate, setFormExpiryDate] = useState('');
  
  // Extra document dates
  const [formPucDate, setFormPucDate] = useState('');
  const [formFitnessDate, setFormFitnessDate] = useState('');
  const [formPermitDate, setFormPermitDate] = useState('');

  // Payment & Commission tracking
  const [formPremium, setFormPremium] = useState<number | ''>('');
  const [formCommission, setFormCommission] = useState<number | ''>('');
  const [formPaymentStatus, setFormPaymentStatus] = useState<'Paid' | 'Pending'>('Pending');

  // Policy link / Drive link
  const [formPolicyLink, setFormPolicyLink] = useState('');
  const [formNotes, setFormNotes] = useState('');

  useEffect(() => {
    if (editingVehicle) {
      setFormName(editingVehicle.customerName);
      setFormMobile(editingVehicle.mobile);
      setFormVehicleNo(editingVehicle.vehicleNumber);
      setFormVehicleType(editingVehicle.vehicleType);
      setFormInsuranceCo(editingVehicle.insuranceCompany);
      setFormPolicyType(editingVehicle.policyType);
      setFormExpiryDate(editingVehicle.expiryDate);
      setFormPucDate(editingVehicle.pucExpiryDate || '');
      setFormFitnessDate(editingVehicle.fitnessDate || '');
      setFormPermitDate(editingVehicle.permitDate || '');
      setFormPremium(editingVehicle.premiumAmount ?? '');
      setFormCommission(editingVehicle.commissionAmount ?? '');
      setFormPaymentStatus(editingVehicle.paymentStatus || 'Pending');
      setFormPolicyLink(editingVehicle.policyLink || '');
      setFormNotes(editingVehicle.notes || '');
    } else {
      setFormName('');
      setFormMobile('');
      setFormVehicleNo('');
      setFormVehicleType('2-Wheeler');
      setFormInsuranceCo('Turtlemint');
      setFormPolicyType('Comprehensive');
      const defaultExp = new Date();
      defaultExp.setFullYear(defaultExp.getFullYear() + 1);
      setFormExpiryDate(defaultExp.toISOString().split('T')[0]);
      setFormPucDate('');
      setFormFitnessDate('');
      setFormPermitDate('');
      setFormPremium('');
      setFormCommission('');
      setFormPaymentStatus('Pending');
      setFormPolicyLink('');
      setFormNotes('');
    }
  }, [editingVehicle, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formMobile.trim() || !formVehicleNo.trim() || !formExpiryDate) {
      alert('Kripya sabhi zaroori fields bharein (Name, Mobile, Vehicle No, Expiry Date).');
      return;
    }

    if (formMobile.replace(/\D/g, '').length !== 10) {
      alert('Mobile number 10 digits ka hona chahiye.');
      return;
    }

    const cleanVehicleNo = formVehicleNo.toUpperCase().replace(/\s+/g, '');

    onSave({
      id: editingVehicle ? editingVehicle.id : undefined,
      customerName: formName.trim(),
      mobile: formMobile.trim().replace(/\D/g, ''),
      vehicleNumber: cleanVehicleNo,
      vehicleType: formVehicleType,
      insuranceCompany: formInsuranceCo,
      policyType: formPolicyType,
      expiryDate: formExpiryDate,
      pucExpiryDate: formPucDate || undefined,
      fitnessDate: formFitnessDate || undefined,
      permitDate: formPermitDate || undefined,
      premiumAmount: formPremium !== '' ? Number(formPremium) : undefined,
      commissionAmount: formCommission !== '' ? Number(formCommission) : undefined,
      paymentStatus: formPaymentStatus,
      policyLink: formPolicyLink.trim() || undefined,
      notes: formNotes.trim() || undefined,
      renewalsCount: editingVehicle?.renewalsCount ?? 0,
      lastRenewedDate: editingVehicle?.lastRenewedDate
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200 my-8">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <Car className="w-5 h-5 text-blue-400" />
            <span>{editingVehicle ? 'Edit Vehicle Entry' : 'Add New Vehicle Entry'}</span>
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Customer Name */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Customer Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Ramesh Kumar"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Mobile Number */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Mobile Number (10 digits) *</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-500 font-mono">+91</span>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  placeholder="9876543210"
                  value={formMobile}
                  onChange={(e) => setFormMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-12 pr-3.5 py-2.5 text-sm text-white font-mono placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Vehicle Number */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Vehicle Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. MH35AB1234"
                value={formVehicleNo}
                onChange={(e) => setFormVehicleNo(e.target.value.toUpperCase())}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white placeholder-slate-500 uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Vehicle Type */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Vehicle Type *</label>
              <select
                value={formVehicleType}
                onChange={(e) => setFormVehicleType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {VEHICLE_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>

            {/* Insurance Company */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Insurance Company *</label>
              <select
                value={formInsuranceCo}
                onChange={(e) => setFormInsuranceCo(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {INSURANCE_COMPANIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Policy Type */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Policy Type *</label>
              <select
                value={formPolicyType}
                onChange={(e) => setFormPolicyType(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Comprehensive">Comprehensive</option>
                <option value="Third Party">Third Party</option>
              </select>
            </div>

          </div>

          {/* Expiry Date */}
          <div className="pt-2 border-t border-slate-800">
            <label className="block text-xs font-medium text-slate-300 mb-1">Insurance Expiry Date *</label>
            <input
              type="date"
              required
              value={formExpiryDate}
              onChange={(e) => setFormExpiryDate(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Extra Document Dates (Optional Section) */}
          <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Extra Document Expiry Dates (Optional)</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">PUC Expiry</label>
                <input
                  type="date"
                  value={formPucDate}
                  onChange={(e) => setFormPucDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Fitness (FC) Date</label>
                <input
                  type="date"
                  value={formFitnessDate}
                  onChange={(e) => setFormFitnessDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Permit Date</label>
                <input
                  type="date"
                  value={formPermitDate}
                  onChange={(e) => setFormPermitDate(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Payment & Commission Tracking */}
          <div className="p-4 bg-slate-950/60 rounded-2xl border border-slate-800 space-y-3">
            <h4 className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Payment & Commission Tracking</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Premium Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 4500"
                  value={formPremium}
                  onChange={(e) => setFormPremium(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Commission (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 500"
                  value={formCommission}
                  onChange={(e) => setFormCommission(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Payment Status</label>
                <select
                  value={formPaymentStatus}
                  onChange={(e) => setFormPaymentStatus(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>
            </div>
          </div>

          {/* Policy PDF / Google Drive Link */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Policy PDF / Google Drive Link (Optional)</label>
            <div className="relative">
              <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="url"
                placeholder="https://drive.google.com/file/d/..."
                value={formPolicyLink}
                onChange={(e) => setFormPolicyLink(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Notes (Optional)</label>
            <input
              type="text"
              placeholder="e.g. RC transfer pending, previous policy number"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/30 transition-all"
            >
              {editingVehicle ? 'Update Vehicle' : 'Save Vehicle'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
