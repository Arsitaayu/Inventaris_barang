
const API_URL = "http://localhost:5001/api";

let semuaBarang = [];
let idBarangEdit = null;

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

// MEMUAT DATA BARANG
async function muatDataBarang() {
    const tabel = document.getElementById("tabelBarang");

    try {
        const response = await fetch(`${API_URL}/barang`);

        if (!response.ok) {
            throw new Error("Gagal mengambil data barang");
        }

        const hasil = await response.json();
        semuaBarang = hasil.data;

        tampilkanBarang(semuaBarang);
        hitungStatistikBarang(semuaBarang);

    } catch (error) {
        console.error(error);

        tabel.innerHTML = `
            <tr>
                <td colspan="9" class="empty-data">
                    Gagal mengambil data barang.
                </td>
            </tr>
        `;
    }
}

// MENAMPILKAN BARANG
function tampilkanBarang(data) {
    const tabel = document.getElementById("tabelBarang");

    if (!data.length) {
        tabel.innerHTML = `
            <tr>
                <td colspan="9" class="empty-data">
                    Belum ada data barang.
                </td>
            </tr>
        `;
        return;
    }

    tabel.innerHTML = data.map((barang, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(barang.kode_barang)}</td>
            <td>${escapeHTML(barang.nama_barang)}</td>
            <td>${escapeHTML(barang.nama_kategori || "-")}</td>
            <td>${Number(barang.stok) || 0}</td>
            <td>${escapeHTML(barang.satuan || "-")}</td>
            <td>${escapeHTML(barang.lokasi || "-")}</td>
            <td>${escapeHTML(barang.kondisi || "-")}</td>
            <td>
                <button type="button" class="btn-view-all"
                    data-aksi="edit" data-id="${Number(barang.id)}">
                    Edit
                </button>

                <button type="button" class="btn-view-all"
                    data-aksi="hapus" data-id="${Number(barang.id)}">
                    Hapus
                </button>
            </td>
        </tr>
    `).join("");
}

// STATISTIK BARANG
function hitungStatistikBarang(data) {
    const totalBarang = data.length;

    const totalStok = data.reduce((total, barang) => {
        return total + (Number(barang.stok) || 0);
    }, 0);

    const stokMenipis = data.filter(barang => {
        return Number(barang.stok) <= 5;
    }).length;

    document.getElementById("jumlahDataBarang").textContent = totalBarang;
    document.getElementById("jumlahTotalStok").textContent = totalStok;
    document.getElementById("jumlahStokMenipis").textContent = stokMenipis;
}

// MEMUAT KATEGORI DARI DATABASE
async function muatPilihanKategori() {
    const pilihan = document.getElementById("kategori_id");

    try {
        const response = await fetch(`${API_URL}/kategori`);

        if (!response.ok) {
            throw new Error("Gagal mengambil kategori");
        }

        const hasil = await response.json();

        pilihan.innerHTML = '<option value="">Pilih Kategori</option>';

        for (let i = 0; i < hasil.data.length; i++) {
    const kategori = hasil.data[i];

    const option = document.createElement("option");
    option.value = kategori.id;
    option.textContent = kategori.nama_kategori;
    pilihan.appendChild(option);
}

    } catch (error) {
        console.error(error);
        pilihan.innerHTML = '<option value="">Kategori gagal dimuat</option>';
    }
}

// MODAL
const modal = document.getElementById("modalBarang");
const form = document.getElementById("formBarang");

function bukaModal() {
    modal.classList.add("show");
}

function tutupModal() {
    modal.classList.remove("show");
    form.reset();
    idBarangEdit = null;

    modal.querySelector("h2").textContent = "Tambah Barang";
    form.querySelector('[type="submit"]').textContent = "Simpan Barang";
}

// TOMBOL TAMBAH
document.getElementById("btnTambah").addEventListener("click", () => {
    form.reset();
    idBarangEdit = null;

    modal.querySelector("h2").textContent = "Tambah Barang";
    form.querySelector('[type="submit"]').textContent = "Simpan Barang";

    bukaModal();
});

document.getElementById("btnBatal").addEventListener("click", tutupModal);

// SIMPAN DAN EDIT BARANG
form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const dataBarang = {
        kode_barang: document.getElementById("kodeBarang").value.trim(),
        nama_barang: document.getElementById("namaBarang").value.trim(),
        kategori_id: Number(document.getElementById("kategori_id").value),
        stok: Number(document.getElementById("stokBarang").value),
        satuan: document.getElementById("satuanBarang").value.trim(),
        lokasi: document.getElementById("lokasiBarang").value.trim(),
        kondisi: document.getElementById("kondisiBarang").value
    };

    if (!dataBarang.kategori_id) {
        alert("Silakan pilih kategori barang.");
        return;
    }

    if (!Number.isInteger(dataBarang.stok) || dataBarang.stok < 0) {
        alert("Stok harus berupa angka bulat dan tidak boleh negatif.");
        return;
    }

    try {
        const url = idBarangEdit
            ? `${API_URL}/barang/${idBarangEdit}`
            : `${API_URL}/barang`;

        const response = await fetch(url, {
            method: idBarangEdit ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dataBarang)
        });

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(hasil.message || "Gagal menyimpan barang");
        }

        alert(hasil.message || "Data barang berhasil disimpan.");

        tutupModal();
        await muatDataBarang();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});

// AKSI EDIT DAN HAPUS
document.getElementById("tabelBarang").addEventListener("click", async function(event) {
    const tombol = event.target.closest("button[data-aksi]");

    if (!tombol) return;

    const id = Number(tombol.dataset.id);
    const aksi = tombol.dataset.aksi;

    const barang = semuaBarang.find(item => Number(item.id) === id);

    if (!barang) return;

    // EDIT BARANG
    if (aksi === "edit") {
        idBarangEdit = id;

        document.getElementById("kodeBarang").value = barang.kode_barang;
        document.getElementById("namaBarang").value = barang.nama_barang;
        document.getElementById("kategori_id").value = barang.kategori_id;
        document.getElementById("stokBarang").value = barang.stok;
        document.getElementById("satuanBarang").value = barang.satuan;
        document.getElementById("lokasiBarang").value = barang.lokasi || "";
        document.getElementById("kondisiBarang").value = barang.kondisi;

        modal.querySelector("h2").textContent = "Edit Barang";
        form.querySelector('[type="submit"]').textContent = "Simpan Perubahan";

        bukaModal();
    }

    // HAPUS BARANG
    if (aksi === "hapus") {
        const yakin = confirm(
            `Apakah kamu yakin ingin menghapus ${barang.nama_barang}?`
        );

        if (!yakin) return;

        try {
            const response = await fetch(`${API_URL}/barang/${id}`, {
                method: "DELETE"
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message || "Gagal menghapus barang");
            }

            alert(hasil.message || "Barang berhasil dihapus.");

            await muatDataBarang();

        } catch (error) {
            console.error(error);
            alert(error.message);
        }
    }
});

// PENCARIAN BARANG
document.getElementById("cariBarang").addEventListener("input", function() {
    const kataKunci = this.value.toLowerCase();

    const hasil = semuaBarang.filter(barang =>
        String(barang.kode_barang || "").toLowerCase().includes(kataKunci) ||
        String(barang.nama_barang || "").toLowerCase().includes(kataKunci)
    );

    tampilkanBarang(hasil);
});

// JALANKAN HALAMAN
document.addEventListener("DOMContentLoaded", async function() {
    await muatPilihanKategori();
    await muatDataBarang();
});
