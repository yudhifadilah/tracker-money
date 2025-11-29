const jwt = require("jsonwebtoken");
const SECRET = "SUPER_SECRET_KEY";

exports.verifyToken = (req, res, next) => {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: "Token hilang" });

    const token = header.split(" ")[1];

    jwt.verify(token, SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: "Token tidak valid" });

        req.user = user;
        next();
    });
};

exports.isAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({ message: "Akses admin only" });
    }
    next();
};
