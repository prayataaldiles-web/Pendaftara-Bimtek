/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Participant, AttendanceLog, BimtekConfig } from './types';
import WelcomeScreen from './components/WelcomeScreen';
import RegistrationForm from './components/RegistrationForm';
import AttendanceForm from './components/AttendanceForm';
import AdminPanel from './components/AdminPanel';
import { Landmark, Award, Lock, Eye, EyeOff, ShieldAlert, X } from 'lucide-react';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from './firebase';

const STORAGE_KEYS = {
  CONFIG: 'bimtek_config_v1',
  PARTICIPANTS: 'bimtek_participants_v1',
  ATTENDANCE: 'bimtek_attendance_v1',
};

// Raw minimal drawing signatures to seed mock logs elegantly
const MOCK_SIG_1 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAABQCAYAAAD96uD4AAAACXBIWXMAAAsTAAALEwEAmpwYAAAByklEQVR4nO3bW04CQRBEURuM6+fK9fMREzMCDv0D3I7pPqeq0m7FfAABXk7Xo9P16XT96fL39vj2vj+/Ph8A/6SreBWPp+vx6XrwK8+n6+pUPT9dL06Xb1Vv86G7eC7v9aW6mPe6x5bX9+Z6m7vcl9fzvO/v8U2O6WHe7z6v6eOat+/j/v49Ocb/5VvV2T3mfe9xWby6+0C9/L6Tf35ffL/U3XzKvvj+mO8/+67bvdc+pvu8Z/F0uz8/fvI/K7+f79vFp/v0U//Lvvj0fbeX08vvZ/qY0y3v5X9Wfy9v8eHby+ll92/79gfe4p9zEADLAAAAhAIAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAgFAAAABCAQBACAAAwA8AAAD8mQoZ+C/fAAAAAElFTkSuQmCC";
const MOCK_SIG_2 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAABQCAYAAAD96uD4AAAACXBIWXMAAAsTAAALEwEAmpwYAAACvElEQVR4nO3c0W3CMBSG4Tsa0o3SjtKOgoYwAuC3fM/v56m750vXm8WvTdebyWfTdWfy2XSeTX9qPZ0mX03Xm8nXpuvb9HP9P2un46RrdTpOrk7Xv5bX1ekY+1y+bZ3dY9rXGZfFi9uP6PnxqT/Gnz/W7++L76f6mC9ZZ98fc/0xN32vfU71887isf/fD99S/X6+bzfH+PSZfuZ8+bU8bXmPzzXve+I+/T/76uX3b9vYfW9+HMeHb/v2R9/iz/g7XgVAAAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACABAACAADAAgD8mwoZ+FfbAAAAAElFTkSuQmCC";

const DEFAULT_CONFIG: BimtekConfig = {
  title: 'Bimbingan Teknis Digitalisasi Pariwisata & Promosi Destinasi Wisata',
  organizer: 'Dinas Pariwisata Provinsi Sumatera Barat',
  durationDays: 3,
  activeDay: 1,
  startDate: '2026-05-20',
  location: 'Kyriad Bumiminang Hotel, Kota Padang',
};

const DEFAULT_PARTICIPANTS: Participant[] = [
  {
    nik: '1371012010830005',
    nama: 'Syahrul Ramadhan',
    instansi: 'Kota Bukittinggi',
    phone: '081267891234',
    signatureBase64: MOCK_SIG_1,
    registeredAt: '2026-05-20T08:00:00Z',
  },
  {
    nik: '1304011504910002',
    nama: 'Zainal Arifin',
    instansi: 'Kab. Tanah Datar',
    phone: '085299003311',
    signatureBase64: MOCK_SIG_2,
    registeredAt: '2026-05-20T08:15:00Z',
  },
  {
    nik: '1302010508880007',
    nama: 'Fitria Ningsih',
    instansi: 'Kota Padang',
    phone: '081374567812',
    signatureBase64: MOCK_SIG_1,
    registeredAt: '2026-05-20T08:22:00Z',
  }
];

const DEFAULT_ATTENDANCE: AttendanceLog[] = [
  {
    id: 'att-1',
    nik: '1371012010830005',
    day: 1,
    timestamp: '2026-05-20T08:05:00Z',
    signatureBase64: MOCK_SIG_1,
  },
  {
    id: 'att-2',
    nik: '1304011504910002',
    day: 1,
    timestamp: '2026-05-20T08:17:00Z',
    signatureBase64: MOCK_SIG_2,
  }
];

export default function App() {
  // Navigation View: 'welcome' | 'register' | 'attendance' | 'admin'
  const [view, setView] = useState<'welcome' | 'register' | 'attendance' | 'admin'>('welcome');

  // Password Verification States
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);

  // Core App States
  const [config, setConfig] = useState<BimtekConfig>(DEFAULT_CONFIG);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [isDbLoading, setIsDbLoading] = useState(true);

  // Initialize and load states from Cloud Server (Firebase Firestore)
  useEffect(() => {
    let unsubConfig: () => void = () => {};
    let unsubParticipants: () => void = () => {};
    let unsubAttendance: () => void = () => {};

    try {
      // 1. Config Subscription: listen to configs/main doc
      const configDocRef = doc(db, 'configs', 'main');
      unsubConfig = onSnapshot(configDocRef, async (snapshot) => {
        if (snapshot.exists()) {
          setConfig(snapshot.data() as BimtekConfig);
        } else {
          try {
            await setDoc(configDocRef, DEFAULT_CONFIG);
          } catch (err) {
            console.error("Gagal men-seed konfigurasi awal di Firestore:", err);
          }
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.GET, 'configs/main');
      });

      // 2. Participants Subscription: listen to participants collection
      const participantsColRef = collection(db, 'participants');
      unsubParticipants = onSnapshot(participantsColRef, async (snapshot) => {
        if (!snapshot.empty) {
          const list: Participant[] = [];
          snapshot.forEach((d) => {
            list.push(d.data() as Participant);
          });
          // Sort participants by registeredAt descending
          list.sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime());
          setParticipants(list);
          setIsDbLoading(false);
        } else {
          // Send DEFAULT_PARTICIPANTS to Firestore to seed initially if totally empty
          try {
            for (const p of DEFAULT_PARTICIPANTS) {
              await setDoc(doc(db, 'participants', p.nik), p);
            }
          } catch (err) {
            console.error("Gagal men-seed peserta awal di Firestore:", err);
          }
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'participants');
      });

      // 3. Attendance Subscription: listen to attendance collection
      const attendanceColRef = collection(db, 'attendance');
      unsubAttendance = onSnapshot(attendanceColRef, async (snapshot) => {
        if (!snapshot.empty) {
          const list: AttendanceLog[] = [];
          snapshot.forEach((d) => {
            list.push(d.data() as AttendanceLog);
          });
          // Sort attendance logs by timestamp descending
          list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          setAttendanceLogs(list);
        } else {
          // Send DEFAULT_ATTENDANCE to Firestore to seed initially if totally empty
          try {
            for (const att of DEFAULT_ATTENDANCE) {
              await setDoc(doc(db, 'attendance', att.id), att);
            }
          } catch (err) {
            console.error("Gagal men-seed absensi awal di Firestore:", err);
          }
        }
      }, (error) => {
        handleFirestoreError(error, OperationType.LIST, 'attendance');
      });

    } catch (e) {
      console.error("Terjadi galat langganan Firestore:", e);
    }

    return () => {
      unsubConfig();
      unsubParticipants();
      unsubAttendance();
    };
  }, []);

  // Save changes helper to Cloud Server
  const saveConfig = async (newConfig: BimtekConfig) => {
    setConfig(newConfig);
    try {
      await setDoc(doc(db, 'configs', 'main'), newConfig);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'configs/main');
    }
  };

  const handleRegisterParticipant = async (newParticipant: Participant) => {
    try {
      await setDoc(doc(db, 'participants', newParticipant.nik), newParticipant);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `participants/${newParticipant.nik}`);
    }
  };

  const handleAddAttendanceLog = async (newLog: AttendanceLog) => {
    try {
      await setDoc(doc(db, 'attendance', newLog.id), newLog);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `attendance/${newLog.id}`);
    }
  };

  const handleDeleteParticipant = async (nik: string) => {
    try {
      await deleteDoc(doc(db, 'participants', nik));
      
      const matchingLogs = attendanceLogs.filter(log => log.nik === nik);
      for (const log of matchingLogs) {
        await deleteDoc(doc(db, 'attendance', log.id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `participants/${nik}`);
    }
  };

  const handleClearAllData = async () => {
    try {
      await setDoc(doc(db, 'configs', 'main'), DEFAULT_CONFIG);
      
      for (const p of participants) {
        await deleteDoc(doc(db, 'participants', p.nik));
      }
      for (const log of attendanceLogs) {
        await deleteDoc(doc(db, 'attendance', log.id));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'bulk-clear');
    }
  };

  const handleSelectAdmin = () => {
    setPasswordInput('');
    setPasswordError('');
    setShowPasswordModal(true);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPassword = passwordInput.trim();
    if (cleanPassword === 'minangrancak') {
      setShowPasswordModal(false);
      setView('admin');
    } else {
      setPasswordError('Password yang Anda masukkan salah. Silakan coba lagi.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center py-8 px-4 antialiased text-slate-800 relative overflow-x-hidden">
      {/* Premium ambient light meshes reflecting Sumatra's fresh nature: emerald forests and clear sky waters */}
      <div className="absolute top-0 left-1/4 w-[400px] sm:w-[600px] h-[400px] sm:h-[600px] rounded-full bg-teal-500/5 blur-[120px] pointer-events-none -z-10"></div>
      <div className="absolute top-1/4 right-1/4 w-[400px] sm:w-[500px] h-[400px] sm:h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none -z-10"></div>
      
      <main className="w-full max-w-4xl flex items-center justify-center z-10" id="main-content-spa">
        {view === 'welcome' && (
          <WelcomeScreen
            config={config}
            totalParticipants={participants.length}
            onSelectRegister={() => setView('register')}
            onSelectAttendance={() => setView('attendance')}
            onSelectAdmin={handleSelectAdmin}
          />
        )}

        {view === 'register' && (
          <RegistrationForm
            config={config}
            existingParticipants={participants}
            onRegisterSuccess={handleRegisterParticipant}
            onBackToHome={() => setView('welcome')}
          />
        )}

        {view === 'attendance' && (
          <AttendanceForm
            config={config}
            participants={participants}
            onAttendanceSuccess={handleAddAttendanceLog}
            onBackToHome={() => setView('welcome')}
          />
        )}

        {view === 'admin' && (
          <AdminPanel
            config={config}
            participants={participants}
            attendanceLogs={attendanceLogs}
            onUpdateConfig={saveConfig}
            onClearAllData={handleClearAllData}
            onDeleteParticipant={handleDeleteParticipant}
            onBackToHome={() => setView('welcome')}
          />
        )}
      </main>

      {/* Footer copyright */}
      <footer className="mt-10 text-[10px] text-slate-400 font-semibold tracking-wider uppercase select-none text-center print:hidden z-10">
        Developed by <span className="text-teal-600/80 font-bold">Minangkaos</span>
      </footer>

      {/* Password Lock Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 transition-all duration-300">
          <div className="bg-white rounded-3xl shadow-[0_20px_50px_rgba(15,118,110,0.08)] border border-slate-100 max-w-sm w-full p-6 relative overflow-hidden animate-fade-in text-left">
            {/* Close Button */}
            <button
              onClick={() => setShowPasswordModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition cursor-pointer"
              type="button"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Modal Header */}
            <div className="flex flex-col items-center text-center space-y-3 mb-6">
              <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center shadow-inner">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold font-display text-slate-800 leading-tight">
                  Proteksi Menu Panitia
                </h3>
                <p className="text-[11px] text-slate-400 font-medium mt-1.5 px-2">
                  Masukkan password panitia untuk mengakses konfigurasi acara
                </p>
              </div>
            </div>

            {/* Modal Form */}
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold tracking-wider text-slate-400 ml-1">
                  Password Panitia
                </label>
                <div className="relative">
                  <input
                    type={showPasswordText ? "text" : "password"}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    autoFocus
                    placeholder="Masukkan password Anda"
                    className="w-full text-sm rounded-xl pl-4 pr-11 py-3 border border-slate-200/80 bg-slate-50/50 focus:bg-white h-11 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all duration-250"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordText(!showPasswordText)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition cursor-pointer"
                  >
                    {showPasswordText ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p className="text-[10px] text-red-600 font-semibold pl-1 mt-1 leading-normal">
                    {passwordError}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 bg-slate-50 hover:bg-slate-100 active:scale-95 text-slate-600 font-bold h-11 rounded-xl border border-slate-100 transition-all text-xs cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-teal-600 hover:bg-teal-700 active:scale-95 text-white font-bold h-11 rounded-xl transition-all text-xs flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(13,148,136,0.15)] cursor-pointer"
                >
                  Masuk Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
