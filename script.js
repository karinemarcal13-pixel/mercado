// Functional frontend with API fallback (localStorage)
// Keeps UI responsive: buttons use event listeners (no inline onclick)

const API_BASE = "/api";

// --- sample products (fallback) ---
let products = [
  { id: 1, name: "Arroz 5kg", category: "Alimentos", price: 24.9, stock: 30, icon: "🍚" },
  { id: 2, name: "Feijão 1kg", category: "Alimentos", price: 8.9, stock: 25, icon: "🫘" },
  { id: 3, name: "Açúcar 1kg", category: "Alimentos", price: 4.99, stock: 40, icon: "🧂" },
  { id: 4, name: "Refrigerante 2L", category: "Bebidas", price: 8.49, stock: 20, icon: "🥤" },
  { id: 5, name: "Suco 1L", category: "Bebidas", price: 6.99, stock: 18, icon: "🧃" },
  { id: 6, name: "Detergente", category: "Limpeza", price: 2.99, stock: 50, icon: "🧴" },
  { id: 7, name: "Sabão em pó", category: "Limpeza", price: 14.9, stock: 22, icon: "🧼" },
  { id: 8, name: "Shampoo", category: "Higiene", price: 12.9, stock: 16, icon: "🧴" },
  { id: 9, name: "Papel higiênico", category: "Higiene", price: 18.9, stock: 35, icon: "🧻" },
  { id: 10, name: "Leite 1L", category: "Laticínios", price: 4.5, stock: 26, icon: "🥛" }
];

// --- state ---
let cart = JSON.parse(localStorage.getItem('mercado_cart') || '[]');
let currentUser = JSON.parse(localStorage.getItem('mercado_user') || 'null');
let authToken = localStorage.getItem('mercado_token') || null;
let orders = JSON.parse(localStorage.getItem('mercado_orders') || '[]');

// seed demo users (cliente, funcionario, gerente) for offline testing
function seedDemoUsers(){
  const key = 'mercado_local_users';
  const existing = JSON.parse(localStorage.getItem(key) || '[]');
  if(existing && existing.length) return;
  const demo = [
    { id: 1, name: 'Cliente Demo', email: 'cliente@mercado.com', password: 'cliente123', role: 'customer', address: 'Rua Cliente, 1' },
    { id: 2, name: 'Funcionario Demo', email: 'funcionario@mercado.com', password: 'funcionario123', role: 'employee', address: 'Rua Funcionario, 2' },
    { id: 3, name: 'Gerente Demo', email: 'gerente@mercado.com', password: 'gerente123', role: 'manager', address: 'Rua Gerente, 3' }
  ];
  localStorage.setItem(key, JSON.stringify(demo));
}

function quickLogin(email){
  const users = JSON.parse(localStorage.getItem('mercado_local_users')||'[]');
  const u = users.find(x=>x.email===email);
  if(!u) return showToast('Usuário demo não encontrado');
  currentUser = u; authToken = null; // no real token for local users
  localStorage.setItem('mercado_user', JSON.stringify(currentUser));
  localStorage.removeItem('mercado_token');
  updateLoginButton(); showToast(`Logado como ${u.name}`);
  closeModal();
}

// --- utilities ---
function money(v){
  return new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
}
function byId(id){ return document.getElementById(id); }
function showToast(msg){
  const t = byId('toast');
  if(!t) return alert(msg);
  t.textContent = msg; t.classList.add('visible');
  setTimeout(()=>t.classList.remove('visible'),3000);
}

// --- API helpers with fallback ---
async function fetchProducts(){
  try{
    const res = await fetch(`${API_BASE}/products`);
    if(!res.ok) throw new Error('api');
    const data = await res.json();
    if(Array.isArray(data) && data.length) return data;
    return products;
  }catch(e){
    console.warn('Products API failed, using fallback', e);
    return products;
  }
}

async function apiPost(path, body){
  try{
    const headers = {'Content-Type':'application/json'};
    if(authToken) headers['Authorization']=`Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}${path}`,{method:'POST',headers,body:JSON.stringify(body)});
    const data = await res.json().catch(()=>({}));
    if(res.status === 401){
      // unauthorized: clear token and prompt login
      authToken = null; localStorage.removeItem('mercado_token'); showToast('Sessão expirada, faça login novamente'); openModal('login');
      throw new Error('unauthorized');
    }
    if(!res.ok) throw new Error(data.message||'api');
    return data;
  }catch(e){
    console.warn('API POST failed',path,e);
    throw e;
  }
}

async function fetchUserOrders(){
  if(!currentUser) return [];
  try{
    const headers = {};
    if(authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}/orders?email=${encodeURIComponent(currentUser.email)}`,{ headers });
    if(res.status===401){ authToken=null; localStorage.removeItem('mercado_token'); showToast('Sessão expirada'); openModal('login'); return []; }
    if(!res.ok) throw new Error('failed');
    const data = await res.json();
    orders = data;
    localStorage.setItem('mercado_orders', JSON.stringify(orders));
    renderOrders();
    return orders;
  }catch(e){
    console.warn('fetchUserOrders failed',e);
    return JSON.parse(localStorage.getItem('mercado_orders')||'[]');
  }
}

// --- render products ---
async function loadProducts(){
  const list = await fetchProducts();
  products = list; // update
  renderProducts();
}

function renderProducts(list = products){
  const grid = byId('products-grid');
  if(!grid) return;
  if(!list.length){ grid.innerHTML='<p>Nenhum produto.</p>'; return; }
  grid.innerHTML = list.map(p=>`<article class="product-card" data-id="${p.id}">
    <div class="product-image">${p.icon}</div>
    <span class="product-category">${p.category}</span>
    <h3>${p.name}</h3>
    <div class="product-price">${money(p.price)}</div>
    <div class="product-stock">${p.stock} un.</div>
    <button class="primary-button add-to-cart">Adicionar ao carrinho</button>
  </article>`).join('');

  // attach listeners
  document.querySelectorAll('.add-to-cart').forEach(btn=>{
    btn.addEventListener('click', (ev)=>{
      const card = ev.target.closest('.product-card');
      const id = Number(card.dataset.id);
      addToCart(id);
    });
  });
}

// --- cart ---
function saveCart(){ localStorage.setItem('mercado_cart', JSON.stringify(cart)); }
function updateCart(){
  const count = cart.reduce((s,i)=>s+i.quantity,0);
  const badge = byId('cart-count'); if(badge) badge.textContent = count;
  renderCart();
}

function addToCart(id){
  const p = products.find(x=>x.id===id); if(!p) return showToast('Produto não encontrado');
  const item = cart.find(i=>i.id===id);
  if(item){ item.quantity = Math.min(item.quantity+1, p.stock); }
  else cart.push({ id:p.id, name:p.name, price:p.price, quantity:1 });
  saveCart(); updateCart(); showToast('Produto adicionado ao carrinho');
}

function removeFromCart(id){ cart = cart.filter(i=>i.id!==id); saveCart(); updateCart(); }
function changeQty(id,delta){ const it = cart.find(i=>i.id===id); if(!it) return; it.quantity=Math.max(1,it.quantity+delta); saveCart(); updateCart(); }

function renderCart(){
  const el = byId('cart-items'); if(!el) return;
  if(!cart.length){ el.innerHTML='<p>Carrinho vazio</p>'; byId('cart-total') && (byId('cart-total').textContent=''); return; }
  el.innerHTML = cart.map(i=>`<div class="cart-row" data-id="${i.id}">
    <div>${i.name}</div>
    <div>${money(i.price)}</div>
    <div>
      <button class="qty-dec">-</button>
      <span class="qty">${i.quantity}</span>
      <button class="qty-inc">+</button>
    </div>
    <button class="remove-item">Remover</button>
  </div>`).join('');

  // listeners
  el.querySelectorAll('.remove-item').forEach(b=>b.addEventListener('click', (e)=>{ removeFromCart(Number(e.target.closest('.cart-row').dataset.id)); }));
  el.querySelectorAll('.qty-inc').forEach(b=>b.addEventListener('click',(e)=>{ changeQty(Number(e.target.closest('.cart-row').dataset.id),1); }));
  el.querySelectorAll('.qty-dec').forEach(b=>b.addEventListener('click',(e)=>{ changeQty(Number(e.target.closest('.cart-row').dataset.id),-1); }));

  const total = cart.reduce((s,i)=>s+i.price*i.quantity,0);
  byId('cart-total') && (byId('cart-total').textContent = money(total));
}

// --- auth (simple) ---
async function handleRegister(ev){ ev && ev.preventDefault();
  const name = byId('register-name')?.value || '';
  const email = byId('register-email')?.value || '';
  const password = byId('register-password')?.value || '';
  const address = byId('register-address')?.value || '';
  if(!name||!email||password.length<6) return showToast('Preencha nome, e-mail e senha (>=6)');
  // try API
  try{
    const data = await apiPost('/auth/register',{name,email,password,address});
    currentUser = data.user; authToken = data.token; localStorage.setItem('mercado_user', JSON.stringify(currentUser)); localStorage.setItem('mercado_token', authToken);
    showToast('Conta criada'); updateLoginButton(); closeModal();
  }catch(e){
    // fallback: store user locally (not secure, demo only)
    const users = JSON.parse(localStorage.getItem('mercado_local_users')||'[]');
    if(users.find(u=>u.email===email)) return showToast('E-mail já cadastrado (local)');
    const u = { id: Date.now(), name, email, password, role:'customer', address };
    users.push(u); localStorage.setItem('mercado_local_users', JSON.stringify(users)); currentUser = u; localStorage.setItem('mercado_user', JSON.stringify(currentUser)); showToast('Conta criada (local)'); updateLoginButton(); closeModal();
  }
}

async function handleLogin(ev){ ev && ev.preventDefault();
  const email = byId('login-email')?.value || '';
  const password = byId('login-password')?.value || '';
  if(!email||!password) return showToast('Preencha e-mail e senha');
  try{
    const data = await apiPost('/auth/login',{email,password});
    currentUser = data.user; authToken = data.token; localStorage.setItem('mercado_user', JSON.stringify(currentUser)); localStorage.setItem('mercado_token', authToken);
    showToast('Login OK'); updateLoginButton(); closeModal();
    // load orders from server
    await fetchUserOrders();
  }catch(e){
    // local fallback
    const users = JSON.parse(localStorage.getItem('mercado_local_users')||'[]');
    const u = users.find(us=>us.email===email && us.password===password);
    if(u){ currentUser = u; localStorage.setItem('mercado_user', JSON.stringify(currentUser)); showToast('Login local OK'); updateLoginButton(); closeModal(); }
    else showToast('Credenciais inválidas');
  }
}

function logout(){ currentUser=null; authToken=null; localStorage.removeItem('mercado_user'); localStorage.removeItem('mercado_token'); updateLoginButton(); showToast('Desconectado'); }

function updateLoginButton(){
  const btn = byId('login-header-button'); if(!btn) return;
  if(currentUser){ btn.textContent = currentUser.name; btn.classList.add('logged'); }
  else { btn.textContent = 'Entrar'; btn.classList.remove('logged'); }
}

// --- orders ---
async function placeOrder(ev){ ev && ev.preventDefault();
  if(!cart.length) return showToast('Carrinho vazio');
  if(!currentUser) return openModal('login');
  const address = byId('order-address')?.value || currentUser.address || '';
  const neighborhood = byId('order-neighborhood')?.value || '';
  const city = byId('order-city')?.value || '';
  const payment = byId('order-payment')?.value || 'PIX';
  if(!address || !neighborhood || !city || !payment) return showToast('Preencha endereço e forma de pagamento.');
  const subtotal = cart.reduce((s,i)=>s+i.price*i.quantity,0);
  const delivery = 8.9; const total = subtotal + delivery;
  const payload = {
    customer: currentUser.name,
    customerEmail: currentUser.email,
    items: cart.map(i=>({ id:i.id, name:i.name, quantity:i.quantity, price:i.price })),
    subtotal, delivery, total, address, neighborhood, city, payment, notes:'', status:'Pedido recebido', date: new Date().toISOString()
  };

  try{
    const saved = await apiPost('/orders', payload);
    // if API saved, use response (it should include id and date)
    orders.unshift(saved);
    cart = []; saveCart(); updateCart(); localStorage.setItem('mercado_orders', JSON.stringify(orders));
    showToast('Pedido enviado'); renderOrders();
    return saved;
  }catch(e){
    // fallback: save locally
    const localOrders = JSON.parse(localStorage.getItem('mercado_orders')||'[]');
    const saved = { id: Date.now(), ...payload };
    localOrders.unshift(saved); localStorage.setItem('mercado_orders', JSON.stringify(localOrders)); orders = localOrders; cart = []; saveCart(); updateCart(); showToast('Pedido salvo localmente'); renderOrders();
    return saved;
  }
}

function renderOrders(){
  const el = byId('orders-container') || byId('orders-list'); if(!el) return;
  const list = orders && orders.length ? orders : JSON.parse(localStorage.getItem('mercado_orders')||'[]');
  if(!list.length){ el.innerHTML='<p>Sem pedidos.</p>'; return; }
  el.innerHTML = list.map(o=>{
    const dateStr = o.date ? (typeof o.date === 'string' ? o.date : (o.date instanceof Date ? o.date.toLocaleString('pt-BR') : String(o.date))) : '';
    const itemsHtml = (o.items || []).map(it=>`<div class="order-item">${it.name} x ${it.quantity} — ${money(it.price)}</div>`).join('');
    return `<div class="order-card"><h4>Pedido #${o.id}${dateStr?(' — '+dateStr):''}</h4><div>Cliente: ${o.customer}</div><div>Total: ${money(o.total)}</div><div class="order-items">${itemsHtml}</div></div>`;
  }).join('');
}

// --- modal/simple UI ---
function openModal(which){ const m = byId('modal'); if(!m) return; m.dataset.view=which||'login'; m.classList.add('open'); }
function closeModal(){ const m=byId('modal'); if(!m) return; m.classList.remove('open'); }

function renderModalContent(){
  const m = byId('modal'); const box = byId('modal-content'); if(!m || !box) return;
  const view = m.dataset.view || 'login';
  if(view === 'login'){
    box.innerHTML = `
      <h3>Entrar</h3>
      <form id="login-form">
        <input id="login-email" type="email" placeholder="E-mail" required />
        <input id="login-password" type="password" placeholder="Senha" required />
        <button class="primary-button" type="submit">Entrar</button>
        <button type="button" id="show-register">Registrar</button>
        <button type="button" id="modal-close">Fechar</button>
        <div class="demo-logins">
          <button type="button" class="demo-login" data-email="cliente@mercado.com">Entrar como Cliente</button>
          <button type="button" class="demo-login" data-email="funcionario@mercado.com">Entrar como Funcionário</button>
          <button type="button" class="demo-login" data-email="gerente@mercado.com">Entrar como Gerente</button>
        </div>
      </form>
    `;
    byId('login-form').addEventListener('submit', handleLogin);
    byId('show-register').addEventListener('click', ()=>{ m.dataset.view='register'; renderModalContent(); });
    byId('modal-close').addEventListener('click', closeModal);
    // demo buttons
    box.querySelectorAll('.demo-login').forEach(b=>b.addEventListener('click', ()=> quickLogin(b.dataset.email)));
  } else if(view === 'register'){
    box.innerHTML = `
      <h3>Registrar</h3>
      <form id="register-form">
        <input id="register-name" placeholder="Nome" required />
        <input id="register-email" type="email" placeholder="E-mail" required />
        <input id="register-password" type="password" placeholder="Senha" required />
        <input id="register-address" placeholder="Endereço" />
        <button class="primary-button" type="submit">Criar conta</button>
        <button type="button" id="show-login">Já tenho conta</button>
        <button type="button" id="modal-close">Fechar</button>
      </form>
    `;
    byId('register-form').addEventListener('submit', handleRegister);
    byId('show-login').addEventListener('click', ()=>{ m.dataset.view='login'; renderModalContent(); });
    byId('modal-close').addEventListener('click', closeModal);
  } else if(view === 'checkout'){
    box.innerHTML = `
      <h3>Finalizar compra</h3>
      <form id="place-order-form">
        <input id="order-address" placeholder="Endereço" required />
        <input id="order-neighborhood" placeholder="Bairro" required />
        <input id="order-city" placeholder="Cidade" required />
        <select id="order-payment"><option>PIX</option><option>Cartão</option></select>
        <button class="primary-button" type="submit">Confirmar pedido</button>
        <button type="button" id="modal-close">Fechar</button>
      </form>
    `;
    const form = byId('place-order-form');
    const addr = byId('order-address');
    const neigh = byId('order-neighborhood');
    const city = byId('order-city');
    const pay = byId('order-payment');
    const submitBtn = form.querySelector('button[type=submit]');

    // prefill from currentUser when available
    if(currentUser){
      if(currentUser.address) addr.value = currentUser.address;
    }

    function isCheckoutValid(){
      return addr.value.trim() && neigh.value.trim() && city.value.trim() && pay.value.trim();
    }

    // enable/disable submit
    [addr,neigh,city,pay].forEach(el=>el.addEventListener('input', ()=>{
      submitBtn.disabled = !isCheckoutValid();
    }));

    // initial state
    submitBtn.disabled = !isCheckoutValid();

    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      if(!isCheckoutValid()) return showToast('Preencha todos os campos do checkout');
      submitBtn.disabled = true; const oldText = submitBtn.textContent; submitBtn.textContent = 'Enviando...';
      try{
        await placeOrder(e);
        // placeOrder will renderOrders and clear cart; show confirmation
        const last = orders && orders[0];
        showOrderSuccess(last);
      }catch(err){
        // placeOrder handles fallback; still show success for local save
        const last = orders && orders[0];
        showOrderSuccess(last);
      } finally {
        submitBtn.disabled = false; submitBtn.textContent = oldText;
      }
    });

    byId('modal-close').addEventListener('click', closeModal);
  }
}

// ensure modal renders when opened
const modalObserver = new MutationObserver(()=>renderModalContent());
document.addEventListener('DOMContentLoaded', ()=>{
  const m = byId('modal'); if(m) modalObserver.observe(m,{attributes:true,attributeFilter:['class','data-view']});
});

// --- functions referenced by inline HTML ---
function showPage(page){
  const pages = document.querySelectorAll('.page'); pages.forEach(p=>p.classList.remove('active'));
  const target = byId('page-'+page);
  if(target) target.classList.add('active');
  // if switching to products, ensure filters wired
  if(page==='products') renderProducts();
}

function toggleMobileMenu(){ const m = byId('mobile-menu'); if(!m) return; const hidden = m.getAttribute('aria-hidden')==='true'; m.setAttribute('aria-hidden', hidden? 'false' : 'true'); }

function openSearch(){ const s = byId('product-search'); if(s) s.focus(); }

function openCart(){ const drawer = byId('cart-drawer'); const overlay = byId('cart-overlay'); if(drawer) drawer.classList.add('open'); if(overlay) overlay.style.display='block'; }
function closeCart(){ const drawer = byId('cart-drawer'); const overlay = byId('cart-overlay'); if(drawer) drawer.classList.remove('open'); if(overlay) overlay.style.display='none'; }

function openLogin(){ openModal('login'); }
function openCheckout(){
  if(!currentUser){ showToast('Faça login para finalizar a compra'); openModal('login'); return; }
  openModal('checkout');
}
function openAdmin(){ showPage('admin'); }

// protect admin view: only manager
function openAdminProtected(){
  if(!currentUser){ showToast('Acesse sua conta primeiro'); openModal('login'); return; }
  if(currentUser.role !== 'manager'){ showToast('Acesso negado: gerente apenas'); return; }
  showPage('admin');
  loadAdminOverview();
}

async function loadAdminOverview(){
  try{
    const headers = {};
    if(authToken) headers['Authorization'] = `Bearer ${authToken}`;
    const res = await fetch(`${API_BASE}/admin/overview`,{ headers });
    if(res.status===401){ authToken=null; localStorage.removeItem('mercado_token'); showToast('Sessão expirada'); openModal('login'); return; }
    if(!res.ok) throw new Error('fail');
    const data = await res.json();
    byId('admin-products') && (byId('admin-products').textContent = data.productCount);
    byId('admin-orders') && (byId('admin-orders').textContent = data.orderCount);
    byId('admin-customers') && (byId('admin-customers').textContent = data.customerCount);
    byId('admin-revenue') && (byId('admin-revenue').textContent = money(data.revenue || 0));
    if(byId('admin-orders-list')) byId('admin-orders-list').innerHTML = (data.recentOrders||[]).map(o=>`<div>${o.id} - ${o.customer} - ${money(o.total)} - ${o.status}</div>`).join('');
  }catch(e){ console.warn('loadAdminOverview failed',e); showToast('Não foi possível carregar dashboard'); }
}

// adapt bindings to existing IDs
function bindUI(){
  // search input in HTML is 'product-search'
  byId('product-search')?.addEventListener('input', ()=>{ const q = byId('product-search').value.toLowerCase(); const filtered = products.filter(p=>p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)); renderProducts(filtered); });
  byId('category-filter')?.addEventListener('change', ()=>{ const v = byId('category-filter').value; if(v==='Todos') renderProducts(); else renderProducts(products.filter(p=>p.category===v)); });
  // cart buttons are inline and call openCart/closeCart
  byId('cart-drawer') && byId('cart-drawer').querySelectorAll('button').forEach(b=>{ /* keep */ });
  // login header button
  const loginBtn = byId('login-header-button'); if(loginBtn) loginBtn.addEventListener('click', ()=> openLogin());
  // modal close handled in renderModalContent
  // connect close overlay
  byId('cart-overlay')?.addEventListener('click', closeCart);
}

// Note: UI bindings are handled in the single `bindUI` defined earlier (adapted to page IDs).

// --- init ---
document.addEventListener('DOMContentLoaded', async ()=>{
  seedDemoUsers();
  await loadProducts();
  orders = JSON.parse(localStorage.getItem('mercado_orders')||'[]'); renderFeatured(); renderOrders(); renderCart(); bindUI(); updateLoginButton();
});

function renderFeatured(){ const el=byId('featured-products'); if(!el) return; const feat = products.slice(0,4); el.innerHTML = feat.map(p=>`<div class="featured-item">${p.icon}<div>${p.name}</div><div>${money(p.price)}</div></div>`).join(''); }

// expose for debugging
window.addToCart = addToCart;
window.openModal = openModal;
window.closeModal = closeModal;
// helper to show order success in modal
function showOrderSuccess(order){
  openModal('');
  const m = byId('modal'); const box = byId('modal-content'); if(!m||!box) return;
  const dateStr = order && order.date ? (typeof order.date === 'string' ? order.date : (order.date instanceof Date ? order.date.toLocaleString('pt-BR') : String(order.date))) : '';
  const itemsHtml = (order && order.items ? order.items : []).map(it=>`<div>${it.name} x ${it.quantity} — ${money(it.price)}</div>`).join('');
  box.innerHTML = `
    <h3>Pedido realizado</h3>
    <p>Pedido ${order && order.id ? '#'+order.id : 'salvo localmente'} recebido com sucesso.</p>
    ${dateStr?`<p>Data: ${dateStr}</p>`:''}
    ${itemsHtml?`<div class="order-items">${itemsHtml}</div>`:''}
    <div style="margin-top:12px">
      <button id="view-orders" class="primary-button">Ver meus pedidos</button>
      <button id="close-ok">Fechar</button>
    </div>
  `;
  byId('view-orders')?.addEventListener('click', ()=>{ closeModal(); showPage('orders'); renderOrders(); });
  byId('close-ok')?.addEventListener('click', closeModal);
}
