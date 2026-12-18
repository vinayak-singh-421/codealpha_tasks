async function adminLoad() {
  const page = document.body.dataset.admin;
  if (!page) return;
  const host = document.getElementById('admin-content');
  try {
    if (page === 'dashboard') {
      const { data: d } = await api('/admin/dashboard');
      host.innerHTML = `<div class="stats">${[['Products', d.products], ['Customers', d.customers], ['Orders', d.orders], ['Sales', money(d.sales)]].map(x => `<div class="stat"><span class="muted">${x[0]}</span><strong>${x[1]}</strong></div>`).join('')}</div><h2>Recent orders</h2>${table(d.recent, ['order_number', 'customer_name', 'total', 'status'])}<h2>Low stock</h2>${table(d.lowStock, ['name', 'stock'])}`;
    } else if (page === 'products') {
      const { data } = await api('/admin/products');
      host.innerHTML = `<div class="admin-actions"><a class="btn" href="add-product.html">Add product</a></div><div class="table-wrap"><table><thead><tr><th>ID</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>${data.map(p => `<tr><td>${p.id}</td><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.category)}</td><td>${money(p.price)}</td><td>${p.stock}</td><td><button class="btn-light" onclick="editProduct(${p.id})">Edit</button> <button class="btn-light" onclick="deleteProduct(${p.id})">Delete</button></td></tr>`).join('') || '<tr><td colspan="6">No products yet.</td></tr>'}</tbody></table></div>`;
    } else if (page === 'orders') {
      const { data } = await api('/admin/orders');
      host.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Phone</th><th>Total</th><th>Status</th><th>Update</th><th>Details</th></tr></thead><tbody>${data.map(o => `<tr><td>${escapeHtml(o.order_number)}</td><td>${escapeHtml(o.customer_name)}</td><td>${escapeHtml(o.phone)}</td><td>${money(o.total)}</td><td>${escapeHtml(o.status)}</td><td><select id="status-${o.id}">${['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'].map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select> <button onclick="updateOrderStatus(${o.id})">Save</button></td><td><button class="btn-light" onclick="viewAdminOrder(${o.id})">View</button></td></tr>`).join('') || '<tr><td colspan="7">No orders yet.</td></tr>'}</tbody></table></div>`;
    } else if (page === 'users') {
      const { data } = await api('/admin/users');
      host.innerHTML = `<div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th><th>Account control</th></tr></thead><tbody>${data.map(u => `<tr><td>${escapeHtml(u.name)}</td><td>${escapeHtml(u.email)}</td><td>${escapeHtml(u.phone || '')}</td><td>${u.is_active ? 'Active' : 'Inactive'}</td><td><button class="btn-light" onclick="setCustomerStatus(${u.id},${!u.is_active})">${u.is_active ? 'Deactivate' : 'Activate'}</button></td></tr>`).join('') || '<tr><td colspan="5">No customers found.</td></tr>'}</tbody></table></div>`;
    } else if (page === 'categories') {
      const { data } = await api('/admin/categories');
      host.innerHTML = `<form id="category-form" class="admin-form"><h2>Add category</h2><div class="field"><label>Category name</label><input name="name" required maxlength="80"></div><button>Add category</button></form><div class="table-wrap"><table><thead><tr><th>Name</th><th>Slug</th><th>Actions</th></tr></thead><tbody>${data.map(c => `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.slug)}</td><td><button class="btn-light" onclick="editCategory(${c.id},'${escapeHtml(c.name).replace(/'/g, '&#39;')}')">Edit</button> <button class="btn-light" onclick="deleteCategory(${c.id})">Delete</button></td></tr>`).join('') || '<tr><td colspan="3">No categories.</td></tr>'}</tbody></table></div>`;
      document.getElementById('category-form').addEventListener('submit', async e => {
        e.preventDefault();
        try { await api('/admin/categories', { method: 'POST', body: JSON.stringify({ name: e.target.elements.name.value }) }); toast('Category added.'); adminLoad(); }
        catch (err) { toast(err.message, true); }
      });
    }
  } catch (e) {
    host.innerHTML = `<div class="notice error">${escapeHtml(e.message)}. Sign in with an admin account.</div>`;
  }
}

function table(rows, cols) {
  return `<div class="table-wrap"><table><thead><tr>${cols.map(c => `<th>${c.replace('_', ' ')}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${escapeHtml(r[c] ?? '')}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${cols.length}">No records found.</td></tr>`}</tbody></table></div>`;
}

async function editProduct(id) {
  try {
    const { data: p } = await api('/products/' + id);
    const name = prompt('Product name:', p.name); if (name === null) return;
    const description = prompt('Description:', p.description); if (description === null) return;
    const price = prompt('Price (INR):', p.price); if (price === null) return;
    const stock = prompt('Stock quantity:', p.stock); if (stock === null) return;
    const categoryId = prompt('Category ID (see categories page):', p.category_id); if (categoryId === null) return;
    await api('/admin/products/' + id, { method: 'PUT', body: JSON.stringify({ name, description, price: Number(price), stock: Number(stock), categoryId: Number(categoryId), imageUrl: p.image_url, featured: !!p.featured }) });
    toast('Product updated.'); adminLoad();
  } catch (e) { toast(e.message, true); }
}

async function deleteProduct(id) {
  if (!confirm('Delete this product? Products already present in order history cannot be deleted.')) return;
  try { await api('/admin/products/' + id, { method: 'DELETE' }); toast('Product deleted.'); adminLoad(); }
  catch (e) { toast(e.message, true); }
}

async function setCustomerStatus(id, isActive) {
  const action = isActive ? 'activate' : 'deactivate';
  if (!confirm(`Are you sure you want to ${action} this customer account?`)) return;
  try { await api('/admin/users/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ isActive }) }); toast(`Customer account ${action}d.`); adminLoad(); }
  catch (e) { toast(e.message, true); }
}

async function viewAdminOrder(id) {
  try {
    const { data: o } = await api('/admin/orders/' + id);
    const lines = o.items.map(i => `${i.product_name} × ${i.quantity} — ${money(i.unit_price * i.quantity)}`).join('\n');
    alert(`Order: ${o.order_number}\nCustomer: ${o.customer_name}\nPhone: ${o.phone}\nAddress: ${o.address}, ${o.city}, ${o.state} - ${o.pincode}\nStatus: ${o.status}\n\nItems:\n${lines}\n\nTotal: ${money(o.total)}`);
  } catch (e) { toast(e.message, true); }
}

async function updateOrderStatus(id) {
  try { await api('/admin/orders/' + id + '/status', { method: 'PATCH', body: JSON.stringify({ status: document.getElementById('status-' + id).value }) }); toast('Order status updated.'); adminLoad(); }
  catch (e) { toast(e.message, true); }
}

async function editCategory(id, oldName) {
  const name = prompt('Category name:', oldName); if (name === null) return;
  try { await api('/admin/categories/' + id, { method: 'PUT', body: JSON.stringify({ name }) }); toast('Category updated.'); adminLoad(); }
  catch (e) { toast(e.message, true); }
}

async function deleteCategory(id) {
  if (!confirm('Delete this category? It cannot be deleted while products use it.')) return;
  try { await api('/admin/categories/' + id, { method: 'DELETE' }); toast('Category deleted.'); adminLoad(); }
  catch (e) { toast(e.message, true); }
}

document.addEventListener('DOMContentLoaded', () => {
  adminLoad();
  const form = document.getElementById('product-form');
  if (!form) return;
  (async () => {
    try { const { data } = await api('/admin/categories'); form.elements.categoryId.innerHTML = data.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join(''); }
    catch (e) { toast(e.message, true); }
  })();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const f = new FormData(form);
    const payload = Object.fromEntries(f.entries());
    payload.price = Number(payload.price); payload.stock = Number(payload.stock);
    payload.categoryId = Number(payload.categoryId); payload.featured = f.has('featured');
    try { await api('/admin/products', { method: 'POST', body: JSON.stringify(payload) }); toast('Product created.'); form.reset(); }
    catch (err) { toast(err.message, true); }
  });
});
