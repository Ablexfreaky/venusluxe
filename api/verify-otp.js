const { whoIs, mac, crypto } = require("./_lib");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Something went wrong. Please try again." });
  if (!process.env.OTP_SECRET) return res.status(500).json({ error: "The email code service is not set up yet. Please tell the owner." });
  try {
    const b = req.body || {};
    const me = await whoIs(b.idToken);
    if (!me) return res.status(401).json({ error: "Please sign in again and try once more." });

    const parts = String(b.ticket || "").split(".");
    const exp = Number(parts[0]), sig = parts[1] || "";
    const code = String(b.code || "").replace(/\D/g, "");
    const good = mac(me.uid, exp, code);
    const same = sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
    if (!isFinite(exp) || Date.now() > exp || code.length !== 6 || !same)
      return res.status(400).json({ error: "The code is wrong or has expired." });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
};
