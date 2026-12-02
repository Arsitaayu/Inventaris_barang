alert("JavaScript Barang Keluar Berhasil Dibaca");
const API_URL = "http://localhost:5001/api";

let daftarBarang = [];
let daftarBarangKeluar = [];
let transaksiSedangDisimpan = false;

const tabel = document.getElementById("tabelBarangKeluar");
const modal = document.getElementById("modalBarangKeluar");
const form = document.getElementById("formBarangKeluar");

// TANGGAL HARI INI
document.getElementById("tanggalHariIni").textContent =
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// FORMAT TANGGAL
function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    return new Date(tanggal).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

// MENGAMBIL DATA BARANG
async function ambilBarang() {
    try {
        const response = await fetch(`${API_URL}/barang`);

        if (!response.ok) {
            throw new Error("Gagal mengambil data barang");
        }

        const hasil = await response.json();

        daftarBarang = Array.isArray(hasil)
            ? hasil
            : hasil.data || [];

        tampilkanPilihanBarang();

    } catch (error) {
        console.error("Error barang:", error);

        document.getElementById("pilihBarangKeluar").innerHTML =
            '<option value="">Gagal memuat barang</option>';
    }
}

// MENAMPILKAN PILIHAN BARANG
function tampilkanPilihanBarang() {
    const select = document.getElementById("pilihBarangKeluar");

    select.innerHTML = '<option value="">Pilih Barang</option>';

    daftarBarang.forEach(barang => {
        const option = document.createElement("option");

        option.value = barang.id;
        option.textContent =
            `${barang.kode_barang} - ${barang.nama_barang} (Stok: ${barang.stok})`;

        select.appendChild(option);
    });
}

// MENGAMBIL DATA TRANSAKSI BARANG KELUAR
async function ambilTransaksiKeluar() {
    try {
        const response = await fetch(`${API_URL}/transaksi`);

        if (!response.ok) {
            throw new Error("Gagal mengambil transaksi");
        }

        const hasil = await response.json();

        const semuaTransaksi = Array.isArray(hasil)
            ? hasil
            : hasil.data || [];

        daftarBarangKeluar = semuaTransaksi.filter(item =>
            item.jenis_transaksi === "keluar"
        );

        tampilkanBarangKeluar();
        tampilkanStatistik();

    } catch (error) {
        console.error("Error transaksi:", error);

        tabel.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center">
                    Gagal memuat data transaksi
                </td>
            </tr>
        `;
    }
}

// MEMBUKA MODAL

function bukaModal() {
    form.reset();

    document.getElementById("idKeluar").value = "";

    document.getElementById("judulModalKeluar").textContent =
        "Tambah Barang Keluar";

    document.getElementById("btnSimpanKeluar").textContent =
        "Simpan Transaksi";

    document.getElementById("tanggalKeluar").value =
        new Date().toISOString().split("T")[0];

    document.getElementById("infoStokKeluar").textContent = "";

    modal.classList.add("show");
}


// MENUTUP MODAL
function tutupModal() {
    modal.classList.remove("show");
}

document.getElementById("btnTambahKeluar")
    .addEventListener("click", bukaModal);

document.getElementById("btnBatalKeluar")
    .addEventListener("click", tutupModal);

document.getElementById("btnTutupKeluar")
    .addEventListener("click", tutupModal);

// INFORMASI STOK
document.getElementById("pilihBarangKeluar")
    .addEventListener("change", function () {
        const barang = daftarBarang.find(
            item => String(item.id) === this.value
        );

        document.getElementById("infoStokKeluar").textContent =
            barang
                ? `Stok tersedia: ${barang.stok} ${barang.satuan || ""}`
                : "";
    });

// STATISTIK
function tampilkanStatistik() {
    document.getElementById("totalTransaksiKeluar").textContent =
        daftarBarangKeluar.length;

    document.getElementById("totalJumlahKeluar").textContent =
        daftarBarangKeluar.reduce(
            (total, item) => total + Number(item.jumlah || 0),
            0
        );

    document.getElementById("totalJenisKeluar").textContent =
        new Set(
            daftarBarangKeluar.map(item => item.barang_id)
        ).size;
}

// MENAMPILKAN DATA KE TABEL

function tampilkanBarangKeluar(data = daftarBarangKeluar) {
    if (!data.length) {
        tabel.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center">
                    Belum ada transaksi barang keluar
                </td>
            </tr>
        `;
        return;
    }

    tabel.innerHTML = data.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>TRK-${String(item.id).padStart(3, "0")}</td>
            <td>${formatTanggal(item.tanggal)}</td>
            <td>${item.kode_barang || "-"}</td>
            <td>${item.nama_barang || "-"}</td>
            <td>${item.jumlah || 0}</td>
            <td>${item.satuan || "-"}</td>
            <td>${item.keterangan || "-"}</td>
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

// PENCARIAN DATA
document.getElementById("cariBarangKeluar")
    .addEventListener("input", function () {
        const kataKunci = this.value.toLowerCase();

        const hasil = daftarBarangKeluar.filter(item =>
            String(item.id).includes(kataKunci) ||
            `TRK-${String(item.id).padStart(3, "0")}`
                .toLowerCase().includes(kataKunci) ||
            String(item.nama_barang || "")
                .toLowerCase().includes(kataKunci) ||
            String(item.kode_barang || "")
                .toLowerCase().includes(kataKunci)
        );

        tampilkanBarangKeluar(hasil);
    });

// FORM TAMBAH

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (transaksiSedangDisimpan) return;

    transaksiSedangDisimpan = true;

    const tombolSimpan = document.getElementById("btnSimpanKeluar");
    const teksTombolAwal = tombolSimpan.textContent;

    tombolSimpan.disabled = true;
    tombolSimpan.textContent = "Menyimpan...";

    const id = document.getElementById("idKeluar").value;

    const data = {
        barang_id: document.getElementById("pilihBarangKeluar").value,
        jenis_transaksi: "keluar",
        jumlah: document.getElementById("jumlahKeluar").value,
        tanggal: document.getElementById("tanggalKeluar").value,
        tujuan: document.getElementById("tujuanKeluar").value,
        keterangan: document.getElementById("keteranganKeluar").value
    };

    try {
        const response = await fetch(
            id
                ? `${API_URL}/transaksi/${id}`
                : `${API_URL}/transaksi`,
            {
                method: id ? "PUT" : "POST",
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

        alert(id
            ? "Transaksi barang keluar berhasil diperbarui!"
            : "Transaksi barang keluar berhasil ditambahkan!"
        );

        tutupModal();
        form.reset();

        await ambilBarang();
        await ambilTransaksiKeluar();

    } catch (error) {
        console.error(error);
        alert(error.message);
    } finally {
        transaksiSedangDisimpan = false;

        tombolSimpan.disabled = false;
        tombolSimpan.textContent = teksTombolAwal;
    }
});


// MEMUAT HALAMAN
async function muatHalaman() {
    await ambilBarang();
    await ambilTransaksiKeluar();
}

muatHalaman();


// AKSI EDIT BARANG KELUAR
tabel.addEventListener("click", async function (event) {
    const tombol = event.target.closest("button[data-action='edit']");

    if (!tombol) return;

    const id = tombol.dataset.id;

    const transaksi = daftarBarangKeluar.find(
        item => String(item.id) === String(id)
    );

    if (!transaksi) return;

    await ambilBarang();

    form.reset();

    document.getElementById("idKeluar").value = transaksi.id;

    document.getElementById("judulModalKeluar").textContent =
        "Edit Barang Keluar";

    document.getElementById("btnSimpanKeluar").textContent =
        "Simpan Perubahan";

    document.getElementById("pilihBarangKeluar").value =
        transaksi.barang_id;

    document.getElementById("jumlahKeluar").value =
        transaksi.jumlah;

    const tanggal = new Date(transaksi.tanggal);
    const tahun = tanggal.getFullYear();
    const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");
    const hari = String(tanggal.getDate()).padStart(2, "0");

    document.getElementById("tanggalKeluar").value =
        `${tahun}-${bulan}-${hari}`;

    document.getElementById("tujuanKeluar").value =
        transaksi.tujuan || "";

    document.getElementById("keteranganKeluar").value =
        transaksi.keterangan || "";

    const barang = daftarBarang.find(
        item => String(item.id) === String(transaksi.barang_id)
    );

    document.getElementById("infoStokKeluar").textContent =
        barang ? `Stok tersedia: ${barang.stok} ${barang.satuan || ""}` : "";

    modal.classList.add("show");
});
