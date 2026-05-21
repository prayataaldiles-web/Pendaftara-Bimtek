/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Participant, BimtekConfig } from '../types';
import KtpUpload from './KtpUpload';
import SignatureCanvas from './SignatureCanvas';
import ParticipantCard from './ParticipantCard';
import { ArrowLeft, User, Milestone, ShieldCheck, Mail, Phone, Building2, CheckCircle, AlertOctagon, Sparkles, Cpu, Check, Loader2 } from 'lucide-react';

interface RegistrationFormProps {
  config: BimtekConfig;
  existingParticipants: Participant[];
  onRegisterSuccess: (newParticipant: Participant) => void;
  onBackToHome: () => void;
}

const SUMBAR_KAB_KOTA = [
  "Kota Padang",
  "Kota Bukittinggi",
  "Kota Pariaman",
  "Kota Payakumbuh",
  "Kota Padang Panjang",
  "Kota Solok",
  "Kota Sawahlunto",
  "Kab. Agam",
  "Kab. Lima Puluh Kota",
  "Kab. Tanah Datar",
  "Kab. Padang Pariaman",
  "Kab. Pesisir Selatan",
  "Kab. Solok",
  "Kab. Solok Selatan",
  "Kab. Sijunjung",
  "Kab. Dharmasraya",
  "Kab. Pasaman",
  "Kab. Pasaman Barat",
  "Kab. Kepulauan Mentawai"
];

export default function RegistrationForm({
  config,
  existingParticipants,
  onRegisterSuccess,
  onBackToHome,
}: RegistrationFormProps) {
  // Navigation steps: 1 = Form Input & Uploads & Signature, 2 = Success
  const [step, setStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Registration States
  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [instansiType, setInstansiType] = useState('sumbar'); // or 'other'
  const [selectedKabKota, setSelectedKabKota] = useState(SUMBAR_KAB_KOTA[0]);
  const [customInstansi, setCustomInstansi] = useState('');
  const [phone, setPhone] = useState('');
  const [ktpPhoto, setKtpPhoto] = useState('');
  const [signature, setSignature] = useState('');
  const [registeredParticipant, setRegisteredParticipant] = useState<Participant | null>(null);

  // KTP AI Scan states
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [scanSuccess, setScanSuccess] = useState<boolean | null>(null);
  const [rawKtpData, setRawKtpData] = useState<Record<string, any> | undefined>(undefined);

  const handleKtpUpload = async (base64: string) => {
    setKtpPhoto(base64);
    if (!base64) {
      setScanSuccess(null);
      setScanStatus('');
      return;
    }

    setIsScanning(true);
    setScanStatus('Sedang menganalisis foto KTP Anda dengan Gemini AI...');
    setScanSuccess(null);

    try {
      const response = await fetch('/api/gemini/scan-ktp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ imageBase64: base64 }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Server mengalami kegagalan saat memproses foto.');
      }

      const data = await response.json();
      setRawKtpData(data);
      if (data.nik) {
        setNik(data.nik);
      }
      if (data.nama) {
        // Automatically capitalise extracted name to make it look professional
        setNama(data.nama.toUpperCase());
      }
      
      if (data.isBlurry) {
        setScanSuccess(false);
        setScanStatus('⚠️ Foto KTP terdeteksi kurang jelas/buram. Silakan periksa hasil pengisian otomatis atau ketik NIK & Nama Anda secara manual pada kolom di bawah.');
      } else if (data.nik && data.nama) {
        setScanSuccess(true);
        setScanStatus('Data NIK & Nama berhasil diisi otomatis menggunakan AI!');
      } else {
        setScanSuccess(false);
        setScanStatus('Foto terunggah, silakan isi NIK dan Nama secara manual.');
      }
    } catch (err: any) {
      console.error("AI KTP Scan Error:", err);
      setScanSuccess(false);
      
      const errMsg = err.message || '';
      if (errMsg.includes('GEMINI_API_KEY') || errMsg.includes('not defined')) {
        setScanStatus('⚠️ Gagal Memindai: Kunci API (GEMINI_API_KEY) belum dipasang. Silakan buka menu "Settings / Secrets" di kanan atas AI Studio untuk mengaktifkan fitur scan AI, atau ketik identitas Anda secara manual.');
      } else {
        setScanStatus(`⚠️ Gagal memindai gambar otomatis (${errMsg}). Silakan pastikan foto KTP terang & jelas, atau isi NIK & Nama secara manual.`);
      }
    } finally {
      setIsScanning(false);
    }
  };

  const getFullInstansi = () => {
    if (instansiType === 'sumbar') {
      return selectedKabKota;
    }
    return customInstansi.trim() || 'Utusan Lainnya';
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!nama.trim()) {
      newErrors.nama = 'Nama lengkap wajib diisi.';
    }
    
    // NIK validation (Must be exactly 16 numbers)
    const cleanNik = nik.trim().replace(/\s+/g, '');
    if (!cleanNik) {
      newErrors.nik = 'NIK wajib diisi.';
    } else if (!/^\d{16}$/.test(cleanNik)) {
      newErrors.nik = 'NIK harus berupa 16 digit angka.';
    } else if (existingParticipants.some(p => p.nik === cleanNik)) {
      newErrors.nik = 'NIK ini sudah terdaftar sebelumnya.';
    }

    if (instansiType === 'other' && !customInstansi.trim()) {
      newErrors.customInstansi = 'Nama instansi/kota utusan wajib diisi.';
    }

    // WA/HP validation
    const cleanPhone = phone.trim().replace(/[-\s+()]/g, '');
    if (!cleanPhone) {
      newErrors.phone = 'Nomor WhatsApp wajib diisi.';
    } else if (cleanPhone.length < 8 || cleanPhone.length > 15 || !/^\d+$/.test(cleanPhone)) {
      newErrors.phone = 'Format nomor WhatsApp tidak valid (Gunakan angka).';
    }

    if (!signature) {
      newErrors.signature = 'Tanda tangan digital wajib diisi.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBackStep = () => {
    onBackToHome();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (step !== 1) return;

    if (validateForm()) {
      const finalParticipant: Participant = {
        nik: nik.trim(),
        nama: nama.trim(),
        instansi: getFullInstansi(),
        phone: phone.trim(),
        ktpBase64: ktpPhoto || undefined,
        signatureBase64: signature,
        registeredAt: new Date().toISOString(),
        rawKtpData: rawKtpData || undefined,
      };

      // Notify parent to append array and save
      onRegisterSuccess(finalParticipant);
      setRegisteredParticipant(finalParticipant);
      setStep(2);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-white rounded-3xl shadow-[0_8px_40px_rgba(0,0,0,0.02)] border border-slate-100/90 p-6 sm:p-8 animate-fade-in text-left">
      
      {/* Header Form */}
      <div className="flex items-center gap-4 border-b border-slate-100 pb-5 mb-6 print:hidden">
        <button
          onClick={handleBackStep}
          id="reg-back-btn"
          type="button"
          className="p-2 rounded-xl border border-slate-100 bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 active:scale-95 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h2 className="text-base sm:text-lg font-extrabold font-display text-slate-800 leading-none">
            Pendaftaran Baru
          </h2>
          <p className="text-xs text-slate-400 mt-1.5 font-sans font-medium">
            Bimtek Dinas Pariwisata Prov. Sumbar
          </p>
        </div>
      </div>

      {/* STEP 1: Personal Data Form & Signature (Single unified screen) */}
      {step === 1 && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="bg-teal-50/20 border border-teal-500/10 text-slate-600 p-4 rounded-2xl text-xs sm:text-sm leading-relaxed text-center font-sans shadow-sm font-medium">
            Isi identitas Anda, unggah/ambil foto KTP untuk pengisian otomatis, dan lengkapi tanda tangan digital di bawah.
          </div>

          {/* Upload KTP */}
          <div className="space-y-2.5">
            <label className="text-xs uppercase tracking-wider text-slate-500 font-bold ml-1 flex items-center gap-1.5 text-slate-600">
              <Sparkles className="w-4 h-4 text-teal-600" />
              <span>Ambil / Unggah Foto KTP (Opsional - Auto-Fill)</span>
            </label>
            <KtpUpload
              onPhotoUploaded={(base64) => handleKtpUpload(base64)}
              savedPhotoUrl={ktpPhoto}
            />
            <p className="text-[10px] text-slate-400 mt-1.5 italic font-sans leading-normal ml-1 font-medium">
              * Tips: Jika kamera buram, silakan langsung ketik NIK dan Nama Anda secara manual pada kolom di bawah.
            </p>
            {errors.ktpPhoto && (
              <div className="flex items-center gap-2 bg-red-50 border border-red-100/50 p-3 rounded-lg text-xs leading-none mt-1.5 text-red-600">
                <AlertOctagon className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errors.ktpPhoto}</span>
              </div>
            )}
          </div>

          {/* AI Scanner Loading Process */}
          {(isScanning || scanStatus) && (
            <div className={`p-4 rounded-2xl border flex flex-col gap-2.5 transition text-xs ${scanSuccess === true ? 'bg-emerald-50 border-emerald-100/50 text-emerald-800' : scanSuccess === false ? 'bg-amber-50 border-amber-100/50 text-amber-800' : 'bg-teal-50 border-teal-100/50 text-teal-800'}`}>
              <div className="flex items-center gap-2 font-semibold">
                {isScanning ? (
                  <Loader2 className="w-4 h-4 text-teal-600 animate-spin shrink-0" />
                ) : scanSuccess === true ? (
                  <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 animate-pulse" />
                ) : (
                  <AlertOctagon className="w-4 h-4 text-amber-600 shrink-0" />
                )}
                <span>{scanStatus}</span>
              </div>
              {isScanning && (
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-teal-600 h-1.5 rounded-full animate-[shimmer_1.5s_infinite_linear]" style={{ width: '85%', backgroundImage: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }}></div>
                </div>
              )}
            </div>
          )}

          {/* NIK Field */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center ml-1">
              <label className="text-xs uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>NIK (16 Digit KTP)</span>
                <span className="text-red-500">*</span>
              </label>
              {scanSuccess && nik && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 animate-pulse shadow-sm">
                  <Sparkles className="w-3 h-3 shrink-0" /> Auto-fill AI
                </span>
              )}
            </div>
            <input
              type="text"
              id="input-nik"
              maxLength={16}
              value={nik}
              onChange={(e) => setNik(e.target.value.replace(/\D/g, ''))}
              placeholder="Ketik 16 digit NIK Anda secara manual"
              className={`w-full text-sm rounded-xl px-4 py-3 border bg-slate-50/50 hover:bg-slate-50/30 focus:bg-white h-11 transition-all duration-200 font-mono tracking-wider focus:outline-none focus:ring-4 ${errors.nik ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-teal-500/10 focus:border-teal-500'}`}
            />
            {errors.nik && <p className="text-[10px] text-red-600 pl-1 mt-1 font-semibold">{errors.nik}</p>}
          </div>

          {/* Nama Lengkap */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center ml-1">
              <label className="text-xs uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1.5">
                <User className="w-4 h-4 text-teal-600" />
                <span>Nama Lengkap</span>
                <span className="text-red-500">*</span>
              </label>
              {scanSuccess && nama && (
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-full flex items-center gap-1 animate-pulse shadow-sm">
                  <Sparkles className="w-3 h-3 shrink-0" /> Auto-fill AI
                </span>
              )}
            </div>
            <input
              type="text"
              id="input-nama"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Ketik nama lengkap Anda sesuai KTP"
              className={`w-full text-sm rounded-xl px-4 py-3 border bg-slate-50/50 hover:bg-slate-50/30 focus:bg-white h-11 transition-all duration-200 focus:outline-none focus:ring-4 ${errors.nama ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-teal-500/10 focus:border-teal-500'}`}
            />
            {errors.nama && <p className="text-[10px] text-red-600 pl-1 mt-1 font-semibold">{errors.nama}</p>}
          </div>

          {/* Instansi Dropdown / Chooser */}
          <div className="space-y-1.5">
            <label className="text-xs uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1.5 ml-1">
              <Building2 className="w-4 h-4 text-teal-600" />
              Instansi / Kabupaten / Kota Utusan
            </label>
            <div className="flex gap-2 mb-3 bg-slate-50 border border-slate-100 p-1 rounded-xl">
              <button
                type="button"
                id="instansi-sumbar-tab"
                onClick={() => setInstansiType('sumbar')}
                className={`flex-1 text-center py-2 rounded-lg text-xs font-bold transition-all duration-250 select-none cursor-pointer ${instansiType === 'sumbar' ? 'bg-white text-teal-700 shadow-[0_2px_8px_rgba(15,118,110,0.08)] border border-teal-500/5' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Sumatera Barat
              </button>
              <button
                type="button"
                id="instansi-lainnya-tab"
                onClick={() => setInstansiType('other')}
                className={`flex-1 text-center py-2 rounded-lg text-xs font-bold transition-all duration-250 select-none cursor-pointer ${instansiType === 'other' ? 'bg-white text-teal-700 shadow-[0_2px_8px_rgba(15,118,110,0.08)] border border-teal-500/5' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Instansi Lain
              </button>
            </div>

            {instansiType === 'sumbar' ? (
              <select
                id="select-kab-kota"
                value={selectedKabKota}
                onChange={(e) => setSelectedKabKota(e.target.value)}
                className="w-full text-sm rounded-xl px-4 py-2.5 border border-slate-200 bg-slate-50/50 hover:bg-slate-50/30 focus:bg-white h-11 transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500"
              >
                {SUMBAR_KAB_KOTA.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                id="input-instansi-custom"
                value={customInstansi}
                onChange={(e) => setCustomInstansi(e.target.value)}
                placeholder="Tulis instansi (Contoh: BPPD Sumbar)"
                className={`w-full text-sm rounded-xl px-4 py-3 border bg-slate-50/50 hover:bg-slate-50/30 focus:bg-white h-11 transition-all duration-200 focus:outline-none focus:ring-4 ${errors.customInstansi ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-teal-500/10 focus:border-teal-500'}`}
              />
            )}
            {errors.customInstansi && <p className="text-[10px] text-red-600 pl-1 mt-1 font-semibold">{errors.customInstansi}</p>}
          </div>

          {/* Nomor WhatsApp */}
          <div className="space-y-1.5 pb-2">
            <label className="text-xs uppercase tracking-wider text-slate-500 font-bold flex items-center gap-1.5 ml-1">
              <Phone className="w-4 h-4 text-teal-600" />
              No. Handphone (WhatsApp)
            </label>
            <input
              type="text"
              id="input-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/[^\d+]/g, ''))}
              placeholder="Contoh: 081234567890"
              className={`w-full text-sm rounded-xl px-4 py-3 border bg-slate-50/50 hover:bg-slate-50/30 focus:bg-white h-11 transition-all duration-200 focus:outline-none focus:ring-4 ${errors.phone ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-teal-500/10 focus:border-teal-500'}`}
            />
            {errors.phone && <p className="text-[10px] text-red-600 pl-1 mt-1 font-semibold">{errors.phone}</p>}
          </div>

          {/* Tanda Tangan */}
          <div className="space-y-2.5 pt-5 border-t border-slate-100">
            <label className="text-xs uppercase tracking-wider text-slate-500 font-bold ml-1 flex items-center gap-1.5">
              <span>Bubuhkan Tanda Tangan Digital Anda</span>
              <span className="text-red-500">*</span>
            </label>
            <SignatureCanvas
              onSave={(base64) => setSignature(base64)}
              onClear={() => setSignature('')}
              placeholder="Tulis tanda tangan dengan jari di dalam kotak"
            />
            {errors.signature && (
              <div className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-100/50 p-3 rounded-xl text-xs leading-none">
                <AlertOctagon className="w-4 h-4 text-red-500 shrink-0" />
                <span>{errors.signature}</span>
              </div>
            )}
          </div>

          {/* Buttons Submit */}
          <div className="grid grid-cols-3 gap-3 mt-6 pt-2">
            <button
              type="button"
              id="register-back-btn"
              onClick={handleBackStep}
              className="bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold h-12 rounded-xl border border-slate-200/50 transition-all duration-200 active:scale-95 flex items-center justify-center cursor-pointer text-sm font-sans"
            >
              Kembali
            </button>
            <button
              type="submit"
              id="register-submit-btn"
              className="col-span-2 bg-teal-600 hover:bg-teal-700 text-white font-bold h-12 rounded-xl shadow-[0_4px_14px_rgba(13,148,136,0.18)] hover:-translate-y-0.5 active:translate-y-0 text-center transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer text-sm font-sans"
            >
              Kirim Pendaftaran
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: Success & Digital ID Card */}
      {step === 2 && registeredParticipant && (
        <div className="text-center space-y-6 animate-fade-in">
          <div className="space-y-2.5">
            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 border border-emerald-100/30 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle className="w-8 h-8" />
            </div>
            
            <h3 className="text-lg sm:text-xl font-extrabold font-display text-slate-800">
              Selamat, Pendaftaran Berhasil!
            </h3>
            <p className="text-xs sm:text-xs text-slate-500 font-sans max-w-[360px] mx-auto leading-relaxed font-medium">
              Kartu Peserta Anda telah terbit. Silakan klik tombol <strong className="text-teal-600">Simpan File Gambar</strong> di bawah kartu untuk menyimpannya langsung ke galeri perangkat Anda.
            </p>
          </div>

          {/* Dynamic Card */}
          <div className="border border-slate-100 bg-slate-50/30 rounded-2xl p-1.5 shadow-sm">
            <ParticipantCard
              participant={registeredParticipant}
              config={config}
            />
          </div>

          {/* CTA back to Home */}
          <button
            type="button"
            id="register-success-done"
            onClick={onBackToHome}
            className="w-full bg-slate-800 hover:bg-slate-900 active:scale-95 text-white font-bold h-12 rounded-xl transition duration-200 block text-sm shadow-md cursor-pointer font-sans"
          >
            Selesai & Ke Halaman Utama
          </button>
        </div>
      )}
    </div>
  );
}
