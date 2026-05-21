/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, Camera, FileImage, X, AlertCircle } from 'lucide-react';

interface KtpUploadProps {
  onPhotoUploaded: (base64Data: string) => void;
  savedPhotoUrl?: string;
}

export default function KtpUpload({ onPhotoUploaded, savedPhotoUrl }: KtpUploadProps) {
  const [preview, setPreview] = useState<string | null>(savedPhotoUrl || null);
  const [error, setError] = useState<string | null>(null);
  const [compressing, setCompressing] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);

  // Compress and convert file to lightweight Base64
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Format berkas harus berupa foto/gambar.');
      return;
    }

    setCompressing(true);
    setError(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas to downscale image
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 600; // Optimal size for text legibility without being heavy
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Gagal memproses gambar.');
          setCompressing(false);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Convert to high-efficiency JPEG with quality 0.7
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        setPreview(compressedBase64);
        onPhotoUploaded(compressedBase64);
        setCompressing(false);
      };
      img.onerror = () => {
        setError('Gagal membaca gambar. Pastikan berkas adalah foto valid.');
        setCompressing(false);
      };
      img.src = event.target?.result as string;
    };
    reader.onerror = () => {
      setError('Gagal mengunggah berkas.');
      setCompressing(false);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleCameraChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processImageFile(files[0]);
    }
  };

  const clearUpload = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onPhotoUploaded('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (cameraInputRef.current) {
      cameraInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      {/* File browser input for uploading from file storage/gallery */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        id="ktp-file-input"
      />

      {/* Direct Camera capture for smartphones. capture="environment" launches rear camera immediately */}
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleCameraChange}
        accept="image/*"
        capture="environment"
        className="hidden"
        id="ktp-camera-input"
      />
      
      {preview ? (
        <div className="relative border border-teal-100 rounded-xl overflow-hidden shadow-sm bg-slate-50 flex flex-col items-center justify-center p-3">
          <p className="text-xs font-semibold text-slate-500 mb-2 self-start flex items-center gap-1.5 matches-font pl-1">
            <FileImage className="w-4 h-4 text-teal-600 animate-pulse" />
            Foto KTP Berhasil Diunggah & Dikompresi
          </p>
          <div className="relative w-full max-h-56 overflow-hidden rounded-lg flex items-center justify-center border border-slate-100">
            <img
              src={preview}
              alt="Preview KTP"
              className="object-contain max-h-52 w-auto"
              referrerPolicy="no-referrer"
            />
            <button
              onClick={clearUpload}
              id="clear-upload-btn"
              type="button"
              className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1.5 shadow-md hover:bg-red-700 transition transform hover:scale-105"
              title="Hapus foto"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[10px] text-teal-700 mt-2 text-center font-sans">
            * Ukuran foto dikompresi otomatis (Ringan & Aman disimpan)
          </p>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="relative border-2 border-dashed border-slate-300 hover:border-teal-500 bg-teal-50/5 hover:bg-teal-50/10 active:bg-teal-50/20 rounded-2xl w-full max-w-lg mx-auto aspect-[1.58/1] min-h-[210px] sm:min-h-[240px] overflow-hidden cursor-pointer transition-all duration-300 flex flex-col items-center justify-center group p-4"
        >
          {/* Simulated KTP card details for visual alignment */}
          <div className="absolute inset-0 opacity-[0.06] group-hover:opacity-[0.09] transition-opacity pointer-events-none flex flex-col justify-between p-4 font-mono select-none">
            <div className="text-center font-bold text-[10px] tracking-widest border-b border-slate-900 pb-1">
              REPUBLIK INDONESIA
            </div>
            <div className="flex justify-between items-center w-full grow pt-2">
              <div className="space-y-1.5 w-2/3">
                <div className="h-2.5 w-24 bg-slate-900 rounded"></div>
                <div className="h-2 w-32 bg-slate-900 rounded"></div>
                <div className="h-2 w-28 bg-slate-900 rounded"></div>
              </div>
              <div className="w-16 h-20 border border-slate-900 rounded self-center flex items-center justify-center text-[8px] font-bold">
                FOTO KTP
              </div>
            </div>
          </div>

          {/* KTP Camera Guides in the 4 corners to fit KTP scale */}
          <div className="absolute top-4 left-4 w-6 h-6 border-t-4 border-l-4 border-teal-500 rounded-tl-md pointer-events-none group-hover:scale-105 transition-transform duration-300"></div>
          <div className="absolute top-4 right-4 w-6 h-6 border-t-4 border-r-4 border-teal-500 rounded-tr-md pointer-events-none group-hover:scale-105 transition-transform duration-300"></div>
          <div className="absolute bottom-4 left-4 w-6 h-6 border-b-4 border-l-4 border-teal-500 rounded-bl-md pointer-events-none group-hover:scale-105 transition-transform duration-300"></div>
          <div className="absolute bottom-4 right-4 w-6 h-6 border-b-4 border-r-4 border-teal-500 rounded-br-md pointer-events-none group-hover:scale-105 transition-transform duration-300"></div>

          {/* Core upload contents */}
          <div className="flex flex-col items-center justify-center z-10 text-center px-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 group-hover:bg-teal-50 flex items-center justify-center text-slate-400 group-hover:text-teal-600 transition duration-300 mb-2.5 shadow-sm border border-slate-200/50">
              <Upload className="w-5 h-5 text-slate-500 group-hover:text-teal-600" />
            </div>
            
            <h4 className="text-xs sm:text-sm font-bold text-slate-700 group-hover:text-teal-800 transition font-display">
              Posisikan Foto KTP di Sini
            </h4>
            <p className="text-[10px] sm:text-xs text-slate-400 mt-1 max-w-xs font-sans">
              Posisikan KTP Anda horizontal (tidur) masuk di dalam bingkai sudut hijau di atas.
            </p>
            
            <div className="flex gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="inline-flex items-center gap-1 bg-teal-600 hover:bg-teal-700 active:scale-95 text-[11px] font-bold text-white rounded-lg px-3 py-1.5 shadow-sm hover:shadow cursor-pointer transition duration-150"
              >
                <Camera className="w-3.5 h-3.5 shrink-0" />
                Ambil Kamera HP
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 bg-white hover:bg-slate-50 border border-slate-200 active:scale-95 text-[11px] font-medium text-slate-600 rounded-lg px-3 py-1.5 shadow-sm cursor-pointer transition duration-150"
              >
                <FileImage className="w-3.5 h-3.5 shrink-0 text-slate-500" />
                Pilih Galeri
              </button>
            </div>
          </div>
          
          {compressing && (
            <div className="absolute inset-0 bg-white/95 flex flex-col items-center justify-center rounded-2xl z-20">
              <div className="w-8 h-8 border-3 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xs text-slate-700 font-semibold mt-2 font-sans">Sedang mengompresi gambar...</p>
            </div>
          )}
        </div>
      )}
      
      {error && (
        <div className="mt-2.5 flex items-start gap-1.5 bg-red-50 text-red-600 border border-red-100 p-2.5 rounded-lg text-xs leading-relaxed">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
