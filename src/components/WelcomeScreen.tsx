/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { BimtekConfig } from '../types';
import { UserPlus, CalendarCheck, Settings, Landmark, Layers, Clock, ShieldCheck } from 'lucide-react';

interface WelcomeScreenProps {
  config: BimtekConfig;
  totalParticipants: number;
  onSelectRegister: () => void;
  onSelectAttendance: () => void;
  onSelectAdmin: () => void;
}

export default function WelcomeScreen({
  config,
  totalParticipants,
  onSelectRegister,
  onSelectAttendance,
  onSelectAdmin,
}: WelcomeScreenProps) {
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setDateStr(now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full flex flex-col justify-between min-h-[calc(100vh-120px)] py-6 animate-fade-in">
      {/* Brand Header */}
      <div className="text-center space-y-4 pt-2 mb-4">
        <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl border border-slate-100 shadow-[0_4px_20px_rgba(15,118,110,0.06)] hover:shadow-[0_4px_24px_rgba(15,118,110,0.1)] transition-all duration-300">
          <svg className="w-14 h-14 text-teal-600 shrink-0" viewBox="0 0 100 80" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10 50 C25 25, 35 15, 38 10 C40 15, 43 35, 45 45" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M90 50 C75 25, 65 15, 62 10 C60 15, 57 35, 55 45" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            <path d="M45 45 C47 40, 50 35, 55 45" stroke="currentColor" strokeWidth="2.5" />
            <path d="M10 50 H90 L95 65 H5 L10 50 Z" fill="currentColor" opacity="0.08" />
            <path d="M20 54 H80 M25 58 H75 M30 62 H70" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            <Landmark className="relative -top-1 w-3.5 h-3.5 mx-auto text-emerald-500 block mt-1" />
          </svg>
        </div>
        
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-slate-800 uppercase px-4 leading-tight">
            Absensi Mandiri Bimtek
          </h1>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 bg-teal-50/70 border border-teal-100/60 px-4 py-1.5 rounded-full uppercase tracking-wider">
            <span>Dinas Pariwisata Sumatera Barat</span>
          </p>
        </div>
      </div>

      {/* Main Container Information and Buttons */}
      <div className="max-w-md w-full mx-auto space-y-6 px-4">
        {/* Active Technical Guidance Card */}
        <div className="bg-white rounded-2xl p-6 border border-slate-100/80 shadow-[0_4px_24px_rgba(0,0,0,0.02)] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-tr from-emerald-500/5 to-teal-500/5 rounded-bl-[60px] pointer-events-none"></div>
          
          <div className="flex justify-between items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] bg-emerald-50 border border-emerald-100/40 text-emerald-700 px-3 py-1 rounded-full font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Sistem Aktif
            </span>
            <div className="font-mono text-xs text-slate-500 font-semibold flex items-center gap-1.5 bg-slate-50 border border-slate-100 px-3 py-1 rounded-lg">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{timeStr || '--:--:--'}</span>
            </div>
          </div>

          <h3 className="text-base sm:text-lg font-bold text-slate-800 mt-4 font-display leading-snug">
            {config.title}
          </h3>

          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 text-sm">
            <div>
              <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Tempat Acara</span>
              <span className="font-semibold text-slate-700 mt-1 block leading-relaxed">{config.location}</span>
            </div>
            <div>
              <span className="block text-[10px] uppercase font-bold tracking-wider text-slate-400">Durasi Acara</span>
              <span className="font-bold text-teal-600 mt-1 block">
                {config.durationDays > 1 ? `Hari ke-${config.activeDay} dari ${config.durationDays} Hari` : "1 Hari Penuh"}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons Split-Cards */}
        <div className="space-y-4">
          {/* Button 1: Registration */}
          <button
            onClick={onSelectRegister}
            id="register-action-card"
            className="w-full text-left bg-white hover:bg-slate-50/50 border border-slate-100 hover:border-teal-500/80 active:ring-4 active:ring-teal-50 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_8px_30px_rgba(15,118,110,0.03)] transition-all duration-300 flex items-center justify-between gap-4 group cursor-pointer relative"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-50/60 group-hover:bg-teal-100/60 flex items-center justify-center text-teal-600 group-hover:scale-105 transition-all duration-300 shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800 font-display text-sm sm:text-base group-hover:text-teal-700 transition">
                  Pendaftaran Peserta
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Cukup <span className="font-semibold text-slate-600">sekali saja</span> di awal rangkaian acara.
                </p>
              </div>
            </div>
            <div className="w-8 h-8 rounded-full border border-slate-100 group-hover:bg-teal-600 group-hover:text-white flex items-center justify-center text-slate-400 group-hover:border-transparent transition-all duration-300 shrink-0 shadow-sm">
              <span className="text-sm font-semibold">→</span>
            </div>
          </button>

          {/* Button 2: Attendance */}
          {config.durationDays > 1 && (
            <button
              onClick={onSelectAttendance}
              id="attendance-action-card"
              className="w-full text-left bg-white hover:bg-slate-50/50 border border-slate-100 hover:border-emerald-500/80 active:ring-4 active:ring-emerald-50 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_8px_30px_rgba(16,185,129,0.03)] transition-all duration-300 flex items-center justify-between gap-4 group cursor-pointer relative"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50/60 group-hover:bg-emerald-100/60 flex items-center justify-center text-emerald-600 group-hover:scale-105 transition-all duration-300 shrink-0">
                  <CalendarCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 font-display text-sm sm:text-base group-hover:text-emerald-700 transition">
                    Absensi Harian Mandiri
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Gunakan NIK Anda untuk melengkapi daftar hadir harian.
                  </p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full border border-slate-100 group-hover:bg-emerald-600 group-hover:text-white flex items-center justify-center text-slate-400 group-hover:border-transparent transition-all duration-300 shrink-0 shadow-sm">
                <span className="text-sm font-semibold">→</span>
              </div>
            </button>
          )}
        </div>

        {/* Live Participants Indicator Display */}
        <div className="flex items-center justify-center py-1 mt-2 text-center text-xs text-slate-400">
          <div className="flex items-center gap-2 bg-slate-50/80 px-4 py-2 border border-slate-100 rounded-full shadow-[0_2px_8px_rgba(0,0,0,0.01)] select-none">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span className="font-medium text-slate-500">
              Tercatat: <strong className="text-slate-700 font-extrabold">{totalParticipants}</strong> Peserta Terdaftar
            </span>
          </div>
        </div>
      </div>

      {/* Footer Branding and Committee Trigger */}
      <div className="text-center mt-8 border-t border-slate-100/70 pt-6 space-y-3">
        <p className="text-[10px] font-bold text-slate-400 font-sans tracking-wider leading-none uppercase">
          {dateStr || "Sumatera Barat"}
        </p>
        <p className="text-[9px] text-slate-300 uppercase tracking-widest select-none font-semibold">
          © 2026 DINAS PARIWISATA SUMBAR
        </p>

        {/* Admin Secret/Setting link */}
        <div className="pt-2">
          <button
            onClick={onSelectAdmin}
            id="admin-settings-trigger"
            className="inline-flex items-center gap-2 border border-slate-100 hover:border-slate-200 bg-white hover:bg-slate-50 active:scale-95 text-slate-500 hover:text-slate-700 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-[0_2px_10px_rgba(0,0,0,0.02)] cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400 group-hover:rotate-45 transition-transform" />
            <span>Menu Panitia / Konfigurasi Acara</span>
          </button>
        </div>
      </div>
    </div>
  );
}
