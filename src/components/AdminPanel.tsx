/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Participant, AttendanceLog, BimtekConfig } from '../types';
import { Save, Search, Download, Trash2, Calendar, FileText, Settings, Award, Users, RefreshCw, Layers, Check, Copy, Eye, X, BookOpen, CreditCard, Printer } from 'lucide-react';
import ParticipantCard from './ParticipantCard';
import PrintAllEviden from './PrintAllEviden';
import PrintAttendanceSheet from './PrintAttendanceSheet';

interface AdminPanelProps {
  config: BimtekConfig;
  participants: Participant[];
  attendanceLogs: AttendanceLog[];
  onUpdateConfig: (newConfig: BimtekConfig) => void;
  onClearAllData: () => void;
  onDeleteParticipant: (nik: string) => void;
  onBackToHome: () => void;
}

export default function AdminPanel({
  config,
  participants,
  attendanceLogs,
  onUpdateConfig,
  onClearAllData,
  onDeleteParticipant,
  onBackToHome,
}: AdminPanelProps) {
  // Navigation tabs of admin panel: 'config' | 'participants' | 'attendance'
  const [activeTab, setActiveTab] = useState<'config' | 'participants' | 'attendance'>('participants');
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  // Selected Profile drawer state
  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  // Collective print preview state
  const [showPrintAll, setShowPrintAll] = useState(false);
  const [showPrintAttendance, setShowPrintAttendance] = useState(false);

  // Editable config states
  const [editTitle, setEditTitle] = useState(config.title);
  const [editLocation, setEditLocation] = useState(config.location);
  const [editOrganizer, setEditOrganizer] = useState(config.organizer || "Dinas Pariwisata Prov. Sumbar");
  const [editStartDate, setEditStartDate] = useState(config.startDate || new Date().toISOString().split('T')[0]);
  const [editDuration, setEditDuration] = useState(config.durationDays);
  const [editActiveDay, setEditActiveDay] = useState(config.activeDay);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleUpdateConfig = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateConfig({
      ...config,
      title: editTitle,
      organizer: editOrganizer,
      startDate: editStartDate,
      location: editLocation,
      durationDays: editDuration,
      activeDay: Math.min(editActiveDay, editDuration),
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  // Export functions
  const downloadExcelParticipants = () => {
    if (participants.length === 0) {
      alert("Belum ada data peserta untuk diekspor!");
      return;
    }
    
    const title = `Daftar Peserta Bimtek - ${config.title}`;
    let html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Data Peserta</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          table { border-collapse: collapse; }
          th { background-color: #0f766e; color: #ffffff; font-weight: bold; border: 1px solid #cbd5e1; padding: 6px; }
          td { border: 1px solid #cbd5e1; padding: 6px; }
          .nik, .phone { mso-number-format:"\\@"; }
        </style>
      </head>
      <body>
        <h3>${title}</h3>
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Nama Lengkap</th>
              <th>NIK</th>
              <th>Instansi/Utusan</th>
              <th>WhatsApp</th>
              <th>Tanggal Daftar</th>
            </tr>
          </thead>
          <tbody>
    `;

    participants.forEach((p, index) => {
      html += `
        <tr>
          <td>${index + 1}</td>
          <td>${p.nama}</td>
          <td class="nik">${p.nik}</td>
          <td>${p.instansi}</td>
          <td class="phone">${p.phone}</td>
          <td>${new Date(p.registeredAt).toLocaleString('id-ID')}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Daftar_Peserta_Bimtek_${config.activeDay}_Hari.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadExcelAttendance = () => {
    if (attendanceLogs.length === 0) {
      alert("Belum ada logs absensi untuk diekspor!");
      return;
    }

    const title = `Rekap Kehadiran Peserta - ${config.title}`;
    let html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Rekap Absensi</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <style>
          table { border-collapse: collapse; }
          th { background-color: #0f766e; color: #ffffff; font-weight: bold; border: 1px solid #cbd5e1; padding: 6px; text-align: center; }
          td { border: 1px solid #cbd5e1; padding: 6px; }
          .nik { mso-number-format:"\\@"; }
          .hdr-days { background-color: #0d9488; color: #ffffff; text-align: center; }
          .present { color: #0f766e; font-weight: bold; text-align: center; }
          .absent { color: #cbd5e1; text-align: center; }
        </style>
      </head>
      <body>
        <h3>${title}</h3>
        <p>Absen Aktif Hari ke-${config.activeDay} dari Total Durasi ${config.durationDays} hari.</p>
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Nama Lengkap</th>
              <th>NIK</th>
              <th>Instansi / Utusan</th>
              <th>No. WhatsApp</th>
              ${Array.from({ length: config.durationDays }).map((_, i) => `<th class="hdr-days">Hari Ke-${i + 1}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
    `;

    participants.forEach((p, index) => {
      html += `
        <tr>
          <td>${index + 1}</td>
          <td>${p.nama}</td>
          <td class="nik">${p.nik}</td>
          <td>${p.instansi}</td>
          <td>${p.phone}</td>
      `;

      for (let i = 1; i <= config.durationDays; i++) {
        const log = attendanceLogs.find(l => l.nik === p.nik && l.day === i);
        if (log) {
          const timeStr = new Date(log.timestamp).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
          html += `<td class="present">Hadir (${timeStr})</td>`;
        } else {
          html += `<td class="absent">-</td>`;
        }
      }

      html += `</tr>`;
    });

    html += `
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Rekap_Kehadiran_Bimtek_Hari_${config.activeDay}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };



  const filteredParticipants = participants.filter(p => 
    p.nama.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.nik.includes(searchTerm) ||
    p.instansi.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-md border border-slate-100 overflow-hidden min-h-[calc(100vh-120px)] flex flex-col pt-1">
      
      {/* Admin Title Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-950 to-slate-900 p-5 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-teal-950/60 rounded-xl border border-teal-800/50 text-teal-400">
            <Settings className="w-5 h-5 animate-spin-slow animate-spin" />
          </div>
          <div>
            <h1 className="text-base font-extrabold font-display tracking-wide uppercase font-display">
              Dashboard Panitia (Admin)
            </h1>
            <p className="text-[10px] text-slate-400 mt-0.5 max-w-md line-clamp-1 font-mono">
              {config.title}
            </p>
          </div>
        </div>
        
        <button
          onClick={onBackToHome}
          id="admin-home-btn"
          className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-slate-300 border border-slate-700 px-3.5 py-1.5 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer"
        >
          ← Kembali ke Portal
        </button>
      </div>

      {/* Tabs Menu Navigation */}
      <div className="border-b border-slate-100 flex overflow-x-auto scrollbar-none select-none px-4 mt-2 font-display">
        <button
          onClick={() => setActiveTab('participants')}
          id="tab-participants-btn"
          className={`py-3.5 px-4 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 transition cursor-pointer ${activeTab === 'participants' ? 'border-teal-600 text-teal-700 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800 font-semibold'}`}
        >
          <Users className="w-4 h-4" />
          Daftar Peserta ({participants.length})
        </button>
        {config.durationDays > 1 && (
          <button
            onClick={() => setActiveTab('attendance')}
            id="tab-attendance-btn"
            className={`py-3.5 px-4 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 transition cursor-pointer ${activeTab === 'attendance' ? 'border-teal-600 text-teal-700 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800 font-semibold'}`}
          >
            <Layers className="w-4 h-4" />
            Rekap Absensi Matrix ({attendanceLogs.length})
          </button>
        )}
        <button
          onClick={() => {
            setActiveTab('config');
            // Refresh edit state with latest values just in case
            setEditTitle(config.title);
            setEditOrganizer(config.organizer);
            setEditStartDate(config.startDate);
            setEditLocation(config.location);
            setEditDuration(config.durationDays);
            setEditActiveDay(config.activeDay);
          }}
          id="tab-config-btn"
          className={`py-3.5 px-4 text-xs font-bold whitespace-nowrap border-b-2 flex items-center gap-2 transition cursor-pointer ${activeTab === 'config' ? 'border-teal-600 text-teal-700 font-extrabold' : 'border-transparent text-slate-500 hover:text-slate-800 font-semibold'}`}
        >
          <Settings className="w-4 h-4" />
          Pengaturan Kegiatan
        </button>
      </div>

      {/* Tab Panels Body */}
      <div className="p-6 flex-1 bg-slate-50/50">

        {/* TAB 1: Participants List */}
        {activeTab === 'participants' && (
          <div className="space-y-4">
            {/* Search and Action Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-2.5 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Cari Peserta berdasarkan Nama, NIK, atau Instansi..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full text-xs bg-slate-50 pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-teal-500 focus:bg-white transition"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowPrintAll(true)}
                  id="print-collective-btn"
                  className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-bold p-2.5 rounded-lg text-xs transition shadow-sm cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  Cetak Berkas Kolektif (Eviden)
                </button>
                <button
                  onClick={downloadExcelParticipants}
                  id="export-csv-part-btn"
                  className="inline-flex items-center justify-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold p-2.5 rounded-lg text-xs transition shadow-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Ekspor Excel (.xls)
                </button>
              </div>
            </div>

            {/* List Table */}
            {filteredParticipants.length === 0 ? (
              <div className="text-center p-12 bg-white rounded-xl border border-slate-100">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-slate-400 text-xs font-semibold">Tidak ditemukan data peserta yang cocok.</p>
              </div>
            ) : (
              <div className="overflow-hidden border border-slate-100 bg-white rounded-xl shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-500">
                      <tr>
                        <th className="p-4">No.</th>
                        <th className="p-4">Identitas Peserta</th>
                        <th className="p-4">Instansi Utusan</th>
                        <th className="p-4">No. WhatsApp</th>
                        <th className="p-4 text-center">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredParticipants.map((p, index) => (
                        <tr key={p.nik} className="hover:bg-slate-50/50">
                          <td className="p-4 text-slate-400 font-semibold">{index + 1}</td>
                          <td className="p-4">
                            <span className="block font-bold text-slate-800 text-sm capitalize">{p.nama}</span>
                            <span className="text-[10px] font-mono font-medium text-slate-400 mt-0.5 block">NIK: {p.nik}</span>
                          </td>
                          <td className="p-4 font-semibold text-slate-600">{p.instansi}</td>
                          <td className="p-4">
                            <span className="font-mono text-slate-600 block">{p.phone}</span>
                            <span className="text-[10px] text-slate-400 block font-sans">Tanggal Daftar: {new Date(p.registeredAt).toLocaleDateString('id-ID')}</span>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => setSelectedParticipant(p)}
                                className="p-1.5 rounded-lg border border-slate-100 text-slate-500 hover:text-teal-600 hover:bg-teal-50 transition cursor-pointer"
                                title="Lihat Berkas & Signature"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => setSelectedParticipant(p)}
                                className="p-1.5 rounded-lg border border-slate-100 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition cursor-pointer"
                                title="Kartu Peserta (Cetak & Unduh)"
                              >
                                <CreditCard className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => {
                                  if(confirm(`Yakin ingin membatalkan/menghapus data peserta ${p.nama}?`)) {
                                    onDeleteParticipant(p.nik);
                                  }
                                }}
                                className="p-1.5 rounded-lg border border-slate-100 text-slate-500 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                title="Hapus Peserta"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Attendance Matrix */}
        {config.durationDays > 1 && activeTab === 'attendance' && (
          <div className="space-y-4">
            {/* Header section with exporting */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-100 shadow-sm">
              <div>
                <h4 className="text-xs font-bold text-slate-700">Tabel Monitoring Absensi</h4>
                <p className="text-[10px] text-slate-400">Absensi mandiri dilakukan 1 kali saja per hari kegiatan berjalan.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowPrintAttendance(true)}
                  id="print-collective-attendance-btn"
                  className="inline-flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-bold p-2.5 rounded-lg text-xs transition shadow-sm cursor-pointer animate-fade-in"
                >
                  <Printer className="w-4 h-4" />
                  Cetak Absensi Kolektif (Eviden)
                </button>
                <button
                  onClick={downloadExcelAttendance}
                  id="export-csv-att-btn"
                  className="inline-flex items-center justify-center gap-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold p-2.5 rounded-lg text-xs transition shadow-sm cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Ekspor Excel (.xls)
                </button>
              </div>
            </div>

            {participants.length === 0 ? (
              <div className="text-center p-12 bg-white rounded-xl border border-slate-100">
                <p className="text-slate-400 text-xs font-semibold">Belum ada peserta terdaftar. Absensi memerlukan nama terdaftar.</p>
              </div>
            ) : (
              <div className="overflow-hidden border border-slate-100 bg-white rounded-xl shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase font-bold text-slate-500">
                      <tr>
                        <th className="p-4 shrink-0">Nama & NIK</th>
                        {Array.from({ length: config.durationDays }).map((_, i) => (
                          <th key={i} className="p-4 text-center border-l border-slate-100 font-display">
                            Hari Ke-{i + 1}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {participants.map((p) => (
                        <tr key={p.nik} className="hover:bg-slate-50/50">
                          <td className="p-4 capitalize">
                            <span className="block font-bold text-slate-800">{p.nama}</span>
                            <span className="text-[9px] text-slate-400 font-mono mt-0.5 block">{p.instansi}</span>
                          </td>
                          {Array.from({ length: config.durationDays }).map((_, i) => {
                            const day = i + 1;
                            const log = attendanceLogs.find(l => l.nik === p.nik && l.day === day);
                            
                            return (
                              <td key={i} className="p-2.5 border-l border-slate-100 text-center">
                                {log ? (
                                  <div className="inline-flex flex-col items-center">
                                    <span className="inline-flex items-center justify-center gap-1 bg-teal-50 border border-teal-100 text-teal-800 text-[9px] font-bold px-2 py-1 rounded-lg">
                                      ✔ {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })}
                                    </span>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-slate-300 font-light font-mono">-</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Event Preferences */}
        {activeTab === 'config' && (
          <form onSubmit={handleUpdateConfig} className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm space-y-4 max-w-sm mx-auto">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-2.5 mb-2 font-display">
              <Calendar className="w-4 h-4 text-teal-600" />
              Pengaturan Identitas Bimtek
            </h3>

            {/* Title field */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wide text-slate-400 font-bold block ml-1 font-mono">
                Judul Acara / Bimtek / Sosialisasi
              </label>
              <textarea
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                rows={3}
                placeholder="Tuliskan nama acara bimtek..."
                className="w-full text-xs rounded-lg p-2.5 border border-slate-200 bg-slate-50 focus:bg-white transition focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500 font-bold text-slate-700 leading-normal"
              />
            </div>

            {/* Organizer */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wide text-slate-400 font-bold block ml-1 font-mono">
                Penyelenggara (Organizer)
              </label>
              <input
                type="text"
                value={editOrganizer}
                onChange={(e) => setEditOrganizer(e.target.value)}
                placeholder="Contoh: Dinas Pariwisata Prov. Sumbar"
                className="w-full text-xs rounded-lg p-2.5 border border-slate-200 bg-slate-50 focus:bg-white transition h-9 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500 font-semibold"
              />
            </div>

            {/* Location */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wide text-slate-400 font-bold block ml-1 font-mono">
                Tempat Pelaksanaan
              </label>
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="Contoh: Hotel Grand Zuri Padang"
                className="w-full text-xs rounded-lg p-2.5 border border-slate-200 bg-slate-50 focus:bg-white transition h-9 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500 font-semibold"
              />
            </div>

            {/* Start Date */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wide text-slate-400 font-bold block ml-1 font-mono">
                Tanggal Mulai Acara
              </label>
              <input
                type="date"
                value={editStartDate}
                onChange={(e) => setEditStartDate(e.target.value)}
                className="w-full text-xs rounded-lg p-2.5 border border-slate-200 bg-slate-50 focus:bg-white transition h-9 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500 font-bold text-slate-700"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Total Duration Days */}
              <div className="space-y-1">
                <label className="text-[10.1px] uppercase tracking-wide text-slate-400 font-bold block ml-1 font-mono">
                  Durasi Acara (Hari)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={editDuration}
                  onChange={(e) => {
                    const dur = parseInt(e.target.value) || 1;
                    setEditDuration(dur);
                    if (dur === 1) {
                      setEditActiveDay(1);
                    }
                  }}
                  className="w-full text-xs rounded-lg p-2.5 border border-slate-200 bg-slate-50 focus:bg-white transition h-9 focus:outline-none focus:ring-2 focus:ring-teal-100 focus:border-teal-500 font-semibold"
                />
              </div>

              {/* Active check-in day */}
              <div className="space-y-1">
                <label className={`text-[10.1px] uppercase tracking-wide font-bold block ml-1 font-mono ${editDuration === 1 ? 'text-slate-300' : 'text-slate-400'}`}>
                  Hari Absen Aktif
                </label>
                <input
                  type="number"
                  min={1}
                  max={editDuration}
                  value={editActiveDay}
                  disabled={editDuration === 1}
                  onChange={(e) => setEditActiveDay(parseInt(e.target.value) || 1)}
                  className={`w-full text-xs rounded-lg p-2.5 border h-9 focus:outline-none transition font-bold ${editDuration === 1 ? 'border-slate-100 bg-slate-100 text-slate-400 cursor-not-allowed' : 'border-slate-200 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-100 focus:border-teal-500 text-teal-800'}`}
                />
              </div>
            </div>



            {saveSuccess && (
              <div className="flex items-center gap-1.5 text-xs bg-emerald-50 border border-emerald-100 text-emerald-700 p-2.5 rounded-lg font-bold leading-none shadow-sm font-sans animate-fade-in">
                <Check className="w-4 h-4" /> Pengaturan Berhasil Disimpan!
              </div>
            )}

            <button
              type="submit"
              id="admin-save-config-btn"
              className="w-full bg-teal-700 hover:bg-teal-800 text-white font-bold h-10 rounded-lg text-xs transition shadow-md flex items-center justify-center gap-1.5 cursor-pointer font-sans"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan Identitas Bimtek Baru
            </button>

            {/* Dangerous Zone */}
            <div className="border-t border-slate-100 pt-5 mt-4">
              <span className="block text-[10px] uppercase tracking-wide text-red-500 font-bold mb-1.5 ml-1 font-mono">Zona Sterilisasi</span>
              <button
                type="button"
                id="admin-clear-all-btn"
                onClick={() => {
                  if (confirm("⚠️ PERINGATAN KELANJUTAN BIMTEK:\nMenghapus database akan membersihkan data seluruh pendaftar dan riwayat absen sehingga aplikasi ini steril dan siyap dipergunakan berkali-kali untuk acara bimtek baru yang berbeda.\n\nApakah anda ingin melanjutkan?")) {
                    onClearAllData();
                    alert("Database berhasil dibersihkan! Aplikasi siap digunakan kembali.");
                  }
                }}
                className="w-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-bold h-10 rounded-lg text-xs transition flex items-center justify-center gap-1.5 cursor-pointer font-sans"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Sterilkan Data untuk Bimtek Baru
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Profile Detail Drawer/Dialog Modal */}
      {selectedParticipant && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in font-sans">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]">
            <div className="bg-slate-900 p-4 text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold font-display leading-tight capitalize">{selectedParticipant.nama}</h3>
                <p className="text-[10px] text-slate-400 font-mono mt-0.5">NIK: {selectedParticipant.nik}</p>
              </div>
              <button
                onClick={() => setSelectedParticipant(null)}
                className="p-1 rounded-lg border border-slate-700 bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5 overflow-y-auto flex-1 text-xs">
              <div className="grid grid-cols-2 gap-3.5 border-b border-slate-100 pb-4">
                <div>
                  <span className="block text-[9px] uppercase tracking-wider text-slate-400">Instansi / Utusan</span>
                  <span className="font-bold text-slate-700 mt-1 block">{selectedParticipant.instansi}</span>
                </div>
                <div>
                  <span className="block text-[9px] uppercase tracking-wider text-slate-400">Hubungi WhatsApp</span>
                  <span className="font-mono font-bold text-slate-700 mt-1 block hover:underline hover:text-teal-600">
                    <a href={`https://wa.me/${selectedParticipant.phone.replace(/[^\d]/g, '')}`} target="_blank" rel="noreferrer">
                      {selectedParticipant.phone}
                    </a>
                  </span>
                </div>
              </div>

              {/* Display ID Card Preview */}
              <div className="space-y-2 border-b border-slate-100 pb-4">
                <span className="block text-[9.5px] uppercase tracking-wider text-slate-400 font-bold">Preview Kartu Tanda Peserta (Cetak / Unduh)</span>
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 flex justify-center">
                  <ParticipantCard participant={selectedParticipant} config={config} />
                </div>
              </div>

              {/* Display Extracted AI Metadata if exists */}
              {selectedParticipant.rawKtpData && Object.keys(selectedParticipant.rawKtpData).some(k => k !== 'nik' && k !== 'nama' && k !== 'isBlurry' && selectedParticipant.rawKtpData?.[k]) && (
                <div className="space-y-1.5 border-b border-slate-100 pb-4">
                  <span className="block text-[9.5px] uppercase tracking-wider text-teal-600 font-bold">Hasil Analisis Otomatis AI Gemini</span>
                  <div className="bg-teal-50/30 border border-teal-100/50 rounded-xl p-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
                    {selectedParticipant.rawKtpData.alamat && (
                      <div className="col-span-2">
                        <span className="text-slate-400 block text-[9px] uppercase">Alamat KTP</span>
                        <span className="font-semibold text-slate-700 block leading-tight">
                          {selectedParticipant.rawKtpData.alamat} 
                          {selectedParticipant.rawKtpData.rtRw ? ` RT/RW ${selectedParticipant.rawKtpData.rtRw}` : ''}
                          {selectedParticipant.rawKtpData.kelDesa ? `, Kel/Desa ${selectedParticipant.rawKtpData.kelDesa}` : ''}
                          {selectedParticipant.rawKtpData.kecamatan ? `, Kec ${selectedParticipant.rawKtpData.kecamatan}` : ''}
                          {selectedParticipant.rawKtpData.kabupaten ? `, ${selectedParticipant.rawKtpData.kabupaten}` : ''}
                          {selectedParticipant.rawKtpData.provinsi ? `, Prov ${selectedParticipant.rawKtpData.provinsi}` : ''}
                        </span>
                      </div>
                    )}
                    {selectedParticipant.rawKtpData.jenisKelamin && (
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Jenis Kelamin</span>
                        <span className="font-semibold text-slate-700 block capitalize">{selectedParticipant.rawKtpData.jenisKelamin.toLowerCase()}</span>
                      </div>
                    )}
                    {selectedParticipant.rawKtpData.tempatLahir && (
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">TTL</span>
                        <span className="font-semibold text-slate-700 block text-[11px]">
                          {selectedParticipant.rawKtpData.tempatLahir}{selectedParticipant.rawKtpData.tanggalLahir ? `, ${selectedParticipant.rawKtpData.tanggalLahir}` : ''}
                        </span>
                      </div>
                    )}
                    {selectedParticipant.rawKtpData.pekerjaan && (
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Pekerjaan</span>
                        <span className="font-semibold text-slate-700 block capitalize">{selectedParticipant.rawKtpData.pekerjaan.toLowerCase()}</span>
                      </div>
                    )}
                    {selectedParticipant.rawKtpData.agama && (
                      <div>
                        <span className="text-slate-400 block text-[9px] uppercase">Agama</span>
                        <span className="font-semibold text-slate-700 block capitalize">{selectedParticipant.rawKtpData.agama.toLowerCase()}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Display Signature */}
              <div className="space-y-1.5 border-b border-slate-100 pb-4">
                <span className="block text-[9.5px] uppercase tracking-wider text-slate-400 font-bold">Arsip Tanda Tangan Digital Pendaftaran</span>
                {selectedParticipant.signatureBase64 ? (
                  <div className="border border-slate-100 rounded-xl bg-slate-50/50 p-2 h-20 flex items-center justify-center overflow-hidden">
                    <img src={selectedParticipant.signatureBase64} alt="Signature record" className="h-16 object-contain pointer-events-none" referrerPolicy="no-referrer" />
                  </div>
                ) : (
                  <div className="text-center p-4 bg-slate-50 border text-slate-400 italic rounded-xl">Tanda tangan tidak terekam</div>
                )}
              </div>

              {/* Display KTP Photo */}
              <div className="space-y-2 pt-2">
                <span className="block text-[9.5px] uppercase tracking-wider text-slate-400 font-bold">Foto Kartu Tanda Penduduk (KTP)</span>
                {selectedParticipant.ktpBase64 ? (
                  <div className="border border-slate-100 rounded-xl bg-slate-50/50 p-2 max-h-48 overflow-hidden rounded-xl flex items-center justify-center">
                    <img src={selectedParticipant.ktpBase64} alt="KTP record" className="object-contain max-h-44 w-auto rounded-lg shadow-sm" referrerPolicy="no-referrer" />
                  </div>
                ) : (
                  <div className="text-center p-6 border-2 border-dashed border-slate-200 text-slate-400 italic rounded-xl bg-slate-50/40">
                    KTP tidak diunggah/diperlukan saat daftar.
                  </div>
                )}
              </div>
            </div>

            <div className="bg-slate-50 p-3 flex justify-end border-t border-slate-100">
              <button
                onClick={() => setSelectedParticipant(null)}
                className="bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-bold text-xs px-4 py-2 rounded-lg transition"
              >
                Tutup Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Print Preview Overlay */}
      {showPrintAll && (
        <PrintAllEviden
          participants={filteredParticipants}
          config={config}
          onClose={() => setShowPrintAll(false)}
        />
      )}

      {/* Collective Attendance Print Preview Overlay */}
      {showPrintAttendance && (
        <PrintAttendanceSheet
          participants={filteredParticipants}
          attendanceLogs={attendanceLogs}
          config={config}
          onClose={() => setShowPrintAttendance(false)}
        />
      )}

    </div>
  );
}
