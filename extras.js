/* VenusLuxe extras: dark mode, language (English / Amharic / Chinese), currency (USD / Birr / Yuan),
   login popups, and the centred pop-ups used for sign-out, email code check and "saved". */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var get = function (k, d) { try { return localStorage.getItem(k) || d; } catch (e) { return d; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var isAdmin = /admin\.html/i.test(location.pathname);
  if (isAdmin) document.documentElement.classList.add("is-admin");
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- Styles ---------- */
  var css = document.createElement("style");
  css.textContent =
    'html[data-theme=dark]{color-scheme:dark;--bg:#150d19;--surface:#21152a;--ink:#f1e9f4;--muted:#b6a9bc;--line:#3b2a46;--brand:#d9a8e0;--brand-soft:#35203e;--accent:#e24a82;--accent-dark:#c4245c;--ok:#4cc38a;--error:#ff7b72;--lift:0 10px 28px rgba(0,0,0,.5)}' +
    'html[data-theme=dark] img{opacity:.92}' +
    '.vlx-bar{display:inline-flex;gap:6px;align-items:center;margin-left:10px}' +
    '.vlx-bar select,.vlx-bar button{background:rgba(255,255,255,.12);color:inherit;border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:3px 8px;font-size:13px;min-height:28px}' +
    '.vlx-bar select option{background:#fff;color:#1e1222}' +
    'html[data-theme=dark] .vlx-bar select option{background:#2a1a33;color:#f1e9f4}' +
    '.vlx-float{position:fixed;right:10px;bottom:84px;z-index:40;background:var(--brand-dark,#2a0b30);color:#fff;padding:6px;border-radius:999px;margin:0}' +
    '.vlx-modal{position:fixed;inset:0;z-index:300;background:rgba(10,4,14,.6);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.vlx-box{background:var(--surface,#fff);color:var(--ink,#1e1222);border-radius:18px;max-width:400px;width:100%;padding:26px 22px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.4);position:relative;animation:vlxPop .18s ease-out}' +
    '@keyframes vlxPop{from{transform:scale(.94);opacity:0}to{transform:none;opacity:1}}' +
    '.vlx-box h2{margin:0 0 8px}.vlx-box p{margin:0 auto 14px}.vlx-box .btn{width:100%;margin-top:8px}' +
    '.vlx-x{position:absolute;right:10px;top:8px;background:none;border:0;font-size:26px;line-height:1;color:var(--muted,#666)}' +
    '.vlx-code{width:100%;box-sizing:border-box;text-align:center;font-size:26px;letter-spacing:8px;padding:10px;border:1px solid var(--line,#ccc);border-radius:12px;background:var(--bg,#fff);color:var(--ink,#1e1222)}' +
    '.vlx-msg{min-height:1.3em;font-size:13px;color:var(--muted,#666);margin:10px 0 4px!important}.vlx-msg.bad{color:var(--error,#c0392b)}' +
    '.vlx-ok{width:68px;height:68px;border-radius:50%;background:#e3f6ec;display:grid;place-items:center;margin:0 auto 14px}' +
    '.vl-av{width:28px;height:28px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,.75);background:#fff;display:block}' +
    '.tabbar .vl-av{width:24px;height:24px;border-color:currentColor}' +
    '.prof-pic{display:flex;gap:14px;align-items:center;margin-bottom:18px}.prof-pic img,.prof-init{width:76px;height:76px;border-radius:50%;object-fit:cover;flex:none}' +
    '.prof-init{display:grid;place-items:center;background:var(--brand,#6b2464);color:#fff;font-size:32px;font-weight:700}' +
    '.px-alt{display:block;font-size:12px;color:var(--muted);font-weight:400;font-variant-numeric:tabular-nums;margin-top:2px}' +
    '.foot-points{list-style:none;padding:0;margin:12px 0 0}.foot-points li{position:relative;padding-left:22px;margin:5px 0;font-size:14px}' +
    '.foot-points li:before{content:"";position:absolute;left:1px;top:.5em;width:11px;height:6px;border-left:2px solid #e7b65c;border-bottom:2px solid #e7b65c;transform:rotate(-45deg)}' +
    '.foot-base{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;border-top:1px solid rgba(255,255,255,.18);margin-top:18px;padding:14px 0;font-size:13px;opacity:.85}' + [
    /* dark mode: text on lilac/brand coloured buttons and boxes becomes dark so it can be read */
    'html[data-theme=dark] .add-btn,html[data-theme=dark] .sort-btns button.on,html[data-theme=dark] .dash-nav a.on,html[data-theme=dark] .msg.me,html[data-theme=dark] .tabs a.on,html[data-theme=dark] .chips button.on,html[data-theme=dark] .bub.mine{color:#1e1222}',
    'html[data-theme=dark] .add-btn:hover{color:#fff}',
    'html.is-admin[data-theme=dark] input[type=text],html.is-admin[data-theme=dark] input[type=email],html.is-admin[data-theme=dark] input[type=tel],html.is-admin[data-theme=dark] input[type=number],html.is-admin[data-theme=dark] input[type=search],html.is-admin[data-theme=dark] input[type=password],html.is-admin[data-theme=dark] select,html.is-admin[data-theme=dark] textarea,html.is-admin[data-theme=dark] .money{background:#fff;color:#1e1222}',
    'html.is-admin[data-theme=dark] input::placeholder,html.is-admin[data-theme=dark] textarea::placeholder{color:#7d7185}',
    'html.is-admin[data-theme=dark] .modal .box{background:var(--surface);color:var(--ink)}',
    '.is-admin .top-in{flex-wrap:wrap}.is-admin .vlx-bar{margin:0 auto}',
    /* photo gallery on the product page */
    '.gal-wrap{position:relative}',
    '.gal-arrow{position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:38px;height:38px;border-radius:50%;border:0;background:rgba(30,18,34,.55);color:#fff;font-size:26px;line-height:1;display:grid;place-items:center;padding:0 0 3px}',
    '.gal-arrow.prev{left:8px}.gal-arrow.next{right:8px}',
    '.gal-count{position:absolute;right:10px;bottom:10px;z-index:3;background:rgba(30,18,34,.65);color:#fff;font-size:12px;padding:2px 9px;border-radius:999px}',
    '.gal-thumbs{display:flex!important;gap:8px;overflow-x:auto;padding-bottom:4px;margin-top:10px}',
    '.gal-thumbs button{flex:0 0 58px;width:58px;height:58px;padding:0;border-radius:10px;overflow:hidden;border:2px solid transparent;background:var(--surface)}',
    '.gal-thumbs button.on{border-color:var(--accent)}.gal-thumbs img{width:100%;height:100%;object-fit:cover;display:block}'
  ].join("");
  document.head.appendChild(css);

  var theme = get("vl-theme", matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  function applyTheme() {
    document.documentElement.dataset.theme = theme;
    var b = $("#vlxTheme"); if (b) { b.textContent = theme === "dark" ? "\u2600" : "\u263E"; b.setAttribute("aria-label", theme === "dark" ? "Light mode" : "Dark mode"); }
  }
  applyTheme();

  /* ---------- Amharic dictionary (exact text -> translation) ---------- */
  var A = {
    "Sign in": "ግባ", "Create account": "መለያ ክፈት", "Cart": "ጋሪ", "Wishlist": "የምኞት ዝርዝር", "Account": "መለያ",
    "Home": "መነሻ", "Categories": "ምድቦች", "Category": "ምድብ", "Chat": "ውይይት", "Search": "ፈልግ", "Search products": "ምርቶችን ፈልግ",
    "Search hair, phones, dresses": "ፀጉር፣ ስልክ፣ ቀሚስ ፈልግ", "Search in category": "በምድብ ውስጥ ፈልግ",
    "Chat with the owner": "ከባለቤቱ ጋር ይወያዩ", "Chat with owner": "ከባለቤቱ ጋር ይወያዩ", "How ordering works": "ትዕዛዝ እንዴት ይሰራል",
    "Skip to content": "ወደ ይዘት ዝለል", "Added to cart": "ወደ ጋሪ ተጨምሯል", "View cart": "ጋሪን እይ", "Add to cart": "ወደ ጋሪ ጨምር",
    "Sold out": "ተሸጧል", "Subtotal": "ድምር", "Signed in": "ገብተዋል", "Signed out": "ወጥተዋል",
    "Welcome to VenusLuxe": "እንኳን ወደ VenusLuxe በደህና መጡ",
    "Sign in to save your cart, wishlist and orders.": "ጋሪዎን፣ ምኞቶችዎን እና ትዕዛዞችዎን ለማስቀመጥ ይግቡ።",
    "Sign in to add items to your cart": "ወደ ጋሪ ለመጨመር ይግቡ",
    "Please sign in or create an account to continue shopping.": "ለመቀጠል እባክዎ ይግቡ ወይም መለያ ይክፈቱ።",
    "Continue with Google": "በGoogle ቀጥል", "Continue browsing": "ማሰስ ቀጥል", "Language": "ቋንቋ", "Currency": "ምንዛሬ",
    "Dark mode": "ጨለማ ገጽታ", "Light mode": "ብሩህ ገጽታ", "Close": "ዝጋ",
    "One seller. Export enquiries answered by the owner.": "አንድ ሻጭ። የኤክስፖርት ጥያቄዎች በባለቤቱ ይመለሳሉ።",
    "Shop human hair": "የሰው ፀጉር ግዛ", "Shop phones": "ስልኮችን ግዛ", "Human hair, by length and colour": "የሰው ፀጉር በርዝመት እና ቀለም",
    "Phones and electronics": "ስልኮች እና ኤሌክትሮኒክስ", "Wigs, bundles, closures and extensions.": "ዊጎች፣ ጥቅል ፀጉሮች፣ ክሎዠሮችና ኤክስቴንሽኖች።",
    "Smartphones, laptops, audio and power.": "ስማርት ስልኮች፣ ላፕቶፖች፣ ኦዲዮና ባትሪዎች።", "Buying for another country?": "ለሌላ አገር እየገዙ ነው?",
    "Talk to the owner about quantity, price and shipping.": "ስለ ብዛት፣ ዋጋና መላኪያ ከባለቤቱ ጋር ይነጋገሩ።",
    "Human hair": "የሰው ፀጉር", "Mobile phones": "ሞባይል ስልኮች", "Clothing": "ልብስ", "Makeup": "ሜካፕ", "Electronics": "ኤሌክትሮኒክስ", "Shoes": "ጫማዎች",
    "Bags": "ቦርሳዎች", "Jewelry and watches": "ጌጣጌጦችና ሰዓቶች", "Home and living": "የቤት ዕቃዎች",
    "Wigs": "ዊግ", "Bundles": "ጥቅል ፀጉር", "Closures": "ክሎዠር", "Extensions": "ኤክስቴንሽን ፀጉር", "Smartphones": "ስማርት ስልኮች", "Basic phones": "ተራ ስልኮች",
    "Phone accessories": "የስልክ ተጨማሪ ዕቃዎች", "Women": "ሴቶች", "Men": "ወንዶች", "Unisex": "ለሁሉም", "Face": "ፊት", "Eyes": "ዓይን", "Lips": "ከንፈር", "Tools": "መሣሪያዎች",
    "Audio": "ኦዲዮ", "Computers": "ኮምፒውተሮች", "TV and video": "ቴሌቪዥንና ቪዲዮ", "Power": "ኃይል", "Sneakers": "ስኒከሮች", "Heels": "ባለ ረጅም ተረከዝ", "Handbags": "የእጅ ቦርሳዎች",
    "Backpacks": "የጀርባ ቦርሳዎች", "Jewelry": "ጌጣጌጥ", "Watches": "ሰዓቶች", "Lighting": "መብራቶች", "Kitchen": "ወጥ ቤት", "Bedding": "የአልጋ ልብስ",
    "6-digit code": "ባለ 6 አሃዝ ኮድ", "Add an address": "አድራሻ ጨምር", "Add something you like, and it will wait for you here.": "የወደዱትን ነገር ይጨምሩ፣ እዚህ ይጠብቅዎታል።",
    "Add them to your cart or save them to your wishlist.": "ወደ ጋሪዎ ያክሉ ወይም በምኞት ዝርዝርዎ ያስቀምጡ።", "Add these items to cart again": "እነዚህን ዕቃዎች እንደገና ወደ ጋሪ ጨምር",
    "Add your delivery times and return policy here": "የማድረሻ ጊዜና የመመለስ ፖሊሲዎን እዚህ ይጨምሩ", "Add your return policy here.": "የመመለስ ፖሊሲዎን እዚህ ይጨምሩ።",
    "Address saved": "አድራሻ ተቀምጧል", "Addresses": "አድራሻዎች", "Agree a quantity price and shipping directly with the owner.": "የብዛት ዋጋና መላኪያ ከባለቤቱ ጋር በቀጥታ ይስማሙ።",
    "Agree the deal": "ስምምነት ያድርጉ", "All": "ሁሉም", "All products": "ሁሉም ምርቶች", "Ask a question about this item": "ስለዚህ ዕቃ ጥያቄ ይጠይቁ", "Ask for an export quote": "የኤክስፖርት ዋጋ ይጠይቁ",
    "Ask the owner": "ባለቤቱን ይጠይቁ", "At least 8 characters.": "ቢያንስ 8 ቁምፊዎች።", "Back": "ተመለስ", "Back to cart": "ወደ ጋሪ ተመለስ", "Back to sign in": "ወደ መግቢያ ተመለስ",
    "Browse products": "ምርቶችን ያስሱ", "Can you ship to my country?": "ወደ አገሬ መላክ ትችላላችሁ?", "Cancel order": "ትዕዛዙን ሰርዝ", "Cancel this order?": "ይህን ትዕዛዝ ይሰርዙ?", "Cancel": "ተው",
    "Changes saved": "ለውጦች ተቀምጠዋል", "Checking your sign-in...": "መግባትዎን በማረጋገጥ ላይ...", "Checkout": "ትዕዛዝ ማጠናቀቂያ", "Choose a country": "አገር ይምረጡ",
    "Choose the destination country first.": "መጀመሪያ መድረሻ አገሩን ይምረጡ።", "Choose the destination country.": "መድረሻ አገሩን ይምረጡ።", "Choose your items": "ዕቃዎችዎን ይምረጡ",
    "City": "ከተማ", "Clear all filters": "ሁሉንም ማጣሪያዎች አጽዳ", "Clear filters": "ማጣሪያዎችን አጽዳ", "Clear my saved cart, wishlist and addresses": "የተቀመጡ ጋሪዬን፣ የምኞት ዝርዝሬንና አድራሻዎቼን አጽዳ",
    "Clear saved items?": "የተቀመጡ ዕቃዎች ይጽዱ?", "Clear them": "አጽዳቸው", "Cleared": "ተጠርጓል", "Colour:": "ቀለም፦", "Common questions": "ተደጋግመው የሚጠየቁ ጥያቄዎች",
    "Contact the owner": "ባለቤቱን ያግኙ", "Continue with phone number": "በስልክ ቁጥር ቀጥል", "Copy message": "መልዕክት ቅዳ", "Copying is blocked here": "እዚህ መቅዳት ተከልክሏል", "Country": "አገር",
    "Deliver to": "ማድረሻ", "Deliver your last message:": "የመጨረሻ መልዕክትዎን ያድርሱ፦", "Delivery": "ማድረስ", "Delivery and export": "ማድረስና ኤክስፖርት",
    "Delivery cost is added after the owner quotes it.": "የማድረሻ ወጪ ባለቤቱ ዋጋ ከነገረዎት በኋላ ይጨመራል።", "Description": "መግለጫ", "Destination country": "መድረሻ አገር", "Details": "ዝርዝሮች",
    "Do I pay on this website?": "በዚህ ድረ-ገጽ ላይ ክፍያ እከፍላለሁ?", "Email": "ኢሜይል", "Email (optional)": "ኢሜይል (አማራጭ)",
    "Enter your email. We will send you a link to choose a new password.": "ኢሜይልዎን ያስገቡ። አዲስ የይለፍ ቃል የሚመርጡበት አገናኝ እንልክልዎታለን።", "Enter your name.": "ስምዎን ያስገቡ።",
    "Export enquiry form": "የኤክስፖርት ጥያቄ ቅጽ", "Export quote": "የኤክስፖርት ዋጋ", "Featured": "ተመራጭ", "Forgot password?": "የይለፍ ቃል ረሱ?", "From VenusLuxe to your country": "ከVenusLuxe ወደ አገርዎ",
    "From cart to delivery": "ከጋሪ እስከ ማድረስ", "From the owner:": "ከባለቤቱ፦", "Full name": "ሙሉ ስም", "Go to checkout": "ወደ ትዕዛዝ ማጠናቀቂያ ሂድ", "Go to the home page": "ወደ መነሻ ገጽ ሂድ",
    "I agree to the": "እስማማለሁ፦", "terms (add yours)": "ውሎች (የራስዎን ይጨምሩ)",
    "I understand no payment is taken now. The owner confirms the final price first.": "አሁን ምንም ክፍያ እንደማይወሰድ ተረድቻለሁ። ባለቤቱ መጀመሪያ የመጨረሻውን ዋጋ ያረጋግጣል።",
    "If an account exists for": "መለያ ካለ ለ", "In cart": "በጋሪ ውስጥ", "Is there a minimum order?": "ዝቅተኛ የትዕዛዝ መጠን አለ?", "Join the payment waitlist": "የክፍያ መጠባበቂያ ዝርዝሩን ይቀላቀሉ",
    "Keep it": "አቆየው", "Latest order": "የቅርብ ጊዜ ትዕዛዝ", "Live chat is not available right now. Use the buttons below to reach the owner.": "ቀጥታ ውይይት አሁን አይገኝም። ባለቤቱን ለማግኘት ከታች ያሉትን አዝራሮች ይጠቀሙ።",
    "Message copied": "መልዕክት ተቀድቷል", "Messages": "መልዕክቶች", "Move back to cart": "ወደ ጋሪ መልስ", "Moved to cart": "ወደ ጋሪ ተዛውሯል", "Name for this address": "ለዚህ አድራሻ ስም",
    "No match. Press Search to see options.": "ምንም አልተገኘም። አማራጮችን ለማየት ፈልግን ይጫኑ።", "No orders yet": "እስካሁን ትዕዛዝ የለም", "No orders yet.": "እስካሁን ትዕዛዝ የለም።",
    "No payment is taken on this site.": "በዚህ ድረ-ገጽ ላይ ምንም ክፍያ አይወሰድም።", "No products match": "ምንም ምርት አልተገኘም", "No saved items yet": "እስካሁን የተቀመጠ ዕቃ የለም",
    "No. You join the payment waitlist, and the owner agrees the price and payment with you directly.": "አይ። የክፍያ መጠባበቂያ ዝርዝሩን ይቀላቀላሉ፣ ባለቤቱም ዋጋውንና ክፍያውን ከእርስዎ ጋር በቀጥታ ይስማማል።",
    "Notes for the owner (optional)": "ለባለቤቱ ማስታወሻ (አማራጭ)", "Nothing to check out": "ለማጠናቀቅ ምንም ዕቃ የለም", "Open Telegram": "ቴሌግራም ክፈት", "Open chat": "ውይይት ክፈት",
    "Order": "ትዕዛዝ", "Order cancelled": "ትዕዛዝ ተሰርዟል", "Order now": "አሁን ይዘዙ", "Orders you place on the payment waitlist appear here.": "በክፍያ መጠባበቂያ ዝርዝር ላይ ያስቀመጧቸው ትዕዛዞች እዚህ ይታያሉ።",
    "Overview": "አጠቃላይ እይታ", "Orders": "ትዕዛዞች", "Profile": "መገለጫ", "Page not found": "ገጹ አልተገኘም", "Pay for this later": "ለዚህ በኋላ ይክፈሉ", "Phone number": "ስልክ ቁጥር",
    "Phone number with country code": "ስልክ ቁጥር ከአገር ኮድ ጋር", "Picked for you": "ለእርስዎ የተመረጡ", "Pickup, local delivery or export, as you agreed.": "እንደተስማሙት ራስዎ መውሰድ፣ የአካባቢ ማድረስ ወይም ኤክስፖርት።",
    "Pickup, local delivery or export. Cost and timing are confirmed by the owner before you pay anything.": "ራስዎ መውሰድ፣ የአካባቢ ማድረስ ወይም ኤክስፖርት። ማንኛውንም ከመክፈልዎ በፊት ወጪውና ጊዜው በባለቤቱ ይረጋገጣል።",
    "Please turn on JavaScript to browse VenusLuxe.": "VenusLuxeን ለማሰስ እባክዎ JavaScript ያብሩ።", "Preview store with sample products. No payments are taken.": "ናሙና ምርቶች ያሉት የሙከራ መደብር። ምንም ክፍያ አይወሰድም።",
    "Price drops": "የዋጋ ቅናሾች", "Product group": "የምርት ቡድን", "Products you want": "የሚፈልጓቸው ምርቶች", "Quantity": "ብዛት", "Quantity (pieces)": "ብዛት (ቁጥር)", "Quoted by owner": "በባለቤቱ የተነገረ ዋጋ",
    "Receive your order": "ትዕዛዝዎን ይቀበሉ", "Recently viewed": "በቅርቡ የታዩ", "Remove": "አስወግድ", "Removed": "ተወግዷል", "Removed from wishlist": "ከምኞት ዝርዝር ተወግዷል", "Reset your password": "የይለፍ ቃልዎን ያድሱ",
    "Sample products and prices": "ናሙና ምርቶችና ዋጋዎች", "Save address": "አድራሻ አስቀምጥ", "Save changes": "ለውጦችን አስቀምጥ",
    "Save your cart on every device, follow your orders and chat with the owner.": "ጋሪዎን በሁሉም መሣሪያ ላይ ያስቀምጡ፣ ትዕዛዞችዎን ይከታተሉ፣ ከባለቤቱ ጋር ይወያዩ።",
    "Saved to pay later": "ለኋላ ክፍያ ተቀምጧል", "Saved to wishlist": "በምኞት ዝርዝር ተቀምጧል", "Saved. Use a send button to deliver it.": "ተቀምጧል። ለማድረስ የመላኪያ አዝራር ይጠቀሙ።",
    "See all price drops": "ሁሉንም የዋጋ ቅናሾች እይ", "Send an export enquiry with your country and quantity. The owner will say what is possible and what it costs.": "አገርዎንና ብዛቱን በመግለጽ የኤክስፖርት ጥያቄ ይላኩ። ባለቤቱ ምን እንደሚቻልና ምን ያህል እንደሚከፈል ይነግርዎታል።",
    "Send it again": "እንደገና ላክ", "Send it to the owner": "ለባለቤቱ ላክ", "Send it to the owner another way too": "በሌላ መንገድም ለባለቤቱ ላክ", "Send on WhatsApp": "በዋትስአፕ ላክ",
    "Send your order details. No money is taken on this site.": "የትዕዛዝ ዝርዝርዎን ይላኩ። በዚህ ድረ-ገጽ ላይ ገንዘብ አይወሰድም።", "Ship to": "መላኪያ ወደ", "Shipping preference": "የመላኪያ ምርጫ",
    "Shop": "መደብር", "Shop by category": "በምድብ ይግዙ", "Show": "አሳይ", "Hide": "ደብቅ", "Show more products": "ተጨማሪ ምርቶችን አሳይ", "Show only": "ብቻ አሳይ",
    "Sign in to chat with the owner here and see their replies.": "እዚህ ከባለቤቱ ጋር ለመወያየትና ምላሾቹን ለማየት ይግቡ።", "Sign in to place your order": "ትዕዛዝዎን ለማስገባት ይግቡ", "Sign in with your phone": "በስልክዎ ይግቡ",
    "Sign out": "ውጣ", "Sign-in is not available right now. Your order will be kept on this device. Send it to the owner on the next page.": "መግባት አሁን አይገኝም። ትዕዛዝዎ በዚህ መሣሪያ ላይ ይቆያል። በቀጣዩ ገጽ ለባለቤቱ ይላኩት።",
    "Single items can go in the cart. Export quantity prices start from the minimum shown on each product.": "ነጠላ ዕቃዎች ወደ ጋሪ መግባት ይችላሉ። የኤክስፖርት የብዛት ዋጋ በእያንዳንዱ ምርት ላይ ከሚታየው ዝቅተኛ መጠን ይጀምራል።",
    "Start shopping": "ግብይት ጀምር", "Start the deal in chat": "ስምምነቱን በውይይት ጀምር", "Still sending. Check your internet connection.": "አሁንም በመላክ ላይ ነው። የኢንተርኔት ግንኙነትዎን ይፈትሹ።",
    "Street, area or landmark": "መንገድ፣ አካባቢ ወይም የታወቀ ቦታ", "Summary": "ማጠቃለያ", "Tap the heart on any product to keep it here.": "እዚህ ለማስቀመጥ በማንኛውም ምርት ላይ ያለውን ልብ ይንኩ።",
    "That page does not exist.": "ይህ ገጽ የለም።", "The order was not sent. Please try again.": "ትዕዛዙ አልተላከም። እባክዎ እንደገና ይሞክሩ።", "The owner confirms price, shipping and how to pay in chat.": "ባለቤቱ ዋጋን፣ መላኪያንና አከፋፈሉን በውይይት ያረጋግጣል።",
    "The seller's WhatsApp, Telegram and email are not added yet.": "የሻጩ ዋትስአፕ፣ ቴሌግራምና ኢሜይል እስካሁን አልተጨመሩም።", "The shop is not ready yet": "መደብሩ ገና አልተዘጋጀም",
    "This empties your cart, wishlist and saved addresses. Your orders and messages stay.": "ይህ ጋሪዎን፣ የምኞት ዝርዝርዎንና የተቀመጡ አድራሻዎችን ባዶ ያደርጋል። ትዕዛዞችዎና መልዕክቶችዎ ይቀራሉ።",
    "This item is sold out.": "ይህ ዕቃ ተሸጧል።", "Those items are not available now.": "እነዚህ ዕቃዎች አሁን አይገኙም።", "Try fewer filters or a shorter search, or ask the owner whether they can source it.": "ጥቂት ማጣሪያዎችን ወይም አጠር ያለ ፍለጋ ይሞክሩ፣ ወይም ባለቤቱ ሊያመጣው እንደሚችል ይጠይቁ።",
    "Type": "ዓይነት", "Use a different number": "ሌላ ቁጥር ይጠቀሙ", "Verification email sent": "የማረጋገጫ ኢሜይል ተልኳል", "View": "እይ", "View your orders": "ትዕዛዞችዎን ይመልከቱ", "Waiting to pay": "ክፍያ በመጠበቅ ላይ",
    "Waiting to pay later": "ለኋላ ክፍያ በመጠበቅ ላይ", "We send you a text message with a code. Message rates from your phone company may apply.": "ኮድ የያዘ የጽሑፍ መልዕክት እንልክልዎታለን። የስልክ ኩባንያዎ የመልዕክት ክፍያ ሊያስከፍል ይችላል።",
    "We sent a code by text message to": "በጽሑፍ መልዕክት ኮድ ልከናል ወደ", "What is your return policy?": "የመመለስ ፖሊሲያችሁ ምንድን ነው?", "Write my message": "መልዕክቴን ጻፍ",
    "You have not written to the owner yet.": "እስካሁን ለባለቤቱ አልጻፉም።", "You're on the payment waitlist": "በክፍያ መጠባበቂያ ዝርዝር ላይ ነዎት", "Your cart": "ጋሪዎ", "Your cart is empty": "ጋሪዎ ባዶ ነው", "Your cart is empty.": "ጋሪዎ ባዶ ነው።",
    "Your cart is kept. With an account the owner sees your order, and you can follow it and chat with the owner.": "ጋሪዎ ተቀምጧል። መለያ ካለዎት ባለቤቱ ትዕዛዝዎን ያያል፣ እርስዎም መከታተልና መወያየት ይችላሉ።",
    "Your email is not verified yet. We sent you a link.": "ኢሜይልዎ እስካሁን አልተረጋገጠም። አገናኝ ልከንልዎታል።", "Your order": "ትዕዛዝዎ", "or use your email": "ወይም ኢሜይልዎን ይጠቀሙ",
    "is saved on this device.": "በዚህ መሣሪያ ላይ ተቀምጧል።", "so they can confirm the price and delivery.": "ዋጋውንና ማድረሱን እንዲያረጋግጡ።",
    ", a link to choose a new password is on its way. Check your inbox and your spam folder.": "፣ አዲስ የይለፍ ቃል የሚመርጡበት አገናኝ በመምጣት ላይ ነው። የገቢ መልዕክት ሳጥንዎንና የስፓም ማህደርዎን ይፈትሹ።",
    "Password": "የይለፍ ቃል", "Confirm password": "የይለፍ ቃል አረጋግጥ", "Name": "ስም", "Phone": "ስልክ", "Price": "ዋጋ", "Sort": "ደርድር", "Filters": "ማጣሪያዎች", "Apply": "ተግብር",
    "Phone:": "ስልክ፦", "WhatsApp:": "ዋትስአፕ፦", "Email:": "ኢሜይል፦", "Location:": "አካባቢ፦", "Contact the owner ": "ባለቤቱን ያግኙ",
    /* footer */
    "Your trusted one-stop shop for human hair, phones, fashion, beauty and electronics. Quality products, honest prices and direct answers from the owner, for customers at home and buyers abroad.": "ለሰው ፀጉር፣ ስልኮች፣ ፋሽን፣ ውበትና ኤሌክትሮኒክስ የሚታመን አንድ ቦታ መደብር። ጥራት ያላቸው ምርቶች፣ ቅን ዋጋና ከባለቤቱ ቀጥተኛ መልስ፤ ለሀገር ውስጥ ደንበኞችና ለውጭ ገዢዎች።",
    "Quality-checked products": "ጥራቱ የተረጋገጠ ምርት", "Chat directly with the owner": "ከባለቤቱ ጋር በቀጥታ ይወያዩ", "Local delivery and export worldwide": "የአካባቢ ማድረስና ወደ ዓለም ሁሉ ኤክስፖርት",
    "Prices in USD, Birr and Yuan": "ዋጋ በዶላር፣ በብርና በዩዋን", "All rights reserved.": "መብቱ በህግ የተጠበቀ ነው።",
    /* pop-ups */
    "Sign out?": "ልውጣ?", "Are you sure you want to sign out of your account?": "ከመለያዎ መውጣት እንደሚፈልጉ እርግጠኛ ነዎት?", "Yes, sign out": "አዎ፣ ውጣ", "Stay signed in": "ገብቼ ልቆይ",
    "Verify it\u2019s you": "እርስዎ መሆንዎን ያረጋግጡ", "We sent a 6-digit code to": "ባለ 6 አሃዝ ኮድ ልከናል ወደ", "Verify and save": "አረጋግጥና አስቀምጥ", "Resend code": "ኮዱን እንደገና ላክ",
    "Sending code...": "ኮድ በመላክ ላይ...", "Code sent. Check your Gmail inbox and spam folder.": "ኮዱ ተልኳል። የGmail የገቢ መልዕክት ሳጥንዎንና የስፓም ማህደርዎን ይፈትሹ።", "Enter the 6-digit code.": "ባለ 6 አሃዙን ኮድ ያስገቡ።",
    "Checking...": "በማረጋገጥ ላይ...", "The code is wrong or has expired.": "ኮዱ የተሳሳተ ነው ወይም ጊዜው አልፎበታል።", "Could not reach the server. Check your internet connection.": "ከአገልጋዩ ጋር መገናኘት አልተቻለም። የኢንተርኔት ግንኙነትዎን ይፈትሹ።",
    "The email code service is not set up yet. Please tell the owner.": "የኢሜይል ኮድ አገልግሎት ገና አልተዘጋጀም። እባክዎ ለባለቤቱ ይንገሩ።", "We could not send the code. Please try again.": "ኮዱን መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ።",
    "Please sign in again and try once more.": "እባክዎ እንደገና ይግቡና ይሞክሩ።", "Please reload the page and try again.": "እባክዎ ገጹን እንደገና ይጫኑና ይሞክሩ።", "Something went wrong. Please try again.": "የሆነ ችግር ተፈጥሯል። እባክዎ እንደገና ይሞክሩ።",
    "Nothing changed yet. Edit a field first.": "እስካሁን ምንም አልተለወጠም። መጀመሪያ አንድ መስክ ያስተካክሉ።", "Could not save your changes.": "ለውጦችዎን ማስቀመጥ አልተቻለም።",
    "Saved successfully": "በተሳካ ሁኔታ ተቀምጧል", "Your profile has been updated.": "መገለጫዎ ተሻሽሏል።", "Done": "ተጠናቋል", "Photo from your Google account": "ፎቶው ከGoogle መለያዎ የመጣ ነው"
  };
  /* Chinese: the original short list (not extended) */
  var Z = {
    "Sign in": "登录", "Create account": "创建账户", "Cart": "购物车", "Wishlist": "心愿单", "Account": "账户", "Home": "首页", "Categories": "分类", "Chat": "聊天",
    "Search": "搜索", "Search products": "搜索商品", "Search hair, phones, dresses": "搜索假发、手机、裙子", "Chat with the owner": "联系店主", "Chat with owner": "联系店主",
    "How ordering works": "订购流程", "Skip to content": "跳到内容", "Added to cart": "已加入购物车", "View cart": "查看购物车", "Add to cart": "加入购物车", "Sold out": "已售罄",
    "Subtotal": "小计", "Signed in": "已登录", "Signed out": "已退出", "Sign out": "退出登录", "Welcome to VenusLuxe": "欢迎来到 VenusLuxe",
    "Sign in to save your cart, wishlist and orders.": "登录后可保存购物车、心愿单和订单。", "Sign in to add items to your cart": "请先登录再加入购物车",
    "Please sign in or create an account to continue shopping.": "请登录或创建账户以继续购物。", "Continue with Google": "使用 Google 继续", "Continue browsing": "继续浏览",
    "Language": "语言", "Currency": "货币", "Dark mode": "深色模式", "Light mode": "浅色模式", "One seller. Export enquiries answered by the owner.": "单一卖家，出口咨询由店主直接回复。",
    "Shop human hair": "选购真人发", "Shop phones": "选购手机", "Human hair, by length and colour": "真人发，按长度和颜色选择", "Phones and electronics": "手机和电子产品"
  };
  var langs = { en: "English", am: "\u12A0\u121B\u122D\u129B", zh: "\u4E2D\u6587" };
  var lang = isAdmin ? "en" : get("vl-lang", "en");
  if (!langs[lang]) lang = "en";

  var PAT = [
    [/^Hello, (.+)$/, function (m) { return "ሰላም፣ " + m[1]; }],
    [/^Items \((\d+)\)$/, function (m) { return "ዕቃዎች (" + m[1] + ")"; }],
    [/^Under (.+)$/, function (m) { return "ከ" + m[1] + " በታች"; }],
    [/^Over (.+)$/, function (m) { return "ከ" + m[1] + " በላይ"; }],
    [/^((?:\$|\u00A5|Br )[\d.,]+) to ((?:\$|\u00A5|Br )[\d.,]+)$/, function (m) { return m[1] + " እስከ " + m[2]; }],
    [/^Price (.+) to (.+)$/, function (m) { return "ዋጋ " + m[1] + " እስከ " + (m[2] === "any" ? "ማንኛውም" : m[2]); }],
    [/^Resend code in (\d+)s$/, function (m) { return "ኮዱን እንደገና ለመላክ " + m[1] + " ሰከንድ ይጠብቁ"; }],
    [/^quantity (\d+)$/, function (m) { return "ብዛት " + m[1]; }],
    [/^Order (VL-\w+)$/, function (m) { return "ትዕዛዝ " + m[1]; }],
    [/^(\d+) (product|item|result)s?$/, function (m) { return m[1] + " " + ({ product: "ምርቶች", item: "ዕቃዎች", result: "ውጤቶች" })[m[2]]; }],
    [/^You have (\d+) messages? in your chat(?: and (\d+) new repl(?:y|ies) from the owner)?\.$/, function (m) { return "በውይይትዎ ውስጥ " + m[1] + " መልዕክቶች አሉዎት" + (m[2] ? " እና ከባለቤቱ " + m[2] + " አዲስ ምላሾች" : "") + "።"; }]
  ];
  function trans(s) {
    var m = s.match(/^(\s*)([\s\S]*?)(\s*)$/), core = m[2];
    if (!core || lang === "en") return null;
    var d = lang === "am" ? A : Z, hit = d[core];
    if (!hit && lang === "am") for (var i = 0; i < PAT.length; i++) { var x = core.match(PAT[i][0]); if (x) { hit = PAT[i][1](x); break; } }
    return hit ? m[1] + hit + m[3] : null;
  }
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT|INPUT)$/, ATTRS = ["placeholder", "aria-label", "title"];
  function walk(n) {
    if (isAdmin) return;
    if (n.nodeType === 3) {
      var cur = n.nodeValue, base = n.__t !== undefined && cur === n.__t ? n.__o : cur;
      var t = lang === "en" ? null : trans(base);
      if (t !== null) { if (cur !== t) { n.__o = base; n.__t = t; n.nodeValue = t; } }
      else if (n.__t !== undefined && cur === n.__t) { n.nodeValue = n.__o; n.__t = undefined; }
    } else if (n.nodeType === 1 && !SKIP.test(n.tagName) && !(n.classList && (n.classList.contains("msg") || n.classList.contains("vlx-code")))) {
      var oa = n.__oa || (n.__oa = {});
      ATTRS.forEach(function (a) {
        var v = n.getAttribute(a); if (!v) return;
        var o = oa[a] && oa[a].t === v ? oa[a].o : v, t = lang === "en" ? null : trans(o);
        if (t !== null) { if (t !== v) { oa[a] = { o: o, t: t }; n.setAttribute(a, t); } }
        else if (oa[a] && oa[a].t === v) { n.setAttribute(a, oa[a].o); delete oa[a]; }
      });
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
    }
  }
  var mo = null;
  function translateAll() {
    document.documentElement.lang = lang;
    walk(document.body);
    if (mo) mo.takeRecords();
  }
  if (!isAdmin) {
    mo = new MutationObserver(function (list) {
      list.forEach(function (r) { if (r.type === "characterData") walk(r.target); else r.addedNodes.forEach(walk); });
      mo.takeRecords();
    });
    mo.observe(document.body || document.documentElement, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- Currency (USD base; Birr and Yuan come from the owner's rates) ---------- */
  var S0 = (window.VL_DATA && window.VL_DATA.settings) || {};
  var SYM = { USD: "$", ETB: "Br ", CNY: "\u00A5" };
  var rates = { USD: 1, ETB: 155, CNY: 7.2 };
  var adminRates = S0.rates || {};
  ["ETB", "CNY"].forEach(function (k) { if (Number(adminRates[k]) > 0) rates[k] = Number(adminRates[k]); });
  var liveOn = S0.liveRates !== false, showAll = S0.showAllCurrencies !== false;
  if (liveOn) { try { var lv = JSON.parse(get("vl-rates", "{}")); ["ETB", "CNY"].forEach(function (k) { if (Number(lv[k]) > 0) rates[k] = Number(lv[k]); }); } catch (e) {} }
  var cur = get("vl-cur", "USD"); if (!SYM[cur]) cur = "USD";
  function fmt(n, c) {
    var v = Number(n) * rates[c];
    return SYM[c] + v.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: c === "ETB" ? 0 : 2 });
  }
  function altText(n) { return ["USD", "ETB", "CNY"].filter(function (c) { return c !== cur; }).map(function (c) { return fmt(n, c); }).join("  \u00B7  "); }
  window.VL_FX = {
    cur: cur,
    money: function (n) { return fmt(n, cur); },
    usd: function (n) { return fmt(n, "USD"); },
    altText: function (n) { return showAll ? altText(n) : ""; },
    alt: function (n) { return showAll ? '<span class="px-alt">' + altText(n) + "</span>" : ""; }
  };
  if (!isAdmin && liveOn && window.fetch) fetch("https://open.er-api.com/v6/latest/USD").then(function (r) { return r.json(); }).then(function (j) {
    if (j && j.rates && j.rates.ETB && j.rates.CNY) set("vl-rates", JSON.stringify({ ETB: j.rates.ETB, CNY: j.rates.CNY }));
  }).catch(function () {});

  /* ---------- Controls ---------- */
  function sel(id, label, opts, val, onch) {
    var s = document.createElement("select"); s.id = id; s.setAttribute("aria-label", label);
    Object.keys(opts).forEach(function (k) { var o = new Option(opts[k], k); if (k === val) o.selected = true; s.appendChild(o); });
    s.onchange = function () { onch(s.value); }; return s;
  }
  function addControls() {
    var bar = document.createElement("span"); bar.className = "vlx-bar";
    var b = document.createElement("button"); b.type = "button"; b.id = "vlxTheme";
    b.onclick = function () { theme = theme === "dark" ? "light" : "dark"; set("vl-theme", theme); applyTheme(); };
    bar.appendChild(b);
    if (!isAdmin) {
      bar.appendChild(sel("vlxLang", "Language", langs, lang, function (v) { lang = v; set("vl-lang", v); translateAll(); }));
      bar.appendChild(sel("vlxCur", "Currency", { USD: "USD $", ETB: "ETB Br", CNY: "CNY \u00A5" }, cur, function (v) { set("vl-cur", v); location.reload(); }));
    }
    var tin = isAdmin ? $(".top-in") : null, tnav = tin && $(".top-nav", tin);
    var host = isAdmin ? null : $(".topstrip .wrap");
    if (tin && tnav) tin.insertBefore(bar, tnav);
    else if (host) host.appendChild(bar);
    else { bar.classList.add("vlx-float"); document.body.appendChild(bar); }
    applyTheme();
  }

  /* ---------- Centred pop-ups ---------- */
  function openModal(html) {
    var m = document.createElement("div"); m.className = "vlx-modal";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="vlx-box">' + html + "</div>";
    document.body.appendChild(m); document.body.style.overflow = "hidden"; walk(m);
    m.close = function () { if (m.parentNode) m.remove(); if (!$(".vlx-modal")) document.body.style.overflow = ""; };
    return m;
  }
  function confirmPop(o) {
    return new Promise(function (res) {
      var m = openModal("<h2>" + esc(o.title) + '</h2><p class="muted">' + esc(o.text) + '</p><button class="btn" type="button" data-k="y">' + esc(o.yes) + '</button><button class="btn alt" type="button" data-k="n">' + esc(o.no) + "</button>");
      function done(v) { m.close(); res(v); }
      m._esc = function () { done(false); };
      m.onclick = function (e) { var k = e.target.dataset && e.target.dataset.k; if (e.target === m || k === "n") done(false); else if (k === "y") done(true); };
      var b = $('[data-k="n"]', m); if (b) b.focus();
    });
  }
  function successPop(o) {
    return new Promise(function (res) {
      var m = openModal('<div class="vlx-ok"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1f9d62" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>' + esc(o.title) + '</h2><p class="muted">' + esc(o.text) + '</p><button class="btn" type="button" data-k="y">' + esc(o.ok || "Done") + "</button>");
      function done() { m.close(); res(true); }
      m._esc = done;
      m.onclick = function (e) { if (e.target === m || (e.target.dataset && e.target.dataset.k === "y")) done(); };
      var b = $("button.btn", m); if (b) b.focus();
    });
  }
  function api(path, body) {
    var FB = window.VL_FB;
    if (!FB || !FB.getIdToken) return Promise.reject(new Error("Please reload the page and try again."));
    return FB.getIdToken().then(function (tok) {
      return fetch("/api/" + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ idToken: tok }, body || {})) });
    }, function () { throw new Error("Please sign in again and try once more."); }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 404) throw new Error("The email code service is not set up yet. Please tell the owner.");
        if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again.");
        return j;
      });
    }, function (e) { if (e && e.message && !/Failed to fetch|NetworkError|Load failed/i.test(e.message)) throw e; throw new Error("Could not reach the server. Check your internet connection."); });
  }
  function verifyEmail(email) {
    return new Promise(function (res) {
      var ticket = "", cool = 0, timer = null;
      var m = openModal('<button class="vlx-x" type="button" data-k="x" aria-label="Close">\u00D7</button><h2>Verify it\u2019s you</h2><p class="muted">We sent a 6-digit code to</p><p><b>' + esc(email) + '</b></p>' +
        '<input class="vlx-code" type="text" inputmode="numeric" maxlength="6" autocomplete="one-time-code" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022" aria-label="6-digit code">' +
        '<p class="vlx-msg" aria-live="polite"></p><button class="btn" type="button" data-k="ok">Verify and save</button><p style="margin:12px 0 0"><button class="link-btn" type="button" data-k="re">Resend code</button></p>');
      var code = $(".vlx-code", m), msg = $(".vlx-msg", m), ok = $('[data-k="ok"]', m), re = $('[data-k="re"]', m);
      function say(t, bad) { msg.className = "vlx-msg" + (bad ? " bad" : ""); msg.textContent = t; }
      function end(v) { clearInterval(timer); m.close(); res(v); }
      function tick() { if (cool > 0) { re.disabled = true; re.textContent = "Resend code in " + cool + "s"; cool--; } else { re.disabled = false; re.textContent = "Resend code"; clearInterval(timer); } }
      function send() {
        if (cool > 0) return; re.disabled = true; say("Sending code...");
        api("send-otp").then(function (j) { ticket = j.ticket; say("Code sent. Check your Gmail inbox and spam folder."); cool = 30; tick(); timer = setInterval(tick, 1000); code.focus(); })
          .catch(function (e) { say(e.message || "We could not send the code. Please try again.", true); re.disabled = false; });
      }
      function verify() {
        var c = code.value.replace(/\D/g, "");
        if (c.length !== 6) return say("Enter the 6-digit code.", true);
        if (!ticket) return say("We could not send the code. Please try again.", true);
        ok.disabled = true; say("Checking...");
        api("verify-otp", { ticket: ticket, code: c }).then(function () { end(true); })
          .catch(function (e) { say(e.message || "The code is wrong or has expired.", true); ok.disabled = false; });
      }
      m._esc = function () { end(false); };
      m.onclick = function (e) { var k = e.target.dataset && e.target.dataset.k; if (e.target === m || k === "x") end(false); else if (k === "ok") verify(); else if (k === "re") send(); };
      code.addEventListener("keydown", function (e) { if (e.key === "Enter") verify(); });
      code.addEventListener("input", function () { code.value = code.value.replace(/\D/g, "").slice(0, 6); });
      send();
    });
  }
  window.VL_POP = { confirm: confirmPop, success: successPop, verifyEmail: verifyEmail };

  /* ---------- Login popup (shop only) ---------- */
  function closePop() { var m = $("#vlxLogin"); if (m) m.remove(); }
  function openPop(gate) {
    if (isAdmin || $("#vlxLogin")) return;
    var m = document.createElement("div"); m.className = "vlx-modal"; m.id = "vlxLogin";
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="vlx-box"><button class="vlx-x" type="button" aria-label="Close">\u00D7</button>' +
      '<h2>' + (gate ? "Sign in to add items to your cart" : "Welcome to VenusLuxe") + '</h2>' +
      '<p class="muted">' + (gate ? "Please sign in or create an account to continue shopping." : "Sign in to save your cart, wishlist and orders.") + '</p>' +
      '<button class="btn" type="button" data-m="login">Sign in</button>' +
      '<button class="btn alt" type="button" data-m="register">Create account</button>' +
      '<button class="btn alt" type="button" data-m="google">Continue with Google</button>' +
      '<p style="margin:14px 0 0"><button class="link-btn" type="button" data-m="close">Continue browsing</button></p></div>';
    m.onclick = function (e) {
      var t = e.target, k = t.dataset && t.dataset.m;
      if (t === m || t.classList.contains("vlx-x") || k === "close") return closePop();
      if (k === "login" || k === "register") { closePop(); window.VL_OPEN_AUTH && VL_OPEN_AUTH(k); }
      if (k === "google" && window.VL_GOOGLE) VL_GOOGLE().then(closePop).catch(function () { closePop(); VL_OPEN_AUTH("login"); });
    };
    document.body.appendChild(m); walk(m); var f = $("button.btn", m); if (f) f.focus();
  }
  window.VL_GATE = function () { openPop(true); };
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closePop();
    var ms = document.querySelectorAll(".vlx-modal"), last = ms[ms.length - 1];
    if (last && last._esc) last._esc();
  });

  function init() {
    addControls();
    if (isAdmin) return;
    translateAll();
    var tries = 0, t = setInterval(function () {
      var S = window.VL_STORE; tries++;
      if (window.VL_READY && S && S.auth.status !== "loading") {
        clearInterval(t);
        var seen = false; try { seen = sessionStorage.getItem("vl-welcome"); } catch (e) {}
        if (!S.signedIn() && !seen) { try { sessionStorage.setItem("vl-welcome", "1"); } catch (e) {} openPop(false); }
      } else if (tries > 40) clearInterval(t);
    }, 150);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
