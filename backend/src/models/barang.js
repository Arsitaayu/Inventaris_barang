
// Class induk
export class Barang {
    #kode_barang;
    #nama_barang;
    #kategori_id;
    #stok;
    #satuan;
    #lokasi;

    constructor(data) {
        this.#kode_barang = data.kode_barang?.trim() || "";
        this.#nama_barang = data.nama_barang?.trim() || "";
        this.#kategori_id = Number(data.kategori_id);
        this.#stok = Number(data.stok);
        this.#satuan = data.satuan?.trim() || "";
        this.#lokasi = data.lokasi?.trim() || null;
    }

    // Enkapsulasi: validasi dilakukan melalui method class
    validasi() {
        if (
            !this.#kode_barang ||
            !this.#nama_barang ||
            !Number.isInteger(this.#kategori_id) ||
            this.#kategori_id <= 0 ||
            !Number.isInteger(this.#stok) ||
            this.#stok < 0 ||
            !this.#satuan
        ) {
            return "Data barang belum lengkap atau tidak valid.";
        }

        return null;
    }

    getDataDasar() {
        return [
            this.#kode_barang,
            this.#nama_barang,
            this.#kategori_id,
            this.#stok,
            this.#satuan,
            this.#lokasi
        ];
    }
}

// Class turunan: mewarisi class Barang
export class BarangInventaris extends Barang {
    #kondisi;

    constructor(data) {
        super(data);
        this.#kondisi = data.kondisi?.trim().toLowerCase() || "baik";
    }

    // Validasi tambahan untuk kondisi barang
    validasi() {
        const pesanError = super.validasi();

        if (pesanError) {
            return pesanError;
        }

        const kondisiValid = ["baik", "rusak ringan", "rusak berat"];

        if (!kondisiValid.includes(this.#kondisi)) {
            return "Kondisi barang tidak valid.";
        }

        return null;
    }

    getDataUntukDatabase() {
        return [
            ...this.getDataDasar(),
            this.#kondisi
        ];
    }
}
