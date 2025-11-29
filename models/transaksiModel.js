const db = require("../config/db");

const Transaksi = {
    getAll(callback) {
        db.query("SELECT * FROM transaksi ORDER BY tanggal DESC", callback);
    },

    getById(id, callback) {
        db.query("SELECT * FROM transaksi WHERE id = ?", [id], callback);
    },

    getSaldo(callback) {
        db.query(`
            SELECT 
                SUM(CASE WHEN jenis='masuk' THEN jumlah ELSE 0 END) AS total_masuk,
                SUM(CASE WHEN jenis='keluar' THEN jumlah ELSE 0 END) AS total_keluar,
                SUM(CASE WHEN jenis='masuk' THEN jumlah ELSE -jumlah END) AS saldo
            FROM transaksi
        `, callback);
    },

    create(data, callback) {
        db.query("INSERT INTO transaksi SET ?", data, callback);
    },

    update(id, data, callback) {
        db.query("UPDATE transaksi SET ? WHERE id = ?", [data, id], callback);
    },

    delete(id, callback) {
        db.query("DELETE FROM transaksi WHERE id = ?", [id], callback);
    }
};

module.exports = Transaksi;
