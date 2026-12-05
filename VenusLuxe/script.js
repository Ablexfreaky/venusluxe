const categories=[
 {name:"Human Hair",symbol:"♕",desc:"Hair & extensions"},
 {name:"Mobiles & Tablets",symbol:"▣",desc:"Smart devices"},
 {name:"Fashion & Clothing",symbol:"◇",desc:"Style essentials"},
 {name:"Beauty & Makeup",symbol:"✧",desc:"Beauty collection"},
 {name:"Electronics",symbol:"⌁",desc:"Tech & accessories"},
 {name:"Home & Living",symbol:"⌂",desc:"Everyday living"},
 {name:"Shoes & Bags",symbol:"♧",desc:"Finishing touches"},
 {name:"Jewellery & Watches",symbol:"✦",desc:"Elegant details"},
 {name:"Health & Personal Care",symbol:"❀",desc:"Care essentials"},
 {name:"Sports & Outdoors",symbol:"◈",desc:"Active lifestyle"},
 {name:"Kids & Baby",symbol:"☆",desc:"Little essentials"},
 {name:"Automotive",symbol:"⚙",desc:"Car accessories"}
];
const products=[
 ["Brazilian Body Wave Human Hair","Human Hair","Premium-inspired hair collection with multiple length options.","♕","Featured"],
 ["Straight Human Hair Bundles","Human Hair","A sleek hair option. Ask about lengths and available textures.","✧","Popular"],
 ["HD Lace Front Wig","Human Hair","Lace-front style. Confirm specifications and availability with the owner.","♛","New"],
 ["Smartphone — 5G Series","Mobiles & Tablets","Modern smartphone collection. Model and storage options on request.","▣","Featured"],
 ["Wireless Earbuds","Electronics","Compact wireless audio accessories for everyday use.","◖","Popular"],
 ["Smart Watch","Electronics","Wearable technology with a modern design.","◷","New"],
 ["Women's Elegant Dress","Fashion & Clothing","Contemporary clothing selection for different occasions.","♙","Popular"],
 ["Men's Casual Set","Fashion & Clothing","Everyday style essentials. Ask about sizes and colours.","◇","New"],
 ["Premium Makeup Set","Beauty & Makeup","A curated makeup selection for your beauty routine.","✿","Featured"],
 ["Skincare Essentials Kit","Beauty & Makeup","Personal-care and skincare products. Details on request.","❀","Popular"],
 ["Designer Style Handbag","Shoes & Bags","A statement accessory for everyday and occasion styling.","▱","New"],
 ["Classic Wrist Watch","Jewellery & Watches","Timeless watch styles. Enquire for available designs.","◷","Featured"],
 ["Home Kitchen Appliance","Home & Living","Useful home and kitchen product selection.","⌂","Popular"],
 ["Bluetooth Speaker","Electronics","Portable audio for home and travel.","♫","New"],
 ["Running Sneakers","Shoes & Bags","Comfort-focused footwear. Ask about sizes and colourways.","◈","Popular"],
 ["Car Interior Accessories","Automotive","Practical accessories for vehicle interiors.","⚙","New"]
].map((p,i)=>({id:i+1,name:p[0],category:p[1],description:p[2],symbol:p[3],tag:p[4],price:null}));
let cart=JSON.parse(localStorage.getItem("vl_cart")||"[]"),wishlist=JSON.parse(localStorage.getItem("vl_wish")||"[]"),activeCategory="all",searchTerm="",account=JSON.parse(localStorage.getItem("vl_account")||"null"),accountMode="login";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const productGrid=$("#productGrid"),categoryGrid=$("#categoryGrid"),pills=$("#categoryPills");
function save(){localStorage.setItem("vl_cart",JSON.stringify(cart));localStorage.setItem("vl_wish",JSON.stringify(wishlist));}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove("show"),2300)}
function initCategories(){
 categoryGrid.innerHTML=categories.map(c=>`<button class="category-card" data-category="${c.name}"><span class="category-symbol">${c.symbol}</span><span><b>${c.name}</b><small>${c.desc}</small></span></button>`).join("");
 pills.innerHTML='<button class="pill active" data-category="all">All</button>'+categories.map(c=>`<button class="pill" data-category="${c.name}">${c.name}</button>`).join("");
 $("#categorySearch").innerHTML='<option value="all">All categories</option>'+categories.map(c=>`<option>${c.name}</option>`).join("");
}
function renderProducts(){
 let list=products.filter(p=>(activeCategory==="all"||p.category===activeCategory)&&(`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(searchTerm)));
 const sort=$("#sortSelect").value;if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));
 if(sort==="low"||sort==="high")list.sort((a,b)=>sort==="low"?a.name.localeCompare(b.name):b.name.localeCompare(a.name));
 productGrid.innerHTML=list.map(p=>`<article class="product-card"><div class="product-image"><span class="product-tag">${p.tag}</span><span class="product-symbol">${p.symbol}</span><button class="heart-btn ${wishlist.includes(p.id)?"active":""}" data-wish="${p.id}" aria-label="Add ${p.name} to wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button></div><div class="product-info"><div class="product-category">${p.category.toUpperCase()}</div><h3>${p.name}</h3><div class="product-description">${p.description}</div><div class="product-bottom"><span class="price-text">Price on request</span><button class="add-btn" data-add="${p.id}">＋ Add to cart</button></div></div></article>`).join("");
 $("#resultsLabel").textContent=`Showing ${list.length} of ${products.length} products`;
 $("#emptyState").classList.toggle("hidden",list.length!==0);
 $$(".pill").forEach(b=>b.classList.toggle("active",b.dataset.category===activeCategory));
}
function updateCounts(){$("#cartCount").textContent=cart.reduce((n,x)=>n+x.qty,0);$("#wishCount").textContent=wishlist.length;$("#cartTitleCount").textContent=`(${cart.reduce((n,x)=>n+x.qty,0)})`;}
function openDrawer(id){closePanels();$("#overlay").classList.add("show");$(id).classList.add("open");}
function closePanels(){$$(".drawer,.modal").forEach(x=>x.classList.remove("open"));$("#overlay").classList.remove("show");}
function renderCart(){
 const el=$("#cartItems");if(!cart.length){el.innerHTML='<div class="drawer-empty"><span>♧</span>Your cart is waiting for something special.<br><br><button class="btn btn-outline-dark" data-close>Explore products</button></div>';}
 else el.innerHTML=cart.map(item=>{const p=products.find(x=>x.id===item.id);return `<div class="drawer-item"><div class="mini-product">${p.symbol}</div><div><b>${p.name}</b><small>${p.category} · Price on request</small><div class="quantity"><button data-qty="${p.id}" data-delta="-1">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-delta="1">＋</button></div></div><button class="remove-item" data-remove="${p.id}">×</button></div>`}).join("");
 $("#cartSubtotal").textContent=cart.length?"To be confirmed":"—";updateCounts();
}
function renderWishlist(){
 $("#wishlistItems").innerHTML=wishlist.length?wishlist.map(id=>{const p=products.find(x=>x.id===id);return `<div class="drawer-item"><div class="mini-product">${p.symbol}</div><div><b>${p.name}</b><small>${p.category} · Price on request</small><button class="add-btn" data-add="${p.id}" style="margin-top:8px">Add to cart</button></div><button class="remove-item" data-unwish="${p.id}">×</button></div>`}).join(""):'<div class="drawer-empty"><span>♡</span>Your wishlist is empty.</div>';updateCounts();
}
function addCart(id){const found=cart.find(x=>x.id===id);found?found.qty++:cart.push({id,qty:1});save();renderCart();toast("Added to your cart");}
function toggleWish(id){wishlist.includes(id)?wishlist=wishlist.filter(x=>x!==id):wishlist.push(id);save();renderProducts();renderWishlist();toast(wishlist.includes(id)?"Saved to wishlist":"Removed from wishlist");}
function openChat(message){$("#chatPanel").classList.add("open");if(message){$("#chatInput").value=message;$("#chatInput").focus()} }
function addChatMessage(message,who="user"){const b=document.createElement("div");b.className=`chat-bubble ${who==="user"?"user-message":"owner-message"}`;b.textContent=message;$("#chatMessages").appendChild(b);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;}
function showAccount(){closePanels();$("#overlay").classList.add("show");$("#accountModal").classList.add("open");if(account){$("#accountForm").classList.add("hidden");$("#accountSummary").classList.remove("hidden");$("#accountSummary").innerHTML=`<h3>Welcome, ${escapeHtml(account.name||account.email)}</h3><p>Signed in locally on this browser.</p><button class="btn btn-outline-dark" id="signOutBtn">Sign out</button>`;}else{$("#accountForm").classList.remove("hidden");$("#accountSummary").classList.add("hidden");}}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function setAccountMode(mode){accountMode=mode;$$(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===mode));$("#nameField").classList.toggle("hidden",mode==="login");$("#nameField input").required=mode==="register";$("#accountSubmit").textContent=mode==="login"?"Sign in":"Create account";}
function openCheckout(){if(!cart.length){toast("Add a product to your cart first");return}closePanels();$("#overlay").classList.add("show");$("#checkoutModal").classList.add("open");$("#checkoutReview").innerHTML=cart.map(x=>{const p=products.find(y=>y.id===x.id);return `${escapeHtml(p.name)} × ${x.qty} — price to be confirmed`}).join("<br>");if(account){$("#checkoutForm").elements.name.value=account.name||"";$("#checkoutForm").elements.contact.value=account.email||"";}}
function handleCategory(cat){activeCategory=cat;renderProducts();$("#products").scrollIntoView({behavior:"smooth"});}
initCategories();renderProducts();renderCart();renderWishlist();$("#year").textContent=new Date().getFullYear();
categoryGrid.addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(b)handleCategory(b.dataset.category)});
pills.addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(b)handleCategory(b.dataset.category)});
productGrid.addEventListener("click",e=>{const add=e.target.closest("[data-add]"),wish=e.target.closest("[data-wish]");if(add)addCart(+add.dataset.add);if(wish)toggleWish(+wish.dataset.wish)});
$("#searchForm").addEventListener("submit",e=>{e.preventDefault();searchTerm=$("#searchInput").value.trim().toLowerCase();if($("#categorySearch").value!=="all")activeCategory=$("#categorySearch").value;renderProducts();$("#products").scrollIntoView({behavior:"smooth"})});
$("#searchInput").addEventListener("input",e=>{searchTerm=e.target.value.trim().toLowerCase();renderProducts()});
$("#categorySearch").addEventListener("change",e=>{activeCategory=e.target.value;renderProducts()});
$("#sortSelect").addEventListener("change",renderProducts);
$("#clearFiltersBtn").addEventListener("click",()=>{activeCategory="all";searchTerm="";$("#searchInput").value="";$("#categorySearch").value="all";renderProducts()});
$("#cartTopBtn").onclick=()=>{renderCart();openDrawer("#cartDrawer")};$("#wishlistTopBtn").onclick=()=>{renderWishlist();openDrawer("#wishlistDrawer")};$("#accountBtn").onclick=showAccount;
$("#cartItems").addEventListener("click",e=>{if(e.target.matches("[data-qty]")){const id=+e.target.dataset.qty,item=cart.find(x=>x.id===id);item.qty+=+e.target.dataset.delta;if(item.qty<1)cart=cart.filter(x=>x.id!==id);save();renderCart()}if(e.target.matches("[data-remove]")){cart=cart.filter(x=>x.id!==+e.target.dataset.remove);save();renderCart()}});
$("#wishlistItems").addEventListener("click",e=>{if(e.target.matches("[data-add]"))addCart(+e.target.dataset.add);if(e.target.matches("[data-unwish]"))toggleWish(+e.target.dataset.unwish)});
$("#checkoutBtn").onclick=openCheckout;$("#overlay").onclick=closePanels;$$("[data-close]").forEach(b=>b.addEventListener("click",closePanels));
$$("[data-tab]").forEach(b=>b.onclick=()=>setAccountMode(b.dataset.tab));
$("#accountForm").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);if(accountMode==="register"){account={name:fd.get("name"),email:fd.get("email")};}else{account={name:fd.get("email").split("@")[0],email:fd.get("email")};}localStorage.setItem("vl_account",JSON.stringify(account));toast("Account saved in this browser");showAccount()});
$("#accountSummary").addEventListener("click",e=>{if(e.target.id==="signOutBtn"){account=null;localStorage.removeItem("vl_account");showAccount();}});
$("#checkoutForm").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.target);const order={customer:Object.fromEntries(fd.entries()),items:cart.map(x=>({product:products.find(p=>p.id===x.id).name,quantity:x.qty})),created:new Date().toISOString()};localStorage.setItem("vl_last_order",JSON.stringify(order));const msg=`Hello VenusLuxe, I would like to request an order. Name: ${order.customer.name}. Contact: ${order.customer.contact}. Country: ${order.customer.country}. City: ${order.customer.city||"Not specified"}. Items: ${order.items.map(x=>x.product+" x"+x.quantity).join(", ")}. Notes: ${order.customer.notes||"None"}. Please confirm availability, price and shipping.`;closePanels();openChat(msg);addChatMessage(msg);toast("Order request prepared in the chat");});
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();const v=$("#chatInput").value.trim();if(!v)return;addChatMessage(v);$("#chatInput").value="";});
$("#chatClose").onclick=()=>$("#chatPanel").classList.remove("open");
$("#floatingChat").onclick=()=>openChat();["navChatBtn","heroChatBtn","featuredChatBtn","exportChatBtn","aboutChatBtn","footerContact"].forEach(id=>$("#"+id).onclick=e=>{e.preventDefault();openChat()});
$("#footerAccount").onclick=e=>{e.preventDefault();showAccount()};$("#footerCart").onclick=e=>{e.preventDefault();renderCart();openDrawer("#cartDrawer")};
$$("[data-quick]").forEach(b=>b.onclick=()=>{addChatMessage(b.dataset.quick);$("#chatInput").focus()});
$("#mobileMenuBtn").onclick=()=>$("#mainNav").classList.toggle("mobile-open");
