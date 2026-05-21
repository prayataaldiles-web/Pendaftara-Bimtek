/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Participant, AttendanceLog, BimtekConfig } from '../types';
import SignatureCanvas from './SignatureCanvas';
import { ArrowLeft, Search, UserCheck, CalendarCheck, Clock, AlertCircle } from 'lucide-react';

interface AttendanceFormProps {
  config: BimtekConfig;
  participants: Participant[];
  onAttendanceSuccess: (newLog: AttendanceLog) => void;
  onBackToHome: () => void;
}

export default function AttendanceForm({
  config,
  participants,
  onAttendanceSuccess,
  onBackToHome,
}: AttendanceFormProps) {
  // States
  const [searchKey, setSearchKey] = useState('');
  const [foundParticipant, setFoundParticipant] = useState<Participant | null>(null);
  const [signature, setSignature] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successLog, setSuccessLog] = useState<AttendanceLog | null>(null);

  // Handle NIK or Phone Lookup
  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFoundParticipant(null);

    const key = searchKey.trim().replace(/\s+/g, '');
    if (!key) {
      setErrorMsg('Masukkan NIK atau nomor WhatsApp Anda.');
      return;
    }

    // Find participant matches by NIK or Phone attributes
    const match = participants.find(
      p => p.nik === key || p.phone === key || p.phone.replace(/[^\d]/g, '') === key.replace(/[^\D]/g, '')
    );

    if (match) {
      setFoundParticipant(match);
    } else {
      setErrorMsg('Data tidak ditemukan. Pastikan Anda sudah terdaftar di Menu Pendaftaran.');
    }
  };

  const handleAttendanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foundParticipant) return;

    if (!signature) {
      setErrorMsg('Tanda tangan wajib diisi sebelum menyimpan.');
      return;
    }

    const newLog: AttendanceLog = {
      id: `att-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      nik: foundParticipant.nik,
      day: config.activeDay,
      timestamp: new Date().toISOString(),
      signatureBase64: signature,
    };

    onAttendanceSuccess(newLog);
    setSuccessLog(newLog);
  };

  const handleReset = () => {
    setSearchKey('');
    setFoundParticipant(null);
    setSignature('');
    setErrorMsg('');
    setSuccessLog(null);
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.02)] border border-slate-100/90 p-6 sm:p-8 animate-fade-in text-left">
      {/* Header */}
      <div className="flex items-center gap-4 border-b border-slate-100 pb-5 mb-6">
        <button
          onClick={successLog ? handleReset : onBackToHome}
          id="att-back-btn"
          type="button"
          className="p-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 active:scale-95 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-base sm:text-lg font-extrabold font-display text-slate-800 leading-none font-display">
            {successLog ? 'Absensi Berhasil' : 'Absensi Harian'}
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 font-sans font-medium">
            Hari Ke-{config.activeDay} dari {config.durationDays} Hari Kegiatan
          </p>
        </div>
      </div>

      {/* Success View */}
      {successLog && foundParticipant && (
        <div className="text-center space-y-6 py-2 animate-fade-in">
          <div className="space-y-2.5">
            <div className="w-14 h-14 bg-teal-50 text-teal-600 border border-teal-100/30 rounded-full flex items-center justify-center mx-auto shadow-sm animate-bounce">
              <CalendarCheck className="w-6 h-6" />
            </div>
            
            <h3 className="text-lg sm:text-xl font-extrabold text-slate-800 font-display">
              Absensi Berhasil Dicatat!
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 max-w-[320px] mx-auto leading-relaxed font-semibold">
              Terima kasih, kehadiran Anda pada hari berjalan berhasil diverifikasi secara mandiri.
            </p>
          </div>

          {/* Attendance Receipt Ticket */}
          <div className="relative border border-dashed border-teal-200 bg-teal-50/20 rounded-2xl p-5 text-left text-sm space-y-3.5 shadow-sm overflow-hidden">
            {/* Top punch card circles for realistic ticket look */}
            <div className="absolute top-0 left-0 bg-slate-50 border-r border-teal-100 w-3 h-3 rounded-full -mt-1.5 -ml-1.5"></div>
            <div className="absolute top-0 right-0 bg-slate-50 border-l border-teal-100 w-3 h-3 rounded-full -mt-1.5 -mr-1.5"></div>

            <div>
              <span className="block text-[10px] uppercase text-slate-400 tracking-wider font-bold">Nama Peserta</span>
              <span className="text-base font-extrabold text-slate-800 font-display capitalize leading-tight">{foundParticipant.nama}</span>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-100 font-sans">
              <div>
                <span className="block text-[10px] uppercase text-slate-400 tracking-wider font-bold">Instansi/Utusan</span>
                <span className="text-xs font-semibold text-slate-600 block truncate mt-1">{foundParticipant.instansi}</span>
              </div>
              <div>
                <span className="block text-[10px] uppercase text-slate-400 tracking-wider font-bold text-teal-700">Day Verified</span>
                <span className="text-xs font-bold text-teal-700 block bg-teal-100/60 text-center px-1.5 py-1 rounded-lg mt-1 border border-teal-200/50">
                  Hari Ke-{successLog.day} - Hadir
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center text-xs">
              <div>
                <span className="block text-[10px] uppercase text-slate-400 tracking-wider font-bold">Pukul Absen</span>
                <span className="font-mono font-bold text-slate-700 mt-1 block">
                  {new Date(successLog.timestamp).toLocaleTimeString('id-ID')} WIB
                </span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] uppercase text-slate-400 tracking-wider font-bold">Tanggal</span>
                <span className="font-mono font-bold text-slate-700 mt-1 block">
                  {new Date(successLog.timestamp).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Attendance Mini signature render */}
            {successLog.signatureBase64 && (
              <div className="border border-slate-100 bg-white rounded-xl p-2.5 relative h-20 flex flex-col justify-between overflow-hidden mt-4">
                <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block select-none">Tanda Tangan Kehadiran</span>
                <img src={successLog.signatureBase64} alt="Absence signature" className="h-12 object-contain mx-auto pointer-events-none" referrerPolicy="no-referrer" />
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              id="att-done-home-btn"
              onClick={onBackToHome}
              className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold h-12 rounded-xl transition duration-200 border border-slate-200/50 text-xs sm:text-sm cursor-pointer"
            >
              Halaman Utama
            </button>
            <button
              type="button"
              id="att-reset-btn"
              onClick={handleReset}
              className="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold h-12 rounded-xl transition duration-200 text-xs sm:text-sm shadow-[0_4px_14px_rgba(13,148,136,0.18)] cursor-pointer"
            >
              Absen Untuk Lainnya
            </button>
          </div>
        </div>
      )}

      {/* Lookup view */}
      {!successLog && !foundParticipant && (
        <form onSubmit={handleLookup} className="space-y-4">
          <div className="text-center p-4 bg-teal-50/10 border border-teal-500/5 rounded-2xl mb-1">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Informasi Kegiatan</h4>
            <p className="text-sm sm:text-base font-extrabold text-teal-800 leading-snug mt-1.5 font-display">
              {config.title}
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-slate-500 font-bold ml-1 flex items-center gap-1.5 text-slate-600">
              <Search className="w-4 h-4 text-slate-400" />
              <span>Masukkan NIK / No. WhatsApp</span>
            </label>
            <div className="relative">
              <input
                type="text"
                id="search-participant-input"
                value={searchKey}
                onChange={(e) => setSearchKey(e.target.value)}
                placeholder="Contoh: 1371012345678901 atau No. HP"
                className="w-full text-sm rounded-xl pl-4 pr-12 py-3 border border-slate-200 bg-slate-50/50 hover:bg-slate-50/30 focus:bg-white h-11 transition focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 font-mono tracking-wide"
              />
              <button
                type="submit"
                id="search-lookup-btn"
                className="absolute right-1.5 top-1.5 bottom-1.5 bg-teal-600 hover:bg-teal-700 text-white w-8 h-8 rounded-lg flex items-center justify-center transition active:scale-95 cursor-pointer"
                title="Cari"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-100/50 p-4 rounded-xl text-xs sm:text-sm leading-relaxed text-red-600">
              <AlertSquareIcon />
              <span>{errorMsg}</span>
            </div>
          )}

          <p className="text-[11px] text-slate-450 leading-relaxed text-center px-2 py-1 select-none font-medium text-slate-400">
            * Jika Anda belum mendaftar pada bimtek ini, silakan kembali ke halaman utama dan pilih <strong>"Pendaftaran Peserta Baru"</strong>.
          </p>
        </form>
      )}

      {/* Main Attendance Fill-in screen */}
      {!successLog && foundParticipant && (
        <form onSubmit={handleAttendanceSubmit} className="space-y-5 animate-fade-in">
          {/* Card detailing who is checking in */}
          <div className="bg-slate-50/80 border border-slate-100 rounded-2xl p-4 space-y-3 relative">
            <span className="absolute top-3 right-3 bg-emerald-100/80 text-emerald-800 text-[10px] font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 font-mono shadow-sm">
              <UserCheck className="w-3 h-3" /> Terdaftar
            </span>

            <div>
              <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Identitas Peserta</span>
              <span className="text-base font-extrabold text-slate-800 font-display capitalize leading-tight block truncate pr-20 mt-1">{foundParticipant.nama}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-slate-200/50 pt-3 font-sans text-xs">
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold font-sans">Utusan/Kab-Kota</span>
                <span className="font-bold text-slate-600 block truncate mt-1">{foundParticipant.instansi}</span>
              </div>
              <div>
                <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold font-sans">NIK (Nomor Induk)</span>
                <span className="font-mono font-bold text-slate-600 tracking-wide block truncate mt-1">{foundParticipant.nik}</span>
              </div>
            </div>
          </div>

          {/* Type of Check-in INFO BANNER */}
          <div className="bg-teal-50/25 border border-teal-500/10 rounded-xl p-4 flex items-center gap-3.5">
            <Clock className="w-5 h-5 text-teal-600 shrink-0" />
            <div className="text-left">
              <span className="block text-[10px] uppercase text-teal-600 font-bold tracking-wider font-sans">Status Absensi</span>
              <span className="text-xs sm:text-sm font-bold text-teal-900 block mt-0.5 font-sans">
                Kehadiran untuk: <strong className="text-teal-700">Hari Ke-{config.activeDay}</strong>
              </span>
            </div>
          </div>

          {/* Signature canvas for logging */}
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider text-slate-500 font-bold ml-1 flex items-center justify-between">
              <span>Tanda Tangan Absen Hari Ke-{config.activeDay}</span>
              <span className="text-[10px] text-red-500 font-extrabold">* Wajib</span>
            </label>
            <SignatureCanvas
              onSave={(base64) => setSignature(base64)}
              onClear={() => setSignature('')}
              placeholder="Gunakan jari Anda untuk tanda tangan absen di sini"
            />
          </div>

          {errorMsg && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-100/50 p-4 rounded-xl text-xs sm:text-sm leading-relaxed text-red-600">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Buttons */}
          <div className="grid grid-cols-3 gap-3 mt-5">
            <button
              type="button"
              id="att-form-cancel"
              onClick={handleReset}
              className="bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold h-12 rounded-xl border border-slate-200/50 transition duration-200 active:scale-95 flex items-center justify-center cursor-pointer text-xs sm:text-sm font-sans"
            >
              Ganti NIK
            </button>
            <button
              type="submit"
              id="att-form-submit"
              className="col-span-2 bg-teal-600 hover:bg-teal-700 text-white font-bold h-12 rounded-xl shadow-[0_4px_14px_rgba(13,148,136,0.18)] hover:-translate-y-0.5 active:translate-y-0 text-center transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer text-xs sm:text-sm font-sans"
            >
              Simpan Absensi
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function AlertSquareIcon() {
  return (
    <svg className="w-4 h-4 shrink-0 mt-0.5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
}
