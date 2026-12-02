
import express from "express";
import db from "../config/database.js";
import { BarangInventaris } from "../models/barang.js";

const router = express.Router();

// VALIDASI ID BARANG
function validasiId(req, res, next) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            status: "Gagal",
            message: "ID barang tidak valid."
        });
    }

    next();
}

// Menampilkan semua data barang
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT barang.*, kategori.nama_kategori
            FROM barang
            LEFT JOIN kategori ON barang.kategori_id = kategori.id
            ORDER BY barang.id DESC
        `);

        res.json({
            status: "Berhasil",
            data: rows
        });
    } catch (error) {
        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});


// Menambahkan data barang
// Menambahkan data barang
router.post("/", async (req, res) => {
    try {
        const barang = new BarangInventaris(req.body);

        const pesanError = barang.validasi();

        if (pesanError) {
            return res.status(400).json({
                status: "Gagal",
                message: pesanError
            });
        }

        const [result] = await db.query(
            `INSERT INTO barang
            (kode_barang, nama_barang, kategori_id, stok, satuan, lokasi, kondisi)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            barang.getDataUntukDatabase()
        );

        res.status(201).json({
            status: "Berhasil",
            message: "Data barang berhasil ditambahkan!",
            id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});


// MENGEDIT DATA BARANG
router.put("/:id", validasiId, async (req, res) => {
    try {
        const { id } = req.params;

        const barang = new BarangInventaris(req.body);

        const pesanError = barang.validasi();

        if (pesanError) {
            return res.status(400).json({
                status: "Gagal",
                message: pesanError
            });
        }

        const [result] = await db.query(
            `UPDATE barang SET
                kode_barang = ?,
                nama_barang = ?,
                kategori_id = ?,
                stok = ?,
                satuan = ?,
                lokasi = ?,
                kondisi = ?
             WHERE id = ?`,
            [
                ...barang.getDataUntukDatabase(),
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "Gagal",
                message: "Barang tidak ditemukan."
            });
        }

        res.json({
            status: "Berhasil",
            message: "Data barang berhasil diperbarui."
        });

    } catch (error) {
        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});

// MENGHAPUS DATA BARANG
router.delete("/:id", validasiId, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM barang WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "Gagal",
                message: "Barang tidak ditemukan."
            });
        }

        res.json({
            status: "Berhasil",
            message: "Barang berhasil dihapus."
        });

    } catch (error) {
        if (
            error.code === "ER_ROW_IS_REFERENCED_2" ||
            error.code === "ER_ROW_IS_REFERENCED"
        ) {
            return res.status(400).json({
                status: "Gagal",
                message: "Barang tidak dapat dihapus karena masih memiliki riwayat transaksi."
            });
        }

        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});
export default router;