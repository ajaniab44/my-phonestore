

const API = 'https://dummyjson.com/products/category/smartphones';
const CART_KEY = 'phone_store_cart_v1';
let productsById = {};

function formatPrice(n){
  return '$' + Number(n).toFixed(2);
}

function getCart(){
  try{ return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }catch(e){ return []; }
}
function saveCart(cart){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartCount(); }

function updateCartCount(){
  const cart = getCart();
  const count = cart.reduce((s,i)=>s + (i.quantity||0),0);
  const el = document.getElementById('cart-count'); if(el) el.textContent = count;
}

function addToCart(product){
  const cart = getCart();
  const existing = cart.find(i=>i.id===product.id);
  if(existing) existing.quantity = (existing.quantity||1) + 1;
  else cart.push({id:product.id, title:product.title, price:product.price, thumbnail:product.thumbnail, quantity:1});
  saveCart(cart);
}

function removeFromCart(id){
  let cart = getCart(); cart = cart.filter(i=>i.id!==id); saveCart(cart); renderCartPage();
}

function changeQuantity(id, qty){
  const cart = getCart();
  const item = cart.find(i=>i.id===id);
  if(!item) return;
  item.quantity = Math.max(0, Number(qty)||0);
  const filtered = cart.filter(i=>i.quantity>0);
  saveCart(filtered);
  renderCartPage();
}

async function fetchProducts(){
  try{
    const res = await fetch(API + '?limit=30');
    const data = await res.json();
    const products = data.products || [];
    products.forEach(p => productsById[p.id] = p);
    return products;
  }catch(err){ console.error('Failed to fetch', err); return []; }
}

function renderProductsGrid(products){
  const container = document.getElementById('products-grid');
  if(!container) return;
  container.innerHTML = '';
  products.forEach(p=>{
    const card = document.createElement('div'); card.className='card';
    card.innerHTML = `
      <img src="${p.thumbnail}" alt="${p.title}">
      <h3>${p.title}</h3>
      <div class="meta small">${p.brand} • ${p.stock} in stock</div>
      <div class="actions">
        <div class="price">${formatPrice(p.price)}</div>
        <button class="btn add-btn" style="color: white;">Add to cart</button>
      </div>
    `;
    const btn = card.querySelector('.add-btn');
    btn.addEventListener('click', ()=>{
      addToCart({id:p.id, title:p.title, price:p.price, thumbnail:p.thumbnail});
      btn.textContent = 'Added'; setTimeout(()=>btn.textContent='Add to cart',900);
    });
    container.appendChild(card);
  });
}

function renderCartPage(){
  const container = document.getElementById('cart-container');
  if(!container) return;
  const cart = getCart();
  if(cart.length===0){ container.innerHTML = '<p class="muted">Your cart is empty. <a href="products.html">Browse phones</a>.</p>'; updateCartCount(); return; }
  let html = '<table class="cart-table"><thead><tr><th>Product</th><th>Price</th><th>Qty</th><th>Total</th><th></th></tr></thead><tbody>';
  let grand = 0;
  cart.forEach(item=>{
    const total = item.price * (item.quantity||1); grand += total;
    html += `<tr data-id="${item.id}">`+
            `<td><div style="display:flex;gap:.6rem;align-items:center"><img src="${item.thumbnail}" style="width:64px;height:48px;object-fit:cover;border-radius:6px"/><div><strong>${item.title}</strong><div class="muted">id: ${item.id}</div></div></div></td>`+
            `<td>${formatPrice(item.price)}</td>`+
            `<td><input class="qty-input" type="number" min="0" value="${item.quantity||1}" data-id="${item.id}"></td>`+
            `<td>${formatPrice(total)}</td>`+
            `<td><button class="btn remove-btn" data-id="${item.id}" style="color: white;">Remove</button></td>`+
            `</tr>`;
  });

  container.innerHTML = html;


  container.querySelectorAll('.remove-btn').forEach(b=> b.addEventListener('click', e=> removeFromCart(Number(e.target.dataset.id))));
  container.querySelectorAll('.qty-input').forEach(i=> i.addEventListener('change', e=> changeQuantity(Number(e.target.dataset.id), e.target.value)));
  
}

document.addEventListener('DOMContentLoaded', async ()=>{
  updateCartCount();
  setupMobileNav();
  const path = location.pathname;
  if(path.endsWith('products.html') || path.endsWith('/products')){
    const prods = await fetchProducts(); renderProductsGrid(prods);
  }
  
  if(path.endsWith('cart.html') || path.endsWith('/cart')){
    renderCartPage();
  }
});

function setupMobileNav(){
  const btn = document.querySelector('.nav-toggle');
  if(!btn) return;
  btn.addEventListener('click', ()=>{
    const open = document.body.classList.toggle('nav-open');
    btn.setAttribute('aria-expanded', String(open));
  });
  
  document.querySelectorAll('nav a').forEach(a=> a.addEventListener('click', ()=>{
    if(document.body.classList.contains('nav-open')){
      document.body.classList.remove('nav-open');
      const b = document.querySelector('.nav-toggle'); if(b) b.setAttribute('aria-expanded','false');
    }
  }));
  document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && document.body.classList.contains('nav-open')){ document.body.classList.remove('nav-open'); const b=document.querySelector('.nav-toggle'); if(b) b.setAttribute('aria-expanded','false'); }});
}
