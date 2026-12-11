VenusLuxe online store

FILES THAT MAKE THE SHOP (keep all of these together, in the same folder as index.html)
  index.html     The shop page. Loads firebase.js, data.js and shop.js, in that order.
  shop.js        The shop program (pages, cart, checkout, sign-in, chat). You do not edit it.
  data.js        Your products, prices, categories, photos, banners and contact details.
                 The shop editor (admin.html) writes this file for you.
  firebase.js    Connection to Firebase: customer sign-in, orders and chat.
  admin.html     The owner page: edit products and text, see orders, reply to messages.
  images/        Your photo files. Photo names may contain letters, numbers, spaces and . _ -
  logo.svg, logo-mark.svg   Logo files (not needed by the shop itself).

HOW TO CHANGE THINGS
  Products, prices, photos, banners, WhatsApp, Telegram, email, phone and location:
    open admin.html, connect with your GitHub token, edit, then press Publish changes.
  Colours: edit the block at the very top of the style section in index.html.
  Firebase project settings: firebase.js (top of the file).

BEFORE YOU GO LIVE
  1. Replace the "Add your ..." text for returns, delivery times, warranty and terms.
  2. Fill in your contact details in admin.html (Shop text and photos).
  3. In admin.html untick "Show the sample products notices" when your real products are in.
  4. In Firebase: publish your Firestore rules, and add your website address under
     Authentication, Settings, Authorized domains, or Google sign-in will be refused.

FILES FROM THE OLD VERSION THAT ARE NO LONGER USED (safe to delete from GitHub)
  config.js, products.js, art.js, store.js, pages.js, app.js, photos.js, styles.css
  Their work now lives in shop.js and data.js. Photos that were set in photos.js are now set
  in data.js (use admin.html to change them).
