VenusLuxe online store (front end)

OPEN IT
  Double-click index.html. No installation is needed.

PUT IT ONLINE (InfinityFree or any static host)
  1. Unzip this folder on your computer.
  2. In your host's file manager (or by FTP), open the htdocs folder.
  3. Upload everything INSIDE the venusluxe folder, so index.html sits directly in htdocs.

MAKE IT YOURS
  js/config.js    WhatsApp, Telegram, email, phone, location, currency symbol, countries
  js/products.js  Products, prices, categories (all current entries are samples)
  css/styles.css  Colours: edit the block at the very top
  js/photos.js    Which photo goes where
  images/         Your photo files
  assets/         Logo files

  When your real products are in, set sampleMode: false in js/config.js.
  Also replace the "Add your ..." text for returns, delivery times, warranty and terms
  (search for "Add your" in js/pages.js and js/products.js).

WHAT THIS VERSION DOES NOT DO (it needs a server/back end)
  - Accounts are not real. Any valid-looking email and password "signs in". Passwords are not saved.
  - Cart, wishlist, orders, addresses and chat messages are saved only in the visitor's own browser.
    You do NOT receive them. A customer reaches you by pressing the WhatsApp, Telegram or email
    buttons, which appear after you fill in js/config.js.
  - No payment methods.
  - No admin panel: you edit products in js/products.js.
