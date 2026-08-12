type Product = {
  id:number; name:string; description:string|null; price:number; stock:number;
  category:string; imageUrl:string|null; active:boolean;
};

type Order = {
  id:number; subtotal:number; deliveryFee:number; total:number;
  paymentMethod:string; status:string; deliveryAddress:string; createdAt:string;
  items:{productName:string; quantity:number; unitPrice:number; total:number}[];
};

const API = '';
let token = localStorage.getItem('token') ?? '';
let products: Product[] = [];
let cart: {productId:number; quantity:number}[] = [];

const $ = <T extends HTMLElement>(id:string) => document.getElementById(id) as T;
const money = (n:number) => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n);

async function api(path:string, options:RequestInit={}) {
  const headers:any = {'Content-Type':'application/json', ...(options.headers || {})};
  if(token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(API + path, {...options, headers});
  const data = await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(data.message || 'Erro na operação.');
  return data;
}

async function loadProducts() {
  products = await api('/products');
  renderProducts(products);
}

function renderProducts(list:Product[]) {
  $('products').innerHTML = list.map(p => `
    <article class="card">
      <div class="product-image">${p.imageUrl ? `<img src="${p.imageUrl}" alt="">` : '<span>🛒</span>'}</div>
      <div class="muted">${p.category}</div>
      <h3>${escapeHtml(p.name)}</h3>
      <div class="muted">${escapeHtml(p.description ?? '')}</div>
      <div class="price">${money(Number(p.price))}</div>
      <div class="muted">${p.stock} em estoque</div>
      <button onclick="addToCart(${p.id})" ${p.stock<1?'disabled':''}>Adicionar</button>
    </article>`).join('');
}

function escapeHtml(value:string) {
  return value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]!));
}

(window as any).addToCart = (id:number) => {
  const item = cart.find(i => i.productId === id);
  if(item) item.quantity++;
  else cart.push({productId:id, quantity:1});
  updateCartCount();
};

function updateCartCount() {
  $('cartCount').textContent = String(cart.reduce((s,i)=>s+i.quantity,0));
}

function openModal(html:string) {
  $('modalContent').innerHTML = html;
  $('modal').classList.remove('hidden');
}

function closeModal() { $('modal').classList.add('hidden'); }

function loginModal() {
  openModal(`
    <h2>Entrar</h2>
    <p class="muted">Cliente, funcionário ou gerente usam o mesmo login.</p>
    <form id="loginForm" class="form">
      <input id="email" type="email" placeholder="E-mail" required>
      <input id="password" type="password" placeholder="Senha" required>
      <button>Entrar</button>
    </form>
    <p><button id="registerLink">Criar conta de cliente</button></p>
  `);
  $('loginForm').onsubmit = async e => {
    e.preventDefault();
    try {
      const data = await api('/auth/login',{method:'POST',body:JSON.stringify({
        email:($('email') as HTMLInputElement).value,
        password:($('password') as HTMLInputElement).value
      })});
      token = data.accessToken; localStorage.setItem('token',token);
      closeModal(); alert(`Olá, ${data.user.name}!`);
    } catch(err:any) { alert(err.message); }
  };
  $('registerLink').onclick = registerModal;
}

function registerModal() {
  openModal(`
    <h2>Criar conta</h2>
    <form id="registerForm" class="form">
      <input id="name" placeholder="Nome completo" required>
      <input id="email" type="email" placeholder="E-mail" required>
      <input id="password" type="password" minlength="6" placeholder="Senha (mín. 6)" required>
      <button>Cadastrar</button>
    </form>
  `);
  $('registerForm').onsubmit = async e => {
    e.preventDefault();
    try {
      const data = await api('/auth/register',{method:'POST',body:JSON.stringify({
        name:($('name') as HTMLInputElement).value,
        email:($('email') as HTMLInputElement).value,
        password:($('password') as HTMLInputElement).value
      })});
      token=data.accessToken; localStorage.setItem('token',token);
      closeModal(); alert('Conta criada com sucesso!');
    } catch(err:any) { alert(err.message); }
  };
}

function cartModal() {
  if(!cart.length) return openModal('<h2>Seu carrinho</h2><p class="muted">Seu carrinho está vazio.</p>');
  const rows = cart.map(i => {
    const p = products.find(x=>x.id===i.productId)!;
    return `<div class="cart-row"><div><b>${escapeHtml(p.name)}</b><br><span class="muted">${i.quantity} x ${money(Number(p.price))}</span></div>
      <button onclick="removeCart(${p.id})">Remover</button></div>`;
  }).join('');
  const subtotal = cart.reduce((s,i)=>s+Number(products.find(p=>p.id===i.productId)!.price)*i.quantity,0);
  openModal(`<h2>Seu carrinho</h2>${rows}<p><b>Subtotal: ${money(subtotal)}</b></p><button class="primary" id="checkout">Finalizar compra</button>`);
  $('checkout').onclick = checkoutModal;
}

(window as any).removeCart = (id:number) => {
  cart = cart.filter(i=>i.productId!==id); updateCartCount(); cartModal();
};

function checkoutModal() {
  if(!token) return loginModal();
  openModal(`
    <h2>Finalizar pedido</h2>
    <form id="checkoutForm" class="form">
      <input id="address" placeholder="Endereço completo para entrega" required>
      <input id="neighborhood" placeholder="Bairro">
      <input id="city" placeholder="Cidade">
      <select id="payment">
        <option value="PIX">PIX</option>
        <option value="CARD">Cartão</option>
        <option value="CASH">Dinheiro na entrega</option>
      </select>
      <textarea id="notes" placeholder="Observações da entrega"></textarea>
      <button>Confirmar pedido</button>
    </form>
  `);
  $('checkoutForm').onsubmit = async e => {
    e.preventDefault();
    try {
      const data = await api('/orders',{method:'POST',body:JSON.stringify({
        items:cart,
        deliveryAddress:($('address') as HTMLInputElement).value,
        neighborhood:($('neighborhood') as HTMLInputElement).value,
        city:($('city') as HTMLInputElement).value,
        paymentMethod:($('payment') as HTMLSelectElement).value,
        notes:($('notes') as HTMLTextAreaElement).value
      })});
      cart=[]; updateCartCount(); closeModal();
      alert(`Pedido #${data.id} criado com sucesso!`);
      loadOrders();
    } catch(err:any) { alert(err.message); }
  };
}

async function loadOrders() {
  if(!token) return alert('Faça login primeiro.');
  try {
    const orders:Order[] = await api('/orders/mine');
    $('ordersSection').classList.remove('hidden');
    $('orders').innerHTML = orders.length ? orders.map(o => `
      <div class="order">
        <b>Pedido #${o.id}</b> <span class="badge">${o.status}</span>
        <div class="muted">${new Date(o.createdAt).toLocaleString('pt-BR')}</div>
        <div>${o.items.map(i=>`${i.quantity}x ${escapeHtml(i.productName)}`).join(', ')}</div>
        <b>Total: ${money(Number(o.total))}</b><br>
        <span class="muted">Entrega: ${escapeHtml(o.deliveryAddress)}</span>
      </div>`).join('') : '<p class="muted">Você ainda não possui pedidos.</p>';
    $('ordersSection').scrollIntoView({behavior:'smooth'});
  } catch(err:any) { alert(err.message); }
}

$('btnLogin').onclick = loginModal;
$('btnCart').onclick = cartModal;
$('btnOrders').onclick = loadOrders;
$('btnProducts').onclick = () => window.scrollTo({top:0,behavior:'smooth'});
$('heroShop').onclick = () => document.querySelector('#products')?.scrollIntoView({behavior:'smooth'});
$('closeModal').onclick = closeModal;
$('search').oninput = () => {
  const q=($('search') as HTMLInputElement).value.toLowerCase();
  renderProducts(products.filter(p => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)));
};

loadProducts().catch(err=>alert(err.message));
updateCartCount();