const redis = require("../config/redis");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const SECRET = "SUPER_SECRET_KEY"; // pakai ENV di production

// REGISTER
exports.register = async (req, res) => {
    try {
        const { nama, email, password, role } = req.body;

        // cek apakah email sudah ada
        const exists = await redis.get(`user:email:${email}`);
        if (exists) {
            return res.status(400).json({ message: "Email sudah terdaftar" });
        }

        const id = await redis.incr("user:id");
        const hash = bcrypt.hashSync(password, 10);

        const userData = {
            id,
            nama,
            email,
            password: hash,
            role: role || "user"
        };

        // simpan ke redis
        await redis.hSet(`user:${id}`, userData);
        await redis.set(`user:email:${email}`, id);

        res.json({ message: "Registrasi berhasil", id });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// LOGIN
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const id = await redis.get(`user:email:${email}`);
        if (!id) return res.status(404).json({ message: "User tidak ditemukan" });

        const user = await redis.hGetAll(`user:${id}`);

        if (!bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ message: "Password salah" });
        }

        const token = jwt.sign(
            { id: user.id, role: user.role, email: user.email },
            SECRET,
            { expiresIn: "2h" }
        );

        res.json({ message: "Login berhasil", token });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
