const express = require("express");
const router = express.Router();

const transaksi = require("../controllers/transaksiController");
const { verifyToken, isAdmin } = require("../middleware/auth");

router.get("/", verifyToken, transaksi.getAll);
router.get("/:id", verifyToken, transaksi.getById);

router.post("/", verifyToken, isAdmin, transaksi.create);
router.put("/:id", verifyToken, isAdmin, transaksi.update);
router.delete("/:id", verifyToken, isAdmin, transaksi.delete);

module.exports = router;
