/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Participant, AttendanceLog, BimtekConfig } from '../types';
import { Printer, X, FileCheck, Layers } from 'lucide-react';

interface PrintAttendanceSheetProps {
  participants: Participant[];
  attendanceLogs: AttendanceLog[];
  config: BimtekConfig;
  onClose: () => void;
}

export default function PrintAttendanceSheet({
  participants,
  attendanceLogs,
  config,
  onClose,
}: PrintAttendanceSheetProps) {
  const handlePrint = () => {
    window.print();
  };

  // Format date helper
  const getFormattedDate = (dateStr?: string) => {
    if (!dateStr) return new Date().toLocaleDateString('id-ID', { dateStyle: 'long' });
    try {
      return new Date(dateStr).toLocaleDateString('id-ID', { dateStyle: 'long' });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md z-50 flex flex-col font-sans print:absolute print:inset-0 print:bg-white print:p-0">
      {/* Non-printable Control Header bar */}
      <div className="bg-slate-900 border-b border-secondary-700/60 p-4 text-white flex items-center justify-between shadow-md print:hidden shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-800 text-emerald-100 rounded-xl flex items-center justify-center shadow-lg">
            <Layers className="w-5 h-5" />
          </div>
          <div className="text-left">
            <h1 className="text-sm font-bold font-display leading-tight">Cetak Absensi Kolektif (Eviden)</h1>
            <p className="text-[10px] text-slate-400">Menampilkan daftar hadir digital {participants.length} peserta bertanda tangan untuk bukti rincian fisik / PDF.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-950/20 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Cetak / Ekspor PDF Absensi
          </button>
          
          <button
            onClick={onClose}
            className="p-2 border border-slate-700 bg-slate-800 text-slate-400 hover:text-white rounded-xl transition cursor-pointer"
            title="Tutup Preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Printable Area Wrapper */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-150 print:bg-white print:p-0 print:overflow-visible">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl p-6 md:p-10 shadow-2xl print:shadow-none print:border-0 print:p-0">
          
          {/* Printable Document Title Header (Kop Surat Instansi) */}
          <div className="text-center border-b-4 border-slate-800 pb-5 mb-6 print:mt-2">
            <h2 className="text-lg md:text-xl font-black text-slate-950 uppercase tracking-wide font-display">
              DAFTAR HADIR KOLEKTIF PESERTA (EVIDEN)
            </h2>
            <p className="text-xs md:text-sm font-bold text-teal-800 tracking-wider uppercase font-sans mt-1">
              {config.organizer || "DINAS PARIWISATA PROVINSI SUMATERA BARAT"}
            </p>
            <div className="h-[2px] bg-slate-400 mt-2 mb-3"></div>
            
            {/* Event Description Meta Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-y-1.5 gap-x-6 text-[11px] font-sans text-slate-700 text-left max-w-2xl mx-auto bg-slate-50/50 p-3 rounded-xl border border-slate-100 print:bg-transparent print:border-0 print:p-0">
              <div className="flex">
                <span className="w-24 font-bold shrink-0">Kegiatan</span>
                <span className="mr-2">:</span>
                <span className="font-semibold text-slate-900 leading-normal">{config.title}</span>
              </div>
              <div className="flex">
                <span className="w-24 font-bold shrink-0">Hari Kegiatan</span>
                <span className="mr-2">:</span>
                <span className="font-semibold text-slate-900">Total {config.durationDays} Hari (Status: Hari Aktif ke-{config.activeDay})</span>
              </div>
              <div className="flex">
                <span className="w-24 font-bold shrink-0">Tempat</span>
                <span className="mr-2">:</span>
                <span className="font-semibold text-slate-900 leading-normal">{config.location}</span>
              </div>
              <div className="flex">
                <span className="w-24 font-bold shrink-0">Tanggal Mulai</span>
                <span className="mr-2">:</span>
                <span className="font-semibold text-slate-900">{getFormattedDate(config.startDate)}</span>
              </div>
            </div>
          </div>

          {/* Printable Matrix Attendance Table */}
          <div className="overflow-hidden border border-slate-350 rounded-xl shadow-xs mt-6 print:border-slate-400 print:rounded-none">
            <table className="w-full text-[10.5px] border-collapse text-left">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-350 text-[9.5px] text-slate-800 font-bold uppercase tracking-wider print:bg-slate-100 print:border-b-2 print:border-slate-400">
                  <th className="p-3 text-center border-r border-slate-350 print:border-slate-400 w-10">No.</th>
                  <th className="p-3 border-r border-slate-350 print:border-slate-400">Identitas / Nama Peserta</th>
                  <th className="p-3 border-r border-slate-350 print:border-slate-400">Instansi / Utusan</th>
                  
                  {/* Generate duration columns */}
                  {Array.from({ length: config.durationDays }).map((_, i) => (
                    <th key={i} className="p-3 text-center border-r last:border-r-0 border-slate-350 print:border-slate-400 w-28 font-display">
                      Hari Ke-{i + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-300 print:divide-slate-400">
                {participants.length === 0 ? (
                  <tr>
                    <td 
                      colSpan={3 + config.durationDays} 
                      className="p-8 text-center text-slate-400 font-medium italic"
                    >
                      Belum ada peserta terdaftar.
                    </td>
                  </tr>
                ) : (
                  participants.map((p, index) => (
                    <tr 
                      key={p.nik} 
                      className="hover:bg-slate-50/40 page-break-inside-avoid print:bg-white"
                      style={{ pageBreakInside: 'avoid' }}
                    >
                      <td className="p-3 text-center text-slate-500 font-bold border-r border-slate-300 print:border-slate-400">
                        {index + 1}
                      </td>
                      <td className="p-3 border-r border-slate-300 print:border-slate-400 font-sans">
                        <span className="block font-bold text-slate-900 uppercase tracking-tight">{p.nama}</span>
                        <span className="text-[8.5px] font-mono font-medium text-slate-400 block mt-0.5 print:text-slate-500">NIK: {p.nik}</span>
                      </td>
                      <td className="p-3 border-r border-slate-300 print:border-slate-400 font-semibold text-slate-700">
                        {p.instansi}
                      </td>

                      {/* Check-in signature grid columns */}
                      {Array.from({ length: config.durationDays }).map((_, i) => {
                        const dayNum = i + 1;
                        // Find check-in entry for user
                        const log = attendanceLogs.find(l => l.nik === p.nik && l.day === dayNum);
                        
                        return (
                          <td 
                            key={i} 
                            className="p-1 px-1 border-r last:border-r-0 border-slate-300 print:border-slate-400 text-center bg-slate-50/10"
                          >
                            {log ? (
                              <div className="flex flex-col items-center justify-center space-y-0.5 py-0.5">
                                <div className="max-h-12 flex items-center justify-center bg-white border border-slate-200 rounded p-0.5 h-12 w-24 overflow-hidden relative shadow-2xs print:border-slate-300">
                                  {log.signatureBase64 ? (
                                    <img 
                                      src={log.signatureBase64} 
                                      alt="Signature" 
                                      className="object-contain h-10 w-auto text-center mx-auto" 
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <span className="text-[7.5px] text-teal-800/80 font-bold font-mono">HADIR</span>
                                  )}
                                  {/* Signature Grid positioning context / numbering */}
                                  <span className="absolute bottom-0 right-0 h-3 text-[5.5px] bg-slate-100 px-1 font-mono font-bold border-t border-l border-slate-200 text-slate-400">
                                    H{dayNum}
                                  </span>
                                </div>
                                <span className="text-[7px] font-mono font-bold text-slate-600 block leading-none">
                                  {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' })} WIB
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center justify-center p-2.5 h-11 italic text-slate-300 font-semibold font-mono text-[9px] select-none text-center">
                                -
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Legal / Accountability Sign-off Footer block (Tanda Tangan Panitia SPTB) */}
          <div className="mt-12 grid grid-cols-2 gap-6 text-[11px] font-sans text-slate-700 break-inside-avoid print:mt-10" style={{ pageBreakInside: 'avoid' }}>
            <div className="space-y-1.5 text-left border border-slate-100 rounded-xl p-4 bg-slate-50/30 print:border-0 print:p-0">
              <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-bold font-mono">REKAP STATUS ABSENSI</span>
              <div>Total Peserta Terdaftar: <strong className="text-slate-900">{participants.length} Orang</strong></div>
              <div>Persentase Rata-rata Kehadiran: <strong className="text-slate-900">{participants.length > 0 ? Math.round((attendanceLogs.length / (participants.length * config.durationDays)) * 100) : 0}%</strong></div>
              <div className="text-[9.5px] text-slate-400 font-mono mt-1 font-semibold leading-normal">
                Dokumen bukti eviden diterbitkan otomatis terintegrasi online cloud oleh sistem portal registrasi elektronik.
              </div>
            </div>

            <div className="text-center flex flex-col items-center justify-between min-h-32">
              <div className="space-y-1 text-center">
                <span>Padang, {getFormattedDate()}</span>
                <span className="block font-bold text-slate-800">Pejabat Pelaksana Teknis Kegiatan (PPTK)</span>
              </div>
              
              {/* Write/Physical Sign slot placeholder */}
              <div className="h-12 w-48 border-b border-dashed border-slate-400/80 print:border-slate-500"></div>

              <div className="space-y-0.5 text-center">
                <strong className="block text-slate-900 uppercase underline text-xs">___________________________________</strong>
                <span className="block font-mono text-[9.5px] text-slate-500">NIP. </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
