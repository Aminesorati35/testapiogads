import express from "express";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3001;

app.get("/api/offers", async (req, res) => {
  try {
    const forwarded = req.headers["x-forwarded-for"]?.toString().split(",")[0].trim();
    const rawIp = forwarded || req.socket.remoteAddress || "";
    // فـ localhost كيكون IP بحال ::1 أو 127.0.0.1، تقدر تدير IP احتياطي غير وقت التست
    const visitorIp =
      rawIp === "::1" || rawIp === "127.0.0.1"
        ? process.env.TEST_IP || "8.8.8.8"
        : rawIp.replace(/^::ffff:/, "");

    const userAgent = req.headers["user-agent"] || "";
    const lang = req.headers["accept-language"] || "";
    const site = req.query.site || req.headers.referer || "";

    if (!visitorIp || !userAgent) {
      return res.status(400).json({ error: "Missing IP or User-Agent" });
    }

    const params = new URLSearchParams({
      ip: visitorIp,
      user_agent: userAgent,
      max: "8",
      min: "1",
    });

    if (lang) params.set("lang", lang);
    if (site) params.set("site", String(site));
    if (req.query.aff_sub4) params.set("aff_sub4", String(req.query.aff_sub4));

    const response = await fetch(`https://trkoffer.net/api/v2?${params.toString()}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${process.env.OGADS_API_KEY}`,
        Accept: "application/json",
      },
    });

    const data = await response.json();
    console.log("OGAds response sample:", data);

    return res.status(response.status).json(data);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to fetch offers" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});