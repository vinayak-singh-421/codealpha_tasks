const API='/api';
async function api(path,options={}){const res=await fetch(API+path,{credentials:'same-origin',headers:{'Content-Type':'application/json',...(options.headers||{})},...options});let data={};try{data=await res.json()}catch{}if(!res.ok)throw new Error(data.message||'Request failed');return data}
function money(n){return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n||0))}
function escapeHtml(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toast(message,error=false){const el=document.getElementById('toast');if(!el)return;el.textContent=message;el.className='notice'+(error?' error':'');el.classList.remove('hidden');setTimeout(()=>el.classList.add('hidden'),3500)}
async function refreshCartCount(){
  const cartLink=[...document.querySelectorAll('a[href]')].find(a=>/^(\.\.\/)?cart\.html$/.test(a.getAttribute('href')||''));
  if(!cartLink)return;
  let badge=cartLink.querySelector('.cart-count');
  try{
    const {user}=await api('/auth/me');
    if(!user){if(badge)badge.remove();return;}
    const {data}=await api('/cart');
    const count=data.reduce((sum,item)=>sum+Number(item.quantity||0),0);
    if(!badge){badge=document.createElement('span');badge.className='cart-count';cartLink.appendChild(badge);}
    badge.textContent=String(count);badge.setAttribute('aria-label',`${count} items in cart`);
  }catch{}
}
async function refreshNav(){const el=document.getElementById('nav-user');if(!el)return;try{const {user}=await api('/auth/me');el.innerHTML=user?`<a href="${document.body.dataset.admin ? '../profile.html' : 'profile.html'}">Hi, ${escapeHtml(user.name.split(' ')[0])}</a> <a href="#" id="logout">Logout</a>`:`<a href="${document.body.dataset.admin ? '../login.html' : 'login.html'}">Login</a> <a class="btn" href="${document.body.dataset.admin ? '../register.html' : 'register.html'}">Sign up</a>`;document.getElementById('logout')?.addEventListener('click',async e=>{e.preventDefault();await api('/auth/logout',{method:'POST'});location.href=document.body.dataset.admin?'../index.html':'index.html'});}catch{}}
function productCard(p){return `<article class="product-card"><a href="product-details.html?id=${p.id}"><img src="${escapeHtml(p.image_url||'https://placehold.co/600x450?text=Product')}" alt="${escapeHtml(p.name)}" loading="lazy"></a><div class="product-info"><div class="muted">${escapeHtml(p.category||'')}</div><h3><a href="product-details.html?id=${p.id}">${escapeHtml(p.name)}</a></h3><div class="price">${money(p.price)}</div><div class="muted">${p.stock>0?`${p.stock} in stock`:'Out of stock'}</div><button ${p.stock<1?'disabled':''} onclick="addToCart(${p.id})">Add to cart</button></div></article>`}
async function addToCart(id){try{await api('/cart',{method:'POST',body:JSON.stringify({productId:id,quantity:1})});toast('Product added to your cart.');refreshCartCount()}catch(e){if(e.message.includes('sign in'))location.href='login.html';else toast(e.message,true)}}
document.addEventListener('DOMContentLoaded',()=>{refreshNav();refreshCartCount();});
