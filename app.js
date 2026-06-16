// ShopLite — standalone storefront logic
const CATEGORIES = [
  { slug: 'electronics', name: 'Electronics', icon: '📱' },
  { slug: 'fashion', name: 'Fashion', icon: '👗' },
  { slug: 'home', name: 'Home', icon: '🛋️' },
  { slug: 'beauty', name: 'Beauty', icon: '💄' },
  { slug: 'sports', name: 'Sports', icon: '⚽' },
  { slug: 'toys', name: 'Toys', icon: '🧸' },
  { slug: 'grocery', name: 'Grocery', icon: '🛒' },
  { slug: 'books', name: 'Books', icon: '📚' },
  { slug: 'auto', name: 'Auto', icon: '🚗' },
  { slug: 'health', name: 'Health', icon: '💊' },
];

const GRADIENTS = {
  electronics: 'from-blue-500 to-indigo-600',
  fashion: 'from-pink-500 to-rose-600',
  home: 'from-emerald-500 to-teal-600',
  beauty: 'from-fuchsia-500 to-purple-600',
  sports: 'from-amber-500 to-orange-600',
  toys: 'from-yellow-400 to-orange-500',
  grocery: 'from-lime-500 to-green-600',
  books: 'from-sky-500 to-blue-600',
  auto: 'from-zinc-600 to-zinc-800',
  health: 'from-red-500 to-pink-600',
};

const PRODUCTS = [
  { id:'p1', name:'Aurora Wireless Earbuds Pro', cat:'electronics', price:4499, original:6999, rating:4.7, reviews:286, badge:'FLASH', desc:'Active noise cancelling. 36h battery. Premium dynamic drivers.' },
  { id:'p2', name:'Nimbus Smartwatch S3', cat:'electronics', price:8999, original:12999, rating:4.6, reviews:412, badge:'NEW', desc:'AMOLED display, 14-day battery, GPS + health tracking.' },
  { id:'p3', name:'Lumen 4K Action Camera', cat:'electronics', price:13499, original:17999, rating:4.5, reviews:198, desc:'4K60 video, in-body stabilization, waterproof to 30m.' },
  { id:'p4', name:'Cascade Linen Shirt', cat:'fashion', price:1299, original:1999, rating:4.4, reviews:512, badge:'BEST', desc:'Breathable pure linen. Relaxed fit, summer-ready.' },
  { id:'p5', name:'Meridian Leather Sneakers', cat:'fashion', price:3599, original:4999, rating:4.8, reviews:644, desc:'Full-grain leather, memory foam insole.' },
  { id:'p6', name:'Velvet Aurora Maxi Dress', cat:'fashion', price:2799, rating:4.6, reviews:233, badge:'TREND', desc:'Statement velvet maxi dress. Comfortable & stunning.' },
  { id:'p7', name:'Cloud Nine Memory Pillow', cat:'home', price:899, original:1499, rating:4.7, reviews:889, desc:'Cooling gel memory foam. Adaptive neck support.' },
  { id:'p8', name:'Brew Master Espresso Machine', cat:'home', price:18999, original:24999, rating:4.9, reviews:122, badge:'BEST', desc:'15-bar Italian pump. Built-in milk frother.' },
  { id:'p9', name:'Petal Glow Vitamin C Serum', cat:'beauty', price:1599, original:2299, rating:4.7, reviews:1240, desc:'20% Vitamin C + Hyaluronic. Brightens and hydrates.' },
  { id:'p10', name:'Velvet Matte Lipstick Trio', cat:'beauty', price:1199, rating:4.5, reviews:566, badge:'NEW', desc:'Long-lasting matte. Cruelty-free, vegan formula.' },
  { id:'p11', name:'Apex Pro Running Shoes', cat:'sports', price:5499, original:7499, rating:4.6, reviews:317, desc:'Carbon plate, responsive foam, race-day ready.' },
  { id:'p12', name:'Titan Adjustable Dumbbells', cat:'sports', price:7999, rating:4.8, reviews:201, badge:'FLASH', desc:'5–25kg per side. Quick-dial weight selection.' },
  { id:'p13', name:'Galaxy Builder Block Set', cat:'toys', price:2299, original:2999, rating:4.7, reviews:443, desc:'1280-piece building set. Endless creative play.' },
  { id:'p14', name:'Organic Pantry Essentials Box', cat:'grocery', price:1899, rating:4.5, reviews:88, desc:'Curated organic staples. 12 premium items.' },
  { id:'p15', name:'The Atlas Notebook Set', cat:'books', price:799, rating:4.6, reviews:331, badge:'BEST', desc:'A5 hardcover, 240gsm paper, 3-pack bundle.' },
  { id:'p16', name:'Drive Pro Dash Cam 4K', cat:'auto', price:6499, original:8999, rating:4.5, reviews:152, desc:'Night vision, GPS, parking surveillance.' },
];

const KEY = 'shoplite-state-v1';
const state = JSON.parse(localStorage.getItem(KEY) || '{"cart":{},"wish":{},"theme":"light","sort":"featured"}');
const save = () => localStorage.setItem(KEY, JSON.stringify(state));

// Theme
if (state.theme === 'dark') document.documentElement.classList.add('dark');
document.getElementById('themeBtn').onclick = () => {
  document.documentElement.classList.toggle('dark');
  state.theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  save();
};

const money = n => '৳' + n.toLocaleString('en-US');
const productById = id => PRODUCTS.find(p => p.id === id);

// Category nav
document.getElementById('catNav').innerHTML = CATEGORIES.map(c =>
  `<li><a href="#products" data-cat="${c.slug}" class="catLink inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900"><span>${c.icon}</span>${c.name}</a></li>`
).join('');

// Quick category tiles
document.getElementById('quickCats').innerHTML = CATEGORIES.map(c =>
  `<a href="#products" data-cat="${c.slug}" class="catLink group card-hover rounded-2xl p-3 text-center bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
    <div class="mx-auto h-12 w-12 rounded-2xl bg-gradient-to-br ${GRADIENTS[c.slug]} grid place-items-center text-2xl">${c.icon}</div>
    <p class="mt-2 text-xs font-semibold">${c.name}</p>
  </a>`
).join('');

let activeCat = null;
document.querySelectorAll('.catLink').forEach(a => a.addEventListener('click', e => {
  activeCat = activeCat === a.dataset.cat ? null : a.dataset.cat;
  renderProducts();
}));

document.getElementById('sort').addEventListener('change', e => { state.sort = e.target.value; save(); renderProducts(); });
document.getElementById('sort').value = state.sort;

// Search
document.getElementById('search').addEventListener('input', renderProducts);

function productCard(p) {
  const wished = !!state.wish[p.id];
  const disc = p.original ? Math.round((1 - p.price / p.original) * 100) : 0;
  return `
  <article class="card-hover rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 overflow-hidden flex flex-col">
    <div class="relative">
      <div onclick="openProduct('${p.id}')" class="aspect-square cursor-pointer bg-gradient-to-br ${GRADIENTS[p.cat]} grid place-items-center text-6xl">${CATEGORIES.find(c=>c.slug===p.cat).icon}</div>
      ${p.badge ? `<span class="absolute top-2 left-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-brand text-white">${p.badge}</span>`:''}
      ${disc ? `<span class="absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold rounded-full bg-zinc-900/80 text-white">-${disc}%</span>`:''}
      <button onclick="toggleWish('${p.id}')" class="absolute bottom-2 right-2 h-9 w-9 grid place-items-center rounded-full bg-white/90 dark:bg-zinc-950/80 shadow-soft" aria-label="Wishlist">
        <svg class="h-4 w-4 ${wished?'fill-brand text-brand':''}" fill="${wished?'currentColor':'none'}" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg>
      </button>
    </div>
    <div class="p-3 flex-1 flex flex-col gap-1">
      <h3 onclick="openProduct('${p.id}')" class="text-sm font-semibold leading-snug line-clamp-2 cursor-pointer hover:text-brand">${p.name}</h3>
      <div class="flex items-center gap-1 text-xs text-zinc-500">
        <span class="text-amber-500">★</span><span class="font-semibold text-zinc-700 dark:text-zinc-300">${p.rating.toFixed(1)}</span>
        <span>(${p.reviews})</span>
      </div>
      <div class="mt-1 flex items-baseline gap-2">
        <span class="font-bold text-brand">${money(p.price)}</span>
        ${p.original ? `<span class="text-xs line-through text-zinc-400">${money(p.original)}</span>`:''}
      </div>
      <button onclick="addToCart('${p.id}')" class="mt-2 h-9 rounded-full bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white text-xs font-semibold hover:bg-brand dark:hover:bg-brand dark:hover:text-white transition">Add to cart</button>
    </div>
  </article>`;
}

function renderProducts() {
  const q = document.getElementById('search').value.trim().toLowerCase();
  let list = PRODUCTS.slice();
  if (activeCat) list = list.filter(p => p.cat === activeCat);
  if (q) list = list.filter(p => p.name.toLowerCase().includes(q) || p.cat.includes(q));
  const sort = state.sort;
  if (sort === 'price-asc') list.sort((a,b)=>a.price-b.price);
  else if (sort === 'price-desc') list.sort((a,b)=>b.price-a.price);
  else if (sort === 'rating') list.sort((a,b)=>b.rating-a.rating);
  document.getElementById('productGrid').innerHTML = list.map(productCard).join('') || `<p class="col-span-full text-center text-zinc-500 py-10">No products found.</p>`;
  document.getElementById('resultCount').textContent = list.length;
}

function renderFlash() {
  const flash = PRODUCTS.filter(p => p.original).slice(0, 4);
  document.getElementById('flashGrid').innerHTML = flash.map(productCard).join('');
}

// Cart / Wishlist
function addToCart(id) {
  state.cart[id] = (state.cart[id] || 0) + 1;
  save(); updateBadges(); toast('Added to cart');
}
function updateQty(id, delta) {
  state.cart[id] = Math.max(0, (state.cart[id] || 0) + delta);
  if (!state.cart[id]) delete state.cart[id];
  save(); updateBadges(); renderDrawer();
}
function removeFromCart(id) { delete state.cart[id]; save(); updateBadges(); renderDrawer(); }
function toggleWish(id) {
  if (state.wish[id]) delete state.wish[id]; else state.wish[id] = 1;
  save(); updateBadges(); renderProducts(); renderFlash();
  toast(state.wish[id] ? 'Added to wishlist' : 'Removed from wishlist');
}
function updateBadges() {
  const c = Object.values(state.cart).reduce((a,b)=>a+b,0);
  const w = Object.keys(state.wish).length;
  document.getElementById('cartCount').textContent = c;
  const wb = document.getElementById('wishCount');
  wb.textContent = w; wb.classList.toggle('hidden', w === 0);
}

// Drawer
let drawerMode = 'cart';
function openDrawer(mode) {
  drawerMode = mode;
  document.getElementById('drawer').classList.remove('translate-x-full');
  document.getElementById('drawerBackdrop').classList.remove('hidden');
  renderDrawer();
}
function closeDrawer() {
  document.getElementById('drawer').classList.add('translate-x-full');
  document.getElementById('drawerBackdrop').classList.add('hidden');
}
function renderDrawer() {
  document.getElementById('drawerTitle').textContent = drawerMode === 'cart' ? 'Your Cart' : 'Wishlist';
  const body = document.getElementById('drawerBody');
  const foot = document.getElementById('drawerFoot');
  if (drawerMode === 'cart') {
    const ids = Object.keys(state.cart);
    if (!ids.length) { body.innerHTML = '<p class="text-center text-zinc-500 py-10">Your cart is empty.</p>'; foot.innerHTML = ''; return; }
    body.innerHTML = ids.map(id => { const p = productById(id); const q = state.cart[id]; return `
      <div class="flex gap-3 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <div class="h-16 w-16 rounded-xl bg-gradient-to-br ${GRADIENTS[p.cat]} grid place-items-center text-2xl shrink-0">${CATEGORIES.find(c=>c.slug===p.cat).icon}</div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold line-clamp-1">${p.name}</p>
          <p class="text-brand font-bold text-sm">${money(p.price)}</p>
          <div class="mt-1 flex items-center gap-2">
            <button onclick="updateQty('${id}',-1)" class="h-7 w-7 rounded-full bg-zinc-100 dark:bg-zinc-800">−</button>
            <span class="text-sm font-semibold w-6 text-center">${q}</span>
            <button onclick="updateQty('${id}',1)" class="h-7 w-7 rounded-full bg-zinc-100 dark:bg-zinc-800">+</button>
            <button onclick="removeFromCart('${id}')" class="ml-auto text-xs text-zinc-500 hover:text-red-500">Remove</button>
          </div>
        </div>
      </div>`; }).join('');
    const subtotal = ids.reduce((s,id)=>s+productById(id).price*state.cart[id],0);
    const shipping = subtotal >= 5000 ? 0 : 120;
    foot.innerHTML = `
      <div class="flex justify-between text-sm"><span class="text-zinc-500">Subtotal</span><span class="font-semibold">${money(subtotal)}</span></div>
      <div class="flex justify-between text-sm"><span class="text-zinc-500">Shipping</span><span class="font-semibold">${shipping?money(shipping):'FREE'}</span></div>
      <div class="flex justify-between text-base font-bold pt-2 border-t border-zinc-200 dark:border-zinc-800"><span>Total</span><span class="text-brand">${money(subtotal+shipping)}</span></div>
      <button onclick="checkout()" class="w-full h-12 rounded-full gradient-primary text-white font-bold">Checkout</button>`;
  } else {
    const ids = Object.keys(state.wish);
    if (!ids.length) { body.innerHTML = '<p class="text-center text-zinc-500 py-10">No wishlist items yet.</p>'; foot.innerHTML = ''; return; }
    body.innerHTML = ids.map(id => { const p = productById(id); return `
      <div class="flex gap-3 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <div class="h-16 w-16 rounded-xl bg-gradient-to-br ${GRADIENTS[p.cat]} grid place-items-center text-2xl shrink-0">${CATEGORIES.find(c=>c.slug===p.cat).icon}</div>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-semibold line-clamp-1">${p.name}</p>
          <p class="text-brand font-bold text-sm">${money(p.price)}</p>
          <div class="mt-1 flex gap-2">
            <button onclick="addToCart('${id}');toggleWish('${id}')" class="text-xs px-3 h-7 rounded-full bg-brand text-white font-semibold">Move to cart</button>
            <button onclick="toggleWish('${id}')" class="text-xs text-zinc-500">Remove</button>
          </div>
        </div>
      </div>`; }).join('');
    foot.innerHTML = '';
  }
}

function checkout() {
  if (!Object.keys(state.cart).length) return;
  state.cart = {}; save(); updateBadges(); closeDrawer();
  toast('Order placed! Check email for confirmation 🎉');
}

// Product modal
function openProduct(id) {
  const p = productById(id);
  const cat = CATEGORIES.find(c => c.slug === p.cat);
  document.querySelector('#modal > div').innerHTML = `
    <div class="grid md:grid-cols-2">
      <div class="aspect-square bg-gradient-to-br ${GRADIENTS[p.cat]} grid place-items-center text-9xl">${cat.icon}</div>
      <div class="p-6 relative">
        <button onclick="closeModal()" class="absolute top-3 right-3 h-9 w-9 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900">✕</button>
        <p class="text-xs font-semibold text-brand uppercase">${cat.name}</p>
        <h2 class="mt-1 text-2xl font-extrabold">${p.name}</h2>
        <div class="mt-2 flex items-center gap-2 text-sm"><span class="text-amber-500">★ ${p.rating.toFixed(1)}</span><span class="text-zinc-500">(${p.reviews} reviews)</span></div>
        <div class="mt-4 flex items-baseline gap-3">
          <span class="text-3xl font-bold text-brand">${money(p.price)}</span>
          ${p.original ? `<span class="line-through text-zinc-400">${money(p.original)}</span>`:''}
        </div>
        <p class="mt-4 text-sm text-zinc-600 dark:text-zinc-400">${p.desc}</p>
        <ul class="mt-4 text-sm space-y-1 text-zinc-600 dark:text-zinc-400">
          <li>✓ Free delivery on orders over ৳5,000</li>
          <li>✓ 7-day hassle-free returns</li>
          <li>✓ Authentic guarantee</li>
        </ul>
        <div class="mt-6 flex gap-2">
          <button onclick="addToCart('${p.id}');closeModal()" class="flex-1 h-12 rounded-full bg-zinc-900 dark:bg-white dark:text-zinc-900 text-white font-bold">Add to cart</button>
          <button onclick="addToCart('${p.id}');closeModal();openDrawer('cart')" class="flex-1 h-12 rounded-full gradient-primary text-white font-bold">Buy now</button>
        </div>
      </div>
    </div>`;
  document.getElementById('modal').classList.remove('hidden');
  document.getElementById('modal').classList.add('flex');
  document.getElementById('modalBackdrop').classList.remove('hidden');
}
function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.getElementById('modal').classList.remove('flex');
  document.getElementById('modalBackdrop').classList.add('hidden');
}
document.getElementById('modalBackdrop').onclick = closeModal;

// Toast
function toast(msg) {
  const el = document.createElement('div');
  el.dataset.toast = '1';
  el.className = 'px-4 py-3 rounded-2xl bg-zinc-900 text-white shadow-soft text-sm font-medium';
  el.textContent = msg;
  document.getElementById('toastWrap').appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

// Countdown
const endTs = Date.now() + 1000 * 60 * 60 * 8;
setInterval(() => {
  const s = Math.max(0, Math.floor((endTs - Date.now()) / 1000));
  const h = String(Math.floor(s / 3600)).padStart(2,'0');
  const m = String(Math.floor((s % 3600) / 60)).padStart(2,'0');
  const sec = String(s % 60).padStart(2,'0');
  document.getElementById('countdown').textContent = `${h}:${m}:${sec}`;
}, 1000);

renderProducts(); renderFlash(); updateBadges();
