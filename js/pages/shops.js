// ── SHOPS PAGE
export async function renderShops(container) {
  const sb = window.APP.supabase;
  const [{ data: shops }, { data: employees }] = await Promise.all([
    sb.from('shops').select('*').order('name'),
    sb.from('employees').select('shop_id,status')
  ]);

  const empByShop = {};
  (employees || []).forEach(e => {
    if (!empByShop[e.shop_id]) empByShop[e.shop_id] = 0;
    if (e.status === 'Active') empByShop[e.shop_id]++;
  });

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div class="section-title">Shop Management</div>
    <button class="btn btn-primary" onclick="openAddShopModal()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Add Shop
    </button>
  </div>

  <div class="employee-grid" id="shops-grid">
    ${(shops || []).map(s => shopCard(s, empByShop[s.id] || 0)).join('')}
    ${!shops?.length ? `<div class="card" style="grid-column:1/-1"><div class="empty-state" style="padding:48px">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
      <h3>No shops yet</h3><p>Add your first shop to get started</p>
    </div></div>` : ''}
  </div>
</div>`;
}

function shopCard(s, empCount) {
  return `
  <div class="emp-card">
    <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:12px">
      <div style="display:flex;align-items:center;gap:10px">
        <div style="width:40px;height:40px;border-radius:10px;background:var(--accent-glow);border:1px solid rgba(59,130,246,0.2);display:flex;align-items:center;justify-content:center">
          <svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2" width="18" height="18"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>
        </div>
        <div><div class="emp-name">${s.name}</div><div class="emp-role">${s.location || 'No location'}</div></div>
      </div>
      <div style="display:flex;gap:4px">
        <button class="btn btn-ghost btn-sm btn-icon" onclick="openEditShopModal('${s.id}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
        </button>
        <button class="btn btn-danger btn-sm btn-icon" onclick="deleteShop('${s.id}','${s.name}')">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>
        </button>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      <div style="background:var(--bg-secondary);border-radius:8px;padding:10px;border:1px solid var(--border)">
        <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">Active Staff</div>
        <div style="font-size:1.2rem;font-weight:700;color:var(--text-primary);margin-top:2px">${empCount}</div>
      </div>
      <div style="background:var(--bg-secondary);border-radius:8px;padding:10px;border:1px solid var(--border)">
        <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.5px">Manager</div>
        <div style="font-size:0.78rem;font-weight:600;color:var(--text-primary);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.manager_name || '—'}</div>
      </div>
    </div>
  </div>`;
}

function shopFormHTML(s = {}) {
  return `
    <div class="form-group"><label class="form-label">Shop Name *</label><input class="form-control" id="sf-name" value="${s.name||''}" placeholder="JAX Main Branch" required/></div>
    <div class="form-group"><label class="form-label">Location</label><input class="form-control" id="sf-loc" value="${s.location||''}" placeholder="Quezon City"/></div>
    <div class="form-group"><label class="form-label">Manager Name</label><input class="form-control" id="sf-mgr" value="${s.manager_name||''}" placeholder="Ricardo Santos"/></div>`;
}

window.openAddShopModal = function() {
  window.openModal(`
    <div class="modal">
      <div class="modal-header"><span class="modal-title">Add Shop</span><button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
      <div class="modal-body">${shopFormHTML()}</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveShop(null)">Add Shop</button>
      </div>
    </div>`);
};

window.openEditShopModal = function(id) {
  const s = window.APP.shops.find(x => x.id === id);
  if (!s) return;
  window.openModal(`
    <div class="modal">
      <div class="modal-header"><span class="modal-title">Edit Shop</span><button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button></div>
      <div class="modal-body">${shopFormHTML(s)}</div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveShop('${id}')">Save Changes</button>
      </div>
    </div>`);
};

window.saveShop = async function(id) {
  const payload = {
    name: document.getElementById('sf-name').value.trim(),
    location: document.getElementById('sf-loc').value.trim() || null,
    manager_name: document.getElementById('sf-mgr').value.trim() || null
  };
  if (!payload.name) { window.showToast('Shop name is required', 'error'); return; }
  try {
    const sb = window.APP.supabase;
    if (id) await sb.from('shops').update(payload).eq('id', id);
    else await sb.from('shops').insert([payload]);
    window.showToast(id ? 'Shop updated' : 'Shop added', 'success');
    window.closeModal();
    navigate('shops');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.deleteShop = async function(id, name) {
  if (!confirm(`Delete shop "${name}"? Employees in this shop will be unassigned.`)) return;
  try {
    await window.APP.supabase.from('shops').delete().eq('id', id);
    window.showToast('Shop deleted', 'success');
    navigate('shops');
  } catch(e) { window.showToast(e.message, 'error'); }
};
