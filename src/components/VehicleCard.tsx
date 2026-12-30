/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  Phone,
  MessageCircle,
  Trash2,
  Edit,
  CheckCircle2,
  Clock,
  Car,
  Bike,
  Truck,
  RefreshCw,
  ExternalLink,
  IndianRupee,
  FileText,
  X
} from 'lucide-react';
import { VehicleRecord } from '../types';
import { getWhatsAppLink, WhatsAppTemplateType } from '../utils/whatsapp';

interface VehicleCardProps {
  vehicle: VehicleRecord;
  onEdit: (v: VehicleRecord) => void;
  onDelete: (id: string, vNo: string) => void;
  onRenew: (v: VehicleRecord) => void;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle,
  onEdit,
  onDelete,
  onRenew
}) => {
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplateType>('7day');

  // Days calculation
  const getDaysRemaining = (expiryDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDateStr);
    exp.setHours(0, 0, 0, 0);
    const diffTime = exp.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getExpiryStatus = (expiryDateStr: string) => {
    const days = getDaysRemaining(expiryDateStr);
    if (days < 0) return 'expired';
    if (days === 0) return 'expired'; // today
    if (days <= 7) return 'next7';
    if (days <= 30) return 'next30';
    return 'safe';
  };

  const daysRemaining = getDaysRemaining(vehicle.expiryDate);
  const status = getExpiryStatus(vehicle.expiryDate);

  // Badge styling
  let badgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  let statusLabel = `${daysRemaining} days left`;
  let statusIcon = <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />;

  if (status === 'expired') {
    badgeBg = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    statusLabel = daysRemaining < 0 ? `Expired ${Math.abs(daysRemaining)}d ago` : `Expires Today!`;
    statusIcon = <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />;
  } else if (status === 'next7') {
    badgeBg = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    statusLabel = `Expires in ${daysRemaining} days`;
    statusIcon = <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
  } else if (status === 'next30') {
    badgeBg = 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30';
    statusLabel = `Expires in ${daysRemaining} days`;
    statusIcon = <Clock className="w-3.5 h-3.5 text-yellow-400" />;
  }

  // Vehicle Type Icon
  let typeIcon = <Car className="w-4 h-4 text-blue-400" />;
  if (vehicle.vehicleType === '2-Wheeler') typeIcon = <Bike className="w-4 h-4 text-purple-400" />;
  else if (vehicle.vehicleType === 'Commercial/Truck') typeIcon = <Truck className="w-4 h-4 text-amber-400" />;
  else if (vehicle.vehicleType === 'Auto') typeIcon = <Car className="w-4 h-4 text-cyan-400" />;

  const handleSendWhatsApp = () => {
    const link = getWhatsAppLink(vehicle, selectedTemplate);
    window.open(link, '_blank');
    setShowWhatsAppModal(false);
  };

  return (
    <>
      <div
        className={`bg-slate-900/90 border rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all hover:border-slate-700 shadow-md relative ${
          status === 'expired'
            ? 'border-rose-500/40 bg-gradient-to-b from-rose-950/10 to-slate-900/90'
            : status === 'next7'
            ? 'border-amber-500/40 bg-gradient-to-b from-amber-950/10 to-slate-900/90'
            : 'border-slate-800'
        }`}
      >
        {/* Top Row: Vehicle Number & Status Badge */}
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-bold text-base sm:text-lg text-white tracking-wide bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                {vehicle.vehicleNumber}
              </span>
              <span className="text-xs text-slate-400 bg-slate-800/80 px-2 py-0.5 rounded-md flex items-center gap-1">
                {typeIcon}
                <span>{vehicle.vehicleType}</span>
              </span>
            </div>
          </div>
          <div className={`text-xs px-2.5 py-1 rounded-full border flex items-center gap-1.5 shrink-0 font-medium ${badgeBg}`}>
            {statusIcon}
            <span>{statusLabel}</span>
          </div>
        </div>

        {/* Customer & Policy Info */}
        <div className="space-y-2 text-xs sm:text-sm">
          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Customer:</span>
            <span className="font-semibold text-white">{vehicle.customerName}</span>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Mobile:</span>
            <a href={`tel:+91${vehicle.mobile}`} className="font-mono text-blue-400 hover:underline font-medium">
              +91 {vehicle.mobile}
            </a>
          </div>

          <div className="flex items-center justify-between text-slate-300">
            <span className="text-slate-400">Insurance Co:</span>
            <span className="font-medium text-slate-200">{vehicle.insuranceCompany} ({vehicle.policyType})</span>
          </div>

          <div className="flex items-center justify-between text-slate-300 pt-1 border-t border-slate-800">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>Expiry Date:</span>
            </span>
            <span className={`font-mono font-bold ${status === 'expired' ? 'text-rose-400' : status === 'next7' ? 'text-amber-400' : 'text-white'}`}>
              {vehicle.expiryDate}
            </span>
          </div>

          {/* Extra Document Dates if present */}
          {(vehicle.pucExpiryDate || vehicle.fitnessDate || vehicle.permitDate) && (
            <div className="bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/60 text-[11px] space-y-1">
              <div className="text-slate-400 font-medium mb-0.5">Extra Documents:</div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-300">
                {vehicle.pucExpiryDate && <span>PUC: <strong className="font-mono text-slate-200">{vehicle.pucExpiryDate}</strong></span>}
                {vehicle.fitnessDate && <span>FC: <strong className="font-mono text-slate-200">{vehicle.fitnessDate}</strong></span>}
                {vehicle.permitDate && <span>Permit: <strong className="font-mono text-slate-200">{vehicle.permitDate}</strong></span>}
              </div>
            </div>
          )}

          {/* Premium & Payment Status */}
          {(vehicle.premiumAmount !== undefined || vehicle.paymentStatus) && (
            <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-xs">
              <div className="text-slate-400 flex items-center gap-1">
                <span>Premium:</span>
                <span className="font-mono font-semibold text-white">₹{vehicle.premiumAmount ?? 0}</span>
                {vehicle.commissionAmount ? <span className="text-emerald-400 text-[11px]">(Comm: ₹{vehicle.commissionAmount})</span> : null}
              </div>
              <div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${vehicle.paymentStatus === 'Paid' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'}`}>
                  {vehicle.paymentStatus || 'Pending'}
                </span>
              </div>
            </div>
          )}

          {/* Policy Drive Link if present */}
          {vehicle.policyLink && (
            <div className="pt-1">
              <a
                href={vehicle.policyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 bg-blue-950/40 border border-blue-500/30 px-2.5 py-1 rounded-lg transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Policy PDF / Drive Copy</span>
              </a>
            </div>
          )}

          {vehicle.notes && (
            <div className="bg-slate-950/60 p-2 rounded-lg text-slate-400 text-xs italic border border-slate-800/60">
              Note: {vehicle.notes}
            </div>
          )}

          {vehicle.renewalsCount !== undefined && vehicle.renewalsCount > 0 && (
            <div className="text-[11px] text-emerald-400/90 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              <span>Renewed {vehicle.renewalsCount} time(s) successfully</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800">
          
          {/* WhatsApp Button opens Template Modal */}
          <button
            onClick={() => setShowWhatsAppModal(true)}
            title="Send WhatsApp Reminder"
            className="col-span-1 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/30 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">WA</span>
          </button>

          {/* Call Button */}
          <a
            href={`tel:+91${vehicle.mobile}`}
            title="Call Customer"
            className="col-span-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <Phone className="w-4 h-4" />
            <span className="hidden sm:inline">Call</span>
          </a>

          {/* Renew / Edit Button */}
          <button
            onClick={() => onRenew(vehicle)}
            title="Renew for Next Year (+1 Yr)"
            className="col-span-1 bg-amber-600/20 hover:bg-amber-600/30 text-amber-400 border border-amber-500/30 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Renew</span>
          </button>

          {/* Edit / Delete menu */}
          <div className="col-span-1 flex items-center justify-end gap-1">
            <button
              onClick={() => onEdit(vehicle)}
              title="Edit Details"
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onDelete(vehicle.id, vehicle.vehicleNumber)}
              title="Delete Entry"
              className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>

        </div>

      </div>

      {/* WhatsApp Template Selection Modal */}
      {showWhatsAppModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-emerald-400" />
                <span>Select WhatsApp Template</span>
              </h3>
              <button
                onClick={() => setShowWhatsAppModal(false)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <p className="text-slate-400">Choose polite Hinglish reminder template for <strong>{vehicle.customerName}</strong> ({vehicle.vehicleNumber}):</p>
              
              <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedTemplate === '7day' ? 'bg-emerald-950/30 border-emerald-500' : 'bg-slate-950 border-slate-800'}`}>
                <input
                  type="radio"
                  name="wa-template"
                  checked={selectedTemplate === '7day'}
                  onChange={() => setSelectedTemplate('7day')}
                  className="mt-0.5 accent-emerald-500"
                />
                <div>
                  <span className="font-semibold text-white block">1. 7-Day Advance Reminder</span>
                  <span className="text-[11px] text-slate-400">Agle 7 dino me expire hone par.</span>
                </div>
              </label>

              <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedTemplate === 'today' ? 'bg-amber-950/30 border-amber-500' : 'bg-slate-950 border-slate-800'}`}>
                <input
                  type="radio"
                  name="wa-template"
                  checked={selectedTemplate === 'today'}
                  onChange={() => setSelectedTemplate('today')}
                  className="mt-0.5 accent-amber-500"
                />
                <div>
                  <span className="font-semibold text-white block">2. Expiring Today (Urgent)</span>
                  <span className="text-[11px] text-slate-400">Aaj hi khatam ho raha hai.</span>
                </div>
              </label>

              <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${selectedTemplate === 'expired' ? 'bg-rose-950/30 border-rose-500' : 'bg-slate-950 border-slate-800'}`}>
                <input
                  type="radio"
                  name="wa-template"
                  checked={selectedTemplate === 'expired'}
                  onChange={() => setSelectedTemplate('expired')}
                  className="mt-0.5 accent-rose-500"
                />
                <div>
                  <span className="font-semibold text-white block">3. Expired / Renewal</span>
                  <span className="text-[11px] text-slate-400">Pehle hi expire ho chuka hai.</span>
                </div>
              </label>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-300 font-mono italic">
              "{getWhatsAppLink(vehicle, selectedTemplate).split('text=')[1] ? decodeURIComponent(getWhatsAppLink(vehicle, selectedTemplate).split('text=')[1]) : ''}"
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowWhatsAppModal(false)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendWhatsApp}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Open WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
