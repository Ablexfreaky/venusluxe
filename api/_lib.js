const crypto = require("crypto");

// Public Firebase web key (same one as in firebase.js). Safe to keep here.
const API_KEY = process.env.FIREBASE_API_KEY || "AIzaSyD7bKgSLe-x09rEgzWz0PglOHR9eqUHM4U";

// Checks the Firebase sign-in token and returns who the person is (uid + Gmail address).
async function whoIs(idToken) {
  if (!idToken || typeof idToken !== "string") return null;
  const r = await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + API_KEY, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ idToken })
  });
  if (!r.ok) return null;
  const j = await r.json();
  const u = j.users && j.users[0];
  return u && u.email ? { uid: u.localId, email: u.email } : null;
}

const mac = (uid, exp, code) =>
  crypto.createHmac("sha256", process.env.OTP_SECRET).update(uid + "|" + exp + "|" + code).digest("hex");

module.exports = { whoIs, mac, crypto };
