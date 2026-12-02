
import express from "express";
import db from "../config/database.js";

const router = express.Router();

// Menampilkan seluruh kategori
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, nama_kategori, jumlah_barang
            FROM kategori
            ORDER BY id DESC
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

// Menambahkan kategori
router.post("/", async (req, res) => {
    try {
        const nama = req.body.nama_kategori?.trim();
        const jumlah = Number(req.body.jumlah_barang);

        if (!nama || req.body.jumlah_barang === undefined ||
            req.body.jumlah_barang === "" ||
            !Number.isInteger(jumlah) || jumlah < 0) {
            return res.status(400).json({
                status: "Gagal",
                message: "Nama kategori dan jumlah barang harus diisi dengan benar"
            });
        }

        const [result] = await db.query(
            `INSERT INTO kategori (nama_kategori, jumlah_barang)
             VALUES (?, ?)`,
            [nama, jumlah]
        );

        res.status(201).json({
            status: "Berhasil",
            message: "Kategori berhasil ditambahkan",
            id: result.insertId
        });

    } catch (error) {
        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});

// Mengubah kategori
router.put("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const nama = req.body.nama_kategori?.trim();
        const jumlah = Number(req.body.jumlah_barang);

        if (!nama || req.body.jumlah_barang === undefined ||
            req.body.jumlah_barang === "" ||
            !Number.isInteger(jumlah) || jumlah < 0) {
            return res.status(400).json({
                status: "Gagal",
                message: "Nama kategori dan jumlah barang harus diisi dengan benar"
            });
        }

        const [result] = await db.query(
            `UPDATE kategori
             SET nama_kategori = ?, jumlah_barang = ?
             WHERE id = ?`,
            [nama, jumlah, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "Gagal",
                message: "Kategori tidak ditemukan"
            });
        }

        res.json({
            status: "Berhasil",
            message: "Kategori berhasil diperbarui"
        });

    } catch (error) {
        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});

// Menghapus kategori
router.delete("/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM kategori WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                status: "Gagal",
                message: "Kategori tidak ditemukan"
            });
        }

        res.json({
            status: "Berhasil",
            message: "Kategori berhasil dihapus"
        });

    } catch (error) {
        if (
            error.code === "ER_ROW_IS_REFERENCED_2" ||
            error.code === "ER_ROW_IS_REFERENCED"
        ) {
            return res.status(400).json({
                status: "Gagal",
                message: "Kategori tidak dapat dihapus karena masih digunakan oleh data barang. Pindahkan atau hapus barang dalam kategori ini terlebih dahulu."
            });
        }

        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});

export default router;
