/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Participant {
  nik: string; // 16-digit unique NIK
  nama: string;
  instansi: string;
  phone: string;
  ktpBase64?: string; // Base64 encoded KTP image (compressed)
  signatureBase64: string; // Base64 encoded signature image
  registeredAt: string; // ISO DateTime
  rawKtpData?: Record<string, any>; // Store extra details parsed from KTP
}

export interface AttendanceLog {
  id: string; // UUID or unique representation
  nik: string;
  day: number; // e.g. 1, 2, 3
  timestamp: string; // ISO DateTime
  signatureBase64: string; // Base64 signature for that specific attendance
}

export interface BimtekConfig {
  title: string;
  organizer: string;
  durationDays: number; // e.g., 1, 2, 3, etc.
  activeDay: number; // The day currently running (e.g. 1, 2)
  startDate: string; // YYYY-MM-DD
  location: string;
}
