/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Participant, BimtekConfig } from '../types';
import { Award, User, Phone, MapPin, BadgeCheck, Download, Printer, CreditCard, X, Info, Sparkles } from 'lucide-react';
import html2canvas from 'html2canvas';

// Helper to convert mathematically accurate OKLCH to linear sRGB to sRGB
function oklchToRgb(l: number, c: number, h: number): [number, number, number] {
  // L: lightness 0..1, C: chroma 0..0.4, H: hue 0..360 (in degrees)
  const hRad = (h * Math.PI) / 180;
  const a = c * Math.cos(hRad);
  const b = c * Math.sin(hRad);

  // OKLAB -> LMS
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541167 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855414 * b;

  const l_cube = l_ * l_ * l_;
  const m_cube = m_ * m_ * m_;
  const s_cube = s_ * s_ * s_;

  // LMS linear -> sRGB linear
  const rL = +4.0767416621 * l_cube - 3.3077115913 * m_cube + 0.2309699292 * s_cube;
  const gL = -1.2684380046 * l_cube + 2.6097574011 * m_cube - 0.3413193965 * s_cube;
  const bL = -0.0041960863 * l_cube - 0.7034186145 * m_cube + 1.7076147010 * s_cube;

  // sRGB linear -> sRGB
  const f = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  
  const r = Math.min(255, Math.max(0, Math.round(f(rL) * 255)));
  const g = Math.min(255, Math.max(0, Math.round(f(gL) * 255)));
  const b_val = Math.min(255, Math.max(0, Math.round(f(bL) * 255)));

  return [r, g, b_val];
}

// Global OKLCH string parser and translator helper
function parseAndReplaceOklch(colorStr: string): string {
  if (!colorStr || !colorStr.includes('oklch')) return colorStr;
  
  // Use a parenthesis-matching regex to capture the entire oklch(...) expression, including nested var(...)
  return colorStr.replace(/oklch\(([^()]*|\([^()]*\))*\)/gi, (match) => {
    try {
      const inner = match.substring(6, match.length - 1).trim();
      const parts = inner.split('/');
      const colorComponents = parts[0].trim().split(/[\s,]+/);
      
      if (colorComponents.length < 3) return 'rgb(0,0,0)';
      
      const lStr = colorComponents[0];
      const cStr = colorComponents[1];
      const hStr = colorComponents[2];
      
      let l = parseFloat(lStr);
      if (isNaN(l)) l = 0.5;
      if (lStr.includes('%')) l /= 100;
      
      let c = parseFloat(cStr);
      if (isNaN(c)) c = 0.15;
      if (cStr.includes('%')) c /= 100;
      
      let h = parseFloat(hStr.replace('deg', '').replace('%', ''));
      if (isNaN(h)) h = 180;
      if (hStr.includes('%')) h /= 100;
      
      let alpha = 1;
      if (parts[1]) {
        const aStr = parts[1].trim();
        if (aStr.includes('var(')) {
          const varMatch = aStr.match(/,\s*([\d.]+)/);
          alpha = varMatch ? parseFloat(varMatch[1]) : 1;
        } else {
          alpha = parseFloat(aStr);
          if (isNaN(alpha)) alpha = 1;
          if (aStr.includes('%')) alpha /= 100;
        }
      }
      
      const [r, g, b] = oklchToRgb(l, c, h);
      if (alpha < 1) {
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      } else {
        return `rgb(${r}, ${g}, ${b})`;
      }
    } catch (e) {
      console.warn("Gagal konversi warna oklch:", match, e);
      return 'rgb(0,0,0)';
    }
  });
}

function oklabToRgb(l: number, a: number, b: number): [number, number, number] {
  // OKLAB -> LMS
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541167 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855414 * b;

  const l_cube = l_ * l_ * l_;
  const m_cube = m_ * m_ * m_;
  const s_cube = s_ * s_ * s_;

  // LMS linear -> sRGB linear
  const rL = +4.0767416621 * l_cube - 3.3077115913 * m_cube + 0.2309699292 * s_cube;
  const gL = -1.2684380046 * l_cube + 2.6097574011 * m_cube - 0.3413193965 * s_cube;
  const bL = -0.0041960863 * l_cube - 0.7034186145 * m_cube + 1.7076147010 * s_cube;

  // sRGB linear -> sRGB
  const f = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  
  const r = Math.min(255, Math.max(0, Math.round(f(rL) * 255)));
  const g = Math.min(255, Math.max(0, Math.round(f(gL) * 255)));
  const b_val = Math.min(255, Math.max(0, Math.round(f(bL) * 255)));

  return [r, g, b_val];
}

function parseAndReplaceOklab(colorStr: string): string {
  if (!colorStr || !colorStr.includes('oklab')) return colorStr;
  
  // Use parenthesis-matching regex for oklab
  return colorStr.replace(/oklab\(([^()]*|\([^()]*\))*\)/gi, (match) => {
    try {
      const inner = match.substring(6, match.length - 1).trim();
      const parts = inner.split('/');
      const colorComponents = parts[0].trim().split(/[\s,]+/);
      
      if (colorComponents.length < 3) return 'rgb(0,0,0)';
      
      const lStr = colorComponents[0];
      const aStr = colorComponents[1];
      const bStr = colorComponents[2];
      
      let l = parseFloat(lStr);
      if (isNaN(l)) l = 0.5;
      if (lStr.includes('%')) l /= 100;
      
      let aVal = parseFloat(aStr);
      if (isNaN(aVal)) aVal = 0.0;
      if (aStr.includes('%')) aVal /= 100;
      
      let bVal = parseFloat(bStr);
      if (isNaN(bVal)) bVal = 0.0;
      if (bStr.includes('%')) bVal /= 100;
      
      let alpha = 1;
      if (parts[1]) {
        const aStr = parts[1].trim();
        if (aStr.includes('var(')) {
          const varMatch = aStr.match(/,\s*([\d.]+)/);
          alpha = varMatch ? parseFloat(varMatch[1]) : 1;
        } else {
          alpha = parseFloat(aStr);
          if (isNaN(alpha)) alpha = 1;
          if (aStr.includes('%')) alpha /= 100;
        }
      }
      
      const [r, g, b_val] = oklabToRgb(l, aVal, bVal);
      if (alpha < 1) {
        return `rgba(${r}, ${g}, ${b_val}, ${alpha})`;
      } else {
        return `rgb(${r}, ${g}, ${b_val})`;
      }
    } catch (e) {
      console.warn("Gagal konversi warna oklab:", match, e);
      return 'rgb(0,0,0)';
    }
  });
}

function fixModernColors(colorStr: string): string {
  let fixed = colorStr;
  if (fixed.includes('oklch')) {
    fixed = parseAndReplaceOklch(fixed);
  }
  if (fixed.includes('oklab')) {
    fixed = parseAndReplaceOklab(fixed);
  }
  return fixed;
}

interface ParticipantCardProps {
  participant: Participant;
  config: BimtekConfig;
}

export default function ParticipantCard({ participant, config }: ParticipantCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadModalImage, setDownloadModalImage] = useState<string | null>(null);
  
  // Clean phone number format for display (e.g. +62 812-3456-7890 if possible)
  const formatPhone = (num: string) => {
    return num.replace(/(\d{4})(\d{4})(\d+)/, '$1-$2-$3');
  };

  // Generate a raw SVG barcode based on NIK
  const generateBarcodeSvg = (nik: string) => {
    const bars: React.ReactElement[] = [];
    const seed = nik || "1234567890123456";
    // We render 1 line per digit, plus start/stop guards
    let currentX = 10;
    
    // Start guards
    bars.push(<rect key="start-1" x={currentX} y={5} width={2.5} height={40} fill="#0d9488" />);
    currentX += 4;
    bars.push(<rect key="start-2" x={currentX} y={5} width={1.5} height={40} fill="#0d9488" />);
    currentX += 3;

    // Content digits
    for (let i = 0; i < seed.length; i++) {
      const digit = parseInt(seed[i]) || 0;
      // alternate black bars and white gaps
      const barWidth = (digit % 3) + 1.5; // widths between 1.5 and 3.5px
      const gapWidth = ((9 - digit) % 3) + 1.5;
      
      bars.push(
        <rect
          key={`bar-${i}`}
          x={currentX}
          y={5}
          width={barWidth}
          height={32}
          fill="#0d9488"
        />
      );
      currentX += barWidth + gapWidth;
    }

    // Stop guards
    bars.push(<rect key="stop-1" x={currentX} y={5} width={1.5} height={40} fill="#0d9488" />);
    currentX += 3;
    bars.push(<rect key="stop-2" x={currentX} y={5} width={2.5} height={40} fill="#0d9488" />);
    currentX += 4;

    return (
      <svg viewBox={`0 0 ${currentX + 10} 55`} className="w-full h-14" preserveAspectRatio="none">
        {bars}
        <text
          x={(currentX + 10) / 2}
          y={50}
          textAnchor="middle"
          fontSize="7"
          fontFamily="monospace"
          fill="#475569"
          letterSpacing="2"
        >
          {seed}
        </text>
      </svg>
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJpg = async () => {
    if (!cardRef.current) return;
    setIsDownloading(true);
    try {
      // Small delay for any DOM alignment
      await new Promise((resolve) => setTimeout(resolve, 200));
      
      const canvas = await html2canvas(cardRef.current, {
        scale: 3, // Ultra-sharp high definition export
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        allowTaint: true,
        onclone: (clonedDoc) => {
          // Walk original card and cloned card in parallel, copying resolved sRGB computed styles to cloned elements.
          // This ensures that oklch/oklab values used in Tailwind variables are replaced with plain sRGB values
          // without deleting stylesheets or using heavy regexes on large global CSS files.
          const originalCard = cardRef.current;
          const clonedCard = clonedDoc.getElementById('participant-card-container');
          
          if (originalCard && clonedCard) {
            const walk = (orig: HTMLElement, cloned: HTMLElement) => {
              try {
                const computed = window.getComputedStyle(orig);
                const props = [
                  'color', 'backgroundColor', 'borderColor', 
                  'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 
                  'fill', 'stroke', 'backgroundImage'
                ];
                props.forEach((prop) => {
                  let val = (computed as any)[prop];
                  if (val) {
                    if (val.includes('oklch') || val.includes('oklab')) {
                      val = fixModernColors(val);
                    }
                    cloned.style[prop as any] = val;
                  }
                });
              } catch (err) {
                // Ignore element-specific style errors
              }

              const origChildren = orig.children;
              const clonedChildren = cloned.children;
              const len = Math.min(origChildren.length, clonedChildren.length);
              for (let i = 0; i < len; i++) {
                walk(origChildren[i] as HTMLElement, clonedChildren[i] as HTMLElement);
              }
            };

            walk(originalCard, clonedCard);
          }
        }
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      
      // Keep state of the generated image to show a beautiful interactive overlay modal.
      // This is crucial for mobile devices (iOS / Android / WhatsApp webview) where standard downloads usually fail or get blocked.
      setDownloadModalImage(imgData);
      
      // Provide automatic file trigger block for desktop/laptop platforms using Blob URL
      try {
        canvas.toBlob((blob) => {
          if (blob) {
            const blobUrl = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.download = `Kartu_Bimtek_${participant.nama.replace(/\s+/g, '_')}.jpg`;
            link.href = blobUrl;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            setTimeout(() => URL.revokeObjectURL(blobUrl), 10005);
          }
        }, 'image/jpeg', 0.95);
      } catch (triggerErr) {
        console.warn("Background auto-download triggered error (expected on some sandboxed browsers):", triggerErr);
      }
    } catch (err) {
      console.error("Gagal mendownload kartu:", err);
      alert("Gagal menyimpan kartu secara otomatis. Silakan ambil tangkapan layar (screenshot) sebagai alternatif.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div 
      ref={cardRef}
      id="participant-card-container"
      className="w-full max-w-sm mx-auto bg-white rounded-3xl shadow-[0_12px_40px_rgba(15,118,110,0.05)] border border-slate-100 overflow-hidden relative print:border-0 print:shadow-none"
    >
      {/* Decorative Traditional Minangkabau/Sumbar Curved Elements or modern gradients */}
      <div className="bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 p-6 text-white relative h-36 flex flex-col justify-between overflow-hidden">
        {/* Abstract Minangkabaugonjong lineart or geometric pattern background */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none"></div>
        <div className="absolute -bottom-4 -right-4 w-28 h-28 rounded-full bg-emerald-400/20 blur-xl pointer-events-none"></div>
        
        <div className="flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <Award className="w-7 h-7 text-teal-100 shrink-0" />
            <div>
              <h1 className="text-xs font-bold leading-none tracking-wider font-display uppercase text-teal-50">
                DINAS PARIWISATA
              </h1>
              <p className="text-[10px] font-bold text-teal-100 mt-1 tracking-tight font-sans text-left">
                PROVINSI SUMATERA BARAT
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md border border-white/20 text-[9px] px-2.5 py-1 rounded-full font-bold uppercase text-white shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Peserta
          </span>
        </div>
        
        <div className="z-10 mt-2 text-left">
          <h2 className="text-sm font-bold truncate line-clamp-1 max-w-[270px] font-display text-white" title={config.title}>
            {config.title}
          </h2>
          <p className="text-[10px] text-teal-50/90 flex items-center gap-1.5 font-mono mt-0.5">
            <MapPin className="w-3.5 h-3.5 text-emerald-300" />
            {config.location}
          </p>
        </div>
      </div>

      {/* Main Metadata Section */}
      <div className="p-6 relative">
        <div className="flex flex-col items-center">
          {/* Badge icon/ID */}
          <div className="absolute -top-6 bg-white p-1 rounded-full shadow-md border border-slate-100">
            <div className="w-10 h-10 rounded-full bg-teal-50 flex items-center justify-center text-teal-600">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>

          <div className="text-center mt-6 w-full">
            <h3 className="text-lg font-bold text-slate-800 font-display capitalize flex items-center justify-center gap-1.5">
              {participant.nama}
              <BadgeCheck className="w-5 h-5 text-teal-600 shrink-0" />
            </h3>
            <p className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full inline-block mt-1 font-sans">
              Utusan: {participant.instansi}
            </p>
          </div>
        </div>

        {/* Detailed Rows */}
        <div className="mt-6 space-y-3.5 border-t border-slate-100 pt-5 text-sm">
          <div className="flex items-center gap-3">
            <User className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-slate-400 leading-none">NIK (Nomor Induk Kependudukan)</span>
              <span className="text-xs font-semibold text-slate-700 font-mono tracking-wider">{participant.nik}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-slate-400 shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="block text-[10px] uppercase tracking-wider text-slate-400 leading-none">Nomor WhatsApp</span>
              <span className="text-xs font-semibold text-slate-700 font-sans">{formatPhone(participant.phone)}</span>
            </div>
          </div>
        </div>

        {/* Dynamic SVG Barcode */}
        <div className="mt-6 bg-slate-50 rounded-xl p-3 border border-slate-100">
          {generateBarcodeSvg(participant.nik)}
        </div>

        {/* Action Button to copy/print card */}
        <div className="mt-5 grid grid-cols-2 gap-2 print:hidden" data-html2canvas-ignore="true">
          <button
            onClick={handleDownloadJpg}
            disabled={isDownloading}
            className="inline-flex items-center justify-center gap-1.5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-300 text-white rounded-lg py-2 text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {isDownloading ? 'Menyimpan...' : 'Simpan di HP'}
          </button>
          
          <button
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-lg py-2 text-xs font-bold transition cursor-pointer border border-slate-200/60"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak PDF
          </button>
        </div>
      </div>
      
      {/* Dynamic background stamp */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-teal-500/5 rounded-full pointer-events-none flex items-center justify-center">
        <p className="text-[10px] font-bold text-teal-500/5 tracking-widest uppercase font-display select-none">DISPAR SUMBAR</p>
      </div>

      {/* Mobile Long-Press / Save Instruction Overlay */}
      {downloadModalImage && (
        <div className="fixed inset-0 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center p-4 z-50 animate-fade-in font-sans" data-html2canvas-ignore="true">
          <div className="bg-white rounded-3xl p-5 md:p-6 shadow-2xl max-w-sm w-full space-y-4 text-center border border-slate-100 flex flex-col justify-between max-h-[95vh]">
            
            {/* Modal Header details */}
            <div className="space-y-1">
              <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-full flex items-center justify-center mx-auto mb-1 shadow-inner">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-800 tracking-tight flex items-center justify-center gap-1.5 font-display">
                📱 Kartu Siap Disimpan di HP!
              </h3>
              <p className="text-[10px] sm:text-[10.5px] text-slate-500 font-medium leading-relaxed px-1">
                Silakan <strong>Sentuh & Tahan (Tekan Lama)</strong> gambar di bawah ini, lalu pilih <strong>&ldquo;Simpan Gambar&rdquo;</strong> (atau <em>&ldquo;Save Image&rdquo;</em>) untuk menyimpannya di Galeri HP Anda.
              </p>
            </div>

            {/* Generated long-pressable image */}
            <div className="border border-slate-100 bg-slate-50 p-2 rounded-2xl flex items-center justify-center overflow-hidden max-h-[50vh]">
              <img 
                src={downloadModalImage} 
                alt="Kartu Pendaftaran Anda" 
                className="max-h-64 object-contain rounded-xl shadow-md pointer-events-auto border-4 border-white"
                referrerPolicy="no-referrer"
              />
            </div>

            {/* Hint bar */}
            <div className="bg-teal-50/50 border border-teal-100/50 p-2.5 rounded-xl text-[9.5px] text-teal-800 leading-snug flex items-start gap-1.5 text-left">
              <Info className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />
              <span>Jika tidak berjalan otomatis pada HP Anda, Anda juga dapat melakukan tangkapan layar (screenshot) sebagai alternatif.</span>
            </div>

            {/* Close action */}
            <button
              onClick={() => setDownloadModalImage(null)}
              className="w-full bg-slate-800 hover:bg-slate-950 text-white font-bold h-10 rounded-xl text-xs transition active:scale-95 cursor-pointer shadow-sm"
              type="button"
            >
              Tutup & Selesai
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
