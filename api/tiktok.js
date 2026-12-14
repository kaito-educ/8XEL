// Vercel serverless function: GET /api/tiktok?u=<handle>
// Reads the public TikTok profile page and returns avatar + counts.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

module.exports = async (req, res) => {
  const u = String(req.query.u || "").replace(/^@/, "").replace(/[^A-Za-z0-9._]/g, "");
  if (!u) return res.status(400).json({ error: "bad handle" });
  try {
    const r = await fetch("https://www.tiktok.com/@" + u, {
      headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
    });
    const html = await r.text();
    const m = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
    if (!m) throw new Error("profile data not found");
    const detail = JSON.parse(m[1])["__DEFAULT_SCOPE__"]["webapp.user-detail"];
    const user = detail.userInfo.user;
    const st = detail.userInfo.stats;
    let avatar = null;
    try {
      const ir = await fetch(user.avatarMedium || user.avatarThumb || user.avatarLarger, {
        headers: { "user-agent": UA, referer: "https://www.tiktok.com/" },
      });
      const buf = Buffer.from(await ir.arrayBuffer());
      avatar = "data:" + (ir.headers.get("content-type") || "image/jpeg") + ";base64," + buf.toString("base64");
    } catch (e) {}
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
    res.status(200).json({
      handle: user.uniqueId,
      nickname: user.nickname,
      avatar,
      followers: st.followerCount,
      likes: st.heartCount,
      videos: st.videoCount,
    });
  } catch (e) {
    res.status(502).json({ error: "could not read TikTok profile" });
  }
};
