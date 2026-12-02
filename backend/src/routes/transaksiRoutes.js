
import express from "express";
import db from "../config/database.js";

const router = express.Router();

// MENAMPILKAN DATA TRANSAKSI
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT
                transaksi.id,
                transaksi.barang_id,
                transaksi.user_id,
                transaksi.jenis_transaksi,
                transaksi.jumlah,
                transaksi.tanggal,
                transaksi.tujuan,
                transaksi.keterangan,
                barang.kode_barang,
                barang.nama_barang,
                barang.satuan
            FROM transaksi
            LEFT JOIN barang
                ON transaksi.barang_id = barang.id
            ORDER BY transaksi.tanggal DESC, transaksi.id DESC
        `);

        res.json({
            status: "Berhasil",
            data: rows
        });

    } catch (error) {
        console.error("Gagal mengambil transaksi:", error);

        res.status(500).json({
            status: "Gagal",
            message: error.message
        });
    }
});


// MENAMBAHKAN TRANSAKSI BARANG MASUK/KELUAR
router.post("/", async (req, res) => {
    const {
        barang_id,
        jenis_transaksi,
        jumlah,
        tanggal,
        tujuan,
        keterangan
    } = req.body;

    if (
        !barang_id ||
        !jenis_transaksi ||
        !jumlah ||
        !tanggal ||
        !Number.isInteger(Number(jumlah)) ||
        Number(jumlah) <= 0
    ) {
        return res.status(400).json({
            status: "Gagal",
            message: "Data transaksi harus diisi dengan benar"
        });
    }

    if (!["masuk", "keluar"].includes(jenis_transaksi)) {
        return res.status(400).json({
            status: "Gagal",
            message: "Jenis transaksi tidak valid"
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [barang] = await connection.query(
            "SELECT id, stok FROM barang WHERE id = ? FOR UPDATE",
            [barang_id]
        );

        if (barang.length === 0) {
            throw new Error("Barang tidak ditemukan");
        }

        const stokSekarang = Number(barang[0].stok);
        const jumlahTransaksi = Number(jumlah);

        let stokBaru;

        if (jenis_transaksi === "masuk") {
            stokBaru = stokSekarang + jumlahTransaksi;
        } else {
            if (stokSekarang < jumlahTransaksi) {
                throw new Error("Stok barang tidak mencukupi");
            }

            stokBaru = stokSekarang - jumlahTransaksi;
        }

        await connection.query(
            "UPDATE barang SET stok = ? WHERE id = ?",
            [stokBaru, barang_id]
        );

        await connection.query(`
            INSERT INTO transaksi
            (barang_id, jenis_transaksi, jumlah, tanggal, tujuan, keterangan)
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            barang_id,
            jenis_transaksi,
            jumlahTransaksi,
            tanggal,
            tujuan || null,
            keterangan || null
        ]);

        await connection.commit();

        res.status(201).json({
            status: "Berhasil",
            message: "Transaksi berhasil disimpan",
            stok_baru: stokBaru
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Gagal menyimpan transaksi:", error);

        res.status(400).json({
            status: "Gagal",
            message: error.message
        });

    } finally {
        if (connection) connection.release();
    }
});


// MENGEDIT TRANSAKSI BARANG MASUK/KELUAR
router.put("/:id", async (req, res) => {
    const { id } = req.params;

    const {
        barang_id,
        jenis_transaksi,
        jumlah,
        tanggal,
        tujuan,
        keterangan
    } = req.body;

    if (
        !barang_id ||
        !jumlah ||
        !tanggal ||
        !Number.isInteger(Number(jumlah)) ||
        Number(jumlah) <= 0
    ) {
        return res.status(400).json({
            status: "Gagal",
            message: "Barang, jumlah, dan tanggal harus diisi dengan benar"
        });
    }

    if (
        jenis_transaksi !== undefined &&
        !["masuk", "keluar"].includes(jenis_transaksi)
    ) {
        return res.status(400).json({
            status: "Gagal",
            message: "Jenis transaksi tidak valid"
        });
    }

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [transaksi] = await connection.query(
            "SELECT * FROM transaksi WHERE id = ? FOR UPDATE",
            [id]
        );

        if (transaksi.length === 0) {
            throw new Error("Transaksi tidak ditemukan");
        }

        const dataLama = transaksi[0];

        const jenisLama = dataLama.jenis_transaksi;
        const jenisBaru = jenis_transaksi || jenisLama;

        const idBarangLama = Number(dataLama.barang_id);
        const idBarangBaru = Number(barang_id);

        const jumlahLama = Number(dataLama.jumlah);
        const jumlahBaru = Number(jumlah);

        const daftarId = [
            ...new Set([idBarangLama, idBarangBaru])
        ].sort((a, b) => a - b);

        const [barang] = await connection.query(
            `SELECT id, stok
             FROM barang
             WHERE id IN (${daftarId.map(() => "?").join(",")})
             ORDER BY id
             FOR UPDATE`,
            daftarId
        );

        if (barang.length !== daftarId.length) {
            throw new Error("Barang tidak ditemukan");
        }

        const stok = {};

        barang.forEach(item => {
            stok[item.id] = Number(item.stok);
        });

        // MEMBATALKAN PENGARUH TRANSAKSI LAMA
        if (jenisLama === "masuk") {
            if (stok[idBarangLama] < jumlahLama) {
                throw new Error(
                    "Stok tidak mencukupi untuk mengubah transaksi lama. Stok mungkin sudah digunakan oleh transaksi lain."
                );
            }

            stok[idBarangLama] -= jumlahLama;

        } else {
            stok[idBarangLama] += jumlahLama;
        }

        // MENERAPKAN TRANSAKSI BARU
        if (jenisBaru === "masuk") {
            stok[idBarangBaru] += jumlahBaru;

        } else {
            if (stok[idBarangBaru] < jumlahBaru) {
                throw new Error(
                    "Stok barang tidak mencukupi untuk transaksi keluar yang baru"
                );
            }

            stok[idBarangBaru] -= jumlahBaru;
        }

        // MEMPERBARUI STOK
        for (const idBarang of daftarId) {
            await connection.query(
                "UPDATE barang SET stok = ? WHERE id = ?",
                [stok[idBarang], idBarang]
            );
        }

        // MEMPERBARUI TRANSAKSI
        await connection.query(`
            UPDATE transaksi
            SET
                barang_id = ?,
                jenis_transaksi = ?,
                jumlah = ?,
                tanggal = ?,
                tujuan = ?,
                keterangan = ?
            WHERE id = ?
        `, [
            idBarangBaru,
            jenisBaru,
            jumlahBaru,
            tanggal,
            tujuan || null,
            keterangan || null,
            id
        ]);

        await connection.commit();

        res.json({
            status: "Berhasil",
            message: "Transaksi berhasil diperbarui"
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Gagal mengedit transaksi:", error);

        res.status(400).json({
            status: "Gagal",
            message: error.message
        });

    } finally {
        if (connection) connection.release();
    }
});


// MENGHAPUS TRANSAKSI BARANG MASUK/KELUAR
router.delete("/:id", async (req, res) => {
    const { id } = req.params;

    let connection;

    try {
        connection = await db.getConnection();
        await connection.beginTransaction();

        const [transaksi] = await connection.query(
            "SELECT * FROM transaksi WHERE id = ? FOR UPDATE",
            [id]
        );

        if (transaksi.length === 0) {
            throw new Error("Transaksi tidak ditemukan");
        }

        const data = transaksi[0];

        const [barang] = await connection.query(
            "SELECT id, stok FROM barang WHERE id = ? FOR UPDATE",
            [data.barang_id]
        );

        if (barang.length === 0) {
            throw new Error("Barang tidak ditemukan");
        }

        const stokSekarang = Number(barang[0].stok);
        const jumlahTransaksi = Number(data.jumlah);

        let stokBaru;

        if (data.jenis_transaksi === "masuk") {
            if (stokSekarang < jumlahTransaksi) {
                throw new Error(
                    "Transaksi tidak bisa dihapus karena stok sudah digunakan"
                );
            }

            stokBaru = stokSekarang - jumlahTransaksi;

        } else if (data.jenis_transaksi === "keluar") {
            stokBaru = stokSekarang + jumlahTransaksi;

        } else {
            throw new Error("Jenis transaksi tidak valid");
        }

        await connection.query(
            "UPDATE barang SET stok = ? WHERE id = ?",
            [stokBaru, data.barang_id]
        );

        await connection.query(
            "DELETE FROM transaksi WHERE id = ?",
            [id]
        );

        await connection.commit();

        res.json({
            status: "Berhasil",
            message: "Transaksi berhasil dihapus",
            stok_baru: stokBaru
        });

    } catch (error) {
        if (connection) await connection.rollback();

        console.error("Gagal menghapus transaksi:", error);

        res.status(400).json({
            status: "Gagal",
            message: error.message
        });

    } finally {
        if (connection) connection.release();
    }
});

export default router;
