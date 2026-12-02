
const API_URL = "http://localhost:5001/api";
const TRANSAKSI_URL = `${API_URL}/transaksi`;
const BARANG_URL = `${API_URL}/barang`;

const tabelBarangMasuk = document.getElementById("tabelBarangMasuk");
const totalTransaksiMasuk = document.getElementById("totalTransaksiMasuk");
const totalJumlahMasuk = document.getElementById("totalJumlahMasuk");
const totalJenisMasuk = document.getElementById("totalJenisMasuk");

const modalBarangMasuk = document.getElementById("modalBarangMasuk");
const formBarangMasuk = document.getElementById("formBarangMasuk");
const btnTambahMasuk = document.getElementById("btnTambahMasuk");
const btnBatalMasuk = document.getElementById("btnBatalMasuk");
const cariBarangMasuk = document.getElementById("cariBarangMasuk");
const pilihBarangMasuk = document.getElementById("pilihBarangMasuk");

let daftarTransaksiMasuk = [];
let transaksiSedangDiedit = null;
let transaksiSedangDisimpan = false;

// Format tanggal
function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const tgl = new Date(tanggal);
    return tgl.toLocaleDateString("id-ID");
}

// Mencegah karakter HTML masuk ke tabel
function escapeHTML(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

// Mengambil transaksi barang masuk
async function muatBarangMasuk() {
    try {
        const response = await fetch(TRANSAKSI_URL);

        if (!response.ok) {
            throw new Error("Gagal mengambil data transaksi");
        }

        const hasil = await response.json();

        daftarTransaksiMasuk = (hasil.data || []).filter(
            transaksi => transaksi.jenis_transaksi === "masuk"
        );

        tampilkanBarangMasuk(daftarTransaksiMasuk);
        hitungStatistikMasuk();

    } catch (error) {
        console.error(error);

        tabelBarangMasuk.innerHTML = `
            <tr>
                <td colspan="9" class="empty-data">
                    Gagal memuat data transaksi. Periksa koneksi server.
                </td>
            </tr>
        `;
    }
}

// Menampilkan transaksi

// Menampilkan transaksi barang masuk
function tampilkanBarangMasuk(data) {
    if (data.length === 0) {
        tabelBarangMasuk.innerHTML = `
            <tr>
                <td colspan="9" class="empty-data">
                    Belum ada transaksi barang masuk.
                </td>
            </tr>
        `;
        return;
    }

    tabelBarangMasuk.innerHTML = data.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>TRM-${String(item.id).padStart(3, "0")}</td>
            <td>${formatTanggal(item.tanggal)}</td>
            <td>${escapeHTML(item.kode_barang)}</td>
            <td>${escapeHTML(item.nama_barang)}</td>
            <td>${Number(item.jumlah)}</td>
            <td>${escapeHTML(item.satuan || "Unit")}</td>
            <td>${escapeHTML(item.keterangan || "-")}</td>
            <td>
                <button
                    type="button"
                    class="btn-edit"
                    data-action="edit"
                    data-id="${item.id}">
                    Edit
                </button>

                <button
                    type="button"
                    class="btn-hapus"
                    data-action="hapus"
                    data-id="${item.id}">
                    Hapus
                </button>
            </td>
        </tr>
    `).join("");
}

// Menghitung statistik
function hitungStatistikMasuk() {
    const totalTransaksi = daftarTransaksiMasuk.length;

    const totalBarang = daftarTransaksiMasuk.reduce(
        (total, item) => total + Number(item.jumlah || 0), 0
    );

    const jenisBarang = new Set(
        daftarTransaksiMasuk.map(item => item.barang_id)
    ).size;

    totalTransaksiMasuk.textContent = totalTransaksi;
    totalJumlahMasuk.textContent = totalBarang;
    totalJenisMasuk.textContent = jenisBarang;
}

// Mengambil daftar barang untuk pilihan formulir
async function muatPilihanBarang() {
    try {
        const response = await fetch(BARANG_URL);

        if (!response.ok) {
            throw new Error("Gagal mengambil daftar barang");
        }

        const hasil = await response.json();
        const daftarBarang = hasil.data || [];

        pilihBarangMasuk.innerHTML = `
            <option value="">Pilih Barang</option>
            ${daftarBarang.map(barang => `
                <option value="${barang.id}">
                    ${escapeHTML(barang.kode_barang)} - ${escapeHTML(barang.nama_barang)}
                </option>
            `).join("")}
        `;

    } catch (error) {
        console.error("Gagal memuat pilihan barang:", error);
    }
}

// Membuka modal
btnTambahMasuk.addEventListener("click", async () => {
    await muatPilihanBarang();
    modalBarangMasuk.classList.add("show");
});

// Menutup modal
btnBatalMasuk.addEventListener("click", () => {
    transaksiSedangDiedit = null;
    modalBarangMasuk.classList.remove("show");
    formBarangMasuk.reset();
});

// Pencarian transaksi
cariBarangMasuk.addEventListener("input", () => {
    const kataKunci = cariBarangMasuk.value.toLowerCase();

    const hasil = daftarTransaksiMasuk.filter(item =>
        String(item.kode_barang || "").toLowerCase().includes(kataKunci) ||
        String(item.nama_barang || "").toLowerCase().includes(kataKunci)
    );

    tampilkanBarangMasuk(hasil);
});

// Menyimpan transaksi barang masuk
// MENAMBAH DAN MENGEDIT TRANSAKSI BARANG MASUK
formBarangMasuk.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (transaksiSedangDisimpan) return;

    transaksiSedangDisimpan = true;

    const tombolSimpan = formBarangMasuk.querySelector(
        'button[type="submit"]'
    );

    const teksTombolAwal = tombolSimpan
    ? tombolSimpan.textContent
    : "";

if (tombolSimpan) {
    tombolSimpan.disabled = true;
    tombolSimpan.textContent = "Menyimpan...";
}

    const data = {
        barang_id: pilihBarangMasuk.value,
        jenis_transaksi: "masuk",
        jumlah: document.getElementById("jumlahMasuk").value,
        tanggal: document.getElementById("tanggalMasuk").value,
        keterangan: document.getElementById("keteranganMasuk").value
    };

    try {
        const sedangEdit = transaksiSedangDiedit !== null;

        const response = await fetch(
            sedangEdit
                ? `${TRANSAKSI_URL}/${transaksiSedangDiedit}`
                : TRANSAKSI_URL,
            {
                method: sedangEdit ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            }
        );

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(hasil.message || "Gagal menyimpan transaksi");
        }

        alert(
            sedangEdit
                ? "Transaksi berhasil diperbarui!"
                : "Transaksi barang masuk berhasil disimpan!"
        );

        transaksiSedangDiedit = null;
        formBarangMasuk.reset();
        modalBarangMasuk.classList.remove("show");

        await muatBarangMasuk();
        await muatPilihanBarang();

    } catch (error) {
        console.error(error);
        alert(error.message);
    } finally {
        transaksiSedangDisimpan = false;
        
if (tombolSimpan) {
    tombolSimpan.disabled = false;
    tombolSimpan.textContent = teksTombolAwal;
}
    }
});

// Memuat data saat halaman dibuka
muatBarangMasuk();

// TOMBOL EDIT DAN HAPUS
tabelBarangMasuk.addEventListener("click", async (event) => {
    const tombol = event.target.closest("button[data-action]");
    if (!tombol) return;

    const id = tombol.dataset.id;
    const aksi = tombol.dataset.action;

    const transaksi = daftarTransaksiMasuk.find(
        item => String(item.id) === String(id)
    );

    if (!transaksi) return;

    // EDIT TRANSAKSI
    if (aksi === "edit") {
        await muatPilihanBarang();

        transaksiSedangDiedit = id;

        pilihBarangMasuk.value = transaksi.barang_id;
        document.getElementById("jumlahMasuk").value = transaksi.jumlah;
        document.getElementById("tanggalMasuk").value =
            new Date(transaksi.tanggal).toISOString().slice(0, 10);
        document.getElementById("keteranganMasuk").value =
            transaksi.keterangan || "";

        modalBarangMasuk.classList.add("show");
    }

    // HAPUS TRANSAKSI
    if (aksi === "hapus") {
        const yakin = confirm(
            "Apakah Anda yakin ingin menghapus transaksi barang masuk ini?"
        );

        if (!yakin) return;

        try {
            const response = await fetch(`${TRANSAKSI_URL}/${id}`, {
                method: "DELETE"
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message || "Gagal menghapus transaksi");
            }

            alert("Transaksi berhasil dihapus!");

            await muatBarangMasuk();

        } catch (error) {
            alert(error.message);
            console.error(error);
        }
    }
});