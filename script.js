const products = [
  { id: 1, name: 'Full Cream Milk', category: 'milk', emoji: '\u{1F95B}', price: 60, unit: 'litre', badge: 'hot', badgeLabel: 'Best Seller', desc: 'Rich, creamy milk from our free-range cows. Fresh every morning, delivered before 7 AM.', bg: '#FFF8E7' },
  { id: 2, name: 'Toned Milk', category: 'milk', emoji: '\u{1F37C}', price: 50, unit: 'litre', badge: '', badgeLabel: '', desc: 'Light and healthy toned milk with reduced fat. Perfect for health-conscious families.', bg: '#F0F8FF' },
  { id: 3, name: 'Fresh Paneer', category: 'paneer', emoji: '\u{1F9C0}', price: 320, unit: 'kg', badge: 'new', badgeLabel: 'New Pack', desc: 'Soft, fresh paneer made daily from full cream milk. Firm texture, rich taste.', bg: '#FFFDE7' },
  { id: 4, name: 'Malai Paneer', category: 'paneer', emoji: '\u{1FAD5}', price: 380, unit: 'kg', badge: 'hot', badgeLabel: 'Popular', desc: 'Extra creamy malai paneer \u2014 richer, softer, and perfect for restaurant-style dishes.', bg: '#FFF3E0' },
  { id: 5, name: 'Desi Ghee', category: 'ghee', emoji: '\u{1FAD9}', price: 650, unit: '500g', badge: '', badgeLabel: '', desc: 'Traditional bilona-churned desi ghee. Pure golden goodness with that authentic aroma.', bg: '#FFFDE7' },
  { id: 6, name: 'White Butter', category: 'ghee', emoji: '\u{1F9C8}', price: 200, unit: '250g', badge: 'new', badgeLabel: 'New', desc: 'Freshly churned white butter \u2014 unsalted, natural, and incredibly creamy.', bg: '#F9FBE7' },
  { id: 7, name: 'Fresh Curd', category: 'curd', emoji: '\u{1F963}', price: 80, unit: '500g', badge: '', badgeLabel: '', desc: 'Thick, set curd made from full cream milk. Perfect for raita, lassi, or eating plain.', bg: '#E8F5E9' },
  { id: 8, name: 'Sweet Lassi', category: 'curd', emoji: '\u{1F964}', price: 40, unit: 'bottle', badge: 'hot', badgeLabel: 'Fan Fav', desc: 'Chilled, sweet lassi made fresh every morning. A glass of pure refreshment.', bg: '#FCE4EC' },
];

let cart = {};
let currentModalProduct = null;
let modalQty = 1;
let carouselIndex = 0;

// ========== PRELOADER ==========
window.addEventListener('load', function() {
  setTimeout(function() {
    var preloader = document.getElementById('preloader');
    if (preloader) preloader.classList.add('hidden');
  }, 1800);
  initCounters();
  initCarousel();
  initParticles();
  initTiltCards();
  initRippleButtons();
});

// ========== PRODUCT RENDERING ==========
function renderProducts(filter) {
  var grid = document.getElementById('productsGrid');
  var filtered = filter === 'all' ? products : products.filter(function(p) { return p.category === filter; });
  grid.innerHTML = filtered.map(function(p) {
    return '<div class="product-card" data-category="' + p.category + '" onclick="openProductModal(' + p.id + ')">' +
      (p.badge ? '<div class="product-badge ' + p.badge + '">' + p.badgeLabel + '</div>' : '') +
      '<div class="product-img" style="background:' + p.bg + '">' + p.emoji + '</div>' +
      '<div class="product-info">' +
        '<div class="product-category">' + p.category + '</div>' +
        '<div class="product-name">' + p.name + '</div>' +
        '<div class="product-desc">' + p.desc + '</div>' +
        '<div class="product-footer">' +
          '<div class="product-price">\u20B9' + p.price + ' <span>/ ' + p.unit + '</span></div>' +
          '<button class="btn-add" id="btn-' + p.id + '" onclick="event.stopPropagation(); addToCart(' + p.id + ')">+ Add</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }).join('');
}

function filterProducts(filter, btn) {
  document.querySelectorAll('.filter-btn').forEach(function(b) { b.classList.remove('active'); });
  btn.classList.add('active');
  renderProducts(filter);
}

// ========== CART ==========
function addToCart(id) {
  var p = products.find(function(x) { return x.id === id; });
  if (!cart[id]) cart[id] = Object.assign({}, p, { qty: 0 });
  cart[id].qty++;
  updateCartUI();
  showToast(p.emoji + ' ' + p.name + ' added to cart!');

  var btn = document.getElementById('btn-' + id);
  if (btn) {
    btn.textContent = '\u2713 Added';
    btn.classList.add('added');
    setTimeout(function() {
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
  var total = Object.values(cart).reduce(function(s, i) { return s + i.qty; }, 0);
  var countEl = document.getElementById('cartCount');
  countEl.textContent = total;
  total > 0 ? countEl.classList.add('visible') : countEl.classList.remove('visible');

  var itemsEl = document.getElementById('cartItems');
  var footerEl = document.getElementById('cartFooter');

  if (total === 0) {
    itemsEl.innerHTML = '<div class="cart-empty"><img src="https://cdn-icons-png.flaticon.com/512/3144/3144456.png" alt="empty" width="64" style="opacity:0.3;margin-bottom:1rem;" /><p>Your cart is empty.<br>Add some fresh products!</p></div>';
    footerEl.style.display = 'none';
    return;
  }

  footerEl.style.display = 'block';
  var grandTotal = 0;
  itemsEl.innerHTML = Object.values(cart).map(function(item) {
    grandTotal += item.price * item.qty;
    return '<div class="cart-item">' +
      '<div class="cart-item-emoji">' + item.emoji + '</div>' +
      '<div class="cart-item-info">' +
        '<div class="cart-item-name">' + item.name + '</div>' +
        '<div class="cart-item-price">\u20B9' + item.price + ' / ' + item.unit + '</div>' +
      '</div>' +
      '<div class="cart-item-qty">' +
        '<button class="qty-btn" onclick="changeQty(' + item.id + ', -1)">\u2212</button>' +
        '<span class="qty-num">' + item.qty + '</span>' +
        '<button class="qty-btn" onclick="changeQty(' + item.id + ', 1)">+</button>' +
      '</div>' +
    '</div>';
  }).join('');
  document.getElementById('cartTotal').textContent = '\u20B9' + grandTotal;
}

function toggleCart() {
  document.getElementById('cartSidebar').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

function checkout() {
  toggleCart();
  document.getElementById('order').scrollIntoView({ behavior: 'smooth' });
  var items = Object.values(cart).map(function(i) { return i.name + ' x' + i.qty; }).join(', ');
  document.getElementById('fmessage').value = 'Cart items: ' + items;
}

// ========== FORM SUBMISSION ==========
function submitOrder() {
  var name = document.getElementById('fname').value.trim();
  var phone = document.getElementById('fphone').value.trim();
  var address = document.getElementById('faddress').value.trim();
  var product = document.getElementById('fproduct').value;
  var valid = true;

  // Clear previous errors
  document.querySelectorAll('.form-group input, .form-group select').forEach(function(el) {
    el.classList.remove('error');
  });

  if (!name) { document.getElementById('fname').classList.add('error'); valid = false; }
  if (!phone) { document.getElementById('fphone').classList.add('error'); valid = false; }
  if (!address) { document.getElementById('faddress').classList.add('error'); valid = false; }
  if (!product) { document.getElementById('fproduct').classList.add('error'); valid = false; }

  if (!valid) {
    showToast('\u26A0\uFE0F Please fill in all required fields.');
    return;
  }

  document.getElementById('formSuccess').style.display = 'block';
  document.querySelector('.btn-order').disabled = true;
  document.querySelector('.btn-order').textContent = '\u2713 Order Placed!';
  showToast('\u{1F389} Order placed successfully!');
  cart = {};
  updateCartUI();
}

// ========== DARK MODE TOGGLE ==========
function toggleTheme() {
  var html = document.documentElement;
  var current = html.getAttribute('data-theme');
  var next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  showToast(next === 'dark' ? '\u{1F319} Dark mode enabled' : '\u2600\uFE0F Light mode enabled');
}

// Load saved theme
(function() {
  var saved = localStorage.getItem('theme');
  if (saved) document.documentElement.setAttribute('data-theme', saved);
})();

// ========== ANIMATED COUNTERS ==========
function initCounters() {
  var counters = document.querySelectorAll('[data-count]');
  var counterObserver = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(function(c) { counterObserver.observe(c); });
}

function animateCounter(el) {
  var target = parseInt(el.getAttribute('data-count'));
  var suffix = el.getAttribute('data-suffix') || '';
  var duration = 2000;
  var start = 0;
  var startTime = null;

  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    var progress = Math.min((timestamp - startTime) / duration, 1);
    var eased = 1 - Math.pow(1 - progress, 3);
    var current = Math.floor(eased * target);
    el.textContent = current + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  }
  requestAnimationFrame(step);
}

// ========== FAQ ACCORDION ==========
function toggleFaq(btn) {
  var item = btn.closest('.faq-item');
  var isActive = item.classList.contains('active');

  // Close all
  document.querySelectorAll('.faq-item').forEach(function(fi) {
    fi.classList.remove('active');
  });

  // Open clicked if not already active
  if (!isActive) {
    item.classList.add('active');
  }
}

// ========== TESTIMONIAL CAROUSEL ==========
function initCarousel() {
  var track = document.getElementById('carouselTrack');
  if (!track) return;
  var cards = track.querySelectorAll('.testimonial-card');
  var dotsContainer = document.getElementById('carouselDots');
  if (!dotsContainer) return;

  var cardsPerView = getCardsPerView();
  var totalDots = Math.max(1, cards.length - cardsPerView + 1);

  dotsContainer.innerHTML = '';
  for (var i = 0; i < totalDots; i++) {
    var dot = document.createElement('button');
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('data-index', i);
    dot.onclick = function() {
      carouselIndex = parseInt(this.getAttribute('data-index'));
      updateCarousel();
    };
    dotsContainer.appendChild(dot);
  }
  updateCarousel();
}

function getCardsPerView() {
  if (window.innerWidth >= 1024) return 3;
  if (window.innerWidth >= 768) return 2;
  return 1;
}

function moveCarousel(dir) {
  var track = document.getElementById('carouselTrack');
  if (!track) return;
  var cards = track.querySelectorAll('.testimonial-card');
  var cardsPerView = getCardsPerView();
  var maxIndex = Math.max(0, cards.length - cardsPerView);
  carouselIndex = Math.max(0, Math.min(carouselIndex + dir, maxIndex));
  updateCarousel();
}

function updateCarousel() {
  var track = document.getElementById('carouselTrack');
  if (!track) return;
  var cards = track.querySelectorAll('.testimonial-card');
  if (cards.length === 0) return;
  var cardWidth = 100 / getCardsPerView();
  track.style.transform = 'translateX(-' + (carouselIndex * cardWidth) + '%)';

  // Update dots
  document.querySelectorAll('.carousel-dot').forEach(function(dot, i) {
    dot.classList.toggle('active', i === carouselIndex);
  });
}

// Reinit carousel on resize
var resizeTimeout;
window.addEventListener('resize', function() {
  clearTimeout(resizeTimeout);
  resizeTimeout = setTimeout(function() {
    carouselIndex = 0;
    initCarousel();
  }, 250);
});

// ========== PRODUCT MODAL ==========
function openProductModal(id) {
  currentModalProduct = products.find(function(p) { return p.id === id; });
  if (!currentModalProduct) return;
  modalQty = 1;

  document.getElementById('modalImg').style.background = currentModalProduct.bg;
  document.getElementById('modalImg').textContent = currentModalProduct.emoji;
  document.getElementById('modalCategory').textContent = currentModalProduct.category;
  document.getElementById('modalName').textContent = currentModalProduct.name;
  document.getElementById('modalDesc').textContent = currentModalProduct.desc;
  document.getElementById('modalPrice').textContent = '\u20B9' + currentModalProduct.price + ' / ' + currentModalProduct.unit;
  document.getElementById('modalQtyNum').textContent = modalQty;

  document.getElementById('productModal').classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeProductModal() {
  document.getElementById('productModal').classList.remove('active');
  document.body.style.overflow = '';
  currentModalProduct = null;
}

function closeModal(event) {
  if (event.target === document.getElementById('productModal')) {
    closeProductModal();
  }
}

function modalChangeQty(delta) {
  modalQty = Math.max(1, modalQty + delta);
  document.getElementById('modalQtyNum').textContent = modalQty;
}

function modalAddToCart() {
  if (!currentModalProduct) return;
  var id = currentModalProduct.id;
  if (!cart[id]) cart[id] = Object.assign({}, currentModalProduct, { qty: 0 });
  cart[id].qty += modalQty;
  updateCartUI();
  showToast(currentModalProduct.emoji + ' ' + currentModalProduct.name + ' x' + modalQty + ' added!');
  closeProductModal();
}

// ========== TOAST NOTIFICATIONS ==========
function showToast(message) {
  var container = document.getElementById('toastContainer');
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = '<span class="toast-msg">' + message + '</span>';
  container.appendChild(toast);

  setTimeout(function() {
    toast.classList.add('removing');
    setTimeout(function() {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 300);
  }, 3000);
}

// ========== BACK TO TOP ==========
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========== TILT CARD EFFECT ==========
function initTiltCards() {
  document.querySelectorAll('.tilt-card').forEach(function(card) {
    card.addEventListener('mousemove', function(e) {
      var rect = card.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;
      var centerX = rect.width / 2;
      var centerY = rect.height / 2;
      var rotateX = (y - centerY) / centerY * -8;
      var rotateY = (x - centerX) / centerX * 8;
      card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) scale3d(1.02, 1.02, 1.02)';
    });
    card.addEventListener('mouseleave', function() {
      card.style.transform = '';
    });
  });
}

// ========== RIPPLE BUTTON EFFECT ==========
function initRippleButtons() {
  document.querySelectorAll('.ripple-btn').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      var rect = btn.getBoundingClientRect();
      var ripple = document.createElement('span');
      ripple.className = 'ripple';
      var size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
      ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
      btn.appendChild(ripple);
      setTimeout(function() {
        if (ripple.parentNode) ripple.parentNode.removeChild(ripple);
      }, 600);
    });
  });
}

// ========== PARTICLE EFFECTS ==========
function initParticles() {
  var container = document.getElementById('heroParticles');
  if (!container) return;
  for (var i = 0; i < 15; i++) {
    var particle = document.createElement('div');
    particle.className = 'hero-particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.animationDelay = (Math.random() * 5) + 's';
    particle.style.animationDuration = (4 + Math.random() * 4) + 's';
    var size = 3 + Math.random() * 6;
    particle.style.width = size + 'px';
    particle.style.height = size + 'px';
    particle.style.opacity = 0.1 + Math.random() * 0.3;
    container.appendChild(particle);
  }
}

// ========== MOBILE MENU ==========
function toggleMenu() {
  var links = document.querySelector('.nav-links');
  var isOpen = links.style.display === 'flex';
  links.style.cssText = isOpen
    ? ''
    : 'display:flex; flex-direction:column; position:absolute; top:70px; left:0; right:0; background:var(--cream); padding:1.5rem 5%; box-shadow:0 10px 30px rgba(0,0,0,0.1); z-index:800; gap:1.2rem;';
}

// ========== SCROLL EVENTS ==========
window.addEventListener('scroll', function() {
  // Navbar shadow
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);

  // Back to top visibility
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.classList.toggle('visible', window.scrollY > 500);
  }
});

// ========== INTERSECTION OBSERVER FOR REVEAL ==========
var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(e) {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.1 });

document.querySelectorAll('.reveal').forEach(function(el) { observer.observe(el); });

// ========== KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', function(e) {
  // ESC to close modal
  if (e.key === 'Escape') {
    closeProductModal();
    var cartSidebar = document.getElementById('cartSidebar');
    if (cartSidebar && cartSidebar.classList.contains('open')) {
      toggleCart();
    }
  }
});

// ========== INIT ==========
renderProducts('all');
