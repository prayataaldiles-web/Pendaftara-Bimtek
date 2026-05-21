/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Participant, BimtekConfig } from '../types';
import { Printer, X, FileText, CheckCircle, Award } from 'lucide-react';

interface PrintAllEvidenProps {
  participants: Participant[];
  config: BimtekConfig;
  onClose: () => void;
}

export default function PrintAllEviden({ participants, config, onClose }: PrintAllEvidenProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-50 flex flex-col font-sans print:absolute print:inset-0 print:bg-white print:p-0">
      {/* Non-printable Control Header bar */}
      <div className="bg-slate-900 border-b border-slate-700/60 p-4 text-white flex items-center justify-between shadow-md print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-800 text-teal-200 rounded-xl flex items-center justify-center shadow-lg">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold font-display leading-tight">Cetak Kolektif Berkas Eviden</h1>
            <p className="text-[10px] text-slate-400">Menampilkan {participants.length} berkas registrasi peserta untuk pencetakan dokumen fisik / ekspor PDF.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-lg shadow-emerald-950/20 transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Mulai Cetak / PDF ({participants.length} Berkas)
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
      <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-slate-100 print:bg-white print:p-0 print:overflow-visible">
        <div className="max-w-4xl mx-auto bg-white rounded-2xl p-6 md:p-8 shadow-xl print:shadow-none print:border-0 print:p-0">
          
          {/* Printable Document Title */}
          <div className="border-b-4 border-slate-800 pb-5 mb-8 text-center print:mt-4">
            <div className="flex items-center justify-center gap-2.5 mb-1.5">
              <Award className="w-8 h-8 text-teal-700 hidden print:block" />
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-wide font-display">
                LAMPIRAN DATA EVIDEN & REKAP REGISTRASI PESERTA
              </h2>
            </div>
            <p className="text-xs font-bold text-teal-800 tracking-wider uppercase font-sans mb-1">
              {config.organizer || "DINAS PARIWISATA PROVINSI SUMATERA BARAT"}
            </p>
            <p className="text-[11px] font-semibold text-slate-500 max-w-xl mx-auto italic leading-tight">
              Acara: {config.title} • Lokasi: {config.location}
            </p>
            <p className="text-[10px] text-slate-400 font-mono mt-1.5">
              Dicetak pada tanggal: {new Date().toLocaleString("id-ID")}
            </p>
          </div>

          {/* Loop over participants */}
          <div className="space-y-10">
            {participants.map((p, index) => {
              const raw = p.rawKtpData || {};
              return (
                <div 
                  key={p.nik} 
                  className="border border-slate-250 rounded-2xl overflow-hidden shadow-xs break-inside-avoid bg-white print:border-slate-300 print:rounded-xl"
                  style={{ pageBreakInside: 'avoid' }}
                >
                  {/* Participant Title Banner */}
                  <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between print:bg-slate-100 print:text-slate-800 print:border-b print:border-slate-300">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-teal-800 text-teal-200 flex items-center justify-center text-xs font-bold print:bg-slate-300 print:text-slate-800">
                        {index + 1}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold font-display tracking-tight uppercase">{p.nama}</h3>
                        <p className="text-[9.5px] text-slate-400 font-mono print:text-slate-500">NIK: {p.nik}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2.5 py-0.5 rounded-full font-semibold print:bg-emerald-100 print:text-emerald-800">
                        UTUSAN: {p.instansi}
                      </span>
                    </div>
                  </div>

                  {/* Portfolio grid details */}
                  <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 text-xs text-slate-700 bg-slate-50/20">
                    
                    {/* Columns 1: Details & AI parse */}
                    <div className="md:col-span-4 space-y-3.5 border-r border-slate-100 pr-4 print:border-slate-200">
                      <div>
                        <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-bold font-mono">No. WhatsApp</span>
                        <span className="text-xs font-bold font-mono text-slate-800">{p.phone}</span>
                      </div>
                      
                      <div>
                        <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-bold font-mono">Waktu Registrasi</span>
                        <span className="text-[11px] font-semibold text-slate-600">
                          {new Date(p.registeredAt).toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short"
                          })}
                        </span>
                      </div>

                      <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2 print:border-slate-300">
                        <span className="block text-[8px] uppercase tracking-wider text-teal-700 font-black">Data Kependudukan (AI Gemini)</span>
                        
                        <div>
                          <span className="text-[8px] text-slate-400 block uppercase">Alamat Lengkap</span>
                          <span className="text-[10px] font-bold text-slate-700 block leading-tight">
                            {raw.alamat || "-"}
                            {raw.rtRw ? ` RT/RW ${raw.rtRw}` : ''}
                            {raw.kelDesa ? `, Kel/Desa ${raw.kelDesa}` : ''}
                            {raw.kecamatan ? `, Kec ${raw.kecamatan}` : ''}
                            {raw.kabupaten ? `, ${raw.kabupaten}` : ''}
                            {raw.provinsi ? `, Prov ${raw.provinsi}` : ''}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[9px]">
                          <div>
                            <span className="text-slate-400 block text-[7.5px] uppercase">Tempat, Tgl Lahir</span>
                            <span className="font-semibold text-slate-700 block truncate">
                              {raw.tempatLahir ? `${raw.tempatLahir}, ${raw.tanggalLahir || ''}` : '-'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[7.5px] uppercase">Jenis Kelamin</span>
                            <span className="font-semibold text-slate-700 block capitalize">
                              {raw.jenisKelamin ? raw.jenisKelamin.toLowerCase() : '-'}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[7.5px] uppercase">Pekerjaan</span>
                            <span className="font-semibold text-slate-700 block capitalize truncate">{raw.pekerjaan ? raw.pekerjaan.toLowerCase() : '-'}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block text-[7.5px] uppercase">Agama / Status</span>
                            <span className="font-semibold text-slate-700 block capitalize truncate">{raw.agama ? `${raw.agama.toLowerCase()} / ${raw.statusPerkawinan ? raw.statusPerkawinan.toLowerCase() : ''}` : '-'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Columns 2: Photo KTP */}
                    <div className="md:col-span-5 flex flex-col justify-between">
                      <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-bold font-mono mb-1.5">Arsip Dokumen KTP</span>
                      {p.ktpBase64 ? (
                        <div className="border border-slate-200 rounded-xl bg-slate-50 p-1.5 aspect-[3/2] flex items-center justify-center overflow-hidden flex-1 print:border-slate-300">
                          <img 
                            src={p.ktpBase64} 
                            alt={`KTP ${p.nama}`} 
                            className="object-contain max-h-36 w-full rounded-lg shadow-sm" 
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 flex flex-col items-center justify-center text-center flex-1 bg-slate-50 italic text-slate-400 text-[10px]">
                          Tidak ada foto KTP
                        </div>
                      )}
                    </div>

                    {/* Columns 3: Digital Signature */}
                    <div className="md:col-span-3 flex flex-col justify-between">
                      <span className="block text-[8.5px] uppercase tracking-wider text-slate-400 font-bold font-mono mb-1.5">Spesimen Tanda Tangan</span>
                      {p.signatureBase64 ? (
                        <div className="border border-slate-200 rounded-xl bg-slate-50 p-2 aspect-[4/3] flex flex-col items-center justify-center overflow-hidden flex-1 print:border-slate-300">
                          <img 
                            src={p.signatureBase64} 
                            alt={`Ttd ${p.nama}`} 
                            className="object-contain max-h-24 w-auto drop-shadow-sm pointer-events-none" 
                            referrerPolicy="no-referrer"
                          />
                          <div className="w-full border-t border-dashed border-slate-200 mt-2 pt-1 text-center text-[8px] text-slate-400 font-mono font-bold">
                            TANDA TANGAN SAH
                          </div>
                        </div>
                      ) : (
                        <div className="border border-slate-200 rounded-xl p-4 flex items-center justify-center text-center flex-1 bg-slate-50 italic text-slate-400 text-[10px] print:border-slate-300">
                          Belum bertanda tangan
                        </div>
                      )}
                    </div>

                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer of evidence collection */}
          <div className="mt-12 pt-8 border-t border-slate-200 text-center text-[10px] text-slate-400 font-semibold flex justify-between uppercase font-mono">
            <span>DOKUMEN ABSENSI & REGISTRASI DIGITAL</span>
            <span>HALAMAN UTAMA EVIDEN PANITIA</span>
          </div>

        </div>
      </div>
    </div>
  );
}
