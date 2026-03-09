// ─── SUPABASE CONFIG ───────────────────────────────────────────────────────────
const SUPABASE_URL = 'https://oizzuzgiixqruboibazq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_9o5UhRBZlHOh3Nv8EGR9ew_P4GI-Uef';
const WHATSAPP_NUMBER = '919445883798';
const WHATSAPP_MESSAGE = 'Hello! I am interested in a refurbished laptop. Please help me.';

// ─── SUPABASE CLIENT (loaded via CDN in HTML) ─────────────────────────────────
let sb = null;
function getSupabase() {
  if (!sb && window.supabase) sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  return sb;
}

// ─── FALLBACK DATA ────────────────────────────────────────────────────────────
const fallbackLaptops = [
  { id:1, brand:'Dell', model:'Latitude E7470', processor:'Intel Core i5-6300U', ram:'8GB', storage:'256GB SSD', screen:'14"', price:18999, old_price:28000, grade:'A', condition:'Excellent', warranty:'6 Months', image_url:'', os:'Windows 10 Pro', battery:'6-Cell 65Whr' },
  { id:2, brand:'HP', model:'EliteBook 840 G5', processor:'Intel Core i7-8550U', ram:'16GB', storage:'512GB SSD', screen:'14"', price:34999, old_price:55000, grade:'A', condition:'Like New', warranty:'6 Months', image_url:'', os:'Windows 10 Pro', battery:'50Whr' },
  { id:3, brand:'Lenovo', model:'ThinkPad T480', processor:'Intel Core i5-8250U', ram:'8GB', storage:'512GB SSD', screen:'14"', price:22999, old_price:36000, grade:'A', condition:'Excellent', warranty:'6 Months', image_url:'', os:'Windows 10 Pro', battery:'Dual battery' },
  { id:4, brand:'Apple', model:'MacBook Pro 2019', processor:'Intel Core i5 8th Gen', ram:'8GB', storage:'256GB SSD', screen:'13.3"', price:54999, old_price:85000, grade:'B', condition:'Good', warranty:'6 Months', image_url:'', os:'macOS', battery:'58.2Whr' },
  { id:5, brand:'Dell', model:'Inspiron 15 5590', processor:'Intel Core i3-10110U', ram:'8GB', storage:'1TB HDD', screen:'15.6"', price:14999, old_price:22000, grade:'B', condition:'Good', warranty:'6 Months', image_url:'', os:'Windows 10 Home', battery:'42Whr' },
  { id:6, brand:'HP', model:'Pavilion 15', processor:'AMD Ryzen 5 3500U', ram:'16GB', storage:'512GB SSD', screen:'15.6"', price:24999, old_price:38000, grade:'A', condition:'Excellent', warranty:'6 Months', image_url:'', os:'Windows 10 Home', battery:'41Whr' },
];

let cachedLaptops = [];

// ─── FETCH FROM SUPABASE ──────────────────────────────────────────────────────
async function fetchLaptops() {
  const client = getSupabase();
  if (!client) return fallbackLaptops;
  try {
    const { data, error } = await client.from('laptops').select('*').order('id', { ascending: false });
    if (error || !data || data.length === 0) return fallbackLaptops;
    return data;
  } catch(e) { return fallbackLaptops; }
}

// ─── UTILS ────────────────────────────────────────────────────────────────────
function formatPrice(p) { return '₹' + parseInt(p).toLocaleString('en-IN'); }
function getWhatsAppLink(msg) { return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg||WHATSAPP_MESSAGE)}`; }

function showToast(message, type='') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t); }
  t.textContent = message;
  t.style.borderLeftColor = type==='error'?'#ef4444':type==='success'?'#10b981':'var(--accent)';
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 3500);
}

function imgHTML(laptop, size='card') {
  const h = size==='card'?'200px':'100%';
  if (laptop.image_url) {
    return `<img src="${laptop.image_url}" alt="${laptop.brand} ${laptop.model}"
      style="width:100%;height:${h};object-fit:cover;"
      onerror="this.parentElement.innerHTML='<div style=\\'font-size:5rem;display:flex;align-items:center;justify-content:center;height:${h}\\'>💻</div>'">`;
  }
  return `<div style="font-size:${size==='card'?'5rem':'7rem'};display:flex;align-items:center;justify-content:center;height:${h}">💻</div>`;
}

function getBase() { return window.location.pathname.includes('/pages/') ? '' : 'pages/'; }

// ─── PRODUCT CARD ─────────────────────────────────────────────────────────────
function renderProductCard(l) {
  const save = Math.round(((l.old_price - l.price) / l.old_price) * 100);
  const base = getBase();
  return `<div class="product-card" onclick="window.location.href='${base}product-detail.html?id=${l.id}'">
    <div class="product-img" style="padding:0;overflow:hidden;position:relative;height:200px">
      ${imgHTML(l,'card')}
      <span class="product-badge">${l.brand}</span>
      <span class="product-grade">Grade ${l.grade}</span>
      ${save>0?`<span style="position:absolute;bottom:0.6rem;right:0.6rem;background:#f59e0b;color:white;font-size:0.68rem;font-weight:700;padding:0.2rem 0.55rem;border-radius:50px">Save ${save}%</span>`:''}
    </div>
    <div class="product-info">
      <p class="product-brand">${l.brand}</p>
      <h3 class="product-name">${l.model}</h3>
      <div class="product-specs">
        <span class="spec-chip">⚡ ${l.processor.split(' ').slice(0,3).join(' ')}</span>
        <span class="spec-chip">🧠 ${l.ram}</span>
        <span class="spec-chip">💾 ${l.storage}</span>
        <span class="spec-chip">🖥 ${l.screen}</span>
      </div>
      <div class="product-footer">
        <div>
          <span class="product-price-old">${formatPrice(l.old_price)}</span>
          <span class="product-price">${formatPrice(l.price)}</span>
        </div>
        <button class="btn btn-primary btn-sm" onclick="event.stopPropagation();window.location.href='${base}product-detail.html?id=${l.id}'">View Details</button>
      </div>
    </div>
  </div>`;
}

// ─── HOME PAGE ────────────────────────────────────────────────────────────────
async function initHomePage() {
  const grid = document.getElementById('featuredGrid');
  if (!grid) return;
  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--gray-400)">⏳ Loading laptops...</div>`;
  cachedLaptops = await fetchLaptops();
  grid.innerHTML = cachedLaptops.slice(0,6).map(renderProductCard).join('');
  observeElements();
}

// ─── PRODUCTS PAGE ────────────────────────────────────────────────────────────
async function initProductsPage() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--gray-400)">⏳ Loading laptops...</div>`;
  cachedLaptops = await fetchLaptops();

  const sq = new URLSearchParams(window.location.search).get('search') || '';
  if (sq) { const si = document.querySelector('.search-input'); if(si) si.value=sq; }

  function apply() {
    const brand = document.getElementById('filterBrand')?.value||'';
    const ram = document.getElementById('filterRAM')?.value||'';
    const price = document.getElementById('filterPrice')?.value||'';
    const proc = document.getElementById('filterProcessor')?.value||'';
    const search = (document.querySelector('.search-input')?.value||sq).toLowerCase();
    let f = cachedLaptops.filter(l => {
      if (brand && l.brand!==brand) return false;
      if (ram && l.ram!==ram) return false;
      if (proc && !l.processor.toLowerCase().includes(proc.toLowerCase())) return false;
      if (search && !l.model.toLowerCase().includes(search) && !l.brand.toLowerCase().includes(search) && !l.processor.toLowerCase().includes(search)) return false;
      if (price==='under20' && l.price>=20000) return false;
      if (price==='20-35' && (l.price<20000||l.price>35000)) return false;
      if (price==='35-50' && (l.price<35000||l.price>50000)) return false;
      if (price==='over50' && l.price<=50000) return false;
      return true;
    });
    const countEl = document.getElementById('resultsCount');
    if (countEl) countEl.textContent = `Showing ${f.length} laptop${f.length!==1?'s':''}`;
    grid.innerHTML = f.length ? f.map(renderProductCard).join('')
      : `<div class="no-results" style="grid-column:1/-1"><p style="font-size:2rem">🔍</p><h3>No laptops found</h3><p>Try adjusting your filters</p></div>`;
    observeElements();
  }

  ['filterBrand','filterRAM','filterPrice','filterProcessor'].forEach(id => {
    document.getElementById(id)?.addEventListener('change', apply);
  });
  document.querySelector('.search-input')?.addEventListener('input', apply);
  apply();
}

// ─── DETAIL PAGE ──────────────────────────────────────────────────────────────
async function initDetailPage() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) { window.location.href='../products.html'; return; }

  let laptop;
  const client = getSupabase();
  if (client) {
    const {data} = await client.from('laptops').select('*').eq('id',id).single();
    laptop = data;
  }
  if (!laptop) laptop = fallbackLaptops.find(l=>l.id==id);
  if (!laptop) { window.location.href='../products.html'; return; }

  // Breadcrumb
  const db = document.getElementById('detailBrand'); if(db) db.textContent=laptop.brand;
  const dm = document.getElementById('detailModel'); if(dm) dm.textContent=laptop.model;

  // Grade
  const gradeEl = document.getElementById('gradeLabel');
  if (gradeEl) {
    gradeEl.textContent = `✅ Grade ${laptop.grade} – ${laptop.condition}`;
    if (laptop.grade==='B') gradeEl.style.cssText+=';background:rgba(245,158,11,0.1);border-color:rgba(245,158,11,0.3);color:#d97706';
    if (laptop.grade==='C') gradeEl.style.cssText+=';background:rgba(239,68,68,0.1);border-color:rgba(239,68,68,0.3);color:#dc2626';
  }

  // Info
  const el = id => document.getElementById(id);
  if(el('detailBrandLabel')) el('detailBrandLabel').textContent = laptop.brand;
  if(el('detailTitle')) el('detailTitle').textContent = laptop.model;
  if(el('detailPrice')) el('detailPrice').textContent = formatPrice(laptop.price);
  if(el('detailOldPrice')) el('detailOldPrice').textContent = formatPrice(laptop.old_price);
  const save = Math.round(((laptop.old_price-laptop.price)/laptop.old_price)*100);
  if(el('detailSave')) el('detailSave').textContent = `Save ${save}%`;
  if(el('detailWarranty')) el('detailWarranty').textContent = laptop.warranty||'6 Months';

  // Main image
  const wrap = el('mainImageWrap');
  if (wrap) {
    wrap.style.cssText = 'overflow:hidden;border-radius:var(--radius-lg)';
    wrap.innerHTML = laptop.image_url
      ? `<img src="${laptop.image_url}" alt="${laptop.brand} ${laptop.model}" style="width:100%;height:380px;object-fit:cover" onerror="this.parentElement.innerHTML='<div style=\\'font-size:7rem;display:flex;align-items:center;justify-content:center;height:380px\\'>💻</div>'">`
      : `<div style="font-size:7rem;display:flex;align-items:center;justify-content:center;height:380px">💻</div>`;
  }

  // Specs
  const st = el('specTable');
  if (st) {
    const specs = [
      ['Brand', laptop.brand], ['Model', laptop.model], ['Processor', laptop.processor],
      ['RAM', laptop.ram], ['Storage', laptop.storage], ['Display', laptop.screen],
      ['OS', laptop.os||'Windows 10'], ['Battery', laptop.battery||'Good'],
      ['Warranty', laptop.warranty||'6 Months'], ['Condition', `Grade ${laptop.grade} – ${laptop.condition}`]
    ];
    st.innerHTML = specs.map(([k,v])=>`<div class="spec-row"><div class="spec-key">${k}</div><div class="spec-val">${v||'—'}</div></div>`).join('');
  }

  // WA links
  const waMsg = `Hello! I'm interested in ${laptop.brand} ${laptop.model} at ${formatPrice(laptop.price)}. Please share more details.`;
  document.querySelectorAll('.wa-link').forEach(a => a.href = getWhatsAppLink(waMsg));
  const dn = el('demoLaptopName'); if(dn) dn.textContent = `${laptop.brand} ${laptop.model}`;

  // Related
  const rg = el('relatedGrid');
  if (rg) {
    let related = [];
    if (client) {
      const {data} = await client.from('laptops').select('*').neq('id',id).limit(3);
      related = data||[];
    } else {
      related = fallbackLaptops.filter(l=>l.id!=id).slice(0,3);
    }
    rg.innerHTML = related.map(renderProductCard).join('');
  }
}

// ─── CONTACT ──────────────────────────────────────────────────────────────────
function initContactPage() {
  const form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]')?.value;
    const phone = form.querySelector('[name="phone"]')?.value;
    const message = form.querySelector('[name="message"]')?.value;
    const subject = form.querySelector('[name="subject"]')?.value;
    showToast('✅ Opening WhatsApp...','success');
    setTimeout(()=>window.open(getWhatsAppLink(`Hello! Name: ${name}. Phone: ${phone}. Subject: ${subject}. Message: ${message}`),'_blank'),800);
    form.reset();
  });
}

// ─── DEMO MODAL ───────────────────────────────────────────────────────────────
function openDemoModal() { document.getElementById('demoModal')?.classList.add('open'); }
function closeDemoModal() { document.getElementById('demoModal')?.classList.remove('open'); }
function submitDemoForm() {
  const name = document.getElementById('demoName')?.value;
  const phone = document.getElementById('demoPhone')?.value;
  if (!name||!phone) { showToast('Please enter name and phone','error'); return; }
  const laptopName = document.getElementById('demoLaptopName')?.textContent||'a laptop';
  closeDemoModal();
  showToast('✅ Booking confirmed! Opening WhatsApp...','success');
  setTimeout(()=>window.open(getWhatsAppLink(`Hello! Free Home Demo request for ${laptopName}. Name: ${name}, Phone: ${phone}.`),'_blank'),1000);
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', ()=>navbar.classList.toggle('scrolled', window.scrollY>30));
  navbar.classList.toggle('scrolled', window.scrollY>30);
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) hamburger.addEventListener('click', ()=>mobileMenu.classList.toggle('open'));
  const current = window.location.pathname.split('/').pop()||'index.html';
  document.querySelectorAll('.nav-links a, .mobile-menu a').forEach(a => {
    if (a.getAttribute('href')===current) a.classList.add('active');
  });
}

function initSearch() {
  document.querySelectorAll('.search-input').forEach(input => {
    input.addEventListener('keydown', e => {
      if (e.key==='Enter' && input.value.trim()) {
        const base = window.location.pathname.includes('/pages/')?'../':'';
        window.location.href=`${base}products.html?search=${encodeURIComponent(input.value.trim())}`;
      }
    });
  });
}

function observeElements() {
  if (!window.IntersectionObserver) return;
  const obs = new IntersectionObserver(entries=>entries.forEach(e=>{
    if (e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0)';}
  }),{threshold:0.06});
  document.querySelectorAll('.benefit-card,.product-card,.review-card,.trust-card').forEach((el,i)=>{
    el.style.opacity='0'; el.style.transform='translateY(18px)';
    el.style.transition=`opacity 0.45s ease ${i*0.06}s, transform 0.45s ease ${i*0.06}s`;
    obs.observe(el);
  });
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', ()=>{
  initNavbar(); initSearch();
  const p = window.location.pathname;
  if (p.includes('products.html')) initProductsPage();
  else if (p.includes('product-detail.html')) initDetailPage();
  else if (p.includes('contact.html')) initContactPage();
  else if (!p.includes('admin.html') && !p.includes('about.html')) initHomePage();
  observeElements();
});
