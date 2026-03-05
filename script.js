const products = [
  { id: 1, name: 'Full Cream Milk', category: 'milk', emoji: '🥛', price: 60, unit: 'litre', badge: 'hot', badgeLabel: 'Best Seller', desc: 'Rich, creamy milk from our free-range cows. Fresh every morning, delivered before 7 AM.', bg: '#FFF8E7' },
  { id: 2, name: 'Toned Milk', category: 'milk', emoji: '🍼', price: 50, unit: 'litre', badge: '', badgeLabel: '', desc: 'Light and healthy toned milk with reduced fat. Perfect for health-conscious families.', bg: '#F0F8FF' },
  { id: 3, name: 'Fresh Paneer', category: 'paneer', emoji: '🧀', price: 320, unit: 'kg', badge: 'new', badgeLabel: 'New Pack', desc: 'Soft, fresh paneer made daily from full cream milk. Firm texture, rich taste.', bg: '#FFFDE7' },
  { id: 4, name: 'Malai Paneer', category: 'paneer', emoji: '🫕', price: 380, unit: 'kg', badge: 'hot', badgeLabel: 'Popular', desc: 'Extra creamy malai paneer — richer, softer, and perfect for restaurant-style dishes.', bg: '#FFF3E0' },
  { id: 5, name: 'Desi Ghee', category: 'ghee', emoji: '🫙', price: 650, unit: '500g', badge: '', badgeLabel: '', desc: 'Traditional bilona-churned desi ghee. Pure golden goodness with that authentic aroma.', bg: '#FFFDE7' },
  { id: 6, name: 'White Butter', category: 'ghee', emoji: '🧈', price: 200, unit: '250g', badge: 'new', badgeLabel: 'New', desc: 'Freshly churned white butter — unsalted, natural, and incredibly creamy.', bg: '#F9FBE7' },
  { id: 7, name: 'Fresh Curd', category: 'curd', emoji: '🥣', price: 80, unit: '500g', badge: '', badgeLabel: '', desc: 'Thick, set curd made from full cream milk. Perfect for raita, lassi, or eating plain.', bg: '#E8F5E9' },
  { id: 8, name: 'Sweet Lassi', category: 'curd', emoji: '🥤', price: 40, unit: 'bottle', badge: 'hot', badgeLabel: 'Fan Fav', desc: 'Chilled, sweet lassi made fresh every morning. A glass of pure refreshment.', bg: '#FCE4EC' },
];

let cart = {};

function renderProducts(filter) {
  const grid = document.getElementById('productsGrid');
  const filtered = filter === 'all' ? products : products.filter(p => p.category === filter);
  grid.innerHTML = filtered.map(p => `
    <div class="product-card" data-category="${p.category}">
      ${p.badge ? `<div class="product-badge ${p.badge}">${p.badgeLabel}</div>` : ''}
      <div class="product-img" style="background:${p.bg}">${p.emoji}</div>
      <div class="product-info">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-footer">
          <div class="product-price">₹${p.price} <span>/ ${p.unit}</span></div>
          <button class="btn-add" id="btn-${p.id}" onclick="addToCart(${p.id})">+ Add</button>
        </div>
      </div>
    </div>
  `).join('');
}

function filterProducts(filter, btn) {
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts(filter);
}

function addToCart(id) {
  const p = products.find(x => x.id === id);
  if (!cart[id]) cart[id] = { ...p, qty: 0 };
  cart[id].qty++;
  updateCartUI();

  const btn = document.getElementById('btn-' + id);
  if (btn) {
    btn.textContent = '✓ Added';
    btn.classList.add('added');
    setTimeout(() => {
      btn.textContent = '+ Add';
      btn.classList.remove('added');
    }, 1500);
  }
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id].qty += delta;
  if (cart[id].qty <= 0) delete cart[id];
  updateCartUI();
}

function updateCartUI() {
  const total = Object.values(cart).reduce((s, i) => s + i.qty, 0);
  const countEl = document.getElementById('cartCount');
  countEl.textContent = total;
  total > 0 ? countEl.classList.add('visible') : countEl.classList.remove('visible');

  const itemsEl = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');

  if (total === 0) {
    itemsEl.innerHTML = `<div class="cart-empty"><span class="cart-empty-icon">🛒</span><p>Your cart is empty.<br>Add some fresh products!</p></div>`;
    footerEl.style.display = 'none';
    return;
  }

  footerEl.style.display = 'block';
  let grandTotal = 0;
  itemsEl.innerHTML = Object.values(cart).map(item => {
    grandTotal += item.price * item.qty;
    return `
      <div class="cart-item">
        <div class="cart-item-emoji">${item.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">₹${item.price} / ${item.unit}</div>
        </div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-num">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `;
  }).join('');
  document.getElementById('cartTotal').textContent = '₹' + grandTotal;
}

function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

function checkout() {
  toggleCart();
  document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
  const items = Object.values(cart).map(i => `${i.name} x${i.qty}`).join(', ');
  document.getElementById('fmessage').value = 'Cart items: ' + items;
}

function submitOrder() {
  const name = document.getElementById('fname').value.trim();
  const phone = document.getElementById('fphone').value.trim();
  const address = document.getElementById('faddress').value.trim();
  const product = document.getElementById('fproduct').value;

  if (!name || !phone || !address || !product) {
    alert('Please fill in all required fields (Name, Phone, Address, Product).');
    return;
  }

  document.getElementById('formSuccess').style.display = 'block';
  document.querySelector('.btn-order').disabled = true;
  document.querySelector('.btn-order').textContent = '✓ Order Placed!';
  cart = {};
  updateCartUI();
}

function toggleMenu() {
  const links = document.querySelector('.nav-links');
  const isOpen = links.style.display === 'flex';
  links.style.cssText = isOpen
    ? ''
    : 'display:flex; flex-direction:column; position:absolute; top:70px; left:0; right:0; background:var(--cream); padding:1.5rem 5%; box-shadow:0 10px 30px rgba(0,0,0,0.1); z-index:800; gap:1.2rem;';
}

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

renderProducts('all');