
import bcrypt from "bcryptjs";
import db from "./config/database.js";

async function buatAdmin() {
    try {
        const nama = "Administrator";
        const username = "admin";
        
        // Ganti dengan password pilihanmu sendiri
        const password = "Admin12345!";

        // Periksa apakah username sudah digunakan
        const [users] = await db.execute(
            "SELECT id FROM users WHERE username = ?",
            [username]
        );

        if (users.length > 0) {
            console.log("Username admin sudah tersedia.");
            return;
        }

        // Enkripsi password
        const passwordHash = await bcrypt.hash(password, 10);

        // Simpan akun ke database
        await db.execute(
            `INSERT INTO users (nama, username, password, role)
             VALUES (?, ?, ?, ?)`,
            [nama, username, passwordHash, "admin"]
        );

        console.log("Akun Admin berhasil dibuat.");
        console.log("Username:", username);
        console.log("Password:", password);

    } catch (error) {
        console.error("Gagal membuat Admin:", error.message);
    } finally {
        await db.end();
    }
}

buatAdmin();
