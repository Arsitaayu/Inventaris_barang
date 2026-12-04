SISTEM INFORMASI INVENTARIS BARANG PT. MAJU SEJAHTERA

IDENTITAS DAN PENGUMPULAN PROYEK

Nama: Arsita Ayu Irmayanti  
NPM: 2371020059  
Kelas:D
Mata Kuliah : Kompre Pemrograman Dasar

Judul Proyek: Sistem Informasi Inventaris Barang PT. Maju Sejahtera

Link Repository GitHub:
https://github.com/Arsitaayu/Inventaris_barang

Link Video Tutorial dan Demonstrasi:
https://drive.google.com/file/d/15Trf1OLwVCAs-qEZoyaXz5aqFiI4r6So/view?usp=sharing

---

1. Deskripsi Proyek

Sistem Informasi Inventaris Barang PT. Maju Sejahtera merupakan aplikasi berbasis web yang saya buat untuk membantu proses pengelolaan inventaris barang. Aplikasi ini digunakan untuk mencatat data barang, mengelola kategori, mencatat transaksi barang masuk dan keluar, serta memantau jumlah stok yang tersedia.

Pembuatan aplikasi ini bertujuan agar proses pendataan inventaris dapat dilakukan dengan lebih mudah dan teratur. Data yang dimasukkan ke dalam aplikasi akan disimpan pada database MySQL sehingga dapat ditampilkan kembali ketika dibutuhkan.

Dalam pengembangannya, saya menggunakan HTML, CSS, dan JavaScript untuk bagian frontend, serta Node.js dan Express.js untuk bagian backend. Selain itu, saya juga menggunakan Docker untuk menjalankan backend dalam container.

2. Fitur Aplikasi

Aplikasi ini memiliki beberapa halaman utama yang digunakan untuk mengelola inventaris barang, yaitu:

1. Dashboard

   Halaman Dashboard menampilkan ringkasan informasi inventaris, seperti jumlah barang, kategori, transaksi barang masuk dan keluar, grafik transaksi, serta informasi stok barang yang mulai menipis.

2. Data Barang

   Halaman ini digunakan untuk melihat dan mengelola data barang yang sudah terdaftar. Administrator dapat menambahkan, mengubah, dan menghapus data barang sesuai kebutuhan.

3. Kategori Barang

   Halaman Kategori Barang digunakan untuk mengelola kategori sebagai pengelompokan barang berdasarkan jenisnya.

4. Barang Masuk

   Halaman ini digunakan untuk mencatat transaksi barang yang masuk ke dalam inventaris. Setelah transaksi berhasil disimpan, jumlah stok barang akan bertambah sesuai dengan jumlah yang dicatat.

5. Barang Keluar

   Halaman Barang Keluar digunakan untuk mencatat barang yang dikeluarkan dari inventaris. Jumlah stok akan berkurang sesuai dengan jumlah barang yang dikeluarkan.

6. Laporan

   Halaman ini digunakan untuk melihat informasi mengenai data inventaris dan transaksi barang yang telah dicatat dalam sistem.

7. Pengguna

   Halaman Pengguna digunakan untuk menampilkan dan mengelola data pengguna aplikasi.

3. Teknologi yang Digunakan

Dalam proses pembuatan aplikasi ini, saya menggunakan beberapa teknologi yang disesuaikan dengan kebutuhan pengembangan.

| Teknologi | Kegunaan |
|---|---|
| HTML | Membuat struktur halaman aplikasi |
| CSS | Mengatur tampilan dan tata letak halaman |
| JavaScript | Mengatur logika dan interaksi pada aplikasi |
| Node.js | Menjalankan program backend |
| Express.js | Mengatur routing dan REST API |
| MySQL | Menyimpan data barang, kategori, dan transaksi |
| XAMPP | Menjalankan database MySQL secara lokal |
| Docker | Menjalankan backend dalam container |
| GitHub | Menyimpan kode program dan mencatat perubahan project |

4. Struktur Folder Proyek

Dalam project ini, saya membagi kode program menjadi dua bagian utama, yaitu frontend dan backend. Pembagian ini dilakukan agar kode yang mengatur tampilan aplikasi terpisah dari kode yang bertugas memproses data.

Berikut merupakan struktur folder utama project:

```text
Inventaris_barang/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   ├── models/
│   │   │   └── barang.js
│   │   ├── routes/
│   │   │   ├── barangRoutes.js
│   │   │   ├── kategoriRoutes.js
│   │   │   └── transaksiRoutes.js
│   │   └── app.js
│   │
│   ├── authRoutes.js
│   ├── buatAdmin.js
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── .gitignore
│   ├── package.json
│   └── package-lock.json
│
├── frontend/
│   ├── index.html
│   ├── script.js
│   ├── style.css
│   ├── barang.html
│   ├── barang.js
│   ├── barang-masuk.html
│   ├── barang-masuk.js
│   ├── barang-keluar.html
│   ├── barang_keluar.js
│   ├── kategori.html
│   ├── kategori.js
│   ├── laporan.html
│   ├── laporan.js
│   ├── pengguna.html
│   └── pengguna.js
│
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

Folder `frontend` berisi file HTML, CSS, dan JavaScript yang digunakan untuk membuat tampilan serta mengatur interaksi pengguna. Sementara itu, folder `backend` berisi program yang menangani proses pengolahan data dan komunikasi dengan database.

Pada bagian backend, file `database.js` digunakan untuk mengatur koneksi ke database MySQL. Folder `models` berisi class untuk pengelolaan data barang, sedangkan folder `routes` digunakan untuk mengatur endpoint API. File `app.js` menjadi bagian utama yang digunakan untuk menjalankan aplikasi backend.

5. Penerapan Fundamental Pemrograman

Dalam pembuatan aplikasi ini, saya menerapkan beberapa konsep dasar pemrograman menggunakan JavaScript. Konsep tersebut digunakan untuk mengatur proses pengolahan data dan interaksi pada aplikasi.

Beberapa konsep yang diterapkan antara lain:

- Variabel dan Tipe Data

  Digunakan untuk menyimpan informasi barang, kategori, stok, dan transaksi. Tipe data disesuaikan dengan informasi yang akan dikelola, seperti string, number, dan boolean.

- Operator

  Digunakan untuk melakukan perhitungan jumlah stok, membandingkan nilai, dan memeriksa kondisi tertentu dalam program.

- Percabangan

  Menggunakan kondisi `if-else` untuk menentukan proses yang dijalankan berdasarkan keadaan tertentu, misalnya ketika data belum lengkap atau stok tidak mencukupi.

- Perulangan

  Digunakan untuk memproses data dan menampilkan daftar barang maupun pilihan kategori.

- Function

  Digunakan untuk membagi proses program menjadi beberapa fungsi agar kode lebih terstruktur dan mudah dikelola.

- Array dan Object

  Digunakan untuk menampung dan mengelola kumpulan data barang serta informasi lainnya sebelum ditampilkan atau diproses lebih lanjut.

Penerapan konsep dasar tersebut dapat ditemukan pada file JavaScript di bagian frontend maupun backend.

6. Penerapan Object-Oriented Programming (OOP)

Selain menggunakan konsep dasar pemrograman, saya juga menerapkan konsep Object-Oriented Programming (OOP) pada bagian backend, tepatnya di file `backend/src/models/barang.js`.

Pada file tersebut terdapat dua class, yaitu `Barang` dan `BarangInventaris`. Class `Barang` digunakan untuk menyimpan informasi dasar barang, sedangkan `BarangInventaris` merupakan class turunan yang memiliki tambahan informasi mengenai kondisi barang.

Konsep OOP yang diterapkan meliputi:

1. Encapsulation

   Saya menggunakan private field yang ditandai dengan tanda `#` untuk membatasi akses langsung terhadap atribut di dalam class. Dengan cara ini, pengelolaan atribut dilakukan melalui method yang sudah disediakan.

2. Inheritance

   Saya menggunakan `extends` pada class `BarangInventaris` agar dapat mewarisi atribut dan method dari class `Barang` sebagai class induk.

3. Method Overriding

   Saya membuat kembali method `validasi()` pada class `BarangInventaris` dengan menyesuaikan proses validasi kondisi barang. Pada bagian ini juga digunakan `super.validasi()` untuk menjalankan validasi dari class induk.

Melalui penerapan konsep tersebut, pengelolaan data barang dapat dibuat lebih terstruktur karena setiap class memiliki tanggung jawab masing-masing.

7. Arsitektur Aplikasi Client-Server

Aplikasi ini menggunakan arsitektur Client-Server yang terdiri dari frontend, backend, dan database MySQL.

Frontend berperan sebagai bagian yang berinteraksi langsung dengan pengguna. Ketika pengguna melakukan aktivitas, seperti menambahkan data barang atau melihat daftar inventaris, frontend akan mengirimkan request ke backend melalui API.

Backend kemudian menerima request tersebut dan memprosesnya sesuai dengan kebutuhan. Jika proses membutuhkan data dari database, backend akan menjalankan perintah ke MySQL. Setelah proses selesai, backend mengirimkan response kembali kepada frontend.

Secara sederhana, alur kerja aplikasi dapat digambarkan sebagai berikut:

```text
Pengguna
   |
   v
Frontend (HTML, CSS, JavaScript)
   |
   v
REST API (HTTP Request)
   |
   v
Backend (Node.js dan Express.js)
   |
   v
Database MySQL
   |
   v
Backend mengirim Response JSON
   |
   v
Frontend menampilkan hasil
```

Dengan pembagian tersebut, frontend dan backend dapat bekerja secara terpisah tetapi tetap saling terhubung dalam menjalankan aplikasi.

8. REST API

REST API digunakan sebagai penghubung antara frontend dan backend agar keduanya dapat saling bertukar data. Pada aplikasi ini, frontend mengirimkan request melalui alamat API, kemudian backend memproses permintaan tersebut dan memberikan response sesuai hasil proses.

Alamat dasar API yang digunakan dalam aplikasi ini adalah:

```text
http://localhost:5001/api
```

Beberapa metode HTTP yang digunakan dalam pengelolaan data yaitu:

| Metode HTTP | Fungsi |
|---|---|
| GET | Mengambil dan menampilkan data |
| POST | Menambahkan data baru |
| PUT | Memperbarui data yang sudah ada |
| DELETE | Menghapus data berdasarkan ID |

Contoh endpoint untuk pengelolaan data barang:

| Endpoint | Metode | Kegunaan |
|---|---|---|
| `/api/barang` | GET | Menampilkan data barang |
| `/api/barang` | POST | Menambahkan data barang |
| `/api/barang/:id` | PUT | Mengubah data barang berdasarkan ID |
| `/api/barang/:id` | DELETE | Menghapus data barang berdasarkan ID |

Endpoint tersebut digunakan agar setiap proses pengelolaan data dapat dijalankan sesuai dengan metode request yang diperlukan.

9. Format Komunikasi Data (JSON)

Dalam proses komunikasi antara frontend dan backend, aplikasi ini menggunakan JSON (JavaScript Object Notation) sebagai format pertukaran data.

JSON digunakan untuk mengirimkan informasi dari frontend ke backend maupun mengembalikan hasil pemrosesan dari backend ke frontend. Format ini dipilih karena strukturnya sederhana dan dapat diproses menggunakan JavaScript.

Sebagai contoh, ketika frontend mengirimkan data barang baru, bentuk data yang dikirimkan dapat berupa:

```json
{
  "kode_barang": "BRG001",
  "nama_barang": "Laptop Lenovo",
  "kategori_id": 1,
  "stok": 10,
  "satuan": "Unit",
  "lokasi": "Ruang Administrasi",
  "kondisi": "baik"
}
```

Data tersebut diterima oleh backend untuk diperiksa dan diproses sebelum disimpan ke database MySQL.

Setelah proses selesai, backend mengirimkan response dalam format JSON. Response tersebut kemudian dibaca oleh frontend untuk mengetahui hasil dari permintaan yang dilakukan.

Dengan penggunaan JSON, pertukaran data antara frontend dan backend dapat dilakukan dengan format yang terstruktur.

10. Error Handling dan Validasi

Dalam pengembangan aplikasi ini, saya juga menerapkan error handling untuk menangani kesalahan yang mungkin terjadi selama proses pengolahan data.

Pada bagian backend, `try-catch` digunakan untuk menangani kesalahan ketika menjalankan proses tertentu, termasuk ketika berkomunikasi dengan database. Dengan adanya penanganan tersebut, kesalahan dapat ditangkap dan sistem dapat memberikan informasi yang sesuai.

Selain itu, validasi dilakukan untuk memastikan data yang dikirimkan sudah sesuai dengan ketentuan yang ditetapkan. Salah satu contohnya adalah pemeriksaan ID barang sebelum proses perubahan atau penghapusan data dilakukan.

Beberapa HTTP Status Code yang digunakan atau ditangani dalam aplikasi antara lain:

| Status Code | Keterangan |
|---|---|
| 200 | Request berhasil diproses |
| 201 | Data berhasil dibuat |
| 400 | Request atau data tidak valid |
| 404 | Data atau alamat tidak ditemukan apabila kondisi tersebut ditangani |
| 500 | Terjadi kesalahan pada server |

Sebagai contoh pengujian, saya mencoba mengirimkan permintaan penghapusan barang menggunakan ID yang tidak valid, yaitu `abc`.

Perintah yang digunakan:

```bash
curl.exe -i -X DELETE http://localhost:5001/api/barang/abc
```

Hasil response yang diterima:

```json
{
  "status": "Gagal",
  "message": "ID barang tidak valid."
}
```

Dari pengujian tersebut, backend memberikan status `400 Bad Request` karena ID yang dikirimkan tidak sesuai dengan format yang dibutuhkan. Permintaan tersebut ditolak sebelum dilanjutkan ke proses penghapusan data pada database.

Penerapan error handling dan validasi ini membantu proses pengolahan data menjadi lebih terkontrol serta memudahkan ketika terjadi kesalahan pada aplikasi.

11. Implementasi Docker

Setelah proses pengembangan backend selesai, saya melanjutkan dengan menggunakan Docker untuk menjalankan backend di dalam container.

Pada project ini terdapat file `Dockerfile` di dalam folder backend. File tersebut berisi instruksi untuk menyiapkan lingkungan aplikasi, mulai dari menggunakan image Node.js, menentukan direktori kerja, menyalin file yang diperlukan, menginstal dependency, hingga menjalankan backend.

Berikut merupakan isi Dockerfile yang digunakan:

```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

EXPOSE 5001

CMD ["npm", "start"]
```

Penjelasan beberapa perintah pada Dockerfile:

- `FROM node:20-alpine` digunakan sebagai image dasar yang sudah menyediakan lingkungan Node.js.
- `WORKDIR /app` menentukan direktori kerja di dalam container.
- `COPY package*.json ./` menyalin file package ke dalam container.
- `RUN npm install` digunakan untuk menginstal dependency yang dibutuhkan.
- `COPY . .` menyalin file backend ke dalam container.
- `EXPOSE 5001` menunjukkan port yang digunakan oleh aplikasi.
- `CMD ["npm", "start"]` menjalankan backend ketika container dimulai.

Untuk membuat image Docker, digunakan perintah:

```bash
docker build -t inventaris-backend .
```

Setelah image berhasil dibuat, container dijalankan menggunakan perintah:

```bash
docker run -d --name inventaris-api -p 5001:5001 --env-file .env inventaris-backend
```

Untuk memeriksa container yang sedang berjalan, digunakan perintah:

```bash
docker ps
```

Backend yang berjalan di dalam container tetap terhubung dengan database MySQL lokal melalui konfigurasi koneksi yang telah disiapkan.

12. Penggunaan GitHub

GitHub digunakan sebagai tempat penyimpanan kode program sekaligus untuk mencatat perubahan selama proses pengerjaan project.

Setiap perubahan penting disimpan melalui commit dengan pesan yang menjelaskan bagian yang ditambahkan atau diperbaiki. Dengan begitu, perkembangan pengerjaan aplikasi dapat dilihat melalui riwayat commit secara bertahap.

Melalui penggunaan GitHub, kode program juga dapat disimpan secara online sehingga lebih mudah diakses dan dikelola.

Repository project ini dapat diakses melalui:

https://github.com/Arsitaayu/Inventaris_barang

