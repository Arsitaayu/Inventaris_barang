
const API_URL = "http://localhost:5001/api";

let dataBarangLaporan = [];
let dataTransaksiLaporan = [];
let dataLaporanAktif = [];
let jenisLaporanAktif = "semua";

const isiTabel = document.getElementById("isiTabelLaporan");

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

    const nilai = String(tanggal).slice(0, 10);
    const bagian = nilai.split("-");

    if (bagian.length !== 3) return tanggal;

    return new Date(
        Number(bagian[0]),
        Number(bagian[1]) - 1,
        Number(bagian[2])
    ).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

// MENGAMBIL DATA BARANG
async function ambilDataBarangLaporan() {
    const response = await fetch(`${API_URL}/barang`);

    if (!response.ok) {
        throw new Error("Gagal mengambil data barang");
    }

    const hasil = await response.json();

    dataBarangLaporan = Array.isArray(hasil)
        ? hasil
        : hasil.data || [];
}

// MENGAMBIL DATA TRANSAKSI
async function ambilDataTransaksiLaporan() {
    const response = await fetch(`${API_URL}/transaksi`);

    if (!response.ok) {
        throw new Error("Gagal mengambil data transaksi");
    }

    const hasil = await response.json();

    dataTransaksiLaporan = Array.isArray(hasil)
        ? hasil
        : hasil.data || [];
}

// MEMUAT SELURUH DATA
async function muatDataLaporan() {
    try {
        await Promise.all([
            ambilDataBarangLaporan(),
            ambilDataTransaksiLaporan()
        ]);

        tampilkanStatistikLaporan();
        tampilkanLaporanBarang(dataBarangLaporan);

    } catch (error) {
        console.error("Kesalahan laporan:", error);

        isiTabel.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center">
                    ${aman(error.message)}
                </td>
            </tr>
        `;
    }
}

// STATISTIK LAPORAN
function tampilkanStatistikLaporan() {
    const totalStok = dataBarangLaporan.reduce(
        (total, barang) => total + Number(barang.stok || 0),
        0
    );

    const totalMasuk = dataTransaksiLaporan
        .filter(item => item.jenis_transaksi === "masuk")
        .reduce((total, item) => total + Number(item.jumlah || 0), 0);

    const totalKeluar = dataTransaksiLaporan
        .filter(item => item.jenis_transaksi === "keluar")
        .reduce((total, item) => total + Number(item.jumlah || 0), 0);

    document.getElementById("laporanTotalBarang").textContent =
        dataBarangLaporan.length;

    document.getElementById("laporanTotalStok").textContent =
        totalStok;

    document.getElementById("laporanBarangMasuk").textContent =
        totalMasuk;

    document.getElementById("laporanBarangKeluar").textContent =
        totalKeluar;
}

// MENAMPILKAN LAPORAN STOK BARANG
function tampilkanLaporanBarang(data) {
    jenisLaporanAktif = "semua";
    dataLaporanAktif = data;

    document.getElementById("headerTabelLaporan").innerHTML = `
        <tr>
            <th>No</th>
            <th>Kode Barang</th>
            <th>Nama Barang</th>
            <th>Kategori</th>
            <th>Stok</th>
            <th>Satuan</th>
            <th>Lokasi</th>
            <th>Kondisi</th>
        </tr>
    `;

    if (!data.length) {
        isiTabel.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center">
                    Tidak ada data barang
                </td>
            </tr>
        `;
        return;
    }

    isiTabel.innerHTML = data.map((barang, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${aman(barang.kode_barang)}</td>
            <td>${aman(barang.nama_barang)}</td>
            <td>${aman(barang.nama_kategori || "-")}</td>
            <td>${Number(barang.stok || 0)}</td>
            <td>${aman(barang.satuan || "-")}</td>
            <td>${aman(barang.lokasi || "-")}</td>
            <td>${aman(barang.kondisi || "-")}</td>
        </tr>
    `).join("");
}

// MENAMPILKAN LAPORAN TRANSAKSI
function tampilkanLaporanTransaksi(data, jenis) {
    jenisLaporanAktif = jenis;
    dataLaporanAktif = data;

    document.getElementById("headerTabelLaporan").innerHTML = `
        <tr>
            <th>No</th>
            <th>Kode Transaksi</th>
            <th>Tanggal</th>
            <th>Kode Barang</th>
            <th>Nama Barang</th>
            <th>Jumlah</th>
            <th>Satuan</th>
            <th>Keterangan</th>
        </tr>
    `;

    if (!data.length) {
        isiTabel.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center">
                    Tidak ada transaksi pada periode ini
                </td>
            </tr>
        `;
        return;
    }

    isiTabel.innerHTML = data.map((item, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>TR-${String(item.id).padStart(3, "0")}</td>
            <td>${formatTanggal(item.tanggal)}</td>
            <td>${aman(item.kode_barang || "-")}</td>
            <td>${aman(item.nama_barang || "-")}</td>
            <td>${Number(item.jumlah || 0)}</td>
            <td>${aman(item.satuan || "-")}</td>
            <td>${aman(item.keterangan || "-")}</td>
        </tr>
    `).join("");
}

// MENCEGAH TEKS DATA DITAFSIRKAN SEBAGAI HTML
function aman(nilai) {
    return String(nilai ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[karakter]);
}

// FILTER BERDASARKAN PERIODE
function filterPeriode(data, mulai, selesai) {
    return data.filter(item => {
        const tanggal = String(item.tanggal || "").slice(0, 10);

        if (mulai && tanggal < mulai) return false;
        if (selesai && tanggal > selesai) return false;

        return true;
    });
}

// FILTER LAPORAN
document.getElementById("btnFilterLaporan")
    .addEventListener("click", function () {
        const jenis = document.getElementById("jenisLaporan").value;
        const mulai = document.getElementById("tanggalMulai").value;
        const selesai = document.getElementById("tanggalSelesai").value;

        if (mulai && selesai && mulai > selesai) {
            alert("Tanggal mulai tidak boleh melebihi tanggal selesai.");
            return;
        }

        if (jenis === "semua") {
            tampilkanLaporanBarang(dataBarangLaporan);

            document.getElementById("keteranganPeriode").textContent =
                "Laporan seluruh data stok barang";

            return;
        }

        let transaksi = dataTransaksiLaporan.filter(item =>
            item.jenis_transaksi === jenis
        );

        transaksi = filterPeriode(transaksi, mulai, selesai);

        tampilkanLaporanTransaksi(transaksi, jenis);

        const namaJenis = jenis === "masuk"
            ? "Barang Masuk"
            : "Barang Keluar";

        document.getElementById("keteranganPeriode").textContent =
            `${namaJenis} | ${mulai ? formatTanggal(mulai) : "Semua tanggal"} sampai ${selesai ? formatTanggal(selesai) : "Semua tanggal"}`;
    });

// RESET FILTER
document.getElementById("btnResetLaporan")
    .addEventListener("click", function () {
        document.getElementById("jenisLaporan").value = "semua";
        document.getElementById("tanggalMulai").value = "";
        document.getElementById("tanggalSelesai").value = "";

        document.getElementById("keteranganPeriode").textContent =
            "Rekapitulasi data inventaris barang";

        tampilkanLaporanBarang(dataBarangLaporan);
    });

// CETAK LAPORAN PDF
document.getElementById("btnCetakLaporan")
    .addEventListener("click", function () {
        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("Library PDF belum berhasil dimuat. Periksa koneksi internet.");
            return;
        }

        const { jsPDF } = window.jspdf;

        const doc = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        const mulai = document.getElementById("tanggalMulai").value;
        const selesai = document.getElementById("tanggalSelesai").value;

        const namaJenis = jenisLaporanAktif === "masuk"
            ? "BARANG MASUK"
            : jenisLaporanAktif === "keluar"
                ? "BARANG KELUAR"
                : "DATA STOK BARANG";

        const periode = mulai || selesai
            ? `${mulai || "Awal"} s.d. ${selesai || "Sekarang"}`
            : "Semua Periode";

        // JUDUL PDF
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);
        doc.text("PT. MAJU SEJAHTERA", 148, 15, {
            align: "center"
        });

        doc.setFontSize(13);
        doc.text(`LAPORAN ${namaJenis}`, 148, 23, {
            align: "center"
        });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(`Periode: ${periode}`, 14, 32);
        doc.text(
            `Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`,
            282,
            32,
            { align: "right" }
        );

        let kolom;
        let baris;

        if (jenisLaporanAktif === "semua") {
            kolom = [
                "No",
                "Kode Barang",
                "Nama Barang",
                "Kategori",
                "Stok",
                "Satuan",
                "Lokasi",
                "Kondisi"
            ];

            baris = dataLaporanAktif.map((barang, index) => [
                index + 1,
                barang.kode_barang || "-",
                barang.nama_barang || "-",
                barang.nama_kategori || "-",
                Number(barang.stok || 0),
                barang.satuan || "-",
                barang.lokasi || "-",
                barang.kondisi || "-"
            ]);

        } else {
            kolom = [
                "No",
                "Kode Transaksi",
                "Tanggal",
                "Kode Barang",
                "Nama Barang",
                "Jumlah",
                "Satuan",
                "Keterangan"
            ];

            baris = dataLaporanAktif.map((item, index) => [
                index + 1,
                `TR-${String(item.id).padStart(3, "0")}`,
                formatTanggal(item.tanggal),
                item.kode_barang || "-",
                item.nama_barang || "-",
                Number(item.jumlah || 0),
                item.satuan || "-",
                item.keterangan || "-"
            ]);
        }

        doc.autoTable({
            head: [kolom],
            body: baris,
            startY: 38,
            theme: "grid",
            styles: {
                font: "helvetica",
                fontSize: 8,
                cellPadding: 3,
                overflow: "linebreak"
            },
            headStyles: {
                fillColor: [23, 54, 93],
                textColor: 255,
                fontStyle: "bold",
                halign: "center"
            },
            bodyStyles: {
                textColor: 40
            },
            alternateRowStyles: {
                fillColor: [245, 248, 252]
            },
            margin: {
                left: 14,
                right: 14
            }
        });

        // NOMOR HALAMAN
        const jumlahHalaman = doc.internal.getNumberOfPages();

        for (let halaman = 1; halaman <= jumlahHalaman; halaman++) {
            doc.setPage(halaman);
            doc.setFontSize(8);
            doc.text(
                `Halaman ${halaman} dari ${jumlahHalaman}`,
                282,
                202,
                { align: "right" }
            );
        }

        const namaFile =
            `Laporan_${namaJenis.replaceAll(" ", "_")}.pdf`;

        doc.save(namaFile);
    });

// JALANKAN HALAMAN
muatDataLaporan();

// CETAK SELURUH LAPORAN TRANSAKSI PDF
document.getElementById("btnCetakTransaksi")
    .addEventListener("click", function () {

        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("Library PDF belum berhasil dimuat.");
            return;
        }

        const { jsPDF } = window.jspdf;

        const doc = new jsPDF({
            orientation: "landscape",
            unit: "mm",
            format: "a4"
        });

        const mulai = document.getElementById("tanggalMulai").value;
        const selesai = document.getElementById("tanggalSelesai").value;

        if (mulai && selesai && mulai > selesai) {
            alert("Tanggal mulai tidak boleh melebihi tanggal selesai.");
            return;
        }

        // FILTER BERDASARKAN TANGGAL
        const transaksi = filterPeriode(
            dataTransaksiLaporan,
            mulai,
            selesai
        );

        if (transaksi.length === 0) {
            alert("Tidak ada transaksi pada periode yang dipilih.");
            return;
        }

        // JUDUL LAPORAN
        doc.setFont("helvetica", "bold");
        doc.setFontSize(16);

        doc.text("PT. MAJU SEJAHTERA", 148, 15, {
            align: "center"
        });

        doc.setFontSize(13);

        doc.text("LAPORAN TRANSAKSI INVENTARIS", 148, 23, {
            align: "center"
        });

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);

        doc.text(
            `Periode: ${mulai || "Semua tanggal"} s.d. ${selesai || "Semua tanggal"}`,
            14,
            32
        );

        doc.text(
            `Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")}`,
            282,
            32,
            { align: "right" }
        );

        // TOTAL BARANG MASUK DAN KELUAR
        const totalMasuk = transaksi
            .filter(item => item.jenis_transaksi === "masuk")
            .reduce((total, item) => total + Number(item.jumlah || 0), 0);

        const totalKeluar = transaksi
            .filter(item => item.jenis_transaksi === "keluar")
            .reduce((total, item) => total + Number(item.jumlah || 0), 0);

        // TABEL TRANSAKSI
        doc.autoTable({
            head: [[
                "No",
                "Kode Transaksi",
                "Tanggal",
                "Jenis Transaksi",
                "Kode Barang",
                "Nama Barang",
                "Jumlah",
                "Satuan",
                "Keterangan"
            ]],

            body: transaksi.map((item, index) => [
                index + 1,
                `TR-${String(item.id).padStart(3, "0")}`,
                formatTanggal(item.tanggal),
                item.jenis_transaksi === "masuk"
                    ? "Barang Masuk"
                    : "Barang Keluar",
                item.kode_barang || "-",
                item.nama_barang || "-",
                Number(item.jumlah || 0),
                item.satuan || "-",
                item.keterangan || "-"
            ]),

            startY: 38,
            theme: "grid",

            styles: {
                font: "helvetica",
                fontSize: 8,
                cellPadding: 3,
                overflow: "linebreak"
            },

            headStyles: {
                fillColor: [23, 54, 93],
                textColor: 255,
                fontStyle: "bold",
                halign: "center"
            },

            alternateRowStyles: {
                fillColor: [245, 248, 252]
            },

            margin: {
                left: 14,
                right: 14
            }
        });

        // RINGKASAN TRANSAKSI
        const posisiAkhir = doc.lastAutoTable.finalY + 10;

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);

        doc.text(
            `Total Barang Masuk: ${totalMasuk}`,
            14,
            posisiAkhir
        );

        doc.text(
            `Total Barang Keluar: ${totalKeluar}`,
            100,
            posisiAkhir
        );

        // NOMOR HALAMAN
        const jumlahHalaman = doc.internal.getNumberOfPages();

        for (let halaman = 1; halaman <= jumlahHalaman; halaman++) {
            doc.setPage(halaman);
            doc.setFont("helvetica", "normal");
            doc.setFontSize(8);

            doc.text(
                `Halaman ${halaman} dari ${jumlahHalaman}`,
                282,
                202,
                { align: "right" }
            );
        }

        // SIMPAN PDF
        doc.save("Laporan_Transaksi_Inventaris.pdf");
    });
