/* ============================================================
   Your catalogue. Everything here is SAMPLE data.
   To use real photos, edit js/photos.js
   ============================================================ */
window.VL_CATEGORIES = [
  { id: "human-hair",  name: "Human hair",         art: "wig",       types: ["Wigs", "Bundles", "Closures", "Extensions"] },
  { id: "phones",      name: "Mobile phones",      art: "phone",     types: ["Smartphones", "Basic phones", "Phone accessories"] },
  { id: "clothing",    name: "Clothing",           art: "dress",     types: ["Women", "Men", "Unisex"] },
  { id: "makeup",      name: "Makeup",             art: "lipstick",  types: ["Face", "Eyes", "Lips", "Tools"] },
  { id: "electronics", name: "Electronics",        art: "headphones",types: ["Audio", "Computers", "TV and video", "Power"] },
  { id: "shoes",       name: "Shoes",              art: "sneaker",   types: ["Sneakers", "Heels"] },
  { id: "bags",        name: "Bags",               art: "handbag",   types: ["Handbags", "Backpacks"] },
  { id: "jewelry",     name: "Jewelry and watches",art: "watch",     types: ["Jewelry", "Watches"] },
  { id: "home",        name: "Home and living",    art: "lamp",      types: ["Lighting", "Kitchen", "Bedding"] }
];

(function () {
  const hairColors = [{ name: "Natural black", hex: "#231a1c" }, { name: "Dark brown", hex: "#4a2c20" }, { name: "Honey blonde", hex: "#b9823f" }, { name: "Burgundy", hex: "#6d1f31" }];
  const darkTech   = [{ name: "Midnight", hex: "#23233a" }, { name: "Violet", hex: "#6d4a9c" }, { name: "Silver", hex: "#a9adb8" }];
  const fashion    = [{ name: "Plum", hex: "#6b2464" }, { name: "Emerald", hex: "#1f6b55" }, { name: "Black", hex: "#27222a" }, { name: "Ivory", hex: "#d9cdb8" }];
  const lips       = [{ name: "Ruby", hex: "#b01e3c" }, { name: "Rose", hex: "#d4637f" }, { name: "Nude", hex: "#b97861" }, { name: "Berry", hex: "#7c2151" }];
  const metals     = [{ name: "Gold tone", hex: "#c9972f" }, { name: "Silver tone", hex: "#9da3ae" }, { name: "Rose tone", hex: "#c47f6e" }];

  const inches = { label: "Length", values: ["12 in", "16 in", "20 in", "24 in"], step: 18 };
  const sizes  = { label: "Size", values: ["S", "M", "L", "XL"], step: 0 };
  const shoe   = { label: "EU size", values: ["37", "38", "39", "40", "41", "42", "43"], step: 0 };
  const store  = { label: "Storage", values: ["64 GB", "128 GB", "256 GB"], step: 35 };

  // [id, name, category, type, price, oldPrice, art, colors, option, inStock, exportMin]
  const rows = [
    ["hh1", "Body wave lace front wig",        "human-hair", "Wigs",       145, 180, "wig",      hairColors, inches, true, 5],
    ["hh2", "Straight hair bundles, set of 3", "human-hair", "Bundles",     96,   0, "bundle",   hairColors, inches, true, 10],
    ["hh3", "Deep curly bob wig",              "human-hair", "Wigs",       110,   0, "curly",    hairColors, inches, true, 5],
    ["hh4", "4x4 lace closure",                "human-hair", "Closures",    48,  60, "closure",  hairColors, inches, true, 10],
    ["hh5", "Clip-in hair extensions",         "human-hair", "Extensions",  64,   0, "bundle",   hairColors, inches, false, 10],

    ["ph1", "6.7 inch 5G smartphone",          "phones", "Smartphones",      289, 329, "phone",      darkTech, store, true, 5],
    ["ph2", "6.1 inch compact smartphone",     "phones", "Smartphones",      189,   0, "phone",      darkTech, store, true, 5],
    ["ph3", "Dual SIM button phone",           "phones", "Basic phones",      24,   0, "buttonphone",darkTech, null,  true, 20],
    ["ph4", "Shockproof phone case",           "phones", "Phone accessories",  9,  12, "case",       fashion,  null,  true, 50],

    ["cl1", "Flowing maxi dress",              "clothing", "Women",   38,  52, "dress",  fashion, sizes, true, 12],
    ["cl2", "Cotton oxford shirt",             "clothing", "Men",     22,   0, "shirt",  fashion, sizes, true, 12],
    ["cl3", "Heavyweight pullover hoodie",     "clothing", "Unisex",  29,   0, "hoodie", fashion, sizes, true, 12],
    ["cl4", "Embroidered occasion dress",      "clothing", "Women",   75,   0, "dress",  fashion, sizes, true, 6],

    ["mk1", "Velvet matte lipstick",           "makeup", "Lips",   8,  11, "lipstick",   lips, null, true, 48],
    ["mk2", "12 shade eyeshadow palette",      "makeup", "Eyes",  18,   0, "palette",    lips, null, true, 24],
    ["mk3", "Long-wear liquid foundation",     "makeup", "Face",  15,   0, "foundation", [{ name: "Light", hex: "#e6bd9c" }, { name: "Medium", hex: "#c68a62" }, { name: "Tan", hex: "#9c6442" }, { name: "Deep", hex: "#6a3f2b" }], null, true, 24],
    ["mk4", "Makeup brush set, 8 pieces",      "makeup", "Tools", 14,  19, "brushes",    fashion, null, true, 24],

    ["el1", "Wireless over-ear headphones",    "electronics", "Audio",        45,  59, "headphones", darkTech, null, true, 10],
    ["el2", "True wireless earbuds",           "electronics", "Audio",        27,   0, "earbuds",    darkTech, null, true, 20],
    ["el3", "14 inch laptop",                  "electronics", "Computers",   420,   0, "laptop",     darkTech, { label: "Memory", values: ["8 GB", "16 GB"], step: 70 }, true, 3],
    ["el4", "43 inch smart TV",                "electronics", "TV and video",260, 299, "tv",         darkTech, null, false, 3],
    ["el5", "20000 mAh power bank",            "electronics", "Power",        19,   0, "powerbank",  darkTech, null, true, 30],
    ["el6", "Portable Bluetooth speaker",      "electronics", "Audio",        32,   0, "speaker",    darkTech, null, true, 20],

    ["sh1", "Everyday running sneakers",       "shoes", "Sneakers", 34, 44, "sneaker", fashion, shoe, true, 12],
    ["sh2", "Pointed block heels",             "shoes", "Heels",    31,  0, "heel",    fashion, shoe, true, 12],

    ["bg1", "Structured leather-look handbag", "bags", "Handbags",  36,  0, "handbag",  fashion, null, true, 10],
    ["bg2", "Laptop backpack",                 "bags", "Backpacks", 28, 35, "backpack", fashion, null, true, 10],

    ["jw1", "Layered pendant necklace",        "jewelry", "Jewelry", 16,  0, "necklace", metals, null, true, 24],
    ["jw2", "Classic dial wristwatch",         "jewelry", "Watches", 42, 55, "watch",    metals, null, true, 10],
    ["jw3", "Drop earrings",                   "jewelry", "Jewelry", 11,  0, "earrings", metals, null, true, 24],

    ["hm1", "Ceramic table lamp",              "home", "Lighting", 26,  0, "lamp",    fashion, null, true, 6],
    ["hm2", "Non-stick cooking pot set",       "home", "Kitchen",  58, 72, "pot",     fashion, null, true, 5],
    ["hm3", "Soft fleece blanket",             "home", "Bedding",  21,  0, "blanket", fashion, null, true, 12]
  ];

  const featured = ["hh1", "ph1", "cl1", "mk1", "el1", "jw2", "sh1", "bg1", "hh3", "mk2"];

  window.VL_PRODUCTS = rows.map(function (r, i) {
    const [id, name, cat, type, price, was, art, colors, option, inStock, exportMin] = r;
    const fi = featured.indexOf(id);
    return {
      id, name, cat, type, price, was, art, colors, option, inStock, exportMin,
      image: (window.VL_PHOTOS || {})[id] || "",
      added: (i * 17) % rows.length,            // higher = newer
      rank: fi === -1 ? 100 + i : fi,           // lower = shown first
      desc: "Sample description. Replace this with the material, quality and what is in the package for your " + name.toLowerCase() + ".",
      specs: [["Category", type], ["Colours", colors.map(c => c.name).join(", ")], ["Export minimum", exportMin + " pieces"], ["Brand", "Add your brand or supplier"], ["Warranty", "Add your warranty terms"]]
    };
  });
})();
