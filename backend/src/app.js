
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import db from "./config/database.js";
import barangRoutes from "./routes/barangRoutes.js";
import kategoriRoutes from "./routes/kategoriRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// MIDDLEWARE
app.use(cors());
app.use(express.json());

import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// MENGHUBUNGKAN FOLDER FRONTEND
app.use("/frontend", express.static(path.resolve(__dirname, "../../frontend")));

// ROUTE DATA BARANG
app.use("/api/barang", barangRoutes);

// ROUTE KATEGORI
app.use("/api/kategori", kategoriRoutes);

// ROUTE UTAMA
app.get("/", (req, res) => {
    res.json({
        status: "Berhasil",
        message: "API Sistem Inventaris Barang Berhasil Berjalan!"
    });
});

import transaksiRoutes from "./routes/transaksiRoutes.js";
app.use("/api/transaksi", transaksiRoutes);

// TES KONEKSI DATABASE
app.get("/test-db", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS database_name"
        );

        res.status(200).json({
            status: "Berhasil",
            message: "Database berhasil terhubung!",
            database: rows[0].database_name
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});

// MENANGANI ROUTE YANG TIDAK DITEMUKAN
app.use((req, res) => {
    res.status(404).json({
        status: "Gagal",
        message: `Route ${req.originalUrl} tidak ditemukan.`
    });
});

// MENANGANI ERROR SERVER
app.use((error, req, res, next) => {
    console.error("Terjadi kesalahan:", error);

    res.status(500).json({
        status: "Gagal",
        message: "Terjadi kesalahan pada server."
    });
});

// MENJALANKAN SERVER
app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("SISTEM INVENTARIS BARANG");
    console.log("--------------------------------");
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
