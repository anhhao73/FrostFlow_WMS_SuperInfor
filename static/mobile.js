// FrostFlow Mobile Staff App Logic
let mToken = localStorage.getItem('frostflow_token') || '';
let mData = null;
let isOffline = false;

function applyMobileTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('coldchain_theme', theme);
  document.getElementById('m-theme-toggle').textContent = theme === 'dark' ? t('Light') : t('Dark');
}
applyMobileTheme(localStorage.getItem('coldchain_theme') || 'light');
document.getElementById('m-theme-toggle').addEventListener('click', () => {
  applyMobileTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

// A rejected submission can surface as both a toast and an inline error.
let lastAlertBeep = -Infinity;
function playErrorBeep() {
  if (document.hidden || performance.now() - lastAlertBeep < 350) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, ctx.currentTime);
    osc.connect(ctx.destination);
    osc.onended = () => ctx.close().catch(() => {});
    osc.start();
    lastAlertBeep = performance.now();
    osc.stop(ctx.currentTime + 0.35);
  } catch (_) {}
}



// Native form validation does not run the submit handler.
document.addEventListener('invalid', playErrorBeep, true);

function mToast(msg, isError = false, audible = isError) {
  const el = document.getElementById('m-toast');
  el.textContent = isError ? workflowErrorText(msg) : t(msg);
  el.className = `toast-banner show ${isError ? 'error' : 'ok'}`;
  if (audible) playErrorBeep();
  setTimeout(() => el.classList.remove('show'), 4500);
}

async function mApi(url, opts = {}) {
  const headers = opts.headers || {};
  if (mToken) headers['Authorization'] = `Bearer ${mToken}`;
  if (opts.body) headers['Content-Type'] = 'application/json';
  const res = await fetch(url, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    mToken = '';
    localStorage.removeItem('frostflow_token');
    document.getElementById('m-app').style.display = 'none';
    document.getElementById('m-auth-overlay').style.display = 'flex';
    throw new Error(data.message || 'Unauthorized');
  }
  if (!res.ok) {
    mToast(data.message || 'Lỗi thao tác', true);
    const error = new Error(data.message || 'Lỗi thao tác');
    error.status = res.status;
    throw error;
  }
  return data;
}

// Offline Toggle & Queue (NFR-MIS-09)
document.getElementById('m-offline-toggle').addEventListener('click', async () => {
  isOffline = !isOffline;
  document.getElementById('m-offline-toggle').textContent = isOffline ? t('Offline') : t('Online');
  document.getElementById('m-offline-banner').style.display = isOffline ? 'block' : 'none';
  if (!isOffline) await syncOfflineQueue();
  renderOfflineQueue();
});

function getOfflineQueue() {
  return JSON.parse(localStorage.getItem('frostflow_offline_queue') || '[]');
}

function renderOfflineQueue() {
  const q = getOfflineQueue();
  const box = document.getElementById('m-offline-queue-box');
  if (!q.length) { box.innerHTML = ''; return; }
  box.innerHTML = `
    <div class="alert-item warning">
      <div><strong>${t('{count} lượt quét chờ đồng bộ (NFR-MIS-09)', {count: q.length})}</strong></div>
      ${!isOffline ? `<button class="btn btn-primary btn-sm" onclick="syncOfflineQueue()">${t('Đồng bộ ngay')}</button>` : ''}
    </div>
  `;
}

window.syncOfflineQueue = async function() {
  const q = getOfflineQueue();
  if (!q.length) return;
  let synced = 0;
  const remaining = [];
  for (const item of q) {
    try {
      await mApi('/api/asn/match', { method: 'POST', body: JSON.stringify({...item, offline_sync:true}) });
      synced++;
    } catch (err) {
      remaining.push({ ...item, error_reason: err?.message || 'Lỗi đồng bộ' });
    }
  }
  if (remaining.length) {
    localStorage.setItem('frostflow_offline_queue', JSON.stringify(remaining));
    mToast(t('Đã đồng bộ {done} bản ghi, còn {failed} bản ghi lỗi được giữ lại!', {done: synced, failed: remaining.length}), true);
  } else {
    localStorage.removeItem('frostflow_offline_queue');
    mToast(t('Đã đồng bộ {count} bản ghi quét nhận hàng ngoại tuyến!', {count: synced}));
  }
  renderOfflineQueue();
  await loadMobileData();
};

window.addEventListener('online', async () => {
  if (isOffline) {
    isOffline = false;
    document.getElementById('m-offline-toggle').textContent = t('Online');
    document.getElementById('m-offline-banner').style.display = 'none';
    await syncOfflineQueue();
  }
});

window.addEventListener('offline', () => {
  isOffline = true;
  document.getElementById('m-offline-toggle').textContent = t('Offline');
  document.getElementById('m-offline-banner').style.display = 'block';
  renderOfflineQueue();
});

// Bottom Nav
document.querySelectorAll('.mobile-nav-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mobile-nav-item').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`mtab-${btn.dataset.mtab}`).classList.add('active');
  });
});

// Login
let mobileOneClickDemo = false;
let staffDemoUsernames = new Set();
const staffLoginUser = document.getElementById('m-user');
const staffLoginPassword = document.getElementById('m-pass');
const staffCanSubmitDemo = () => staffDemoUsernames.has(staffLoginUser.value.trim());
function updateStaffPasswordPrompt() {
  const optional = staffCanSubmitDemo();
  staffLoginPassword.required = !optional;
  if (optional) {
    // Render masked dots without placing a credential in the password field.
    staffLoginPassword.placeholder = '••••••••';
    staffLoginPassword.setAttribute('aria-description', t('Sẵn sàng đăng nhập demo'));
  } else {
    staffLoginPassword.removeAttribute('placeholder');
    staffLoginPassword.removeAttribute('aria-description');
  }
}
staffLoginUser.addEventListener('input', updateStaffPasswordPrompt);
staffLoginUser.addEventListener('change', updateStaffPasswordPrompt);
async function loadMobileDemo() {
  const res = await fetch('/api/demo-accounts');
  const { accounts, one_click_enabled } = await res.json();
  mobileOneClickDemo = one_click_enabled === true;
  staffDemoUsernames = new Set(mobileOneClickDemo ? accounts.map(account => account.username) : []);
  updateStaffPasswordPrompt();
  document.getElementById('m-demo-pills').innerHTML = accounts.map(a =>
    `<button type="button" class="demo-pill" onclick="mQuickLogin('${a.username}')">${t(a.role_label)}</button>`
  ).join('');
}

window.mQuickLogin = async function(u) {
  staffLoginUser.value = u;
  updateStaffPasswordPrompt();
  const password = document.getElementById('m-pass');
  password.value = '';
  if (mobileOneClickDemo) await mDoLogin(u);
  else password.focus();
};

async function mDoLogin(username, password) {
  const oneClick = password === undefined;
  const res = await fetch(oneClick ? '/api/demo-login' : '/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(oneClick ? { username } : { username, password }),
  });
  const data = await res.json();
  if (!res.ok) return mToast(data.message, true);
  mToken = data.token;
  localStorage.setItem('frostflow_token', mToken);
  document.getElementById('m-auth-overlay').style.display = 'none';
  document.getElementById('m-app').style.display = 'flex';
  await loadMobileData();
}

document.getElementById('m-login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const password = staffLoginPassword.value;
  await mDoLogin(staffLoginUser.value.trim(), staffCanSubmitDemo() && password === '' ? undefined : password);
});

async function loadMobileData() {
  mData = await mApi('/api/dashboard');
  renderMobile();
}

function renderMobile() {
  const role = mData.user.role;
  const manage = ['admin', 'manager'].includes(role);
  const receive = manage || role === 'receiver';
  const allowed = {
    home: true,
    receive: receive || role === 'qc',
    putaway: manage || role === 'putaway',
    picking: manage || ['picker', 'outbound'].includes(role),
    cycle: manage || role === 'auditor',
  };
  document.querySelectorAll('[data-mtab]').forEach(button => {
    button.hidden = !allowed[button.dataset.mtab];
    if (button.hidden && button.classList.contains('active')) {
      document.querySelector('[data-mtab="home"]').click();
    }
  });
  document.getElementById('m-match-form').hidden = !receive;
  document.getElementById('m-offline-toggle').hidden = !receive;
  document.getElementById('m-role-info').textContent = `${mData.user.full_name} (${t(mData.user.role_label)})`;
  const kpi = mData.kpi;
  document.getElementById('m-kpi-grid').innerHTML = `
    <div class="card" style="padding: 12px;"><div class="kpi-label">${t('Lấp đầy')}</div><div class="kpi-val" style="font-size: 21px;">${kpi.fill_rate_pct}%</div></div>
    <div class="card" style="padding: 12px;"><div class="kpi-label">${t('Cảnh báo')}</div><div class="kpi-val" style="font-size: 21px; color: var(--danger);">${kpi.active_alerts}</div></div>
  `;

  document.getElementById('m-zone-summary').innerHTML = mData.zones.map(z => `
    <div class="suggestion-card" style="margin-top: 0;">
      <div><strong>${String(t(z.name)).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</strong><div style="font-size: 12px; color: var(--text-muted);">${t('Nhiệt:')} ${z.current_temp}°C</div></div>
      <span class="badge ${z.fill_pct >= 80 ? 'badge-danger' : 'badge-primary'}">${z.fill_pct}%</span>
    </div>
  `).join('');

  const pendingTrf = mData.transfers.filter(t => allowed.putaway && t.status === 'pending');
  document.getElementById('m-transfer-list').innerHTML = pendingTrf.length
    ? pendingTrf.map(transfer => `
        <div class="suggestion-card">
          <div><strong>${transfer.lot_code}</strong>: ${transfer.from_bin} &rarr; ${transfer.to_bin}</div>
          <button class="btn btn-primary btn-touch" onclick="mCompleteTrf('${transfer.id}','${transfer.from_bin}','${transfer.to_bin}')">${t('Xác nhận chuyển')}</button>
        </div>
      `).join('')
    : `<p style="font-size:12px;color:var(--text-muted);">${t('Không có lệnh luân chuyển chờ.')}</p>`;

  // QC List
  const waitQc = mData.asns.filter(a => role === 'qc' && ['matched_wait_qc', 'discrepancy_wait_qc'].includes(a.status));
  document.getElementById('m-qc-list').innerHTML = waitQc.length
    ? waitQc.map(a => `
        <div class="suggestion-card" style="margin-top:0;">
          <div><strong>${a.lot_code}</strong> (${a.sku_code})<div style="font-size:12px;color:var(--text-muted);">${t('Chuẩn:')} ${a.req_temp_min}~${a.req_temp_max}°C</div></div>
          <button class="btn btn-primary btn-touch" onclick="mDoQc('${a.id}')">${t('Đo QC')}</button>
        </div>
      `).join('')
    : `<p style="font-size:12px;color:var(--text-muted);">${t('Không có lô chờ QC.')}</p>`;

  // Putaway List
  const waitPut = mData.asns.filter(a => a.status === 'qc_passed');
  document.getElementById('m-putaway-list').innerHTML = waitPut.length
    ? waitPut.map(a => `
        <div class="suggestion-card" style="margin-top:0;">
          <div><strong>${a.lot_code}</strong> (${a.sku_code} • ${a.received_weight_kg || a.expected_weight_kg} kg)</div>
          <button class="btn btn-primary btn-touch" onclick="mSuggestAndPut('${a.id}')">${t('Gợi ý & Cất kệ')}</button>
        </div>
      `).join('')
    : `<p style="font-size:12px;color:var(--text-muted);">${t('Không có lô Đạt QC chờ cất.')}</p>`;

  // Picking FEFO List (>=48px touch)
  const pickOrders = mData.orders.filter(o => o.status === 'fefo_assigned');
  document.getElementById('m-pick-list').innerHTML = pickOrders.length
    ? pickOrders.map(o => {
        const nx = o.assigned_lots.find(x => !x.picked);
        if (!nx) return '';
        return `
          <div class="suggestion-card" style="margin-top:0;">
            <div>
              <strong>${o.order_code}</strong> — ${t('Ô')} <strong>${nx.bin_id}</strong> (${t('Tầng')} ${nx.level_num})
              <div style="font-size:12px;color:var(--text-muted);">${t('Lô FEFO:')} <strong>${nx.lot_code}</strong> (${nx.take_kg} kg)</div>
            </div>
            <button class="btn btn-primary btn-touch" onclick="mPick('${o.id}')">${t('Quét Lấy')}</button>
          </div>
        `;
      }).join('')
    : `<p style="font-size:12px;color:var(--text-muted);">${t('Không có đơn chờ lấy hàng.')}</p>`;

  // Cycle Count
  const ccPending = mData.cycle_counts.filter(c => c.status === 'pending');
  document.getElementById('m-cycle-list').innerHTML = ccPending.length
    ? ccPending.map(c => `
        <div class="suggestion-card" style="margin-top:0;">
          <div><strong>${c.bin_id}</strong> • ${c.lot_code} (${t('Nhóm')} ${c.abc_class})</div>
          <button class="btn btn-touch" onclick="mCycle('${c.id}','${c.bin_id}')">${t('Nhập SL đếm')}</button>
        </div>
      `).join('')
    : `<p style="font-size:12px;color:var(--text-muted);">${t('Đã hoàn tất kiểm kê ca này.')}</p>`;

  document.getElementById('m-alerts-list').innerHTML = mData.alerts.filter(a => !a.acknowledged).map(a => {
    const text = typeof localizedWarehouseAlert === 'function' ? localizedWarehouseAlert(a) : a;
    return `<div class="alert-item ${a.severity}"><div><strong>${t(text.title)}</strong><div style="font-size:12px;">${text.message}</div></div></div>`;
  }).join('');

  renderOfflineQueue();
}

// Actions
const waitReceivingScan = window.frostReceivingScan(document.getElementById('m-match-ref'), asn_ref =>
  mApi('/api/asn/scan', {method:'POST', body:JSON.stringify({asn_ref})}), () => !isOffline && navigator.onLine);

document.getElementById('m-match-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const ref = document.getElementById('m-match-ref');
  const sku = document.getElementById('m-match-sku');
  const weight = document.getElementById('m-match-w');
  const error = document.getElementById('m-match-error');
  const fail = (input, msg) => {
    error.textContent = workflowErrorText(msg);
    input.focus();
    playErrorBeep();
  };
  error.textContent = '';
  const value = window.frostDecimal(weight.value);
  if (!ref.value.trim()) return fail(ref, 'Nhập mã lô hoặc ASN.');
  if (!Number.isFinite(value) || value <= 0) return fail(weight, 'Nhập khối lượng thực nhận lớn hơn 0.');
  const form = e.currentTarget;
  const payload = {asn_ref: ref.value.trim(), actual_sku: sku.value.trim(), actual_weight: value};
  if (isOffline) {
    const q = getOfflineQueue();
    q.push(payload);
    localStorage.setItem('frostflow_offline_queue', JSON.stringify(q));
    mToast('Đang Offline: Đã lưu tạm lượt quét nhận hàng vào máy!');
    form.reset();
    renderOfflineQueue();
    return;
  }
  const submit = form.querySelector('button[type="submit"]');
  if (submit.disabled) return;
  submit.disabled = true;
  let result;
  try {
    await waitReceivingScan();
    result = await mApi('/api/asn/match', { method: 'POST', body: JSON.stringify(payload) });
  } catch (err) {
    return fail(/Sai mã hàng/i.test(err.message) ? sku : ref, err.message || 'Chưa lưu được kết quả. Vui lòng thử lại.');
  } finally {
    submit.disabled = false;
  }
  form.reset();
  const mismatch = result.asn.status === 'discrepancy_wait_qc';
  mToast(mismatch ? t('Đối chiếu hoàn tất: {note}', {note: result.asn.discrepancy_note}) : 'Đối chiếu ASN thành công!', false, mismatch);
  await loadMobileData();
});

function mobileAsk(label, initial, parse, isValid, message) {
  let value = initial;
  let error = '';
  for (;;) {
    const input = prompt(error ? `${workflowErrorText(error)}\n\n${workflowErrorText(label)}` : workflowErrorText(label), value);
    if (input === null) return null;
    const parsed = parse(input);
    if (isValid(parsed)) return parsed;
    value = input;
    error = message;
    playErrorBeep();
  }
}

async function mobileScanRetry(label, submit, canRetry) {
  let error = '';
  for (;;) {
    const code = mobileAsk(error ? `${workflowErrorText(error)}\n\n${label}` : label, '',
      input => input.trim(), value => value.length > 0, 'Mã không được để trống. Nhập hoặc quét lại.');
    if (code === null) return null;
    try {
      return await submit(code);
    } catch (err) {
      if (err.status !== 400 || !canRetry(err.message)) return null;
      error = err.message;
    }
  }
}

let mQcPending = false;
window.mDoQc = async function(asnId) {
  if (mQcPending) return;
  const value = mobileAsk('Nhập nhiệt độ lõi đo được (°C):', '', window.frostDecimal,
    n => Number.isFinite(n) && n >= -50 && n <= 50, 'Nhập lại nhiệt độ đo thực tế từ -50 đến 50°C.');
  if (value === null) return;
  const dialog = document.getElementById('m-qc-packaging');
  document.getElementById('m-qc-packaging-title').textContent = t('Ngoại quan bao bì');
  document.getElementById('m-qc-packaging-help').textContent = t('Nếu chỉ một phần lô bị lỗi, hủy và mở giao diện đầy đủ để ghi phần lỗi. Chọn không đạt ở đây sẽ cách ly cả lô.');
  for (const button of dialog.querySelectorAll('button')) button.textContent = t(button.dataset.label);
  dialog.returnValue = '';
  mQcPending = true;
  try {
    const packaging = await new Promise(resolve => {
      dialog.addEventListener('close', () => resolve(dialog.returnValue), { once: true });
      dialog.showModal();
    });
    if (packaging !== 'pass' && packaging !== 'fail') return;
    const result = await mApi('/api/asn/qc', { method: 'POST', body: JSON.stringify({
      asn_id: asnId, core_temp: value, packaging_ok: packaging === 'pass',
    }) });
    mToast(t('Kết quả QC: {status}', {status: statusLabel(result.status)}), false, result.status === 'quarantined');
    await loadMobileData();
  } catch (_) {
    return;
  } finally {
    mQcPending = false;
  }
};

window.mSuggestAndPut = async function(asnId) {
  if (isOffline) return mToast('Thao tác gợi ý & giữ chỗ thời gian thực không hỗ trợ ngoại tuyến (NFR-MIS-09)!', true);
  const res = await mApi('/api/putaway/suggest', { method: 'POST', body: JSON.stringify({ asn_id: asnId, reserve: true }) });
  if (res.status !== 'ok') return mToast('Không còn vị trí phù hợp (FR-IN-13)!', true);
  if (res.zone_near_full_warning) playErrorBeep();
  const top = res.reserved.bin_id;
  const result = await mobileScanRetry(t('Nhập/Quét mã ô đã giữ chỗ {code} để xác nhận:', {code: top}),
    scanned => mApi('/api/putaway/confirm', { method: 'POST', body: JSON.stringify({ asn_id: asnId, scanned_bin: scanned }) }),
    msg => /Mã vị trí.*không tồn tại|Sai vùng nhiệt|Sai vị trí gợi ý/i.test(msg));
  if (!result) return;
  mToast(t('Đã cất hàng vào ô {code}!', {code: top}));
  await loadMobileData();
};

window.mPick = async function(orderId) {
  let pick;
  try {
    pick = await mApi('/api/order/pick/start', { method: 'POST', body: JSON.stringify({ order_id: orderId }) });
  } catch (_) { return; }
  const result = await mobileScanRetry(t('Quét mã vạch lô FEFO (Kỳ vọng: {code}):', {code: pick.line.lot_code}),
    scanned => mApi('/api/order/pick', { method: 'POST', body: JSON.stringify({ order_id: orderId, scanned_lot: scanned, pick_token: pick.pick_token }) }),
    msg => /SAI LÔ FEFO|Hết hạn\/Cách ly|đang ở trạng thái/i.test(msg));
  if (!result) return;
  mToast('Đã lấy đúng lô FEFO!');
  await loadMobileData();
};

function mobileBinCode(raw) {
  const text = raw.trim();
  const url = text.match(/[?&]code=([^&\s]+)/i);
  const label = text.split(/\r?\n/).map(line => line.trim())
    .find(line => /^(?:Ma lo|Ma QR|O ke|Ma van don|ASN)\s*:/i.test(line));
  const code = url?.[1] || label?.slice(label.indexOf(':') + 1).split('|')[0].trim() || text;
  return code.trim().replace(/^QR-BIN-/i, '').trim().toUpperCase();
}

window.mCycle = async function(taskId, binId) {
  const scannedBin = mobileAsk(t('Quét hoặc nhập mã ô kiểm kê ({code}):', {code: binId}), '', mobileBinCode,
    code => code === binId, t('Mã ô không khớp. Nhập hoặc quét lại ô {code}.', {code: binId}));
  if (scannedBin === null) return;
  const actualWeight = mobileAsk(t('Kiểm đếm mù tại ô {code}. Nhập khối lượng thực tế (kg):', {code: binId}), '', window.frostDecimal,
    n => Number.isFinite(n) && n >= 0, 'Nhập lại khối lượng thực tế từ 0 kg trở lên.');
  if (actualWeight === null) return;
  const send = reason => mApi('/api/cycle/submit', { method: 'POST', body: JSON.stringify({ task_id: taskId, scanned_bin: scannedBin, actual_weight: actualWeight, reason }) });
  try {
    await send('');
  } catch (err) {
    if (err.status !== 400 || !/Bắt buộc nhập lý do/.test(err.message)) return;
    const reason = mobileAsk(err.message, '', text => text.trim(), val => val.length > 0, 'Lý do không được để trống.');
    if (reason === null) return;
    try { await send(reason); } catch (_) { return; }
  }
  mToast('Đã gửi kết quả kiểm kê!');
  await loadMobileData();
};

window.mCompleteTrf = async function(tid, fBin, tBin) {
  const source = mobileAsk(t('Quét hoặc nhập mã ô nguồn ({code}):', {code: fBin}), '', mobileBinCode,
    code => code === fBin, t('Mã ô nguồn không khớp. Nhập hoặc quét lại ô {code}.', {code: fBin}));
  if (source === null) return;
  const destination = mobileAsk(t('Quét hoặc nhập mã ô đích ({code}):', {code: tBin}), '', mobileBinCode,
    code => code === tBin, t('Mã ô đích không khớp. Nhập hoặc quét lại ô {code}.', {code: tBin}));
  if (destination === null) return;
  try {
    await mApi('/api/transfer/complete', {
      method: 'POST', body: JSON.stringify({ transfer_id: tid, scan_from: source, scan_to: destination })
    });
  } catch (err) {
    if (err instanceof TypeError) mToast('Chưa xác nhận được kết quả luân chuyển. Kiểm tra kết nối và tải lại danh sách trước khi thử lại.', true);
    return;
  }
  mToast('Hoàn tất luân chuyển!');
  await loadMobileData();
};

loadMobileDemo();
if (mToken) {
  document.getElementById('m-auth-overlay').style.display = 'none';
  document.getElementById('m-app').style.display = 'flex';
  loadMobileData().catch(() => {});
}
