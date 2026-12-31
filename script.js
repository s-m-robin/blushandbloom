const WHATSAPP = '8801723920400';
// ছবি দিতে: img:'images/lipstick.jpg'
const P = [
 {id:1,c:'beauty',n:'Matte lipstick',p:550,d:'A sample description. Add shade, size and ingredients.',img:'images/lipstick.jpg'},
 {id:2,c:'jewellery',n:'Gold-tone bangles',p:1850,d:'A sample description. Add material and size.',img:'images/bangles.jpg'},
 {id:3,c:'women',n:'Handbag',p:2500,d:'A sample description. Add material and measurements.',img:'images/handbag.jpg'},
 {id:4,c:'beauty',n:'Face cream',p:850,d:'A sample description. Add skin type and ingredients.',img:'images/cream.jpg'},
 {id:5,c:'jewellery',n:'Earring set',p:650,d:'A sample description. Add material and care tips.',img:'images/earring.jpg'},
 {id:6,c:'women',n:'Clutch purse',p:2000,d:'A sample description. Add colour and size.',img:'images/clutch.jpg'}
];
const app = document.getElementById('app');
const tk = n => '৳' + n.toLocaleString('en-US');
let cart = {};
try { cart = JSON.parse(localStorage.getItem('cart')) || {}; } catch (e) {}
const lines = () => P.filter(x => cart[x.id]).map(x => ({...x, q: cart[x.id]}));
function save() {
  try { localStorage.setItem('cart', JSON.stringify(cart)); } catch (e) {}
  document.getElementById('count').textContent = lines().reduce((s, x) => s + x.q, 0);
}
const art = x => `<a class="art ${x.c}" href="#product-${x.id}" aria-label="${x.n}">${x.img ? `<img src="${x.img}" alt="">` : '<i></i>'}</a>`;
const cards = list => `<div class="grid">${list.map(x => `<article>${art(x)}<h3>${x.n}</h3><p><b>${tk(x.p)}</b></p><button data-add="${x.id}">Add to cart</button></article>`).join('')}</div>`;

const pages = {
  home: () => `<div class="hero"><h1>Shine your own way.</h1><p>Beauty, jewellery and everyday favourites for women.</p><a class="btn solid" href="#shop">Shop now</a></div>
    <section><h2>Shop by category</h2><div class="row"><a class="btn" href="#shop-beauty">Beauty</a><a class="btn" href="#shop-jewellery">Jewellery</a><a class="btn" href="#shop-women">Women’s items</a></div></section>
    <section><h2>Most loved</h2>${cards(P.slice(0, 4))}</section>`,
  shop: cat => `<section><h2>Shop</h2><div class="row" style="margin-bottom:16px"><a class="btn" href="#shop">All</a><a class="btn" href="#shop-beauty">Beauty</a><a class="btn" href="#shop-jewellery">Jewellery</a><a class="btn" href="#shop-women">Women’s items</a><input id="q" type="search" placeholder="Search products" aria-label="Search products"></div>
    <div id="list">${cards(P.filter(x => !cat || x.c === cat))}</div></section>`,
  product: id => { const x = P.find(y => y.id == id); return x ? `<section class="grid">${art(x)}<div><h2>${x.n}</h2><p><b>${tk(x.p)}</b></p><p>${x.d}</p><p><button class="solid" data-add="${x.id}">Add to cart</button></p></div></section>` : pages.shop(); },
  cart: () => {
    const l = lines();
    if (!l.length) return `<section><h2>Your cart is empty</h2><a class="btn solid" href="#shop">Browse products</a></section>`;
    return `<section><h2>Your cart</h2>${l.map(x => `<div class="line"><span>${x.n}</span><span class="row"><button data-dec="${x.id}" aria-label="Remove one">−</button>${x.q}<button data-add="${x.id}" aria-label="Add one">+</button><b>${tk(x.p * x.q)}</b></span></div>`).join('')}
    <form class="form" id="order"><h2>Delivery details</h2><input name="name" required placeholder="Your name" aria-label="Your name"><input name="phone" required type="tel" pattern="01[0-9]{9}" placeholder="01XXXXXXXXX" aria-label="Phone"><textarea name="address" required placeholder="Full address" aria-label="Address"></textarea>
    <select name="area" aria-label="Delivery area"><option value="70">Inside Dhaka (৳70)</option><option value="130">Outside Dhaka (৳130)</option></select><p id="total"></p><p>Payment: cash on delivery</p><button class="solid">Prepare order</button></form><div id="out"></div></section>`;
  },
  about: () => `<section><h2>About us</h2><p>Write your story here: who you are, what you sell and why customers can trust you.</p></section>`,
  contact: () => `<section><h2>Contact</h2><p>Add your phone number, Facebook page and address here.</p></section>`
};

const sum = () => lines().reduce((s, x) => s + x.p * x.q, 0);
const fee = () => { const a = document.querySelector('[name=area]'); return sum() > 3000 ? 0 : Number(a.value); };
function total() {
  const el = document.getElementById('total');
  if (el) el.innerHTML = `Delivery ${tk(fee())}<br><b>Total ${tk(sum() + fee())}</b>`;
}
function render() {
  const [page, arg] = location.hash.slice(1).split('-');
  app.innerHTML = (pages[page] || pages.home)(arg);
  total(); save();
}
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
app.addEventListener('click', e => {
  const { add, dec } = e.target.dataset;
  if (add) cart[add] = (cart[add] || 0) + 1;
  else if (dec) { if (--cart[dec] < 1) delete cart[dec]; }
  else return;
  save();
  if (location.hash === '#cart') render(); else e.target.textContent = 'Added';
});
app.addEventListener('input', e => {
  if (e.target.id === 'q') document.getElementById('list').innerHTML = cards(P.filter(x => x.n.toLowerCase().includes(e.target.value.toLowerCase())));
});
app.addEventListener('change', total);
app.addEventListener('submit', e => {
  e.preventDefault();
  const f = new FormData(e.target);
  const text = `New order\n${lines().map(x => `${x.n} x ${x.q} = ${tk(x.p * x.q)}`).join('\n')}\nDelivery: ${tk(fee())}\nTotal: ${tk(sum() + fee())}\nName: ${f.get('name')}\nPhone: ${f.get('phone')}\nAddress: ${f.get('address')}`;
  const out = document.getElementById('out');
  out.innerHTML = WHATSAPP
    ? `<p><a class="btn solid" target="_blank" rel="noopener" href="https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}">Send order on WhatsApp</a></p>`
    : `<p>Demo: no WhatsApp number is set, so this order has not been sent.</p><pre style="white-space:pre-wrap"></pre>`;
  const pre = out.querySelector('pre');
  if (pre) pre.textContent = text;
});
render();
