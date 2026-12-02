
let daftarPengguna = [];

const tabelPengguna = document.getElementById("tabelPengguna");
const modalPengguna = document.getElementById("modalPengguna");
const formPengguna = document.getElementById("formPengguna");

document.getElementById("tanggalHariIni").textContent =
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// DATA CONTOH
daftarPengguna = [
    {
        id: 1,
        nama: "Administrator",
        username: "admin",
        email: "admin@maju-sejahtera.com",
        peran: "Admin",
        status: "Aktif"
    },
    {
        id: 2,
        nama: "User Gudang",
        username: "usergudang",
        email: "user@maju-sejahtera.com",
        peran: "User",
        status: "Aktif"
    }
];

// MENAMPILKAN PENGGUNA
function tampilkanPengguna(data = daftarPengguna) {
    if (data.length === 0) {
        tabelPengguna.innerHTML = `
            <tr>
                <td colspan="7" style="text-align:center">
                    Belum ada data pengguna
                </td>
            </tr>
        `;
        perbaruiStatistik();
        return;
    }

    tabelPengguna.innerHTML = data.map((user, index) => `
        <tr>
            <td>${index + 1}</td>
            <td>${aman(user.nama)}</td>
            <td>${aman(user.username)}</td>
            <td>${aman(user.email)}</td>
            <td>
                <span class="peran-pengguna ${user.peran.toLowerCase() === "user" ? "staf" : "admin"}">
                    ${aman(user.peran)}
                </span>
            </td>
            <td>
                <span class="status-pengguna ${user.status.toLowerCase()}">
                    ${aman(user.status)}
                </span>
            </td>
            <td>
                <button class="btn-edit-pengguna"
                    data-id="${user.id}" type="button">Edit</button>
                <button class="btn-hapus-pengguna"
                    data-id="${user.id}" type="button">Hapus</button>
            </td>
        </tr>
    `).join("");

    perbaruiStatistik();
}

// STATISTIK
function perbaruiStatistik() {
    document.getElementById("totalPengguna").textContent =
        daftarPengguna.length;

    document.getElementById("totalAdmin").textContent =
        daftarPengguna.filter(user => user.peran === "Admin").length;

    document.getElementById("totalUser").textContent =
        daftarPengguna.filter(user => user.peran === "User").length;

    document.getElementById("totalAktif").textContent =
        daftarPengguna.filter(user => user.status === "Aktif").length;
}

// PENGAMAN TEKS
function aman(nilai) {
    return String(nilai ?? "").replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[karakter]);
}

// MODAL
function bukaModal() {
    formPengguna.reset();

    document.getElementById("idPengguna").value = "";
    document.getElementById("judulModalPengguna").textContent =
        "Tambah Pengguna";

    document.getElementById("passwordPengguna").required = true;

    modalPengguna.classList.add("show");
}

function tutupModal() {
    modalPengguna.classList.remove("show");
}

document.getElementById("btnTambahPengguna")
    .addEventListener("click", bukaModal);

document.getElementById("btnTutupPengguna")
    .addEventListener("click", tutupModal);

document.getElementById("btnBatalPengguna")
    .addEventListener("click", tutupModal);

// TAMBAH DAN EDIT
formPengguna.addEventListener("submit", function(event) {
    event.preventDefault();

    const id = document.getElementById("idPengguna").value;
    const nama = document.getElementById("namaPengguna").value.trim();
    const username = document.getElementById("usernamePengguna").value.trim();
    const email = document.getElementById("emailPengguna").value.trim();
    const password = document.getElementById("passwordPengguna").value;
    const peran = document.getElementById("peranPengguna").value;
    const status = document.getElementById("statusPengguna").value;

    if (!nama || !username || !email || !peran) {
        alert("Mohon lengkapi data pengguna.");
        return;
    }

    if (!id && password.length < 6) {
        alert("Password minimal 6 karakter.");
        return;
    }

    const usernameDipakai = daftarPengguna.some(user =>
        user.username.toLowerCase() === username.toLowerCase() &&
        String(user.id) !== id
    );

    if (usernameDipakai) {
        alert("Username sudah digunakan.");
        return;
    }

    if (id) {
        const index = daftarPengguna.findIndex(
            user => String(user.id) === id
        );

        if (index !== -1) {
            daftarPengguna[index] = {
                ...daftarPengguna[index],
                nama,
                username,
                email,
                peran,
                status
            };
        }
    } else {
        daftarPengguna.push({
            id: Date.now(),
            nama,
            username,
            email,
            peran,
            status
        });
    }

    tampilkanPengguna();
    tutupModal();

    alert("Data pengguna berhasil diperbarui pada tampilan.");
});

// EDIT DAN HAPUS
tabelPengguna.addEventListener("click", function(event) {
    const id = event.target.dataset.id;

    if (!id) return;

    if (event.target.classList.contains("btn-edit-pengguna")) {
        const user = daftarPengguna.find(
            item => String(item.id) === id
        );

        if (!user) return;

        document.getElementById("idPengguna").value = user.id;
        document.getElementById("namaPengguna").value = user.nama;
        document.getElementById("usernamePengguna").value = user.username;
        document.getElementById("emailPengguna").value = user.email;
        document.getElementById("passwordPengguna").value = "";
        document.getElementById("passwordPengguna").required = false;
        document.getElementById("peranPengguna").value = user.peran;
        document.getElementById("statusPengguna").value = user.status;

        document.getElementById("judulModalPengguna").textContent =
            "Edit Pengguna";

        modalPengguna.classList.add("show");
    }

    if (event.target.classList.contains("btn-hapus-pengguna")) {
        const user = daftarPengguna.find(
            item => String(item.id) === id
        );

        if (!user) return;

        if (
            user.peran === "Admin" &&
            daftarPengguna.filter(item => item.peran === "Admin").length === 1
        ) {
            alert("Admin terakhir tidak dapat dihapus.");
            return;
        }

        if (confirm(`Yakin ingin menghapus pengguna ${user.nama}?`)) {
            daftarPengguna = daftarPengguna.filter(
                item => String(item.id) !== id
            );

            tampilkanPengguna();
        }
    }
});

// PENCARIAN DAN FILTER
document.getElementById("cariPengguna")
    .addEventListener("input", filterPengguna);

document.getElementById("filterPeran")
    .addEventListener("change", filterPengguna);

function filterPengguna() {
    const kataKunci = document.getElementById("cariPengguna")
        .value.toLowerCase();

    const peran = document.getElementById("filterPeran").value;

    const hasil = daftarPengguna.filter(user => {
        const cocokKata =
            user.nama.toLowerCase().includes(kataKunci) ||
            user.username.toLowerCase().includes(kataKunci);

        const cocokPeran = !peran || user.peran === peran;

        return cocokKata && cocokPeran;
    });

    tampilkanPengguna(hasil);
}

tampilkanPengguna();
