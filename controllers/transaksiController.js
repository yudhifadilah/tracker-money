const redis = require("../config/redis");

// ===== Daftar harga modal =====
const hargaModal = {
    "Ban Hammer": 102300,
    "Binary Edge": 74400,
    "Corruption Edge": 74400,
    "Eclipse Katana": 83700,
    "Princess Parasol": 83700,
    "VIP+LUCK": 41400,
    "Advanced Luck": 50700,
    "Extra luck": 22800,
    "Mutations": 27500,
    "Sell Anywhere": 29300,
    "Double XP": 18200,
    "Boost x1 - x8 (3jam)": 94100,
    "Boost x1 - x8 (6jam)": 122300,
    "Boost x1 - x8 (12jam)": 178700
};

// ===== Daftar harga jual =====
const hargaJual = {
    "Ban Hammer": 115000,
    "Binary Edge": 87000,
    "Corruption Edge": 87000,
    "Eclipse Katana": 96400,
    "Princess Parasol": 96400,
    "VIP+LUCK": 52800,
    "Sell Anywhere": 29300, 
    "Boost x1 - x8 (3jam)": 105100,
    "Boost x1 - x8 (6jam)": 133600,
    "Boost x1 - x8 (12jam)": 190600
};

// ===== CREATE =====
exports.create = async (req, res) => {
    try {
        const id = await redis.incr("transaksi:id"); // auto increment

        const item = req.body.keterangan;
        const jumlah = Number(req.body.jumlah) || 1;

        const modalPerItem = hargaModal[item] || 0;
        const jualPerItem = hargaJual[item] || modalPerItem;
        const selisihPerItem = jualPerItem - modalPerItem;

        const data = {
            id: id.toString(),
            tanggal: req.body.tanggal,
            jenis: req.body.jenis,
            jumlah: jumlah.toString(),
            keterangan: item,
            modal: (modalPerItem * jumlah).toString(),
            selisih: (selisihPerItem * jumlah).toString()
        };

        // Gunakan loop untuk hSet agar aman
        for (const [field, value] of Object.entries(data)) {
            await redis.hSet(`transaksi:${id}`, field, value);
        }

        await redis.sAdd("transaksi:all", id.toString());

        res.json({ message: "Transaksi dibuat", id: id.toString(), modal: data.modal, selisih: data.selisih });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ===== GET ALL =====
exports.getAll = async (req, res) => {
    try {
        const ids = await redis.sMembers("transaksi:all");
        const list = [];

        for (const id of ids) {
            const data = await redis.hGetAll(`transaksi:${id}`);
            if (data && data.id) list.push(data);
        }

        res.json(list);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ===== GET BY ID =====
exports.getById = async (req, res) => {
    try {
        const key = `transaksi:${req.params.id}`;
        const data = await redis.hGetAll(key);

        if (!data || !data.id) return res.status(404).json({ message: "Transaksi tidak ditemukan" });

        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ===== UPDATE =====
exports.update = async (req, res) => {
    try {
        const key = `transaksi:${req.params.id}`;
        const exists = await redis.exists(key);
        if (!exists) return res.status(404).json({ message: "Transaksi tidak ditemukan" });

        const currentData = await redis.hGetAll(key);

        let jumlah = req.body.jumlah !== undefined ? Number(req.body.jumlah) : Number(currentData.jumlah);
        let item = req.body.keterangan || currentData.keterangan;

        // Hitung modal & selisih otomatis
        const modalPerItem = hargaModal[item] || 0;
        const jualPerItem = hargaJual[item] || modalPerItem;
        const selisihPerItem = jualPerItem - modalPerItem;

        const updatedData = {
            tanggal: req.body.tanggal || currentData.tanggal,
            jenis: req.body.jenis || currentData.jenis,
            jumlah: jumlah.toString(),
            keterangan: item,
            modal: (modalPerItem * jumlah).toString(),
            selisih: (selisihPerItem * jumlah).toString()
        };

        // Gunakan loop untuk hSet agar aman
        for (const [field, value] of Object.entries(updatedData)) {
            await redis.hSet(key, field, value);
        }

        res.json({ message: "Transaksi diperbarui", modal: updatedData.modal, selisih: updatedData.selisih });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// ===== DELETE =====
exports.delete = async (req, res) => {
    try {
        const key = `transaksi:${req.params.id}`;
        const exists = await redis.exists(key);
        if (!exists) return res.status(404).json({ message: "Transaksi tidak ditemukan" });

        await redis.del(key);
        await redis.sRem("transaksi:all", req.params.id.toString());

        res.json({ message: "Transaksi dihapus" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
