import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Maximize payload size for Base64 image uploads
  app.use(express.json({ limit: "20mb" }));

  // Initialize Gemini client lazily
  let aiClient: GoogleGenAI | null = null;
  function getGeminiClient() {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY is not defined in the environment variables.");
      }
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
    return aiClient;
  }

  // API Route to Scan KTP
  app.post("/api/gemini/scan-ktp", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      if (!imageBase64) {
        return res.status(400).json({ error: "Missing imageBase64 payload" });
      }

      // Strip potential mime-type prefix from base64 string
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

      const ai = getGeminiClient();

      const prompt = `Lakukan analisis gambar Kartu Tanda Penduduk (KTP) berikut.
Ekstrak properti NIK (Nomor Induk Kependudukan - 16 digit angka) dan Nama Lengkap secara akurat.
Hapus spasi liar atau karakter non-angka di NIK. Ketentuan ekstraksi NIK harus berupa 16 digit angka.
Ekstrak nama secara utuh tanpa singkatan ganjil.
Ekstrak juga semua detail informasi lain yang tertulis pada dokumen KTP tersebut (seperti Provinsi, Kabupaten/Kota, Tempat Lahir, Tanggal Lahir, Jenis Kelamin, Golongan Darah, Alamat, RT/RW, Kelurahan/Desa, Kecamatan, Agama, Status Perkawinan, Pekerjaan, Kewarganegaraan, dan Berlaku Hingga).
Perhatikan dengan seksama jika gambar buram (blurry), resolusi sangat rendah, gelap miring ekstrem, miring, miring terbalik, atau teks tidak terbaca dengan jelas. Jika salah satu kondisi tersebut terpenuhi, set isBlurry ke true.
Kembalikan data dalam format JSON yang bersih sesuai dengan skema yang diberikan. Jika suatu informasi tidak terbaca atau tidak ada, biarkan string kosong.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: cleanBase64,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              nik: {
                type: Type.STRING,
                description: "Nomor Induk Kependudukan (16 digit angka). Kosongkan jika blur atau tidak terbaca.",
              },
              nama: {
                type: Type.STRING,
                description: "Nama Lengkap tertulis di KTP. Kosongkan jika blur atau tidak terbaca.",
              },
              isBlurry: {
                type: Type.BOOLEAN,
                description: "Set true jika gambar KTP buram, tidak jelas, gelap, buram kamera, miring ekstrem, atau teks sulit diekstraksi."
              },
              provinsi: {
                type: Type.STRING,
                description: "Provinsi di bagian paling atas KTP (misal: SUMATERA BARAT)."
              },
              kabupaten: {
                type: Type.STRING,
                description: "Kabupaten atau Kota di bawah Provinsi (misal: KOTA PADANG)."
              },
              tempatLahir: {
                type: Type.STRING,
                description: "Tempat lahir tertulis di KTP."
              },
              tanggalLahir: {
                type: Type.STRING,
                description: "Tanggal lahir tertulis di KTP (misal: DD-MM-YYYY)."
              },
              jenisKelamin: {
                type: Type.STRING,
                description: "Jenis Kelamin (LAKI-LAKI / PEREMPUAN)."
              },
              golonganDarah: {
                type: Type.STRING,
                description: "Golongan Darah (A / B / AB / O / -)."
              },
              alamat: {
                type: Type.STRING,
                description: "Alamat lengkap jalan/rt/rw/dusun."
              },
              rtRw: {
                type: Type.STRING,
                description: "RT/RW (misal: 001/003)."
              },
              kelDesa: {
                type: Type.STRING,
                description: "Kelurahan atau Desa."
              },
              kecamatan: {
                type: Type.STRING,
                description: "Kecamatan."
              },
              agama: {
                type: Type.STRING,
                description: "Agama."
              },
              statusPerkawinan: {
                type: Type.STRING,
                description: "Status Perkawinan."
              },
              pekerjaan: {
                type: Type.STRING,
                description: "Pekerjaan."
              },
              kewarganegaraan: {
                type: Type.STRING,
                description: "Kewarganegaraan (misal: WNI)."
              },
              berlakuHingga: {
                type: Type.STRING,
                description: "Masa berlaku KTP (misal: SEUMUR HIDUP)."
              }
            },
            required: ["nik", "nama", "isBlurry"],
          },
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error("Gagal membaca hasil analisis AI.");
      }

      const parsed = JSON.parse(text.trim());
      res.json(parsed);
    } catch (error: any) {
      console.error("Error scanning KTP:", error);
      res.status(500).json({ error: error.message || "Gagal menganalisis foto KTP." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
