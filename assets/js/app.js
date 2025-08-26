
// Simple store demo for local testing
(function() {
  const TAX_RATE = 0.13; // Ontario HST (demo)
  const PRODUCTS = [
    { id: "cc", name: "Chocolate Chip", price: 3.50, category: "Classic", img: "assets/img/cookie_choc_chip.svg", desc: "Crisp edges, chewy center, rich chocolate chips." },
    { id: "or", name: "Oatmeal Raisin", price: 3.25, category: "Classic", img: "assets/img/cookie_oatmeal_raisin.svg", desc: "Hearty oats with plump raisins and warm spices." },
    { id: "pb", name: "Peanut Butter", price: 3.25, category: "Classic", img: "assets/img/cookie_peanut_butter.svg", desc: "Nutty, soft, with our signature fork marks." },
    { id: "ma", name: "Matcha Green Tea", price: 3.75, category: "Seasonal", img: "assets/img/cookie_matcha.svg", desc: "Earthy, vibrant matcha in a buttery cookie." },
    { id: "ss", name: "Sugar Sprinkle", price: 3.00, category: "Classic", img: "assets/img/cookie_sugar_sprinkle.svg", desc: "A festival of colorful sprinkles—kids' favorite!" },
    { id: "ab", name: "Assorted Gift Box (12)", price: 24.00, category: "Gluten-free", img: "assets/img/cookie_assorted_box.svg", desc: "A dozen of our best—all wrapped up (GF option in demo)." }
  ];

  function $(sel, el=document){ return el.querySelector(sel); }
  function $all(sel, el=document){ return Array.from(el.querySelectorAll(sel)); }
  function format(v){ return v.toLocaleString(undefined, { style: "currency", currency: "CAD" }); }

  function getCart(){
    try { return JSON.parse(localStorage.getItem("jjc_cart") || "{}"); } catch { return {}; }
  }
  function saveCart(cart){ localStorage.setItem("jjc_cart", JSON.stringify(cart)); }
  function cartCount(){
    const cart = getCart();
    return Object.values(cart).reduce((a, b) => a + b, 0);
  }
  function addToCart(id, qty=1){
    const cart = getCart();
    cart[id] = (cart[id] || 0) + qty;
    if (cart[id] < 1) delete cart[id];
    saveCart(cart);
    updateNavCount();
  }
  function setQty(id, qty){
    const cart = getCart();
    if (qty <= 0) delete cart[id]; else cart[id] = qty;
    saveCart(cart);
    updateNavCount();
  }
  function removeFromCart(id){
    const cart = getCart();
    delete cart[id];
    saveCart(cart);
    updateNavCount();
  }
  function updateNavCount(){
    const el = document.getElementById("nav-cart-count");
    if (el) el.textContent = cartCount();
  }
  function year(){ const y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear(); }

  // Render helpers
  function productCard(p){
    const el = document.createElement("div");
    el.className = "card";
    el.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <div class="pad">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <strong>${p.name}</strong>
          <span class="badge">${p.category}</span>
        </div>
        <div class="price">${format(p.price)}</div>
        <p style="margin:0;">${p.desc}</p>
        <div class="actions" style="margin-top:8px;">
          <button class="btn" data-add="${p.id}">Add to Cart</button>
          <button class="btn secondary" data-details="${p.id}">Details</button>
        </div>
      </div>
    `;
    el.querySelector('[data-add]').addEventListener('click', () => addToCart(p.id, 1));
    el.querySelector('[data-details]').addEventListener('click', () => showDetails(p));
    return el;
  }

  function showDetails(p){
    const win = window.open("", "_blank");
    win.document.write(`<!doctype html><title>${p.name} — Details</title>
      <meta charset="utf-8">
      <link rel="icon" type="image/svg+xml" href="assets/img/logo.svg">
      <link rel="stylesheet" href="assets/css/styles.css">
      <body style="padding:20px;font-family:system-ui;">
        <a class="link" href="javascript:window.close()">Close</a>
        <h1>${p.name}</h1>
        <img src="${p.img}" alt="${p.name}" style="max-width:500px;border:1px solid #e7dfd7;border-radius:16px;">
        <p>${p.desc}</p>
        <div class="price">${format(p.price)}</div>
        <p><button onclick="opener.postMessage({add:'${p.id}'}, '*')" class="btn">Add to Cart</button></p>
      </body>`);
  }

  // Listen for add to cart from detail windows
  window.addEventListener("message", (e) => {
    if (e.data && e.data.add) {
      addToCart(e.data.add, 1);
      alert("Added to cart!");
    }
  });

  // Page initializers
  function initIndex(){
    const grid = document.getElementById("featured-grid");
    if (!grid) return;
    PRODUCTS.slice(0,3).forEach(p => grid.appendChild(productCard(p)));
  }

  function initProducts(){
    const grid = document.getElementById("products-grid");
    if (!grid) return;
    const search = document.getElementById("search");
    const category = document.getElementById("category");
    const sort = document.getElementById("sort");

    function apply(){
      let items = [...PRODUCTS];
      const q = (search.value || "").trim().toLowerCase();
      const c = (category.value || "").trim();
      if (q) items = items.filter(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
      if (c) items = items.filter(p => p.category === c);
      switch (sort.value) {
        case "name-asc": items.sort((a,b)=>a.name.localeCompare(b.name)); break;
        case "name-desc": items.sort((a,b)=>b.name.localeCompare(a.name)); break;
        case "price-asc": items.sort((a,b)=>a.price-b.price); break;
        case "price-desc": items.sort((a,b)=>b.price-a.price); break;
      }
      grid.innerHTML = "";
      items.forEach(p => grid.appendChild(productCard(p)));
    }

    [search, category, sort].forEach(el => el && el.addEventListener("input", apply));
    apply();
  }

  function initCart(){
    const table = document.getElementById("cart-table");
    const tbody = document.getElementById("cart-body");
    const empty = document.getElementById("cart-empty");
    const actions = document.getElementById("cart-actions");
    if (!table || !tbody) return;

    const cart = getCart();
    const entries = Object.entries(cart);
    if (entries.length === 0){
      empty.style.display = "";
      table.style.display = "none";
      actions.style.display = "none";
      return;
    }
    empty.style.display = "none";
    table.style.display = "";
    actions.style.display = "";

    function row(p, qty){
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td style="display:flex;gap:8px;align-items:center;">
          <img src="${p.img}" alt="${p.name}" style="width:64px;height:48px;object-fit:cover;border-radius:8px;border:1px solid #e7dfd7;">
          <div>
            <div><strong>${p.name}</strong></div>
            <div class="small">${p.category}</div>
          </div>
        </td>
        <td>${format(p.price)}</td>
        <td>
          <div class="qty">
            <button data-dec="${p.id}" aria-label="decrease">−</button>
            <input type="number" min="0" step="1" value="${qty}" data-qty="${p.id}">
            <button data-inc="${p.id}" aria-label="increase">+</button>
          </div>
        </td>
        <td data-sub="${p.id}">${format(p.price * qty)}</td>
        <td><button class="link" data-remove="${p.id}">Remove</button></td>
      `;
      return tr;
    }

    function recalc(){
      const cart = getCart();
      let sub = 0;
      for (const [id, qty] of Object.entries(cart)){
        const p = PRODUCTS.find(x=>x.id===id);
        const cell = document.querySelector(`[data-sub="${id}"]`);
        if (p && cell) cell.textContent = format(p.price * qty);
        if (p) sub += p.price * qty;
      }
      const tax = sub * TAX_RATE;
      const total = sub + tax;
      document.getElementById("cart-subtotal").textContent = format(sub);
      document.getElementById("cart-tax").textContent = format(tax);
      document.getElementById("cart-total").textContent = format(total);
    }

    // Fill rows
    tbody.innerHTML = "";
    for (const [id, qty] of entries){
      const p = PRODUCTS.find(x=>x.id===id);
      if (!p) continue;
      tbody.appendChild(row(p, qty));
    }

    // Wire controls
    tbody.addEventListener("click", (e)=>{
      const t = e.target;
      if (t.dataset.remove){
        removeFromCart(t.dataset.remove);
        t.closest("tr").remove();
        if (Object.keys(getCart()).length === 0) location.reload();
        else recalc();
      } else if (t.dataset.dec){
        const id = t.dataset.dec;
        const input = document.querySelector(`input[data-qty="${id}"]`);
        const v = Math.max(0, parseInt(input.value||"0",10) - 1);
        input.value = v;
        setQty(id, v);
        recalc();
      } else if (t.dataset.inc){
        const id = t.dataset.inc;
        const input = document.querySelector(`input[data-qty="${id}"]`);
        const v = Math.max(0, parseInt(input.value||"0",10) + 1);
        input.value = v;
        setQty(id, v);
        recalc();
      }
    });

    tbody.addEventListener("input", (e)=>{
      const t = e.target;
      if (t.matches('input[type="number"][data-qty]')){
        const id = t.dataset.qty;
        const v = Math.max(0, parseInt(t.value||"0",10));
        t.value = v;
        setQty(id, v);
        recalc();
      }
    });

    recalc();
  }

  function initCheckout(){
    const form = document.getElementById("checkout-form");
    const empty = document.getElementById("checkout-empty");
    const cart = getCart();
    if (Object.keys(cart).length === 0){
      empty.style.display = "";
      form.style.display = "none";
      return;
    }
    form.addEventListener("submit", (e)=>{
      e.preventDefault();
      // Faux validation
      const required = ["name","email","addr","city","postal"];
      for (const id of required) {
        const el = document.getElementById(id);
        if (!el.value.trim()) { alert("Please fill all fields."); el.focus(); return; }
      }
      // Generate confirmation, clear cart, redirect
      const conf = "JJC-"+Math.random().toString(36).slice(2,8).toUpperCase();
      localStorage.setItem("jjc_conf", conf);
      localStorage.removeItem("jjc_cart");
      location.href = "thankyou.html";
    });
  }

  function initThankyou(){
    const el = document.getElementById("conf");
    if (el){
      const conf = localStorage.getItem("jjc_conf") || "JJC-DEMO";
      el.textContent = "Confirmation: " + conf;
    }
  }

  // Boot per page
  document.addEventListener("DOMContentLoaded", () => {
    updateNavCount(); year();
    const page = document.body.getAttribute("data-page");
    switch(page){
      case "index": initIndex(); break;
      case "products": initProducts(); break;
      case "cart": initCart(); break;
      case "checkout": initCheckout(); break;
      case "thankyou": initThankyou(); break;
    }
  });
})();
