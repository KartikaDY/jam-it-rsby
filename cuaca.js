// Proxy ringan ke API BMKG (menghindari masalah CORS di browser).
module.exports = async (req, res) => {
  const adm4 = String((req.query && req.query.adm4) || "").trim();
  if (!/^\d{2}\.\d{2}\.\d{2}\.\d{4}$/.test(adm4)) {
    return res.status(400).json({ error: "Kode adm4 tidak valid. Contoh: 32.76.01.1008" });
  }
  try {
    const r = await fetch("https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=" + adm4, {
      headers: { "Accept": "application/json", "User-Agent": "Mozilla/5.0 (jam-rsby)" },
      signal: AbortSignal.timeout(6000)
    });
    if (!r.ok) throw new Error("BMKG status " + r.status);
    const json = await r.json();
    res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=1800");
    return res.status(200).json(json);
  } catch (e) {
    return res.status(502).json({ error: "Gagal mengambil data BMKG", detail: String(e.message || e) });
  }
};
