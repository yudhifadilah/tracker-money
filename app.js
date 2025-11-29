const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const transaksiRoutes = require("./routes/transaksiRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// FRONTEND STATIC FILE
app.use(express.static(path.join(__dirname, "public")));

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/transaksi", transaksiRoutes);

// WILDCARD UNTUK FRONTEND (AMAN UNTUK EXPRESS 5)
app.use((req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
