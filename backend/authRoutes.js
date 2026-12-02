
import express from "express";
import db from "../config/database.js";
import bcrypt from "bcryptjs";

const router = express.Router();

// PROSES LOGIN
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                status: "Gagal",
                message: "Username dan password wajib diisi"
            });
        }

        const [rows] = await db.query(
            "SELECT * FROM users WHERE username = ?",
            [username]
        );

        if (rows.length === 0) {
            return res.status(401).json({
                status: "Gagal",
                message: "Username atau password salah"
            });
        }

        const user = rows[0];

        // Sementara mencocokkan password teks biasa
        if (password !== user.password) {
            return res.status(401).json({
                status: "Gagal",
                message: "Username atau password salah"
            });
        }

        res.json({
            status: "Berhasil",
            message: "Login berhasil",
            user: {
                id: user.id,
                nama: user.nama,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        res.status(500).json({
            status: "Gagal",
            message: "Terjadi kesalahan pada server"
        });
    }
});

export default router;
