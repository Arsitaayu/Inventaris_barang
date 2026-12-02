
const API_URL = "http://localhost:5001/api";
const kategoriURL = `${API_URL}/kategori`;

const jumlahKategori = document.getElementById("jumlahKategori");
const jumlahBarang = document.getElementById("jumlahBarang");
const tabelKategori = document.getElementById("tabelKategori");

const btnTambahKategori = document.getElementById("btnTambahKategori");
const btnBatalKategori = document.getElementById("btnBatalKategori");

const modalKategori = document.getElementById("modalKategori");
const formKategori = document.getElementById("formKategori");
const namaKategori = document.getElementById("namaKategori");
const jumlahBarangKategori = document.getElementById("jumlahBarangKategori");
const idKategori = document.getElementById("idKategori");
const judulModalKategori = document.getElementById("judulModalKategori");
const cariKategori = document.getElementById("cariKategori");

let daftarKategori = [];

function escapeHTML(teks) {
    return String(teks ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

// Memuat data kategori
async function muatKategori() {
    try {
        const response = await fetch(kategoriURL);
        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(hasil.message || "Gagal mengambil kategori");
        }

        daftarKategori = hasil.data || [];

        jumlahKategori.textContent = daftarKategori.length;

        const totalBarang = daftarKategori.reduce(
            (total, kategori) =>
                total + Number(kategori.jumlah_barang || 0),
            0
        );

        jumlahBarang.textContent = totalBarang;

        tampilkanKategori();

    } catch (error) {
        console.error(error);
        tabelKategori.innerHTML = `
            <tr>
                <td colspan="4" class="empty-data">
                    Gagal memuat data kategori.
                </td>
            </tr>
        `;
    }
}

// Menampilkan kategori
function tampilkanKategori() {
    const kataKunci = cariKategori.value.trim().toLowerCase();

    const dataTampil = daftarKategori.filter(kategori =>
        String(kategori.nama_kategori)
            .toLowerCase()
            .includes(kataKunci)
    );

    if (dataTampil.length === 0) {
        tabelKategori.innerHTML = `
            <tr>
                <td colspan="4" class="empty-data">
                    Data kategori tidak ditemukan.
                </td>
            </tr>
        `;
        return;
    }

    tabelKategori.innerHTML = dataTampil.map((kategori, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${escapeHTML(kategori.nama_kategori)}</td>
            <td>${Number(kategori.jumlah_barang || 0)}</td>
            <td>
                <button type="button" class="btn-view-all"
                    data-aksi="edit" data-id="${Number(kategori.id)}">
                    Edit
                </button>

                <button type="button" class="btn-view-all"
                    data-aksi="hapus" data-id="${Number(kategori.id)}">
                    Hapus
                </button>
            </td>
        </tr>
    `).join("");
}

// Membuka form tambah
btnTambahKategori.addEventListener("click", () => {
    formKategori.reset();
    idKategori.value = "";
    jumlahBarangKategori.value = 0;
    judulModalKategori.textContent = "Tambah Kategori";
    modalKategori.classList.add("show");
});

// Menutup modal
function tutupModal() {
    modalKategori.classList.remove("show");
    formKategori.reset();
    idKategori.value = "";
}

btnBatalKategori.addEventListener("click", tutupModal);

// Simpan tambah dan edit
formKategori.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nama = namaKategori.value.trim();
    const jumlah = Number(jumlahBarangKategori.value);
    const id = idKategori.value;

    if (!nama) {
        alert("Nama kategori harus diisi.");
        return;
    }

    if (
        jumlahBarangKategori.value === "" ||
        !Number.isInteger(jumlah) ||
        jumlah < 0
    ) {
        alert("Jumlah barang harus berupa bilangan bulat dan tidak boleh negatif.");
        return;
    }

    const sedangEdit = id !== "";

    try {
        const response = await fetch(
            sedangEdit ? `${kategoriURL}/${id}` : kategoriURL,
            {
                method: sedangEdit ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    nama_kategori: nama,
                    jumlah_barang: jumlah
                })
            }
        );

        const hasil = await response.json();

        if (!response.ok) {
            throw new Error(hasil.message || "Gagal menyimpan kategori");
        }

        alert(
            sedangEdit
                ? "Kategori berhasil diperbarui."
                : "Kategori berhasil ditambahkan."
        );

        tutupModal();
        await muatKategori();

    } catch (error) {
        console.error("Gagal menyimpan kategori:", error);
        alert(error.message);
    }
});

// Tombol Edit dan Hapus
tabelKategori.addEventListener("click", async (event) => {
    const tombol = event.target.closest("button[data-aksi]");

    if (!tombol) return;

    const id = Number(tombol.dataset.id);
    const aksi = tombol.dataset.aksi;

    const kategori = daftarKategori.find(
        item => Number(item.id) === id
    );

    if (!kategori) {
        alert("Data kategori tidak ditemukan.");
        return;
    }

    if (aksi === "edit") {
        idKategori.value = kategori.id;
        namaKategori.value = kategori.nama_kategori;
        jumlahBarangKategori.value = Number(kategori.jumlah_barang || 0);

        judulModalKategori.textContent = "Edit Kategori";
        modalKategori.classList.add("show");
        return;
    }

    if (aksi === "hapus") {
        const yakin = confirm(
            `Apakah kamu yakin ingin menghapus kategori "${kategori.nama_kategori}"?`
        );

        if (!yakin) return;

        try {
            const response = await fetch(`${kategoriURL}/${id}`, {
                method: "DELETE"
            });

            const hasil = await response.json();

            if (!response.ok) {
                throw new Error(hasil.message || "Gagal menghapus kategori");
            }

            alert("Kategori berhasil dihapus.");
            await muatKategori();

        } catch (error) {
            console.error("Gagal menghapus kategori:", error);
            alert(error.message);
        }
    }
});

// Pencarian
cariKategori.addEventListener("input", tampilkanKategori);

// Jalankan saat halaman dibuka
muatKategori();
