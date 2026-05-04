// ── USER MANAGEMENT PAGE (Super Admin only)
export async function renderUserManagement(container) {
  if (!window.isSuperAdmin()) {
    container.innerHTML = `<div class="alert-banner alert-error" style="margin:24px"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>Access denied. This page is for Super Admins only.</span></div>`;
    return;
  }

  const sb = window.APP.supabase;
  const [{ data: roles }, { data: shops }] = await Promise.all([
    sb.from('user_roles').select('*, auth_users:user_id(email)').order('created_at'),
    sb.from('shops').select('id, name').order('name')
  ]);

  // Get all auth users via admin API (only available server-side — show assigned roles instead)
  const assigned = roles || [];

  container.innerHTML = `
<div class="page-view">
  <div class="section-header">
    <div>
      <div class="section-title">User Management</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-top:2px">Assign roles to HR system users</div>
    </div>
    <button class="btn btn-primary" onclick="openAssignRoleModal()">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Assign Role
    </button>
  </div>

  <div class="alert-banner alert-info" style="margin-bottom:16px">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
    <div>
      <strong>Role Guide:</strong><br/>
      <span style="font-size:0.78rem">
        <strong style="color:var(--purple)">Super Admin (HR Head)</strong> — Full access to all shops, all analytics, user management, and global reports.<br/>
        <strong style="color:var(--accent)">Admin (Shop Manager)</strong> — Access scoped to their assigned shop only. Can manage employees and view their shop's KPIs.
      </span>
    </div>
  </div>

  <div class="card">
    <div class="card-header"><div class="card-title">Assigned User Roles</div></div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>User ID</th><th>Role</th><th>Assigned Shop</th><th>Assigned</th><th>Actions</th></tr></thead>
        <tbody>
          ${assigned.length ? assigned.map(r => `
            <tr>
              <td><code style="font-size:0.72rem;color:var(--text-secondary)">${r.user_id}</code></td>
              <td>
                ${r.role === 'super_admin'
                  ? '<span class="badge badge-purple">Super Admin</span>'
                  : '<span class="badge badge-blue">Admin</span>'}
              </td>
              <td>${r.shop_id ? (shops||[]).find(s=>s.id===r.shop_id)?.name || r.shop_id : '<span style="color:var(--text-muted)">All Shops</span>'}</td>
              <td style="font-size:0.78rem;color:var(--text-muted)">${new Date(r.created_at).toLocaleDateString()}</td>
              <td>
                <button class="btn btn-danger btn-sm" onclick="removeRole('${r.id}')">Remove</button>
              </td>
            </tr>`).join('') : '<tr><td colspan="5" style="padding:24px;text-align:center;color:var(--text-muted)">No roles assigned yet. Users default to Super Admin access.</td></tr>'}
        </tbody>
      </table>
    </div>
  </div>

  <div class="card" style="margin-top:16px">
    <div class="card-header"><div class="card-title">How to Add Users</div></div>
    <div class="card-body">
      <ol style="font-size:0.83rem;color:var(--text-secondary);line-height:2;padding-left:18px">
        <li>Go to your <strong style="color:var(--text-primary)">Supabase Dashboard → Authentication → Users</strong></li>
        <li>Click <strong style="color:var(--text-primary)">Add User</strong> and enter email + password</li>
        <li>Copy the new user's UUID from the list</li>
        <li>Come back here and click <strong style="color:var(--text-primary)">Assign Role</strong></li>
        <li>Paste the UUID, select the role, and assign a shop (for Admin role)</li>
      </ol>
    </div>
  </div>
</div>`;

  window._roleShops = shops || [];
}

window.openAssignRoleModal = function() {
  const shops = window._roleShops || [];
  window.openModal(`
    <div class="modal">
      <div class="modal-header">
        <span class="modal-title">Assign User Role</span>
        <button class="btn btn-ghost btn-icon" onclick="closeModal()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg></button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label class="form-label">User UUID *</label>
          <input class="form-control" id="rf-userid" placeholder="Paste Supabase user UUID here"/>
          <div class="form-hint">Found in Supabase Dashboard → Authentication → Users</div>
        </div>
        <div class="form-group">
          <label class="form-label">Role *</label>
          <select class="form-control" id="rf-role" onchange="toggleShopField()">
            <option value="super_admin">Super Admin (HR Head) — All shops</option>
            <option value="admin">Admin (Shop Manager) — Scoped to one shop</option>
          </select>
        </div>
        <div class="form-group" id="rf-shop-group" style="display:none">
          <label class="form-label">Assigned Shop *</label>
          <select class="form-control" id="rf-shop">
            <option value="">Select shop…</option>
            ${shops.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="saveRole()">Assign Role</button>
      </div>
    </div>`);
};

window.toggleShopField = function() {
  const role = document.getElementById('rf-role')?.value;
  const shopGroup = document.getElementById('rf-shop-group');
  if (shopGroup) shopGroup.style.display = role === 'admin' ? 'block' : 'none';
};

window.saveRole = async function() {
  const userId = document.getElementById('rf-userid')?.value.trim();
  const role = document.getElementById('rf-role')?.value;
  const shopId = document.getElementById('rf-shop')?.value || null;
  if (!userId) { window.showToast('User UUID is required', 'error'); return; }
  if (role === 'admin' && !shopId) { window.showToast('Please select a shop for Admin role', 'error'); return; }
  try {
    await window.APP.supabase.from('user_roles').upsert([{
      user_id: userId, role, shop_id: shopId
    }], { onConflict: 'user_id' });
    window.showToast('Role assigned successfully', 'success');
    window.closeModal();
    navigate('users');
  } catch(e) { window.showToast(e.message, 'error'); }
};

window.removeRole = async function(id) {
  if (!confirm('Remove this role assignment? The user will revert to default Super Admin access.')) return;
  try {
    await window.APP.supabase.from('user_roles').delete().eq('id', id);
    window.showToast('Role removed', 'success');
    navigate('users');
  } catch(e) { window.showToast(e.message, 'error'); }
};
