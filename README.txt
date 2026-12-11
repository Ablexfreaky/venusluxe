VenusLuxe online store

OPEN IT
  Double-click index.html. No installation is needed.
  (Sign-in, orders and chat need the files below online together.)

PUT IT ONLINE (GitHub Pages or any static host)
  Upload these files together, keeping the folders:
    index.html     the shop page
    shop.js        the shop program (do not edit by hand)
    data.js        products, prices, categories, banners and shop text
    firebase.js    sign-in and database connection (do not edit by hand)
    admin.html     the shop editor (owner only)
    firestore.rules  database security rules (publish in Firebase, see below)
    images/        product photos
    assets/        logo files

MAKE IT YOURS
  Easiest: open admin.html, connect it to this repository with a GitHub
  token, and edit products, prices, photos and shop text there. Publishing
  updates data.js on GitHub and the shop refreshes a minute or two later.
  You can also edit data.js by hand, keeping the same structure.

  Colours: edit the block at the very top of the <style> in index.html.
  When your real products are in, set "sampleMode": false in data.js.
  Also replace the "Add your ..." text for returns, delivery times and
  terms (search for "Add your" in shop.js and data.js).

  The folders js/ and css/ are an older copy of the shop kept for
  reference only. index.html does not load them; shop.js is the real
  program. You may delete js/ and css/ if you like.

FIREBASE SETUP (sign-in, orders and chat)
  1. In Firebase Console > Firestore Database > Rules, publish the
     contents of firestore.rules. These rules are the real security:
     only the owner accounts listed there can read everyone's orders,
     messages and customers.
  2. In Authentication > Sign-in method, enable Email/Password and
     Google. Phone (SMS) sign-in also needs the paid plan; leave
     "phoneLogin": false in data.js until then.
  3. In Authentication > Settings > Authorized domains, make sure the
     domain you serve the shop from is listed.

WHAT THIS VERSION DOES
  - Real accounts with Firebase: email/password, Google, and optional
    phone sign-in. Passwords are never stored by this site.
  - Cart, wishlist, addresses, orders and chat are saved to the
    customer's account when signed in, and on the device when not.
  - Orders and chat appear in admin.html for the owner.
  - No payment is taken on this site: customers join a payment
    waitlist and the owner confirms price and payment directly.
