const nodemailer = require("nodemailer");
const { whoIs, mac, crypto } = require("./_lib");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Something went wrong. Please try again." });
  if (!process.env.OTP_SECRET || !process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD)
    return res.status(500).json({ error: "The email code service is not set up yet. Please tell the owner." });
  try {
    const me = await whoIs((req.body || {}).idToken);
    if (!me) return res.status(401).json({ error: "Please sign in again and try once more." });

    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    const exp = Date.now() + 10 * 60 * 1000; // valid for 10 minutes
    const ticket = exp + "." + mac(me.uid, exp, code);

    const mailer = nodemailer.createTransport({ service: "gmail", auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD } });
    await mailer.sendMail({
      from: '"VenusLuxe" <' + process.env.GMAIL_USER + ">",
      to: me.email,
      subject: "Your VenusLuxe verification code: " + code,
      text: "Your VenusLuxe verification code is " + code + ". It works for 10 minutes. If you did not ask for it, ignore this email.",
      html: '<div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #eee;border-radius:14px">' +
        '<h2 style="margin:0 0 8px;color:#6b2464">VenusLuxe</h2><p>Use this code to confirm the change to your profile:</p>' +
        '<p style="font-size:34px;letter-spacing:8px;font-weight:700;margin:16px 0">' + code + "</p>" +
        '<p style="color:#666;font-size:13px">It works for 10 minutes. If you did not ask for it, you can ignore this email.</p></div>'
    });
    res.status(200).json({ ticket });
  } catch (e) {
    res.status(500).json({ error: "We could not send the code. Please try again." });
  }
};
