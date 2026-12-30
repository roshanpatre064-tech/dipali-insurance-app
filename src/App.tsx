/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Shield,
  Plus,
  Search,
  Download,
  Upload,
  Calendar,
  FileText,
  RefreshCw,
  X,
  CheckCircle2
} from 'lucide-react';
import { VehicleRecord, FilterTab, SortOption } from './types';
import { DashboardStats } from './components/DashboardStats';
import { VehicleFormModal } from './components/VehicleFormModal';
import { VehicleCard } from './components/VehicleCard';

const INITIAL_SAMPLE_DATA: VehicleRecord[] = [
  {
    id: 'sample-1',
    customerName: 'Rahul Sharma',
    mobile: '9822113344',
    vehicleNumber: 'MH35AB1234',
    vehicleType: 'Car',
    insuranceCompany: 'Go Digit',
    policyType: 'Comprehensive',
    expiryDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 days ago (Expired)
    pucExpiryDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    premiumAmount: 5500,
    commissionAmount: 600,
    paymentStatus: 'Pending',
    policyLink: 'https://drive.google.com',
    notes: 'PUC valid till next month',
    createdAt: new Date().toISOString(),
    renewalsCount: 1
  },
  {
    id: 'sample-2',
    customerName: 'Pooja Patil',
    mobile: '9765432109',
    vehicleNumber: 'MH35CD5678',
    vehicleType: '2-Wheeler',
    insuranceCompany: 'Turtlemint',
    policyType: 'Third Party',
    expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // in 3 days (Next 7 days)
    premiumAmount: 1200,
    commissionAmount: 150,
    paymentStatus: 'Paid',
    notes: 'Call before evening',
    createdAt: new Date().toISOString(),
    renewalsCount: 0
  },
  {
    id: 'sample-3',
    customerName: 'Amit Deshmukh',
    mobile: '9923001122',
    vehicleNumber: 'MH31X9988',
    vehicleType: 'Commercial/Truck',
    insuranceCompany: 'Reliance',
    policyType: 'Comprehensive',
    expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // in 15 days (Next 30 days)
    fitnessDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    permitDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    premiumAmount: 18500,
    commissionAmount: 2000,
    paymentStatus: 'Paid',
    notes: 'Commercial permit renewal due soon',
    createdAt: new Date().toISOString(),
    renewalsCount: 2
  },
  {
    id: 'sample-4',
    customerName: 'Sanjay Kulkarni',
    mobile: '9422123456',
    vehicleNumber: 'MH35E4321',
    vehicleType: 'Auto',
    insuranceCompany: 'ICICI Lombard',
    policyType: 'Third Party',
    expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // in 45 days (Safe)
    premiumAmount: 3200,
    commissionAmount: 400,
    paymentStatus: 'Pending',
    notes: 'Prefers ICICI',
    createdAt: new Date().toISOString(),
    renewalsCount: 0
  }
];

export default function App() {
  const [vehicles, setVehicles] = useState<VehicleRecord[]>(() => {
    try {
      const saved = localStorage.getItem('dipali_computer_vehicles_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      // Fallback to v1 if v2 doesn't exist
      const savedV1 = localStorage.getItem('dipali_computer_vehicles_v1');
      if (savedV1) {
        const parsedV1 = JSON.parse(savedV1);
        if (Array.isArray(parsedV1) && parsedV1.length > 0) return parsedV1;
      }
    } catch (e) {
      console.error('Error loading from localStorage', e);
    }
    return INITIAL_SAMPLE_DATA;
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [sortBy, setSortBy] = useState<SortOption>('expiry_asc');

  // Modal states
  const [isAddEditOpen, setIsAddEditOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleRecord | null>(null);

  // Quick Renewal Modal state
  const [renewModalVehicle, setRenewModalVehicle] = useState<VehicleRecord | null>(null);
  const [newExpiryForRenewal, setNewExpiryForRenewal] = useState('');

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Save to localStorage whenever vehicles change
  useEffect(() => {
    try {
      localStorage.setItem('dipali_computer_vehicles_v2', JSON.stringify(vehicles));
    } catch (e) {
      console.error('Error saving to localStorage', e);
    }
  }, [vehicles]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Helper date calculations
  const getDaysRemaining = (expiryDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exp = new Date(expiryDateStr);
    exp.setHours(0, 0, 0, 0);
    const diffTime = exp.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  const getExpiryStatus = (expiryDateStr: string): FilterTab => {
    const days = getDaysRemaining(expiryDateStr);
    if (days < 0 || days === 0) return 'expired';
    if (days <= 7) return 'next7';
    if (days <= 30) return 'next30';
    return 'safe';
  };

  // Counts for summary cards
  const stats = useMemo(() => {
    let expired = 0;
    let next7 = 0;
    let next30 = 0;
    let safe = 0;

    vehicles.forEach(v => {
      const status = getExpiryStatus(v.expiryDate);
      if (status === 'expired') expired++;
      else if (status === 'next7') next7++;
      else if (status === 'next30') next30++;
      else if (status === 'safe') safe++;
    });

    return {
      total: vehicles.length,
      expired,
      next7,
      next30,
      safe
    };
  }, [vehicles]);

  // Filtered and sorted vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter(v => {
      // Search query filter
      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const matchName = v.customerName.toLowerCase().includes(q);
        const matchMobile = v.mobile.toLowerCase().includes(q);
        const matchVehicle = v.vehicleNumber.toLowerCase().includes(q);
        const matchCompany = v.insuranceCompany.toLowerCase().includes(q);
        const matchType = v.vehicleType.toLowerCase().includes(q);
        if (!matchName && !matchMobile && !matchVehicle && !matchCompany && !matchType) {
          return false;
        }
      }

      // Tab filter
      const status = getExpiryStatus(v.expiryDate);
      if (activeTab === 'expired' && status !== 'expired') return false;
      if (activeTab === 'next7' && status !== 'next7') return false;
      if (activeTab === 'next30' && status !== 'next30') return false;
      if (activeTab === 'safe' && status !== 'safe') return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === 'expiry_asc') {
        return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
      } else if (sortBy === 'expiry_desc') {
        return new Date(b.expiryDate).getTime() - new Date(a.expiryDate).getTime();
      } else if (sortBy === 'name_asc') {
        return a.customerName.localeCompare(b.customerName);
      } else {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [vehicles, searchQuery, activeTab, sortBy]);

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingVehicle(null);
    setIsAddEditOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (v: VehicleRecord) => {
    setEditingVehicle(v);
    setIsAddEditOpen(true);
  };

  // Save vehicle (Add or Update) from modal
  const handleSaveVehicle = (formData: Omit<VehicleRecord, 'id' | 'createdAt'> & { id?: string }) => {
    if (formData.id) {
      // Update
      setVehicles(vehicles.map(v => v.id === formData.id ? {
        ...v,
        ...formData
      } : v));
      showToast('Vehicle entry successfully update ho gayi!');
    } else {
      // Add new
      const newRec: VehicleRecord = {
        ...formData,
        id: 'veh-' + Date.now(),
        createdAt: new Date().toISOString(),
        renewalsCount: 0
      };
      setVehicles([newRec, ...vehicles]);
      showToast('Naya vehicle successfully add ho gaya!');
    }

    setIsAddEditOpen(false);
  };

  // Delete vehicle
  const handleDelete = (id: string, vNo: string) => {
    if (window.confirm(`Kya aap gadi ${vNo} ka record delete karna chahte hain?`)) {
      setVehicles(vehicles.filter(v => v.id !== id));
      showToast('Record delete kar diya gaya hai.');
    }
  };

  // Quick Renew (+1 Year)
  const handleOpenRenewModal = (v: VehicleRecord) => {
    setRenewModalVehicle(v);
    const exp = new Date(v.expiryDate);
    const today = new Date();
    const baseDate = exp > today ? exp : today;
    const nextYear = new Date(baseDate);
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    setNewExpiryForRenewal(nextYear.toISOString().split('T')[0]);
  };

  const handleConfirmRenewal = () => {
    if (!renewModalVehicle || !newExpiryForRenewal) return;

    setVehicles(vehicles.map(v => {
      if (v.id === renewModalVehicle.id) {
        return {
          ...v,
          expiryDate: newExpiryForRenewal,
          renewalsCount: (v.renewalsCount || 0) + 1,
          lastRenewedDate: new Date().toISOString().split('T')[0],
          notes: v.notes ? `${v.notes} | Renewed on ${new Date().toLocaleDateString()}` : `Renewed on ${new Date().toLocaleDateString()}`
        };
      }
      return v;
    }));

    showToast(`Gadi ${renewModalVehicle.vehicleNumber} ka insurance successfully renew ho gaya! (+1 Year)`);
    setRenewModalVehicle(null);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (vehicles.length === 0) {
      alert('Export karne ke liye koi data nahi hai.');
      return;
    }

    const headers = [
      'Customer Name',
      'Mobile Number',
      'Vehicle Number',
      'Vehicle Type',
      'Insurance Company',
      'Policy Type',
      'Expiry Date',
      'PUC Expiry',
      'Fitness Date',
      'Permit Date',
      'Premium Amount',
      'Commission Amount',
      'Payment Status',
      'Policy Link',
      'Notes',
      'Renewals Count'
    ];
    const rows = vehicles.map(v => [
      `"${v.customerName}"`,
      `"${v.mobile}"`,
      `"${v.vehicleNumber}"`,
      `"${v.vehicleType}"`,
      `"${v.insuranceCompany}"`,
      `"${v.policyType}"`,
      `"${v.expiryDate}"`,
      `"${v.pucExpiryDate || ''}"`,
      `"${v.fitnessDate || ''}"`,
      `"${v.permitDate || ''}"`,
      `${v.premiumAmount || 0}`,
      `${v.commissionAmount || 0}`,
      `"${v.paymentStatus || 'Pending'}"`,
      `"${v.policyLink || ''}"`,
      `"${v.notes || ''}"`,
      `${v.renewalsCount || 0}`
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Dipali_Computer_Insurance_Backup_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('CSV Backup successfully export ho gaya!');
  };

  // Import CSV / JSON
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed)) {
            setVehicles(parsed);
            showToast('JSON backup successfully restore ho gaya!');
          } else {
            alert('Invalid JSON format.');
          }
        } else {
          const lines = content.split('\n');
          if (lines.length < 2) {
            alert('CSV file me data kam hai.');
            return;
          }
          const newRecords: VehicleRecord[] = [];
          for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            const cols = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
            if (cols.length >= 7) {
              const clean = cols.map(c => c.replace(/^"|"$/g, '').trim());
              newRecords.push({
                id: 'import-' + Math.random().toString(36).substring(2, 9),
                customerName: clean[0] || 'Unknown',
                mobile: clean[1] || '',
                vehicleNumber: clean[2] || '',
                vehicleType: (['2-Wheeler', 'Car', 'Auto', 'Commercial/Truck', 'Tractor', 'Other'].includes(clean[3]) ? clean[3] : 'Car') as any,
                insuranceCompany: clean[4] || 'Other',
                policyType: clean[5] === 'Third Party' ? 'Third Party' : 'Comprehensive',
                expiryDate: clean[6] || new Date().toISOString().split('T')[0],
                pucExpiryDate: clean[7] || undefined,
                fitnessDate: clean[8] || undefined,
                permitDate: clean[9] || undefined,
                premiumAmount: clean[10] ? Number(clean[10]) : undefined,
                commissionAmount: clean[11] ? Number(clean[11]) : undefined,
                paymentStatus: clean[12] === 'Paid' ? 'Paid' : 'Pending',
                policyLink: clean[13] || undefined,
                notes: clean[14] || undefined,
                createdAt: new Date().toISOString(),
                renewalsCount: parseInt(clean[15]) || 0
              });
            }
          }
          if (newRecords.length > 0) {
            setVehicles(prev => [...newRecords, ...prev]);
            showToast(`${newRecords.length} records successfully import ho gaye!`);
          } else {
            alert('CSV parse nahi ho paya.');
          }
        }
      } catch (err) {
        console.error(err);
        alert('File read karne me error aayi.');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans antialiased selection:bg-blue-600 selection:text-white">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-emerald-400/30 animate-bounce">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span className="font-medium text-sm">{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <header className="bg-slate-950/80 backdrop-blur-md border-b border-slate-800 sticky top-0 z-40 px-4 sm:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Dipali Computer
                <span className="text-xs bg-blue-500/20 text-blue-400 border border-blue-500/30 px-2 py-0.5 rounded-full font-normal">
                  Insurance Hub
                </span>
              </h1>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <span>Helpline:</span>
                <a href="tel:9270272900" className="text-blue-400 font-semibold hover:underline">
                  9270272900
                </a>
              </p>
            </div>
          </div>

          {/* Mobile Add Button */}
          <button
            onClick={handleOpenAdd}
            className="md:hidden flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add Vehicle</span>
          </button>
        </div>

        {/* Header Actions */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv,.json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Import CSV or JSON Backup"
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-700 transition-colors"
          >
            <Upload className="w-4 h-4 text-slate-400" />
            <span className="hidden sm:inline">Import Backup</span>
          </button>

          <button
            onClick={handleExportCSV}
            title="Export CSV Backup"
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-medium border border-slate-700 transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="hidden md:flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Vehicle</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6 flex-1 w-full space-y-6">

        {/* Shop Banner */}
        <div className="bg-gradient-to-r from-slate-800/80 via-indigo-950/40 to-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <h2 className="text-sm font-semibold text-white tracking-wide uppercase">Shop Dashboard & Reminder System</h2>
            </div>
            <p className="text-xs text-slate-300">
              Aapke sabhi customer vehicles ke insurance, PUC, fitness, permit expiry tracking aur smart WhatsApp reminders ka digital register.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-slate-900/90 border border-slate-700/80 px-4 py-2.5 rounded-xl shrink-0">
            <Calendar className="w-4 h-4 text-blue-400" />
            <div className="text-xs">
              <span className="text-slate-400">Aaj ki Tareekh: </span>
              <span className="font-bold text-white">
                {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        {/* Dashboard Stats Component */}
        <DashboardStats
          stats={stats}
          vehicles={vehicles}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        {/* Search, Filter Tabs & Sort Controls */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-4 shadow-md">
          <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
            
            {/* Search Bar */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by Name, Mobile, Vehicle No..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs bg-slate-800 px-1.5 py-0.5 rounded"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 no-scrollbar">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'all'
                    ? 'bg-blue-600 text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                All ({stats.total})
              </button>
              <button
                onClick={() => setActiveTab('expired')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'expired'
                    ? 'bg-rose-600 text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Expired ({stats.expired})
              </button>
              <button
                onClick={() => setActiveTab('next7')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'next7'
                    ? 'bg-amber-600 text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Next 7 Days ({stats.next7})
              </button>
              <button
                onClick={() => setActiveTab('next30')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'next30'
                    ? 'bg-yellow-600 text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Next 30 Days ({stats.next30})
              </button>
              <button
                onClick={() => setActiveTab('safe')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === 'safe'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                Safe ({stats.safe})
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <span className="text-xs text-slate-400 shrink-0">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="expiry_asc">Closest Expiry Date</option>
                <option value="expiry_desc">Farthest Expiry Date</option>
                <option value="name_asc">Customer Name (A-Z)</option>
                <option value="recent">Recently Added</option>
              </select>
            </div>

          </div>
        </div>

        {/* Vehicle Cards List */}
        <div className="space-y-3">
          {filteredVehicles.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-base font-semibold text-white">Koi vehicle record nahi mila</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Aapke search ya filter ke mutabiq koi vehicle nahi hai. Naya vehicle add karne ke liye "Add New Vehicle" button click karein.
              </p>
              <button
                onClick={handleOpenAdd}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow transition-all mt-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Vehicle Now</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredVehicles.map(v => (
                <VehicleCard
                  key={v.id}
                  vehicle={v}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                  onRenew={handleOpenRenewModal}
                />
              ))}
            </div>
          )}
        </div>

      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-6 px-4 text-center text-xs text-slate-500 mt-12">
        <p className="font-semibold text-slate-400">Dipali Computer · Vehicle Insurance & Customer Management System</p>
        <p className="mt-1">Contact: 9270272900 · Secure Local Storage & Excel Backup Enabled</p>
      </footer>

      {/* Add / Edit Modal Component */}
      <VehicleFormModal
        isOpen={isAddEditOpen}
        onClose={() => setIsAddEditOpen(false)}
        onSave={handleSaveVehicle}
        editingVehicle={editingVehicle}
      />

      {/* Quick Renew Modal */}
      {renewModalVehicle && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-amber-400" />
                <span>Renew Insurance (+1 Year)</span>
              </h3>
              <button
                onClick={() => setRenewModalVehicle(null)}
                className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs sm:text-sm bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex justify-between">
                <span className="text-slate-400">Customer:</span>
                <span className="font-semibold text-white">{renewModalVehicle.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Vehicle No:</span>
                <span className="font-mono font-bold text-white">{renewModalVehicle.vehicleNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Current Expiry:</span>
                <span className="font-mono text-rose-400">{renewModalVehicle.expiryDate}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">New Expiry Date (Next Year) *</label>
              <input
                type="date"
                required
                value={newExpiryForRenewal}
                onChange={(e) => setNewExpiryForRenewal(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">Default is set to +1 year from current expiry.</p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRenewModalVehicle(null)}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRenewal}
                className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/30 transition-all"
              >
                Confirm Renewal
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
