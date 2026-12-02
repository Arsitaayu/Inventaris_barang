(function () {
/* =========================================
   KONFIGURASI API
========================================= */

const API_URL = "http://localhost:5001/api";


/* =========================================
   FUNGSI BANTU
========================================= */

async function ambilData(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`);

    if (!response.ok) {
        throw new Error(`Gagal mengambil ${endpoint}. Status: ${response.status}`);
    }

    const hasil = await response.json();

    if (hasil.status === "Gagal") {
        throw new Error(hasil.message || "Terjadi kesalahan pada server.");
    }

    return Array.isArray(hasil.data) ? hasil.data : [];
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const waktu = new Date(tanggal);

    if (isNaN(waktu.getTime())) return "-";

    return waktu.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


/* =========================================
   MODAL TAMBAH BARANG
========================================= */

const btnTambah = document.getElementById("btnTambah");
const modalBarang = document.getElementById("modalBarang");
const btnClose = document.getElementById("btnClose");
const btnBatal = document.getElementById("btnBatal");
const formBarang = document.getElementById("formBarang");

if (btnTambah && modalBarang) {
    btnTambah.addEventListener("click", () => {
        modalBarang.classList.add("show");
    });
}

function tutupModal() {
    if (modalBarang) {
        modalBarang.classList.remove("show");
    }
}

if (btnClose) btnClose.addEventListener("click", tutupModal);
if (btnBatal) btnBatal.addEventListener("click", tutupModal);

if (modalBarang) {
    modalBarang.addEventListener("click", event => {
        if (event.target === modalBarang) tutupModal();
    });
}

if (formBarang) {
    formBarang.addEventListener("submit", event => {
        event.preventDefault();

        alert("Fitur penyimpanan barang belum dihubungkan ke form ini.");
    });
}


/* =========================================
   MODAL TAMBAH KATEGORI
========================================= */



/* =========================================
   MENAMPILKAN PRODUK
========================================= */

function tampilkanProduk(dataBarang) {
    const tabel = document.getElementById("dashboardProductList");

    if (!tabel) return;

    if (dataBarang.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="7" class="empty-data">
                    Belum ada data barang. Silakan tambahkan barang.
                </td>
            </tr>
        `;
        return;
    }

    // Menampilkan seluruh barang, bukan hanya 5 data
    tabel.innerHTML = dataBarang.map((barang, index) => {
        const stok = Number(barang.stok) || 0;

        let status = "Tersedia";
        let kelasStatus = "stock-available";

        if (stok <= 0) {
            status = "Stok Habis";
            kelasStatus = "stock-empty";
        } else if (stok <= 5) {
            status = "Stok Menipis";
            kelasStatus = "stock-low";
        }

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(barang.kode_barang)}</td>
                <td>${escapeHTML(barang.nama_barang)}</td>
                <td>${escapeHTML(barang.nama_kategori || "-")}</td>
                <td>${stok}</td>
                <td>${escapeHTML(barang.satuan || "Unit")}</td>
                <td>
                    <span class="stock-status ${kelasStatus}">
                        ${status}
                    </span>
                </td>
            </tr>
        `;
    }).join("");
}


/* =========================================
   MENAMPILKAN STOK MENIPIS
========================================= */

function tampilkanStokMenipis(dataBarang) {
    const tempat = document.getElementById("dashboardLowStock");

    if (!tempat) return;

    const barangMenipis = dataBarang.filter(barang => {
        return Number(barang.stok) <= 5;
    });

    if (barangMenipis.length === 0) {
        tempat.innerHTML = `
            <p class="empty-data">
                Tidak ada barang dengan stok menipis.
            </p>
        `;
        return;
    }

    tempat.innerHTML = barangMenipis.map(barang => `
        <div class="low-stock-item">
            <div class="item-detail">
                <strong>${escapeHTML(barang.nama_barang)}</strong>
                <span>${escapeHTML(barang.kode_barang)}</span>
            </div>

            <span class="item-quantity">
                ${Number(barang.stok) || 0} ${escapeHTML(barang.satuan || "Unit")}
            </span>
        </div>
    `).join("");
}


/* =========================================
   STATISTIK DASHBOARD
========================================= */

function hitungStatistik(dataBarang, dataKategori, dataTransaksi) {
    const totalBarang = dataBarang.length;
    const totalKategori = dataKategori.length;

    const totalMasuk = dataTransaksi
        .filter(item => item.jenis_transaksi === "masuk")
        .reduce((total, item) => total + (Number(item.jumlah) || 0), 0);

    const totalKeluar = dataTransaksi
        .filter(item => item.jenis_transaksi === "keluar")
        .reduce((total, item) => total + (Number(item.jumlah) || 0), 0);

    const elemenBarang = document.getElementById("totalBarang");
    const elemenKategori = document.getElementById("totalKategori");
    const elemenMasuk = document.getElementById("totalMasuk");
    const elemenKeluar = document.getElementById("totalKeluar");

    if (elemenBarang) elemenBarang.textContent = totalBarang;
    if (elemenKategori) elemenKategori.textContent = totalKategori;
    if (elemenMasuk) elemenMasuk.textContent = totalMasuk;
    if (elemenKeluar) elemenKeluar.textContent = totalKeluar;
}


/* =========================================
   GRAFIK TRANSAKSI
========================================= */

let grafikInventaris = null;

function tampilkanGrafik(dataTransaksi = []) {
    const elemen = document.getElementById("grafikInventaris");

    if (!elemen || !window.Chart) return;

    const namaBulan = [
        "Januari", "Februari", "Maret",
        "April", "Mei", "Juni",
        "Juli", "Agustus", "September",
        "Oktober", "November", "Desember"
    ];

    const tahunSekarang = new Date().getFullYear();

    const dataMasuk = Array(12).fill(0);
    const dataKeluar = Array(12).fill(0);

    dataTransaksi.forEach(transaksi => {
        const tanggal = new Date(transaksi.tanggal);

        if (isNaN(tanggal.getTime())) return;

        // Grafik hanya menampilkan transaksi tahun berjalan
        if (tanggal.getFullYear() !== tahunSekarang) return;

        const indeksBulan = tanggal.getMonth();
        const jumlah = Number(transaksi.jumlah) || 0;

        if (transaksi.jenis_transaksi === "masuk") {
            dataMasuk[indeksBulan] += jumlah;
        }

        if (transaksi.jenis_transaksi === "keluar") {
            dataKeluar[indeksBulan] += jumlah;
        }
    });

    if (grafikInventaris) {
        grafikInventaris.destroy();
    }

    grafikInventaris = new Chart(elemen, {
        type: "bar",

        data: {
            labels: namaBulan,

            datasets: [
                {
                    label: "Barang Masuk",
                    data: dataMasuk,
                    backgroundColor: "#19A7A1",
                    borderRadius: 5
                },
                {
                    label: "Barang Keluar",
                    data: dataKeluar,
                    backgroundColor: "#17365D",
                    borderRadius: 5
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: "bottom"
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
    });
}


/* =========================================
   TRANSAKSI TERBARU
========================================= */


/* =========================================
   TRANSAKSI TERBARU
========================================= */

function tampilkanTransaksiTerbaru(dataTransaksi) {
    const tempat = document.getElementById("dashboardRecentTransactions");

    if (!tempat) return;

    if (dataTransaksi.length === 0) {
        tempat.innerHTML = `
            <p class="empty-data">
                Belum ada transaksi.
            </p>
        `;
        return;
    }

    const transaksiTerbaru = [...dataTransaksi]
        .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
        .slice(0, 5);

    tempat.innerHTML = transaksiTerbaru.map(transaksi => {
        const masuk = transaksi.jenis_transaksi === "masuk";

        return `
            <div class="recent-transaction-item">
                <div class="item-detail">
                    <strong>${escapeHTML(transaksi.nama_barang || "Barang tidak ditemukan")}</strong>
                    <span>${formatTanggal(transaksi.tanggal)}</span>
                </div>

                <div class="item-quantity">
                    <span>${masuk ? "Barang Masuk" : "Barang Keluar"}</span>
                    <strong>${masuk ? "+" : "-"}${Number(transaksi.jumlah) || 0}</strong>
                </div>
            </div>
        `;
    }).join("");
}



/* =========================================
   MEMUAT SELURUH DATA DASHBOARD
========================================= */

async function muatDashboard() {
    try {
        const [dataBarang, dataKategori, dataTransaksi] = await Promise.all([
            ambilData("/barang"),
            ambilData("/kategori"),
            ambilData("/transaksi")
        ]);

        hitungStatistik(dataBarang, dataKategori, dataTransaksi);

        tampilkanProduk(dataBarang);
        tampilkanStokMenipis(dataBarang);
        tampilkanGrafik(dataTransaksi);
        tampilkanTransaksiTerbaru(dataTransaksi);

        console.log("Data dashboard berhasil dimuat.");
        console.log("Data barang:", dataBarang);
        console.log("Data kategori:", dataKategori);
        console.log("Data transaksi:", dataTransaksi);

    } catch (error) {
        console.error("Kesalahan dashboard:", error);

        const tabel = document.getElementById("dashboardProductList");

        if (tabel) {
            tabel.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-data">
                        Gagal mengambil data dari server.
                        Periksa koneksi backend dan API.
                    </td>
                </tr>
            `;
        }
    }
}


/* =========================================
   MENJALANKAN DASHBOARD
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("dashboardProductList")) {
        muatDashboard();
    }
});
})();