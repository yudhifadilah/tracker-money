const { createClient } = require("redis");

// password harus URL-encoded
const redis = createClient({
    url: "rediss://default:Ae000004cNHOJc1AE6w03k0vyepLbGHNdMnF1xJ1ocn%2B0%2Fq2cCs2Jm0jCx4Vij9VB1OgSqS@tabungan-wwry-ddac-339399.leapcell.cloud:6379",
    socket: {
        tls: true,
        rejectUnauthorized: false
    }
});

redis.on("error", (err) => console.error("Redis Error:", err));

redis.connect();

module.exports = redis;
