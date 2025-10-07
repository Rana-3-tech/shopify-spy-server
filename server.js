import express from "express";
import fetch from "node-fetch";
import * as cheerio from "cheerio";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Health route
app.get("/", (req, res) => res.send({ status: "ok", time: Date.now() }));

// Main analyze route
app.get("/analyze", async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) return res.status(400).json({ error: "missing url" });

    const response = await fetch(url);
    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $("h1").first().text().trim() || $("title").text().trim();
    const price = $('[class*="price"]').first().text().trim() || null;
    const theme = $('meta[name="theme-color"]').attr("content") || "Unknown";
    const products = $('[data-product-id], .product-card').length || null;
    const metaDesc = $('meta[name="description"]').attr("content") || "";
    const metaKeywords = $('meta[name="keywords"]').attr("content") || "";

    const scripts = $("script[src]").map((i, el) => $(el).attr("src")).get();
    const detectedApps = scripts.filter(s => s.includes("/apps/"));

    res.json({
      url,
      title,
      price,
      theme,
      products,
      metaDesc,
      metaKeywords,
      detectedApps,
      fetchedAt: new Date().toISOString()
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));
