// FrostFlow WMS — Manager & Admin Web Dashboard Logic
let authToken = localStorage.getItem('frostflow_token') || '';
let appData = null;
let initialDashboardRequest = null;
let heatmapMode = 'load'; // load | temp | group
let idleSecondsLeft = 15 * 60;
let idleTimerHandle = null;
let auditTrace = null;
let auditSearch = null;

const qrDialog = document.getElementById('qr-dialog');

function escAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function qrPreview(svg, code, detail = '', url = '') {
  const inner = svg ? `${svg}<span>${t('Phóng to QR')}</span>` : `<span>${t('Xem QR')}</span>`;
  return `<button type="button" class="qr-preview" data-code="${escAttr(code)}" data-detail="${escAttr(detail || code)}" data-url="${escAttr(url)}">
    ${inner}
  </button>`;
}

async function showQrLabel(svg, code, detail = '', url = '') {
  let finalSvg = svg;
  if (!finalSvg && code) {
    const kind = url.includes('type=bin') ? 'bin' : url.includes('type=order') ? 'order' : 'lot';
    try {
      const r = await fetch(`/api/qr-svg?type=${kind}&code=${encodeURIComponent(code)}`);
      if (r.ok) finalSvg = await r.text();
    } catch (_) {}
  }
  document.getElementById('qr-label-image').innerHTML = finalSvg || '';
  document.getElementById('qr-label-code').textContent = code || '';
  const metaEl = document.getElementById('qr-label-meta');
  if (metaEl) metaEl.textContent = detail || code || '';
  const linkEl = document.getElementById('qr-open-link');
  if (linkEl) {
    if (url) {
      linkEl.href = url;
      linkEl.style.display = 'inline-flex';
    } else {
      linkEl.style.display = 'none';
    }
  }
  qrDialog.showModal();
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('.qr-preview');
  if (button) {
    const svgEl = button.querySelector('svg');
    showQrLabel(svgEl ? svgEl.outerHTML : '', button.dataset.code, button.dataset.detail, button.dataset.url);
  }
});

// Leave time for the transfer and paint within the 5-second update target.
let dashboardRefreshPending = false;
function refreshVisibleDashboard() {
  if (dashboardRefreshPending) return;
  if (authToken && !document.hidden && document.getElementById('main-app')?.style.display !== 'none') {
    dashboardRefreshPending = true;
    fetchDashboard(true).catch(() => {}).finally(() => { dashboardRefreshPending = false; });
  }
}
setInterval(refreshVisibleDashboard, 3000);
document.addEventListener('visibilitychange', refreshVisibleDashboard);

document.getElementById('qr-print').addEventListener('click', () => window.print());

// Live Clock (Top-right corner, updates every second)
function updateLiveClock() {
  const el = document.getElementById('live-clock');
  if (!el) return;
  el.textContent = localizedClock(new Date());
}
updateLiveClock();
setInterval(updateLiveClock, 1000);

// ---------------------------------------------------------------------------
// Theme Management (Light / Dark)
// ---------------------------------------------------------------------------
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('coldchain_theme', theme);
  const btn = document.getElementById('theme-toggle');
  if (btn) btn.textContent = theme === 'dark' ? `☀️ ${t('Light')}` : `🌙 ${t('Dark')}`;
}
applyTheme(localStorage.getItem('coldchain_theme') || 'light');
document.getElementById('theme-toggle').addEventListener('click', () => {
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

// ---------------------------------------------------------------------------
// Audio Beep on FEFO / Scan Error (FR-INV-07)
// ---------------------------------------------------------------------------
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

function showToast(msg, isError = false, audible = isError) {
  const el = document.getElementById('toast');
  el.textContent = isError ? workflowErrorText(msg) : t(msg);
  el.className = `toast-banner show ${isError ? 'error' : 'ok'}`;
  if (audible) playErrorBeep();
  setTimeout(() => { el.classList.remove('show'); }, 4500);
}

// ---------------------------------------------------------------------------
// API Helper & Idle Timeout (NFR-MIS-04)
// ---------------------------------------------------------------------------
function resetIdleTimer() {
  idleSecondsLeft = (appData?.session_timeout_minutes || 15) * 60;
}
['click', 'keydown', 'mousemove'].forEach(ev => document.addEventListener(ev, resetIdleTimer));

function startIdleCountdown() {
  if (idleTimerHandle) clearInterval(idleTimerHandle);
  idleTimerHandle = setInterval(() => {
    if (!authToken) return;
    idleSecondsLeft -= 1;
    const mm = String(Math.floor(Math.max(0, idleSecondsLeft) / 60)).padStart(2, '0');
    const ss = String(Math.max(0, idleSecondsLeft) % 60).padStart(2, '0');
    const el = document.getElementById('idle-countdown');
    if (el) el.textContent = `${mm}:${ss}`;
    if (idleSecondsLeft <= 0) {
      forceToLogin('Phiên đăng nhập đã hết hạn hoặc chưa đăng nhập.');
    }
  }, 1000);
}

async function api(url, opts = {}, { quiet = false } = {}) {
  const session = authToken;
  const headers = opts.headers || {};
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  if (opts.body && !(opts.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const res = await fetch(url, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    if (session && session === authToken) {
      forceToLogin(data.message || 'Phiên đăng nhập không hợp lệ hoặc đã bị thu hồi.', { isError: true, audible: !quiet });
    }
    throw new Error(data.message || 'Unauthorized');
  }
  if (!res.ok) {
    if (session === authToken) showToast(data.message || 'Thao tác thất bại.', true, !quiet);
    throw Object.assign(new Error(data.message || 'Error'), {code: data.code});
  }
  return data;
}

function fieldRetry(error, input, message) {
  error.textContent = workflowErrorText(message);
  input.focus();
  playErrorBeep();
}

async function submitRetry(form, input, error, action) {
  if (form.dataset.saving) return null;
  form.dataset.saving = '1';
  const button = form.querySelector('button[type="submit"]');
  error.textContent = '';
  if (button) button.disabled = true;
  try {
    return await action();
  } catch (err) {
    fieldRetry(error, input, err.message || 'Không lưu được. Vui lòng thử lại.');
    return null;
  } finally {
    delete form.dataset.saving;
    if (button) button.disabled = false;
  }
}

function forceToLogin(msg = '', { isError = true, audible = isError } = {}) {
  resetAuditTrace();
  resetWeightDraft();
  authToken = '';
  appData = null;
  initialDashboardRequest = null;
  localStorage.removeItem('frostflow_token');
  document.getElementById('main-app').style.display = 'none';
  document.getElementById('auth-overlay').style.display = 'flex';
  if (msg) showToast(msg, isError, audible);
}

// ---------------------------------------------------------------------------
// Login & Demo Pills
// ---------------------------------------------------------------------------
let dashboardOneClickDemo = false;
let dashboardDemoUsernames = new Set();
const dashboardLoginUser = document.getElementById('login-user');
const dashboardLoginPassword = document.getElementById('login-pass');
const dashboardCanSubmitDemo = () => dashboardDemoUsernames.has(dashboardLoginUser.value.trim());
function updateDashboardPasswordPrompt() {
  const optional = dashboardCanSubmitDemo();
  dashboardLoginPassword.required = !optional;
  if (optional) {
    // Render masked dots without placing a credential in the password field.
    dashboardLoginPassword.placeholder = '••••••••';
    dashboardLoginPassword.setAttribute('aria-description', t('Sẵn sàng đăng nhập demo'));
  } else {
    dashboardLoginPassword.removeAttribute('placeholder');
    dashboardLoginPassword.removeAttribute('aria-description');
  }
}
dashboardLoginUser.addEventListener('input', updateDashboardPasswordPrompt);
dashboardLoginUser.addEventListener('change', updateDashboardPasswordPrompt);
async function loadDemoAccounts() {
  const res = await fetch('/api/demo-accounts');
  const { accounts, one_click_enabled } = await res.json();
  dashboardOneClickDemo = one_click_enabled === true;
  dashboardDemoUsernames = new Set(dashboardOneClickDemo ? accounts.map(account => account.username) : []);
  updateDashboardPasswordPrompt();
  document.getElementById('demo-role-pills').innerHTML = accounts.map(a => `
    <button type="button" class="demo-pill" onclick="quickLogin('${a.username}')">${t(a.role_label)} (${a.username})</button>
  `).join('');
}

window.quickLogin = async function(username) {
  dashboardLoginUser.value = username;
  updateDashboardPasswordPrompt();
  const password = document.getElementById('login-pass');
  password.value = '';
  if (dashboardOneClickDemo) await doLogin(username);
  else password.focus();
};

async function doLogin(username, password) {
  const oneClick = password === undefined;
  const res = await fetch(oneClick ? '/api/demo-login' : '/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(oneClick ? { username } : { username, password }),
  });
  const data = await res.json();
  if (!res.ok) {
    showToast(data.message, true);
    return;
  }
  resetAuditTrace();
  resetWeightDraft();
  authToken = data.token;
  localStorage.setItem('frostflow_token', authToken);
  document.getElementById('auth-overlay').style.display = 'none';
  document.getElementById('main-app').style.display = 'flex';
  startIdleCountdown();
  await loadInitialDashboard();
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const password = dashboardLoginPassword.value;
  await doLogin(dashboardLoginUser.value.trim(), dashboardCanSubmitDemo() && password === '' ? undefined : password);
});

document.getElementById('logout-btn').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST', headers: { Authorization: `Bearer ${authToken}` } });
  forceToLogin('Đã đăng xuất an toàn.', { isError: false });
});

// ---------------------------------------------------------------------------
// Navigation
// ---------------------------------------------------------------------------
const tabTitles = {
  overview: 'Tổng quan Kho lạnh ({count} vùng nhiệt)',
  inbound: 'Quản lý Nhập hàng (ASN → QC → Putaway)',
  inventory: 'Quản lý Tồn kho & Chống lây nhiễm chéo',
  outbound: 'Quản lý Xuất hàng (FEFO)',
  alerts: 'Cảnh báo & Cân bằng tải',
  reports: 'Báo cáo, Truy vết (D7) & Cài đặt',
};

function translateTabTitle(tab) {
  return t(tabTitles[tab] || 'FrostFlow WMS', {count: appData?.zones.length ?? 0});
}

function activateTab(t) {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${t}`));
  document.getElementById('page-title').textContent = translateTabTitle(t);
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => activateTab(btn.dataset.tab));
});

document.querySelectorAll('#inv-subtabs .subtab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#inv-subtabs .subtab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.inv-subpanel').forEach(p => { p.style.display = 'none'; });
    btn.classList.add('active');
    document.getElementById(btn.dataset.sub).style.display = 'block';
  });
});

document.querySelectorAll('#rep-subtabs .subtab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#rep-subtabs .subtab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.rep-subpanel').forEach(p => { p.style.display = 'none'; });
    btn.classList.add('active');
    document.getElementById(btn.dataset.sub).style.display = 'flex';
  });
});

// Overview Demo Simulator & Quick Actions
document.getElementById('demo-temp-spike-btn')?.addEventListener('click', async () => {
  await api('/api/mis/temp-sim', { method: 'POST', body: JSON.stringify({ zone_id: 'B', temp_c: 5.8 }) });
  showToast('Đã giả lập Khu B quá nhiệt (+5.8°C) — Kiểm tra cảnh báo!');
  await fetchDashboard();
});
document.getElementById('demo-temp-reset-btn')?.addEventListener('click', async () => {
  await api('/api/mis/temp-sim', { method: 'POST', body: JSON.stringify({ zone_id: 'B', temp_c: 2.0 }) });
  showToast('Đã đưa Khu B về nhiệt độ chuẩn (+2.0°C).');
  await fetchDashboard();
});
document.getElementById('demo-expiry-btn')?.addEventListener('click', async () => {
  await api('/api/inventory/expiry-scan', { method: 'POST', body: JSON.stringify({}) });
  showToast('Đã quét hạn sử dụng toàn kho.');
  await fetchDashboard();
});
document.getElementById('quick-inbound-btn')?.addEventListener('click', () => activateTab('inbound'));
document.getElementById('overview-go-alerts')?.addEventListener('click', () => activateTab('alerts'));

document.querySelectorAll('#heatmap-mode-toggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#heatmap-mode-toggle button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    heatmapMode = btn.dataset.mode;
    if (appData) renderHeatmap();
  });
});

// ---------------------------------------------------------------------------
// Fetch & Render All
// ---------------------------------------------------------------------------
function loadInitialDashboard() {
  appData = null;
  initialDashboardRequest = fetchDashboard();
  return initialDashboardRequest;
}

let dashboardRequestId = 0;
let dashboardRenderedId = 0;
async function fetchDashboard(isBackground = false) {
  const session = authToken;
  const requestId = ++dashboardRequestId;
  const data = await api(isBackground ? '/api/dashboard?bg=1' : '/api/dashboard', {}, {quiet: isBackground});
  if (session !== authToken) return;
  if (!isBackground) resetIdleTimer();
  if (requestId < dashboardRenderedId) return;
  dashboardRenderedId = requestId;
  appData = data;
  renderAll(isBackground);
}

const ROLE_UI_ACCESS = {
  admin:      { tabs: ['overview', 'inbound', 'inventory', 'outbound', 'alerts', 'reports'], landing: 'overview', adminTab: true,  demoBar: true },
  manager:    { tabs: ['overview', 'inbound', 'inventory', 'outbound', 'alerts', 'reports'], landing: 'overview', adminTab: false, demoBar: true },
  receiver:   { tabs: ['inbound', 'inventory'], landing: 'inbound',  adminTab: false, demoBar: false },
  qc:         { tabs: ['inbound'],              landing: 'inbound',  adminTab: false, demoBar: false },
  putaway:    { tabs: ['overview', 'inbound', 'inventory'], landing: 'inbound', adminTab: false, demoBar: false },
  picker:     { tabs: ['outbound', 'inventory'], landing: 'outbound', adminTab: false, demoBar: false },
  packer:     { tabs: ['outbound'],             landing: 'outbound', adminTab: false, demoBar: false },
  outbound:   { tabs: ['outbound', 'inventory'], landing: 'outbound', adminTab: false, demoBar: false },
  auditor:    { tabs: ['inventory'],            landing: 'inventory', adminTab: false, demoBar: false },
  accountant: { tabs: ['inventory', 'reports'], landing: 'reports',  adminTab: false, demoBar: false },
  director:   { tabs: ['overview', 'alerts', 'reports'], landing: 'overview', adminTab: false, demoBar: false },
};
let lastAppliedRoleUser = '';

function hasRole(...roles) {
  return roles.includes(appData?.user.role);
}

function applyRoleVisibility(u) {
  const cfg = ROLE_UI_ACCESS[u.role] || { tabs: [], adminTab: false, demoBar: false };
  const manage = hasRole('admin', 'manager');
  const receive = hasRole('admin', 'manager', 'receiver');
  const dispatch = hasRole('admin', 'manager', 'outbound');
  for (const [selector, allowed] of [
    ['#asn-form, #match-form', receive],
    ['#weights-form, #sku-form, #btn-expiry-scan, #demo-expiry-btn', manage],
    ['#demo-temp-spike-btn, #demo-temp-reset-btn', hasRole('admin')],
    ['#order-form, #btn-create-wave, #wave-criteria', dispatch],
    ['#btn-gen-cycle', hasRole('admin', 'manager', 'auditor')],
    ['#btn-export-disposal-pdf', hasRole('admin', 'manager', 'accountant')],
  ]) {
    document.querySelectorAll(selector).forEach(el => { el.hidden = !allowed; });
  }
  document.querySelectorAll('.nav-btn[data-tab]').forEach(btn => {
    const tab = btn.dataset.tab;
    btn.style.display = cfg.tabs.includes(tab) ? 'flex' : 'none';
  });

  // Hide "Quản trị" group label if neither alerts nor reports is visible
  const adminGroupLabel = document.querySelectorAll('.nav-group-label')[1];
  if (adminGroupLabel) {
    const hasAdminNav = cfg.tabs.includes('alerts') || cfg.tabs.includes('reports');
    adminGroupLabel.style.display = hasAdminNav ? 'block' : 'none';
  }

  const adminSubBtn = document.querySelector('#rep-subtabs .subtab-btn[data-sub="rep-sub-admin"]');
  if (adminSubBtn) adminSubBtn.style.display = cfg.adminTab ? 'inline-block' : 'none';

  const demoBar = document.querySelector('#tab-overview .demo-bar');
  if (demoBar) demoBar.style.display = cfg.demoBar ? 'flex' : 'none';

  const quickInBtn = document.getElementById('quick-inbound-btn');
  if (quickInBtn) quickInBtn.style.display = cfg.tabs.includes('inbound') ? 'inline-flex' : 'none';

  const goAlertsBtn = document.getElementById('overview-go-alerts');
  if (goAlertsBtn) goAlertsBtn.style.display = cfg.tabs.includes('alerts') ? 'inline-flex' : 'none';

  // Switch to the role's primary landing tab on login / role switch
  const currentActive = document.querySelector('.nav-btn.active')?.dataset.tab;
  if (lastAppliedRoleUser !== u.username || !cfg.tabs.includes(currentActive)) {
    lastAppliedRoleUser = u.username;
    const targetBtn = document.querySelector(`.nav-btn[data-tab="${cfg.landing}"]`);
    if (targetBtn) targetBtn.click();
    if (u.role === 'auditor') {
      const cycBtn = document.querySelector('#inv-subtabs .subtab-btn[data-sub="inv-cycle"]');
      if (cycBtn) cycBtn.click();
    }
  }
}

function renderAll(isBackground = false) {
  const u = appData.user;
  const initials = getInitials(u.full_name);
  document.getElementById('user-display').textContent = u.full_name;
  document.getElementById('role-display').textContent = t(u.role_label);
  const avatarEl = document.getElementById('avatar-initials');
  if (avatarEl) avatarEl.textContent = initials;
  document.getElementById('nav-rebalance-count').textContent = appData.rebalance.length;
  document.getElementById('nav-alert-count').textContent = appData.kpi.active_alerts;
  applyRoleVisibility(u);
  const activeTab = document.querySelector('.nav-btn.active');
  if (activeTab?.dataset.tab === 'overview') {
    document.getElementById('page-title').textContent = translateTabTitle('overview');
  }

  renderKPIs();
  renderHeatmap();
  renderBottlenecks();
  renderAlerts();
  renderInbound();
  renderInventory(isBackground);
  renderOutbound();
  renderReports();
  renderAdmin();
}

function renderKPIs() {
  const k = appData.kpi;
  const okZones = appData.zones.filter(z => z.in_temp_range).length;
  const badZones = appData.zones.filter(z => !z.in_temp_range).map(z => t('Khu {id} {temp}°C', {id:z.id, temp:z.current_temp})).join(', ');
  const cards = [
    {
      label: 'Tổng Tồn kho',
      val: `${k.total_weight_kg.toLocaleString(language)} kg`,
      badge: t('{fill}% sức chứa • {vol} / {max} m³', {fill:k.fill_rate_pct, vol:k.total_volume_m3, max:k.max_volume_m3}),
      cls: 'badge-primary',
    },
    {
      label: t('Trạng thái {count} vùng nhiệt', {count:appData.zones.length}),
      val: t('{count} / {total} Khu chuẩn', {count:okZones, total:appData.zones.length}),
      badge: badZones ? t('{zones} (Vượt ngưỡng)', {zones:badZones}) : t('Tất cả đạt chuẩn nhiệt'),
      cls: badZones ? 'badge-danger' : 'badge-success',
    },
    {
      label: 'Việc cần xử lý',
      val: t('{count} cảnh báo', {count:k.active_alerts}),
      badge: t('{count} đề xuất cân bằng • {lots} lô cận/hết HSD', {count:appData.rebalance.length, lots:k.expiring_lots}),
      cls: k.active_alerts > 0 ? 'badge-warning' : 'badge-success',
    },
  ];
  document.getElementById('kpi-grid').innerHTML = cards.map(c => `
    <div class="card">
      <div class="kpi-label">${t(c.label)}</div>
      <div class="kpi-val">${c.val}</div>
      <span class="badge ${c.cls}" style="margin-top:4px;">${c.badge}</span>
    </div>
  `).join('');
}

const HEAT_STATUS_INFO = {
  empty: {
    title: 'Trống (0%) — Ô kệ sẵn sàng tiếp nhận hàng',
    badgeClass: 'rack-empty',
    condition: 'Tải trọng và thể tích đang sử dụng = 0% (đã khai báo sức chứa tối đa).',
    meaning: 'Ô kệ hoàn toàn trống, nhiệt độ bình thường và không bị khóa. Đây là các ô ưu tiên để cất lô hàng mới hoặc nhận hàng điều chuyển từ các ô quá tải.',
    action: 'Có thể chọn ô này khi Gợi ý Putaway hoặc khi thực hiện Cân bằng tải từ ô ≥ 80%.',
  },
  low: {
    title: 'Ổn định (< 60%) — Mức sử dụng nhẹ, còn nhiều chỗ trống',
    badgeClass: 'rack-low',
    condition: 'Max(% Tải trọng, % Thể tích) nằm trong khoảng từ > 0% đến dưới 60%.',
    meaning: 'Ô kệ đang hoạt động thoải mái, luồng khí lạnh lưu thông rất tốt giữa các pallet, chưa có nguy cơ quá tải.',
    action: 'Có thể cất thêm hàng cùng nhóm thực phẩm (hoặc khác nhóm nhưng không tương khắc theo ma trận chống lây nhiễm chéo). Lưu ý nếu dưới 30% lâu ngày, hệ thống có thể gợi ý dồn hàng để tiết kiệm diện tích.',
  },
  optimal: {
    title: 'Tối ưu (60% – 79%) — Mức lấp đầy lý tưởng của kho lạnh',
    badgeClass: 'rack-optimal',
    condition: 'Max(% Tải trọng, % Thể tích) từ 60% đến 79.9%.',
    meaning: 'Tỷ lệ khai thác không gian và tải trọng đạt hiệu quả tối ưu: vừa tận dụng tốt chi phí làm lạnh trên mỗi m³, vừa giữ đủ khoảng hở cho khí lạnh tuần hoàn đều.',
    action: 'Duy trì trạng thái hiện tại, ưu tiên xuất hàng theo nguyên tắc FEFO (hết hạn sớm xuất trước).',
  },
  overload: {
    title: 'Quá tải (≥ 80%) — Điểm nghẽn sức chứa, cần giãn tải ngay',
    badgeClass: 'rack-overload',
    condition: 'Ô từ 80% chuyển đỏ. Cảnh báo quá tải chỉ phát khi cả khu đạt từ 80%.',
    meaning: 'Khi tổng hàng vượt quá 80% tải trọng hoặc thể tích thiết kế, luồng khí lạnh dễ bị chắn gây chênh lệch nhiệt độ cục bộ, tăng nguy cơ hư hỏng thực phẩm và gây ùn tắc khi lấy/cất hàng.',
    action: 'Xem đề xuất cân bằng tải và kiểm tra sức chứa trước khi điều chuyển.',
  },
  quarantine: {
    title: 'Cách ly (Khóa) — Ô kệ đang bị niêm phong kiểm dịch / sự cố',
    badgeClass: 'rack-quarantine',
    condition: 'Ô kệ được Quản lý/QC bật chế độ Cách ly (hoặc chứa lô hàng lỗi/chờ hủy).',
    meaning: 'Ngăn hoàn toàn việc nhập thêm hoặc xuất nhầm hàng đang có vấn đề về chất lượng/nhiệt độ ra thị trường. Ô cách ly KHÔNG được tính vào thuật toán cân bằng tải.',
    action: 'Bấm vào ô để xem lý do cách ly. Chỉ Quản lý kho / QC mới có quyền Mở cách ly sau khi xử lý xong hoặc lập phiếu Tiêu hủy.',
  },
  unconfigured: {
    title: 'Chưa cấu hình (Viền nét đứt gạch chéo) — Chưa khai báo sức chứa',
    badgeClass: 'rack-unconfigured',
    condition: 'Tải trọng tối đa (max_weight_kg) hoặc Thể tích tối đa (max_volume_m3) đang bằng 0.',
    meaning: 'Ô kệ mới tạo hoặc chưa được kỹ thuật/Admin nhập thông số chịu tải và thể tích. Hệ thống không thể tính % lấp đầy nên tạm thời khóa không cho xếp hàng vào.',
    action: 'Vào mục "Báo cáo & Cài đặt" → tab "Cấu hình khu & Tài khoản RBAC" để nhập Tải trọng Max (kg) và Thể tích Max (m³) cho ô này.',
  },
  temp_ok: {
    title: 'Đạt chuẩn nhiệt độ — An toàn bảo quản',
    badgeClass: 'rack-optimal',
    condition: 'Nhiệt độ cảm biến tại ô nằm trong dải chuẩn của Khu (Khu A: -25~-18°C, Khu B: 0~4°C, Khu C: 8~12°C).',
    meaning: 'Môi trường lạnh ổn định, đảm bảo chất lượng và hạn sử dụng của thực phẩm.',
    action: 'Tiếp tục theo dõi định kỳ (hệ thống tự ghi nhận nhiệt độ mỗi 5 phút).',
  },
  temp_bad: {
    title: 'Vượt ngưỡng nhiệt độ — Báo động sự cố làm lạnh',
    badgeClass: 'rack-overload',
    condition: 'Nhiệt độ đo được vượt ra ngoài dải Min–Max chuẩn của khu vực.',
    meaning: 'Nguy cơ rã đông, tăng sinh vi khuẩn hoặc hư hỏng thực phẩm rất cao. Hệ thống sẽ chặn cất hàng mới vào khu/ô này cho đến khi nhiệt độ ổn định lại.',
    action: 'Kiểm tra ngay cửa kho, dàn lạnh hoặc dùng thanh Demo Simulator để đưa nhiệt độ về mức chuẩn sau khi khắc phục.',
  },
};

window.showHeatLegendDetail = function(key) {
  const info = HEAT_STATUS_INFO[key];
  if (!info) return;
  document.getElementById('modal-title').textContent = t('Giải thích Trạng thái Heatmap');
  const detail = (field, row) => escAttr(overviewDetails[key]?.[row]?.[localeIndex - 1] || info[field]);
  document.getElementById('modal-body').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div><span class="legend-pill ${info.badgeClass}" style="cursor:default;font-size:13px;">${detail('title', 0)}</span></div>
      <div class="zone-card">
        <div class="kpi-label">${escAttr(t('Điều kiện hiển thị'))}</div>
        <div style="font-size:13px;margin-top:4px;font-weight:600;">${detail('condition', 1)}</div>
      </div>
      <div class="zone-card">
        <div class="kpi-label">${escAttr(t('Ý nghĩa & Tác động thực tế'))}</div>
        <div style="font-size:13px;margin-top:4px;line-height:1.55;">${detail('meaning', 2)}</div>
      </div>
      <div class="zone-card" style="border-left: 4px solid var(--primary);">
        <div class="kpi-label">${escAttr(t('Hướng dẫn xử lý cho người dùng'))}</div>
        <div style="font-size:13px;margin-top:4px;line-height:1.55;">${detail('action', 3)}</div>
      </div>
    </div>
  `;
  document.getElementById('modal-backdrop').classList.add('open');
};

function renderHeatmapLegend() {
  const el = document.getElementById('heatmap-legend');
  if (!el) return;
  if (heatmapMode === 'temp') {
    el.innerHTML = `
      <span style="font-size:12px;font-weight:600;">${escAttr(t('Chú thích (bấm vào từng ô để xem chi tiết):'))}</span>
      <span class="legend-pill rack-optimal" onclick="showHeatLegendDetail('temp_ok')">${escAttr(t('Đạt chuẩn nhiệt độ'))}</span>
      <span class="legend-pill rack-overload" onclick="showHeatLegendDetail('temp_bad')">${escAttr(t('Vượt ngưỡng nhiệt độ (Báo động)'))}</span>
      <span class="legend-pill rack-quarantine" onclick="showHeatLegendDetail('quarantine')">${escAttr(t('Cách ly'))}</span>
      <span class="legend-pill rack-unconfigured" onclick="showHeatLegendDetail('unconfigured')">${escAttr(t('Chưa cấu hình'))}</span>
    `;
  } else {
    el.innerHTML = `
      <span style="font-size:12px;font-weight:600;">${escAttr(t('Chú thích (bấm vào từng màu để xem giải thích chi tiết):'))}</span>
      <span class="legend-pill rack-empty" onclick="showHeatLegendDetail('empty')">${escAttr(t('Trống (0%)'))}</span>
      <span class="legend-pill rack-low" onclick="showHeatLegendDetail('low')">${escAttr(t('Ổn định (< 60%)'))}</span>
      <span class="legend-pill rack-optimal" onclick="showHeatLegendDetail('optimal')">${escAttr(t('Tối ưu (60–79%)'))}</span>
      <span class="legend-pill rack-overload" onclick="showHeatLegendDetail('overload')">${escAttr(t('Quá tải (≥ 80%)'))}</span>
      <span class="legend-pill rack-quarantine" onclick="showHeatLegendDetail('quarantine')">${escAttr(t('Cách ly (Khóa)'))}</span>
      <span class="legend-pill rack-unconfigured" onclick="showHeatLegendDetail('unconfigured')">${escAttr(t('Chưa cấu hình'))}</span>
    `;
  }
}

function syncZoneSelect(id, label, allLabel) {
  const select = document.getElementById(id);
  const selected = select.value;
  const options = appData.zones.map(z => new Option(label(z), z.id));
  if (allLabel) options.unshift(new Option(t(allLabel), ''));
  if (select.options.length === options.length && options.every((o, i) =>
    o.value === select.options[i].value && o.text === select.options[i].text)) return;
  select.replaceChildren(...options);
  if (options.some(o => o.value === selected)) select.value = selected;
}
function zoneLabel(zone) {
  const key = {A:'Khu A', B:'Khu B', C:'Khu C'}[zone.id];
  return key ? t(key) : zone.name;
}
function renderHeatmap() {
  syncZoneSelect('hm-zone-filter', z => t(z.name), 'Tất cả khu');
  renderHeatmapLegend();
  const zFilter = document.getElementById('hm-zone-filter').value;
  const lFilter = document.getElementById('hm-level-filter').value;
  // Order zones cleanly: A, C on top row, B (3 aisles) wide on bottom row
  const order = { A: 1, C: 2, B: 3 };
  const zones = appData.zones
    .filter(z => !zFilter || z.id === zFilter)
    .sort((a, b) => (order[a.id] || 9) - (order[b.id] || 9));

  document.getElementById('heatmap-zones').innerHTML = zones.map(z => {
    const bins = z.bins.filter(b => !lFilter || String(b.level_num) === lFilter);
    const rowNums = [...new Set(bins.map(b => b.row_num))].sort((a, b) => a - b);
    const wideCls = (rowNums.length >= 3 && !zFilter) ? 'zone-card-wide' : '';

    const aislesHtml = rowNums.map(rNum => {
      const aisleBins = bins.filter(b => b.row_num === rNum);
      const aisleLabel = (z.aisle_labels && z.aisle_labels[rNum]) || t('Dãy {code}', {code:z.id + rNum});
      return `
        <div class="aisle-col">
          <div class="aisle-title">${escAttr(t(aisleLabel))}</div>
          <div class="rack-grid">
            ${aisleBins.map(b => {
              let cls = `rack-${b.heat_level}`;
              if (heatmapMode === 'temp' && b.configured) {
                cls = b.temp_ok ? 'rack-optimal' : 'rack-overload';
              }
              const metric = !b.configured
                ? t('Chưa cấu hình')
                : b.status === 'quarantine'
                  ? t('Cách ly')
                  : heatmapMode === 'load'
                    ? `${b.fill_pct}%`
                    : heatmapMode === 'temp'
                      ? `${b.current_temp}°C`
                      : (b.food_groups.length ? b.food_groups.map(g => t(appData.food_groups[g] || g)).join(', ') : t('Trống'));
              const sub = !b.configured
                ? t('Cần khai báo')
                : b.status === 'reserved'
                  ? t('Giữ chỗ ({time})', {time:b.reserved_expires})
                  : b.status === 'quarantine'
                    ? t('Không tính cân bằng')
                    : t('T{level} • {kg} kg', {level:b.level_num, kg:b.used_weight_kg});
              return `
                <div class="rack-cell ${cls}" onclick="openBinModal('${b.id}')">
                  <div class="rack-id">${b.id}</div>
                  <div class="rack-metric" style="${!b.configured ? 'font-size:11px;' : ''}">${escAttr(metric)}</div>
                  <div class="rack-sub">${escAttr(sub)}</div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="zone-card ${wideCls}">
        <div class="zone-head">
          <div>
            <h4>${escAttr(t(z.name))}</h4>
            <small>${escAttr(t(z.description))}</small>
          </div>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            <span class="badge mono ${z.in_temp_range ? 'badge-success' : 'badge-danger'}">${z.current_temp}°C ${z.in_temp_range ? '' : t('Vượt ngưỡng')}</span>
            <span class="badge mono ${z.fill_pct >= 80 ? 'badge-danger' : 'badge-primary'}">${t('{value}% đầy', {value:z.fill_pct})}</span>
          </div>
        </div>
        <div class="aisle-grid">${aislesHtml}</div>
      </div>
    `;
  }).join('');
}

// Bin Inspector Modal
window.openBinModal = function(binId) {
  const b = appData.zones.flatMap(z => z.bins).find(x => x.id === binId);
  if (!b) return;
  document.getElementById('modal-title').textContent = t('Chi tiết Vị trí {id} (Khu {zone} - Dãy {row} - Tầng {level})', {id:b.id, zone:b.zone_id, row:b.row_num, level:b.level_num});
  const allValidTargets = appData.zones.flatMap(z => z.bins).filter(x => x.id !== b.id && x.configured && x.status !== 'quarantine');

  document.getElementById('modal-body').innerHTML = `
    <div style="display: flex; gap: 14px; align-items: center; margin-bottom: 14px; flex-wrap: wrap;">
      ${qrPreview(b.qr_svg, b.qr_code, b.qr_content, b.qr_url)}
      <div style="flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;">
        <div class="zone-card">
          <div class="kpi-label">${escAttr(t('Max(Thể tích, KL)'))}</div>
          <div style="font-size: 18px; font-weight: 800;">${b.configured ? b.fill_pct + '%' : t('Chưa cấu hình')}</div>
          <small>${t('KL: {weight}% | TT: {volume}%', {weight:b.weight_pct, volume:b.volume_pct})}</small>
        </div>
        <div class="zone-card">
          <div class="kpi-label">${escAttr(t('Nhiệt độ ô'))}</div>
          <div style="font-size: 18px; font-weight: 800; color: ${b.temp_ok ? 'var(--success)' : 'var(--danger)'}">${b.current_temp}°C</div>
          <small>${b.temp_ok ? t('Đạt chuẩn') : t('Bất thường')}</small>
        </div>
        <div class="zone-card">
          <div class="kpi-label">${escAttr(t('Ô liền kề'))}</div>
          <div style="font-size: 12px; font-weight: 700;">${b.adjacent_ids.join(', ')}</div>
        </div>
      </div>
    </div>
    <div style="display: flex; gap: 8px; margin-bottom: 14px; flex-wrap: wrap;">
      ${hasRole('admin', 'manager') ? (b.status === 'quarantine'
        ? `<button class="btn btn-primary btn-sm" onclick="toggleQuarantine('${b.id}', 'unquarantine')">${escAttr(t('Mở khóa Cách ly'))}</button>`
        : `<button class="btn btn-danger btn-sm" onclick="toggleQuarantine('${b.id}', 'quarantine')">${escAttr(t('Khóa Cách ly vị trí (FR-INV-08)'))}</button>`) : ''
      }
      ${b.status === 'reserved' && hasRole('admin', 'manager', 'putaway')
        ? `<button class="btn btn-sm" onclick="releaseBin('${b.id}')">${escAttr(t('Hủy giữ chỗ 20p'))}</button>`
        : ''
      }
    </div>
    <h4 style="font-size: 14px; margin-bottom: 8px;">${t('Các lô hàng đang lưu ({count})', {count:b.lots.length})}</h4>
    ${b.lots.length ? b.lots.map(lt => `
      <div class="suggestion-card">
        <div>
          <strong>${escAttr(skuDisplayName(lt.sku_code, lt.sku_name))}</strong> (${lt.lot_code})
          <div style="font-size: 12px; color: var(--text-muted);">${t('{kg} kg • {vol} m³ • HSD: {date} ({days} ngày) • Trạng thái:', {kg:lt.weight_kg, vol:lt.volume_m3, date:lt.expiry_date, days:lt.days_to_expiry})} <strong>${statusLabel(lt.status)}</strong></div>
        </div>
        <div style="display: flex; gap: 6px; flex-wrap: wrap; align-items: center;">
          ${hasRole('manager') ? (() => {
            const targets = lt.transfer_targets || allValidTargets.map(x => ({ id: x.id, fill_pct: x.fill_pct, valid: true }));
            const firstColor = targets.length ? (targets[0].valid ? 'var(--success)' : 'var(--danger)') : 'var(--text)';
            return `<input type="text" id="trf-item-${lt.id}" value="${escAttr(skuDisplayName(lt.sku_code, lt.sku_name))} (${escAttr(lt.lot_code)})" readonly title="${escAttr(t('Hàng luân chuyển'))}" style="padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface-2); color: var(--text); font-size: 12px; min-width: 170px;" />
            <input type="number" id="trf-kg-${lt.id}" value="${lt.weight_kg}" min="0.1" max="${lt.weight_kg}" step="any" title="${escAttr(t('Số kg luân chuyển'))}" style="padding: 4px 8px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface); color: var(--text); font-size: 12px; width: 92px;" />
            <select id="trf-tgt-${lt.id}" onchange="this.style.color=this.options[this.selectedIndex]?.dataset.valid==='true'?'var(--success)':'var(--danger)'" style="padding: 4px 6px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface); color: ${firstColor}; font-weight: 600; font-size: 12px;">
              ${targets.map(opt => `<option value="${opt.id}" data-valid="${opt.valid ? 'true' : 'false'}" style="color: ${opt.valid ? '#10b981' : '#ef4444'}; font-weight: ${opt.valid ? '600' : '400'};">${opt.id} (${opt.fill_pct}%)</option>`).join('')}
            </select>
            <button class="btn btn-sm" onclick="transferLot('${lt.id}')">${escAttr(t('Lập lệnh luân chuyển'))}</button>`;
          })() : ''}
          ${hasRole('admin', 'manager') && ['expired', 'quarantined'].includes(lt.status)
            ? `<button class="btn btn-danger btn-sm" onclick="createDisposal('${lt.id}')">${escAttr(t('Lập phiếu hủy'))}</button>`
            : ''
          }
        </div>
      </div>
    `).join('') : `<p style="font-size: 13px; color: var(--text-muted);">${t('Ô kệ hiện đang trống.')}</p>`}
  `;
  document.getElementById('modal-backdrop').classList.add('open');
};

document.getElementById('modal-close').addEventListener('click', () => document.getElementById('modal-backdrop').classList.remove('open'));

window.toggleQuarantine = async function(binId, action) {
  const reason = action === 'quarantine' ? (prompt(t('Nhập lý do khóa cách ly vị trí:'), t('Sai lệch nhiệt độ dàn lạnh')) || 'Sự cố chất lượng') : '';
  await api('/api/bin/quarantine', { method: 'POST', body: JSON.stringify({ bin_id: binId, action, reason }) });
  showToast(action === 'quarantine' ? t('Đã khóa cách ly ô {id}.', {id:binId}) : t('Đã mở khóa ô {id}.', {id:binId}));
  document.getElementById('modal-backdrop').classList.remove('open');
  await fetchDashboard();
};

window.releaseBin = async function(binId) {
  await api('/api/putaway/release', { method: 'POST', body: JSON.stringify({ bin_id: binId }) });
  showToast(t('Đã nhả giữ chỗ ô {id}.', {id:binId}));
  document.getElementById('modal-backdrop').classList.remove('open');
  await fetchDashboard();
};

window.transferLot = async function(lotId) {
  const toBin = document.getElementById(`trf-tgt-${lotId}`).value;
  const kgInput = document.getElementById(`trf-kg-${lotId}`);
  const weightKg = kgInput ? Number(kgInput.value) : null;
  if (kgInput && (!Number.isFinite(weightKg) || weightKg <= 0)) {
    showToast(t('Khối lượng luân chuyển phải lớn hơn 0.'), 'error');
    return;
  }
  await api('/api/transfer/create', {
    method: 'POST',
    body: JSON.stringify({ lot_id: lotId, to_bin: toBin, weight_kg: weightKg }),
  });
  showToast(t('Đã lập lệnh chuyển sang ô {id}.', { id: toBin }));
  document.getElementById('modal-backdrop').classList.remove('open');
  await fetchDashboard();
};

window.completeTransfer = async function(id, from, to) {
  const scan_from = prompt(t('Quét hoặc nhập mã ô nguồn ({code}):', {code: from}));
  if (scan_from === null) return;
  const scan_to = prompt(t('Quét hoặc nhập mã ô đích ({code}):', {code: to}));
  if (scan_to === null) return;
  await api('/api/transfer/complete', { method: 'POST', body: JSON.stringify({ transfer_id: id, scan_from, scan_to }) });
  showToast('Hoàn tất luân chuyển!');
  await fetchDashboard();
};

window.createDisposal = async function(lotId) {
  const reason = prompt(t('Lý do tiêu hủy (Quá hạn sử dụng / Hư hỏng nhiệt độ / Hư hỏng bao bì):'), 'Quá hạn sử dụng');
  if (!reason) return;
  await api('/api/disposal/create', { method: 'POST', body: JSON.stringify({ lot_id: lotId, reason, witnesses: 'Quản lý kho & NV QC' }) });
  showToast('Đã lập Phiếu đề nghị tiêu hủy (FR-INV-14). Vào mục Tồn kho -> Tiêu hủy để phê duyệt.');
  document.getElementById('modal-backdrop').classList.remove('open');
  await fetchDashboard();
};

// ---------------------------------------------------------------------------
// Inbound Module
// ---------------------------------------------------------------------------
function getCustomSkus() {
  try { return JSON.parse(localStorage.getItem('frostflow_custom_skus') || '[]'); } catch { return []; }
}

function saveCustomSku(skuObj) {
  const list = getCustomSkus().filter(x => x.sku_code !== skuObj.sku_code);
  list.push(skuObj);
  localStorage.setItem('frostflow_custom_skus', JSON.stringify(list));
}

function toggleCustomSkuBox() {
  const sel = document.getElementById('asn-sku');
  const box = document.getElementById('asn-custom-sku-box');
  if (sel && box) box.style.display = sel.value === '__OTHER__' ? 'block' : 'none';
}

function renderInbound() {
  const activeSkus = appData.skus.filter(s => s.active);
  const existingCodes = new Set(activeSkus.map(s => s.sku_code));
  const savedCustoms = getCustomSkus().filter(c => !existingCodes.has(c.sku_code));
  const allSkus = [...activeSkus, ...savedCustoms];

  const skuSel = document.getElementById('asn-sku');
  const prevVal = skuSel.value;
  skuSel.innerHTML = allSkus.map(s =>
    `<option value="${s.sku_code}">${s.sku_code} — ${escAttr(skuDisplayName(s.sku_code, s.name))} (${s.temp_min}~${s.temp_max}°C)</option>`
  ).join('') + `<option value="__OTHER__">${escAttr(t('+ Khác (Nhập sản phẩm / SKU mới)...'))}</option>`;
  if (prevVal && [...skuSel.options].some(o => o.value === prevVal)) skuSel.value = prevVal;

  const dl = document.getElementById('asn-sku-datalist');
  if (dl) {
    dl.innerHTML = allSkus.map(s =>
      `<option value="${s.sku_code} — ${escAttr(skuDisplayName(s.sku_code, s.name))}"></option><option value="${escAttr(skuDisplayName(s.sku_code, s.name))} (${s.sku_code})"></option>`
    ).join('');
  }

  const grpSel = document.getElementById('asn-new-sku-group');
  if (grpSel && appData.food_groups && !grpSel.options.length) {
    grpSel.innerHTML = Object.entries(appData.food_groups).map(([k, v]) => `<option value="${k}">${escAttr(t(v))}</option>`).join('');
  }
  toggleCustomSkuBox();

  if (!weightsForm.dataset.dirty) renderPutawayWeights(appData.putaway_weights);

  document.getElementById('asn-tbody').innerHTML = appData.asns.map(a => {
    let actionHtml = '';
    if (a.status === 'pending_receive' && hasRole('admin', 'manager', 'receiver')) {
      actionHtml = `<button class="btn btn-sm" onclick="fillMatch('${a.lot_code}')">${escAttr(t('Đối chiếu nhận'))}</button>
                    <button class="btn btn-sm" onclick="reprintQR('${a.id}')">${t('In lại QR ({count})', {count:a.qr_reprint_count})}</button>`;
    } else if (['matched_wait_qc', 'discrepancy_wait_qc'].includes(a.status) && hasRole('qc')) {
      actionHtml = `<button class="btn btn-primary btn-sm" onclick="openQcModal('${a.id}')">${escAttr(t('Kiểm tra QC (FR-IN-05)'))}</button>`;
    } else if (a.status === 'quarantined' && hasRole('manager')) {
      actionHtml = `<button class="btn btn-danger btn-sm" onclick="decideQuarantine('${a.id}', 'tra_ncc')">${escAttr(t('Trả NCC'))}</button>
                    <button class="btn btn-sm" onclick="decideQuarantine('${a.id}', 'tai_kiem')">${escAttr(t('Tái kiểm'))}</button>`;
    } else if (a.status === 'qc_passed' && hasRole('admin', 'manager', 'putaway')) {
      actionHtml = `<button class="btn btn-primary btn-sm" onclick="openPutawayModal('${a.id}')">${escAttr(t('Gợi ý & Cất hàng (FR-IN-09..12)'))}</button>`;
    } else if (a.status === 'putaway_done') {
      actionHtml = `<span class="badge badge-success">${escAttr(t('Hoàn tất'))}</span>`;
    }
    return `
      <tr>
        <td><div style="display:flex;align-items:center;gap:8px;">${qrPreview(a.qr_svg, a.lot_code, a.qr_content, a.qr_url)}<div><strong>${a.lot_code}</strong></div></div></td>
        <td><strong>${a.asn_code}</strong><div style="font-size:12px;color:var(--text-muted);">${escAttr(a.supplier)}</div></td>
        <td>${a.sku_code}<div style="font-size:12px;color:var(--text-muted);">${a.received_weight_kg || a.expected_weight_kg} kg • ${Math.round(a.pallet_volume_m3 * 1e6) / 1e6} m³ • ${t('HSD')} ${a.expiry_date}</div>${a.pallet_dimensions_cm ? `<div style="font-size:12px;">${escAttr(a.pallet_dimensions_cm.join(' × '))} cm</div>` : ''}</td>
        <td><span class="badge ${a.status === 'quarantined' || a.status === 'rejected' ? 'badge-danger' : a.status === 'putaway_done' ? 'badge-success' : 'badge-primary'}">${statusLabel(a.status)}</span>
            <div style="font-size:11px;color:var(--text-muted);">${escAttr(a.discrepancy_note || a.defect_note || '')}</div>
            ${a.status === 'qc_passed' && a.exception_decision === 'cho' ? `<div class="badge badge-warning">${escAttr(t('Giữ ở khu chờ'))}</div>` : ''}
        </td>
        <td><div style="display:flex;gap:6px;flex-wrap:wrap;">${actionHtml}</div></td>
      </tr>
    `;
  }).join('');
}

document.getElementById('asn-sku').addEventListener('change', toggleCustomSkuBox);

document.getElementById('asn-sku-search').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  if (!q) return;
  const sel = document.getElementById('asn-sku');
  const match = [...sel.options].find(o => o.value !== '__OTHER__' && o.textContent.toLowerCase().includes(q));
  if (match) {
    sel.value = match.value;
    toggleCustomSkuBox();
  }
});

const asnPalletDimensions = ['asn-length', 'asn-width', 'asn-height'].map(id => document.getElementById(id));
const asnPalletCount = document.getElementById('asn-pallets');
const asnVolume = document.getElementById('asn-vol');
let manualAsnVolume = asnVolume.value;
asnVolume.addEventListener('input', () => { if (!asnVolume.readOnly) manualAsnVolume = asnVolume.value; });
function syncAsnVolume() {
  const numbers = asnPalletDimensions.map(f => f.valueAsNumber);
  const previous = asnVolume.readOnly;
  asnVolume.readOnly = numbers.every(x => Number.isFinite(x) && x > 0);
  if (asnVolume.readOnly) {
    const total = numbers.reduce((volume, x) => volume * (x / 100), asnPalletCount.valueAsNumber);
    asnVolume.value = Number.isFinite(total) ? String(Math.round(total * 1e6) / 1e6) : '';
  } else if (previous) {
    asnVolume.value = manualAsnVolume;
  }
}
for (const f of [...asnPalletDimensions, asnPalletCount]) f.addEventListener('input', syncAsnVolume);

document.getElementById('asn-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const weight = document.getElementById('asn-weight');
  const expiry = document.getElementById('asn-exp');
  const error = document.getElementById('asn-error');
  error.textContent = '';
  // Validate and snapshot the ASN before creating or restoring a SKU.
  if (!Number.isFinite(weight.valueAsNumber) || weight.valueAsNumber <= 0) {
    return fieldRetry(error, weight, 'Nhập khối lượng dự kiến lớn hơn 0.');
  }
  if (expiry.value < warehouseDateAfter(0)) {
    return fieldRetry(error, expiry, 'Hạn sử dụng không được nhỏ hơn ngày hiện tại (NFR-IN-04).');
  }
  const anyDimension = asnPalletDimensions.some(f => f.value !== '' || f.validity.badInput);
  if (anyDimension) {
    const invalid = asnPalletDimensions.find(f => !Number.isFinite(f.valueAsNumber) || f.valueAsNumber <= 0);
    if (invalid) return fieldRetry(error, invalid, 'Nhập đủ dài, rộng và cao của pallet, mỗi chiều lớn hơn 0 cm.');
    const total = asnPalletDimensions.reduce((v,f) => v * (f.valueAsNumber / 100), asnPalletCount.valueAsNumber);
    if (!Number.isFinite(total) || total <= 0) return fieldRetry(error, asnPalletDimensions[0], 'Thể tích tính từ kích thước pallet không hợp lệ.');
  }
  const draft = {
    supplier: document.getElementById('asn-supplier').value,
    expected_weight_kg: weight.value,
    expected_pallets: document.getElementById('asn-pallets').value,
    pallet_volume_m3: asnVolume.value,
    ...(anyDimension ? Object.fromEntries(['pallet_length_cm','pallet_width_cm','pallet_height_cm'].map((key,i) => [key, asnPalletDimensions[i].value])) : {}),
    expiry_date: expiry.value,
  };
  let skuCode = document.getElementById('asn-sku').value;

  if (skuCode === '__OTHER__') {
    const newName = document.getElementById('asn-new-sku-name').value.trim();
    if (!newName) return showToast('Vui lòng nhập Tên sản phẩm mới!', true);
    const rawCode = document.getElementById('asn-new-sku-code').value.trim().toUpperCase();
    skuCode = rawCode || ('SKU-NEW-' + Math.random().toString(36).slice(2, 6).toUpperCase());
    const [tmin, tmax] = document.getElementById('asn-new-sku-zone').value.split('|').map(Number);
    const fg = document.getElementById('asn-new-sku-group').value;
    const newSkuPayload = {
      sku_code: skuCode,
      name: newName,
      unit: 'kg',
      food_group: fg,
      temp_min: tmin,
      temp_max: tmax,
      shelf_life_days: 90,
      near_expiry_days: 7,
      safety_stock_kg: 300,
    };
    await api('/api/sku/upsert', { method: 'POST', body: JSON.stringify(newSkuPayload) });
    saveCustomSku(newSkuPayload);
    document.getElementById('asn-new-sku-name').value = '';
    document.getElementById('asn-new-sku-code').value = '';
    showToast(`Đã lưu sản phẩm mới ${skuCode} — ${newName} vào danh mục.`);
  } else {
    // If user selected a locally saved custom SKU that isn't on server yet (after server restart)
    const serverHas = appData.skus.some(s => s.sku_code === skuCode);
    if (!serverHas) {
      const localSku = getCustomSkus().find(s => s.sku_code === skuCode);
      if (localSku) await api('/api/sku/upsert', { method: 'POST', body: JSON.stringify({ ...localSku, incompatible_groups: undefined }) });
    }
  }

  const data = await api('/api/asn/create', {
    method: 'POST',
    body: JSON.stringify({ ...draft, sku_code: skuCode }),
  });
  showToast(`Đã tiếp nhận ${data.asn.asn_code} & sinh tem QR ${data.asn.lot_code}.`);
  await fetchDashboard();
});

document.getElementById('asn-import-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const fd = new FormData();
  fd.append('file', file);
  const res = await api('/api/asn/import', { method: 'POST', body: fd });
  showToast(`Import thành công ${res.imported} ASN.`);
  await fetchDashboard();
});

window.fillMatch = function(lotCode) {
  document.getElementById('match-form').reset();
  document.getElementById('match-ref').value = lotCode;
  document.getElementById('match-error').textContent = '';
  document.getElementById('match-weight').focus();
};

window.reprintQR = async function(asnId) {
  const res = await api('/api/asn/reprint', { method: 'POST', body: JSON.stringify({ asn_id: asnId }) });
  showQrLabel(res.qr_svg, res.lot_code, res.qr_content, res.qr_url);
  await fetchDashboard();
};

const waitReceivingScan = window.frostReceivingScan(document.getElementById('match-ref'), asn_ref =>
  api('/api/asn/scan', {method:'POST', body:JSON.stringify({asn_ref})}));

document.getElementById('match-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const ref = document.getElementById('match-ref');
  const sku = document.getElementById('match-sku');
  const weight = document.getElementById('match-weight');
  const error = document.getElementById('match-error');
  const actual = window.frostDecimal(weight.value);
  if (!ref.value.trim()) return fieldRetry(error, ref, 'Nhập mã lô hoặc ASN.');
  if (!Number.isFinite(actual) || actual <= 0) return fieldRetry(error, weight, 'Nhập khối lượng thực nhận lớn hơn 0.');
  const res = await submitRetry(e.currentTarget, sku.value.trim() ? sku : ref, error,
    async () => {
      const payload = {asn_ref: ref.value.trim(), actual_sku: sku.value.trim(), actual_weight: actual,
                       note: document.getElementById('match-note').value};
      await waitReceivingScan();
      return api('/api/asn/match', {method:'POST', body:JSON.stringify(payload)});
    });
  if (!res) return;
  document.getElementById('match-form').reset();
  const note = res.asn.discrepancy_note;
  const summary = note === 'Khớp 100% ASN' ? t(note) : note;
  showToast(t('Đối chiếu hoàn tất: {note}', {note: summary}), false, res.asn.status === 'discrepancy_wait_qc');
  await fetchDashboard();
});

window.openQcModal = function(asnId) {
  const a = appData.asns.find(x => x.id === asnId);
  document.getElementById('modal-title').textContent = t('Kiểm tra QC — {lot} ({sku})', {lot: a.lot_code, sku: a.sku_code});
  document.getElementById('modal-body').innerHTML = `
    <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">${escAttr(t('Ngưỡng nhiệt độ chuẩn SKU:'))} <strong>${a.req_temp_min}°C ~ ${a.req_temp_max}°C</strong></p>
    <form id="qc-modal-form" style="display:flex;flex-direction:column;gap:10px;">
      <div class="form-grid form-grid-aligned">
        <div class="field"><label>${escAttr(t('Nhiệt độ lõi đo được (°C)'))}</label><input type="number" step="0.1" id="qc-temp" value="${a.req_temp_min + 1}" required /></div>
        <div class="field"><label>${escAttr(t('Ngoại quan bao bì'))}</label><select id="qc-pkg"><option value="true">${escAttr(t('Đạt (Nguyên vẹn)'))}</option><option value="false">${escAttr(t('Không đạt (Rách/Rã đông)'))}</option></select></div>
        <div class="field"><label>${escAttr(t('Phạm vi lỗi (nếu có)'))}</label><select id="qc-scope"><option value="toan_phan">${escAttr(t('Toàn phần'))}</option><option value="cuc_bo">${escAttr(t('Cục bộ (Tách phần đạt)'))}</option></select></div>
        <div class="field"><label>${escAttr(t('KL lỗi cục bộ (kg)'))}</label><input type="number" id="qc-def-w" value="0" min="0" /></div>
      </div>
      <div class="field"><label>${escAttr(t('Ghi chú lỗi (nếu không đạt)'))}</label><input type="text" id="qc-note" placeholder="${escAttr(t('VD: Rách thùng carton...'))}" /></div>
      <p id="qc-error" role="alert" style="color:var(--danger)"></p>
      <button type="submit" class="btn btn-primary">${escAttr(t('Ghi nhận kết quả QC (FR-IN-05/06/07/08)'))}</button>
    </form>
  `;
  document.getElementById('modal-backdrop').classList.add('open');
  document.getElementById('qc-modal-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const temp = document.getElementById('qc-temp');
    const error = document.getElementById('qc-error');
    const value = window.frostDecimal(temp.value);
    if (!Number.isFinite(value) || value < -50 || value > 50) {
      return fieldRetry(error, temp, 'Nhập lại nhiệt độ đo thực tế từ -50 đến 50°C.');
    }
    const res = await submitRetry(e.currentTarget, temp, error,
      () => api('/api/asn/qc', {
        method: 'POST',
        body: JSON.stringify({
          asn_id: asnId, core_temp: value,
          packaging_ok: document.getElementById('qc-pkg').value === 'true',
          defect_scope: document.getElementById('qc-scope').value,
          defect_weight_kg: document.getElementById('qc-def-w').value || 0,
          defect_note: document.getElementById('qc-note').value,
        }),
      }));
    if (!res) return;
    showToast(t('Kết quả QC: {status}', {status: statusLabel(res.status)}), false, res.status === 'quarantined');
    document.getElementById('modal-backdrop').classList.remove('open');
    await fetchDashboard();
  });
};

window.decideQuarantine = async function(asnId, decision) {
  await api('/api/asn/quarantine-decide', { method: 'POST', body: JSON.stringify({ asn_id: asnId, decision }) });
  const action = {tra_ncc: 'Trả NCC', tai_kiem: 'Tái kiểm'};
  showToast(t('Đã lưu phương án xử lý lô cách ly: {decision}', {decision: t(action[decision] || decision)}));
  await fetchDashboard();
};

function putawayExcludedReason(reason) {
  if (language === 'vi') return reason;
  const [bin, detail] = reason.split(/: (.*)/s);
  if (!detail) return reason;
  const patterns = [
    [/^Đang giữ chỗ bởi (?<user>.+)$/, 'Đang giữ chỗ bởi {user}'],
    [/^Vượt tải trọng \((?<calculation>.+)\)$/, 'Vượt tải trọng ({calculation})'],
    [/^Xung đột lây nhiễm chéo với (?<group>.+) tại (?<bin>\S+)$/, 'Xung đột lây nhiễm chéo với {group} tại {bin}'],
  ];
  for (const [pattern, key] of patterns) {
    const match = detail.match(pattern);
    if (match) {
      if (match.groups.group) match.groups.group = t(match.groups.group);
      return `${bin}: ${t(key, match.groups)}`;
    }
  }
  return `${bin}: ${t(detail)}`;
}

function putawayExceptionActions(asnId, zones = []) {
  if (!hasRole('manager')) return '';
  const transfer = zones.length ? `
    <label for="putaway-alternative-zone">${escAttr(t('Khu thay thế'))}</label>
    <select id="putaway-alternative-zone">
      ${zones.map(z => `<option value="${escAttr(z.id)}">${escAttr(t(z.name))} · ${escAttr(z.fill_pct)}%</option>`).join('')}
    </select>
    <button type="button" class="btn btn-sm" onclick="handlePutawayExc('${asnId}', 'chuyen_khu')">${escAttr(t('Chuyển sang khu cùng vùng nhiệt'))}</button>
  ` : `<span>${escAttr(t('Không có khu thay thế còn ô phù hợp.'))}</span>`;
  return `<div id="putaway-exception-actions" style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0;">
    <button type="button" class="btn btn-danger btn-sm" onclick="handlePutawayExc('${asnId}', 'tu_choi')">${escAttr(t('Từ chối nhận'))}</button>
    <button type="button" class="btn btn-sm" onclick="handlePutawayExc('${asnId}', 'cho')">${escAttr(t('Giữ ở khu chờ'))}</button>
    <div class="field" style="flex:1 1 100%;">${transfer}</div>
    <div id="putaway-exception-error" role="alert" style="color:var(--danger)"></div>
  </div>`;
}

window.openPutawayModal = async function(asnId) {
  const res = await api('/api/putaway/suggest', { method: 'POST', body: JSON.stringify({ asn_id: asnId, reserve: true }) });
  if (res.status === 'no_space' || res.zone_near_full_warning) playErrorBeep();
  renderPutawayModal(asnId, res);
};

function renderPutawayModal(asnId, res) {
  document.getElementById('modal-title').textContent = t('Gợi ý vị trí cất hàng · Giữ chỗ 20 phút · Xác nhận bằng QR');
  if (res.status === 'no_space') {
    document.getElementById('modal-body').innerHTML = `
      <div class="alert-item critical"><div><strong>${escAttr(t('Không còn vị trí phù hợp (FR-IN-13)!'))}</strong><div style="font-size:12px;">${escAttr(t('Lý do loại:'))} ${res.rejected_sample.map(reason => escAttr(putawayExcludedReason(reason))).join(' | ')}</div></div></div>
      ${putawayExceptionActions(asnId)}
    `;
    document.getElementById('modal-backdrop').classList.add('open');
    return;
  }
  document.getElementById('modal-body').innerHTML = `
    ${res.zone_near_full_warning ? `<div class="alert-item warning"><div><strong>${escAttr(t('Khu vực đang đạt ≥ 80% sức chứa (FR-IN-13)'))}</strong></div></div>${putawayExceptionActions(asnId, res.alternative_zones || [])}` : ''}
    <div style="margin-bottom:10px;font-size:13px;">${escAttr(t('Giữ chỗ ô {bin} đến {time} (20 phút, FR-IN-11).', {bin: res.reserved.bin_id, time: res.reserved.expires_at}))}</div>
    ${res.suggestions.map((s, idx) => `
      <div class="suggestion-card ${idx === 0 ? 'best' : ''}">
        <div>
          <strong>${idx === 0 ? '[' + escAttr(t('Tốt nhất')) + '] ' : ''}${escAttr(s.bin_id)}</strong> (${escAttr(t('{zone} • Tầng {level}', {zone: t(s.zone_name), level: s.level_num}))}) · <strong>${escAttr(t('Điểm: {score}/100', {score: s.total_score}))}</strong>
          <div style="font-size:12px;color:var(--text-muted);">${escAttr(t('Tải dự kiến: {fill}% · Cân bằng: {balance} · Gần cửa: {door} · Tầng: {level} · Nhóm: {group}', {fill: s.projected_fill_pct, balance: s.breakdown.balance, door: s.breakdown.door, level: s.breakdown.level_weight, group: s.breakdown.same_group}))}</div>
        </div>
      </div>
    `).join('')}
    <form id="putaway-confirm-form" style="margin-top:14px;display:flex;flex-wrap:wrap;gap:8px;">
      <input type="text" id="putaway-scan-bin" aria-label="${escAttr(t('Mã ô kệ'))}" placeholder="${escAttr(t('Quét hoặc nhập mã ô kệ'))}" style="flex:1 1 12rem;min-width:0;padding:9px;border-radius:8px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);" required />
      <button type="submit" class="btn btn-primary">${escAttr(t('Quét QR & Cất hàng (FR-IN-12)'))}</button>
    </form>
    <p id="putaway-error" role="alert" style="color:var(--danger)"></p>
  `;
  document.getElementById('modal-backdrop').classList.add('open');
  const binInput = document.getElementById('putaway-scan-bin');
  binInput.focus();
  document.getElementById('putaway-confirm-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = await submitRetry(e.currentTarget, binInput, document.getElementById('putaway-error'),
      () => api('/api/putaway/confirm', { method: 'POST', body: JSON.stringify({ asn_id: asnId, scanned_bin: binInput.value }) }));
    if (!ok) return;
    showToast('Cất hàng thành công & đã cập nhật Heatmap (FR-INV-04)!');
    document.getElementById('modal-backdrop').classList.remove('open');
    await fetchDashboard();
  });
}

window.handlePutawayExc = async function(asnId, decision) {
  const controls = document.getElementById('putaway-exception-actions');
  if (!controls || controls.dataset.saving) return;
  controls.dataset.saving = '1';
  const buttons = [...controls.querySelectorAll('button, select')];
  const selector = controls.querySelector('#putaway-alternative-zone');
  const inlineError = controls.querySelector('#putaway-exception-error');
  inlineError.textContent = '';
  const target_zone_id = decision === 'chuyen_khu' ? selector?.value : undefined;
  buttons.forEach(button => { button.disabled = true; });
  try {
    const res = await api('/api/putaway/exception', { method: 'POST', body: JSON.stringify({ asn_id: asnId, decision, target_zone_id }) });
    if (decision === 'chuyen_khu') {
      if (res.status !== 'ok') {
        inlineError.textContent = t('Khu đã chọn không còn ô phù hợp. Ô đang giữ không thay đổi.');
        playErrorBeep();
        return;
      }
      renderPutawayModal(asnId, res);
      showToast('Đã giữ ô tại khu thay thế. Quét mã ô mới để cất hàng.');
      await fetchDashboard();
      return;
    }
  } catch (_) {
    // api() already shows the server error. Leave the dialog open for retry.
    return;
  } finally {
    delete controls.dataset.saving;
    buttons.forEach(button => { button.disabled = false; });
  }
  const action = {tu_choi: 'Từ chối nhận', cho: 'Giữ ở khu chờ'};
  showToast(t('Đã lưu phương án xử lý ngoại lệ: {decision}', {decision: t(action[decision] || decision)}));
  document.getElementById('modal-backdrop').classList.remove('open');
  await fetchDashboard();
};

const weightsForm = document.getElementById('weights-form');
const weightsError = document.getElementById('weights-error');
const weightFields = {
  balance: document.getElementById('w-bal'), door: document.getElementById('w-door'),
  level_weight: document.getElementById('w-lvl'), same_group: document.getElementById('w-grp'),
};

function renderPutawayWeights(weights) {
  for (const [key, input] of Object.entries(weightFields)) input.value = weights[key];
}

function resetWeightDraft() {
  delete weightsForm.dataset.dirty;
  weightsError.textContent = '';
}

weightsForm.addEventListener('input', () => {
  weightsForm.dataset.dirty = '1';
  weightsError.textContent = '';
});

weightsForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!hasRole('manager', 'admin') || weightsForm.dataset.saving) return;
  const values = {};
  for (const [key, input] of Object.entries(weightFields)) {
    if (!/^[0-9]{1,3}$/.test(input.value) || Number(input.value) > 100 || input.validity.badInput) {
      fieldRetry(weightsError, input, 'Mỗi trọng số phải là số nguyên từ 0 đến 100 (FR-IN-10).');
      return;
    }
    values[key] = Number(input.value);
  }
  if (Object.values(values).reduce((sum, val) => sum + val, 0) !== 100) {
    fieldRetry(weightsError, weightFields.balance, 'Tổng 4 trọng số phải bằng 100% (FR-IN-10).');
    return;
  }

  weightsForm.dataset.saving = '1';
  weightsForm.dataset.dirty = '1';
  const session = authToken;
  const controls = [...Object.values(weightFields), weightsForm.querySelector('button[type="submit"]')];
  controls.forEach(control => { control.disabled = true; });
  try {
    const res = await api('/api/mis/weights', { method: 'POST', body: JSON.stringify(values) });
    if (session !== authToken) return;
    renderPutawayWeights(res.weights);
    showToast('Đã lưu trọng số xếp hạng Putaway.');
    await fetchDashboard();
    if (session === authToken) resetWeightDraft();
  } catch (err) {
    if (session === authToken) weightsError.textContent = workflowErrorText(err.message);
  } finally {
    delete weightsForm.dataset.saving;
    controls.forEach(control => { control.disabled = false; });
  }
});

// ---------------------------------------------------------------------------
// Inventory Module
// ---------------------------------------------------------------------------
function renderInventory(isBackground = false) {
  syncZoneSelect('inv-zone-filter', zoneLabel, 'Tất cả khu');
  // Safety Stock red banner (FR-INV-06)
  const lowSkus = appData.skus.filter(s => s.below_safety);
  document.getElementById('safety-alert-banner').innerHTML = lowSkus.length
    ? `<div class="alert-item critical"><div><strong>${escAttr(t('CẢNH BÁO ĐỎ SAFETY STOCK (FR-INV-06):'))}</strong> ${lowSkus.map(s => `${escAttr(skuDisplayName(s.sku_code, s.name))} (${s.safety_basis_kg}/${s.safety_stock_kg}kg)`).join(' • ')}</div></div>`
    : '';

  renderInventoryRows(appData.inventory);

  // SKU Form groups & incompatibility checkboxes
  const fgEntries = Object.entries(appData.food_groups);
  const skuGroup = document.getElementById('sku-group');
  if (!skuGroup.options.length) {
  skuGroup.innerHTML = fgEntries.map(([k, v]) => `<option value="${k}">${escAttr(t(v))}</option>`).join('');
  document.getElementById('sku-incompat-boxes').innerHTML = fgEntries.map(([k, v]) => `
    <label style="display:inline-flex;align-items:center;gap:4px;"><input type="checkbox" name="incompat" value="${k}" /> ${escAttr(t(v))}</label>
  `).join('');
    showGroupConflicts();
  }

  document.getElementById('sku-tbody').innerHTML = appData.skus.map(s => `
    <tr class="${s.below_safety ? 'row-danger' : ''}">
      <td><strong>${s.sku_code}</strong></td>
      <td>${escAttr(skuDisplayName(s.sku_code, s.name))} <span class="badge badge-primary">ABC: ${s.abc_class}</span></td>
      <td>${escAttr(t(s.food_group_label))}<div style="font-size:11px;color:var(--text-muted);">${escAttr(t('Cấm cạnh: {groups}', {groups:s.incompatible_groups.map(g => t(appData.food_groups[g] || g)).join(', ') || t('Không')}))}</div></td>
      <td>${s.temp_min}°C ~ ${s.temp_max}°C</td>
      <td><strong>${s.available_kg} kg</strong></td>
      <td>${s.safety_stock_kg} kg</td>
      <td><span class="badge ${s.active ? 'badge-success' : 'badge-danger'}">${statusLabel(s.active ? 'active' : 'inactive')}</span></td>
      <td><button class="btn btn-sm" onclick="toggleSku('${s.sku_code}')">${t(s.active ? 'Vô hiệu hóa' : 'Kích hoạt')}</button></td>
    </tr>
  `).join('');

  // Cycle Counts
  const cycleBody = document.getElementById('cycle-tbody');
  // Background updates must not remove the inline correction fields while editing.
  if (!isBackground || !cycleBody.contains(document.activeElement)) {
    cycleBody.innerHTML = appData.cycle_counts.map(task => `
    <tr>
      <td><strong>${task.id}</strong></td>
      <td>${task.bin_id}${task.status === 'pending' && hasRole('admin', 'manager', 'auditor') ? `<input type="text" id="cc-b-${task.id}" aria-label="${escAttr(t('Mã ô kệ'))}" placeholder="${escAttr(t('Quét hoặc nhập mã ô kệ'))}" style="display:block;width:150px;padding:4px;" />` : ''}</td>
      <td>${task.lot_code} (${t('Nhóm {group}', {group:task.abc_class})})</td>
      <td>${task.actual_weight_kg !== null ? task.actual_weight_kg + ' kg' : `<input type="number" id="cc-w-${task.id}" placeholder="${escAttr(t('Nhập SL đếm'))}" style="width:95px;padding:4px;" />`}</td>
      <td>${task.status === 'pending' ? t('Ẩn (Kiểm mù)') : `${task.diff_kg} kg (${task.diff_pct}%)`}</td>
      <td>${task.status === 'pending' ? `<input type="text" id="cc-r-${task.id}" placeholder="${escAttr(t('Lý do nếu lệch'))}" style="width:120px;padding:4px;" />` : escAttr(task.reason || '-')}</td>
      <td><span class="badge ${task.status === 'pending_approval' ? 'badge-warning' : task.status === 'approved' || task.status === 'matched' ? 'badge-success' : 'badge-primary'}">${statusLabel(task.status)}</span></td>
      <td>
        ${task.status === 'pending' && hasRole('admin', 'manager', 'auditor') ? `<button class="btn btn-primary btn-sm" onclick="submitCycle('${task.id}')">${escAttr(t('Gửi đếm'))}</button><p id="cc-error-${task.id}" role="alert" style="color:var(--danger)"></p>` : ''}
        ${task.status === 'pending_approval' && hasRole('admin', 'manager') ? `
          <button class="btn btn-primary btn-sm" onclick="approveCycle('${task.id}', true)">${escAttr(t('Duyệt'))}</button>
          <button class="btn btn-danger btn-sm" onclick="approveCycle('${task.id}', false)">${escAttr(t('Từ chối'))}</button>
        ` : ''}
      </td>
    </tr>
  `).join('');

  }

  // Transfers & Disposals
  document.getElementById('transfers-list').innerHTML = appData.transfers.length
    ? appData.transfers.map(tr => `<div class="suggestion-card" style="margin-top:0;"><div><strong>${tr.id}</strong>: ${tr.lot_code} (${escAttr(tr.sku_name)}) — ${tr.from_bin} &rarr; ${tr.to_bin} (${tr.weight_kg}kg)</div><span class="badge ${tr.status === 'completed' ? 'badge-success' : 'badge-warning'}">${statusLabel(tr.status)}</span>${tr.status === 'pending' && hasRole('admin', 'manager', 'putaway') ? `<button class="btn btn-primary btn-sm" onclick="completeTransfer('${tr.id}','${tr.from_bin}','${tr.to_bin}')">${escAttr(t('Xác nhận chuyển'))}</button>` : ''}</div>`).join('')
    : `<p style="font-size:13px;color:var(--text-muted);">${t('Chưa có lệnh luân chuyển nội bộ nào.')}</p>`;

  document.getElementById('disposal-tbody').innerHTML = appData.disposals.map(d => `
    <tr>
      <td><strong>${d.id}</strong></td>
      <td>${d.lot_code} (${escAttr(skuDisplayName(d.sku_code, d.sku_name))})</td>
      <td>${d.bin_id}</td>
      <td>${d.weight_kg} kg</td>
      <td>${escAttr(d.reason)}</td>
      <td><span class="badge ${d.status === 'approved' ? 'badge-success' : d.status === 'rejected' ? 'badge-danger' : 'badge-warning'}">${statusLabel(d.status)}</span></td>
      <td>
        ${d.status === 'pending' ? `
          <button class="btn btn-primary btn-sm" onclick="approveDisposal('${d.id}', true)">${escAttr(t('Duyệt hủy'))}</button>
          <button class="btn btn-sm" onclick="approveDisposal('${d.id}', false)">${escAttr(t('Từ chối'))}</button>
        ` : `<button class="btn btn-sm" onclick="downloadReport('disposal', 'pdf', '${d.id}')">${escAttr(t('Tải PDF'))}</button>`}
      </td>
    </tr>
  `).join('');
}

function renderInventoryRows(rows) {
  const q = document.getElementById('inv-search').value.trim().toLowerCase();
  const zf = document.getElementById('inv-zone-filter').value;
  const filtered = rows.filter(r => {
    const matchQ = !q || `${r.lot_code} ${r.sku_code} ${r.sku_name} ${r.bin_id}`.toLowerCase().includes(q);
    const matchZ = !zf || r.zone_id === zf;
    return matchQ && matchZ;
  });

  document.getElementById('inventory-tbody').innerHTML = filtered.map(r => {
    const stBadge = r.status === 'expired' || r.status === 'quarantined'
      ? 'badge-danger'
      : r.status === 'near_expiry'
        ? 'badge-warning'
        : 'badge-success';
    return `
      <tr>
        <td>${qrPreview(r.qr_svg, r.lot_code, r.qr_content, r.qr_url)}</td>
        <td><strong>${r.lot_code}</strong><div style="font-size:11px;color:var(--text-muted);">${r.sku_code} (ABC: ${r.abc_class})</div></td>
        <td>${escAttr(skuDisplayName(r.sku_code, r.sku_name))}<div style="font-size:11px;color:var(--text-muted);">${escAttr(t(appData.food_groups[r.food_group] || r.food_group))}</div></td>
        <td><span class="badge badge-primary">${r.bin_id}</span><div style="font-size:11px;color:var(--text-muted);">${t('Khu {zone} • Dãy {row} • Tầng {level}', {zone:r.zone_id, row:r.row_num, level:r.level_num})}</div></td>
        <td><strong>${r.weight_kg} kg</strong><div style="font-size:11px;color:var(--text-muted);">${r.volume_m3} m³ • ${t('Lưu {days} ngày', {days:r.days_in_storage})}</div></td>
        <td>${r.expiry_date}<div style="font-size:11px;color:var(--text-muted);">${t('Còn {days} ngày', {days:r.days_to_expiry})}</div></td>
        <td><span class="badge ${stBadge}">${statusLabel(r.status)}</span> ${r.bin_quarantined ? `<span class="badge badge-purple">${t('Ô Cách ly')}</span>` : ''}
          ${r.allocation_disabled ? `<span class="badge badge-warning">${escAttr(t('Đang ngừng cấp phát'))}</span>` : ''}</td>
        <td><button class="btn btn-sm" onclick="openBinModal('${r.bin_id}')">${escAttr(t('Chi tiết ô'))}</button>
          ${hasRole('admin','manager') ? `<button class="btn btn-sm" onclick="openLotMaster('${r.id}')">${escAttr(t('Sửa thông tin lô'))}</button>` : ''}</td>
      </tr>
    `;
  }).join('');
}

window.openLotMaster = function(lotId) {
  const lot = appData?.inventory.find(r => r.id === lotId);
  if (!lot || !hasRole('admin','manager')) return;
  const modal = document.getElementById('modal-backdrop');
  document.getElementById('modal-title').textContent = t('Sửa thông tin lô') + ' · ' + lot.lot_code;
  document.getElementById('modal-body').innerHTML = `
    <form id="lot-master-form" class="form-grid form-grid-aligned" novalidate>
      <div class="field"><label for="lot-master-exp">${escAttr(t('Hạn sử dụng'))}</label>
        <input id="lot-master-exp" type="date" value="${escAttr(lot.expiry_date)}"></div>
      <div class="field"><label for="lot-master-supplier">${escAttr(t('Nhà cung cấp'))}</label>
        <input id="lot-master-supplier" type="text" value="${escAttr(lot.supplier)}"></div>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit">${escAttr(t('Lưu thông tin lô'))}</button>
        <button class="btn" id="lot-master-allocation" type="button">${escAttr(t(lot.allocation_disabled ? 'Mở cấp phát cho đơn mới' : 'Ngừng cấp phát cho đơn mới'))}</button>
        <p id="lot-master-error" role="alert" style="color:var(--danger)"></p>
      </div>
    </form>`;
  const form = document.getElementById('lot-master-form');
  const error = document.getElementById('lot-master-error');
  const expiry = document.getElementById('lot-master-exp');
  const supplier = document.getElementById('lot-master-supplier');
  const set = document.getElementById('lot-master-allocation');
  async function change(path, payload) {
    if (form.dataset.saving) return;
    form.dataset.saving = '1';
    error.textContent = '';
    const buttons = Array.from(form.querySelectorAll('button'));
    buttons.forEach(btn => {btn.disabled = true;});
    try {
      await api(path,{method:'POST',body:JSON.stringify({lot_id:lot.id,...payload})});
    } catch (err) {
      error.textContent = t(err.message);
      return;
    } finally {
      delete form.dataset.saving;
      buttons.forEach(btn => {btn.disabled = false;});
    }
    modal.classList.remove('open');
    showToast('Đã cập nhật lô hàng.');
    await fetchDashboard();
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    change('/api/lot/update',{expiry_date:expiry.value,supplier:supplier.value});
  });
  set.addEventListener('click', () => {
    if (!window.confirm(t('Đổi quyền cấp phát cho đơn mới? Tồn thực tế vẫn giữ nguyên.'))) return;
    change('/api/lot/allocation',{disabled:!lot.allocation_disabled});
  });
  modal.classList.add('open');
};

// Start from the saved matrix so saving a SKU never clears it by accident.
function showGroupConflicts() {
  const group = document.getElementById('sku-group').value;
  const saved = appData.incompatibility_matrix[group] || [];
  document.querySelectorAll('input[name="incompat"]').forEach(box => {
    box.checked = saved.includes(box.value);
    box.disabled = box.value === group;
  });
}
document.getElementById('sku-group').addEventListener('change', showGroupConflicts);
document.getElementById('sku-code').addEventListener('change', () => {
  const sku = appData.skus.find(s => s.sku_code === document.getElementById('sku-code').value.trim().toUpperCase());
  if (!sku) return;
  for (const [id, value] of [['sku-name', sku.name], ['sku-group', sku.food_group], ['sku-tmin', sku.temp_min],
    ['sku-tmax', sku.temp_max], ['sku-shelf', sku.shelf_life_days], ['sku-near', sku.near_expiry_days],
    ['sku-safety', sku.safety_stock_kg], ['sku-freq', sku.outbound_freq]]) document.getElementById(id).value = value;
  showGroupConflicts();
});

let inventorySearchVersion = 0;
document.getElementById('inv-search').addEventListener('input', async () => {
  const q = document.getElementById('inv-search').value.trim();
  const z = document.getElementById('inv-zone-filter').value;
  const version = ++inventorySearchVersion;
  const session = authToken;
  if (appData) renderInventoryRows(appData.inventory);
  try {
    const data = await api(`/api/inventory/search?q=${encodeURIComponent(q)}&zone_id=${encodeURIComponent(z)}`);
    // An earlier request can finish after the user changes the query or zone.
    if (version === inventorySearchVersion && session === authToken) {
      renderInventoryRows(data.rows);
    }
  } catch (_) {
    // The shared API handler handles session expiry and application errors.
  }
});
document.getElementById('inv-zone-filter').addEventListener('change', () => {
  ++inventorySearchVersion;
  if (appData) renderInventoryRows(appData.inventory);
});

document.getElementById('btn-expiry-scan').addEventListener('click', async () => {
  const res = await api('/api/inventory/expiry-scan', { method: 'POST' });
  showToast(`Đã quét ${res.scanned} lô hàng, cập nhật ${res.changed} lô (FR-INV-03).`);
  await fetchDashboard();
});

document.getElementById('sku-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const incompat = [...document.querySelectorAll('input[name="incompat"]:checked')].map(el => el.value);
  await api('/api/sku/upsert', {
    method: 'POST',
    body: JSON.stringify({
      sku_code: document.getElementById('sku-code').value,
      name: document.getElementById('sku-name').value,
      food_group: document.getElementById('sku-group').value,
      temp_min: document.getElementById('sku-tmin').value,
      temp_max: document.getElementById('sku-tmax').value,
      shelf_life_days: document.getElementById('sku-shelf').value,
      near_expiry_days: document.getElementById('sku-near').value,
      safety_stock_kg: document.getElementById('sku-safety').value,
      outbound_freq: document.getElementById('sku-freq').value,
      incompatible_groups: incompat,
    }),
  });
  showToast('Đã lưu SKU & Ma trận chống lây nhiễm chéo.');
  await fetchDashboard();
});

window.toggleSku = async function(code) {
  await api('/api/sku/toggle', { method: 'POST', body: JSON.stringify({ sku_code: code }) });
  showToast(`Đã cập nhật trạng thái SKU ${code} (Không xóa vật lý).`);
  await fetchDashboard();
};

document.getElementById('btn-gen-cycle').addEventListener('click', async () => {
  const res = await api('/api/cycle/generate', { method: 'POST' });
  showToast(t('Đã tạo {count} nhiệm vụ kiểm kê luân phiên ABC.', {count: res.tasks.length}));
  await fetchDashboard();
});

window.submitCycle = async function(taskId) {
  const bin = document.getElementById(`cc-b-${taskId}`);
  const weight = document.getElementById(`cc-w-${taskId}`);
  const reason = document.getElementById(`cc-r-${taskId}`);
  const error = document.getElementById(`cc-error-${taskId}`);
  const actual = window.frostDecimal(weight.value);
  if (!bin.value.trim()) return fieldRetry(error, bin, 'Mã không được để trống. Nhập hoặc quét lại.');
  if (!Number.isFinite(actual) || actual < 0) return fieldRetry(error, weight, 'Nhập lại khối lượng thực tế từ 0 kg trở lên.');
  error.textContent = '';
  let res;
  try {
    res = await api('/api/cycle/submit', { method: 'POST', body: JSON.stringify({ task_id: taskId, scanned_bin: bin.value, actual_weight: actual, reason: reason.value }) });
  } catch (err) {
    return fieldRetry(error, /nhập lý do/.test(err.message) ? reason : /Vị trí quét/.test(err.message) ? bin : weight, err.message || 'Chưa lưu được kiểm kê.');
  }
  showToast(t('Kiểm kê {status}: lệch {weight} kg.', {status: statusLabel(res.task.status), weight: res.task.diff_kg}));
  await fetchDashboard();
};

window.approveCycle = async function(taskId, approve) {
  await api('/api/cycle/approve', { method: 'POST', body: JSON.stringify({ task_id: taskId, approve }) });
  showToast(approve ? 'Đã duyệt điều chỉnh tồn kho!' : 'Đã từ chối điều chỉnh.');
  await fetchDashboard();
};

window.approveDisposal = async function(did, approve) {
  await api('/api/disposal/approve', { method: 'POST', body: JSON.stringify({ disposal_id: did, approve }) });
  showToast(approve ? 'Đã phê duyệt tiêu hủy & giải phóng ô kệ.' : 'Đã từ chối tiêu hủy.');
  await fetchDashboard();
};

document.getElementById('btn-export-disposal-pdf').addEventListener('click', (e) => {
  e.preventDefault();
  downloadReport('disposal', 'pdf');
});

// ---------------------------------------------------------------------------
// Outbound Module
// ---------------------------------------------------------------------------
function renderOutbound() {
  const skuSelect = document.getElementById('ord-sku');
  const selectedSku = skuSelect.value;
  const hasRenderedSkus = skuSelect.options.length > 0;
  const activeSkus = appData.skus.filter(s => s.active);
  const options = `<option value="" disabled>${escAttr(t('Chọn mã SKU'))}</option>` + activeSkus.map(s =>
    `<option value="${escAttr(s.sku_code)}">${escAttr(s.sku_code)} — ${escAttr(skuDisplayName(s.sku_code, s.name))} (${t('Khả dụng: {kg} kg', {kg: s.available_kg})})</option>`
  ).join('');
  if (skuSelect.innerHTML !== options) {
    skuSelect.innerHTML = options;
    skuSelect.value = hasRenderedSkus
      ? (activeSkus.some(s => s.sku_code === selectedSku) ? selectedSku : '')
      : (activeSkus[0]?.sku_code || '');
  }

  document.getElementById('orders-tbody').innerHTML = appData.orders.map(o => {
    const pickHtml = o.assigned_lots.length
      ? o.assigned_lots.map(ln => `
          <div style="font-size:12px;">
            ${t('Kệ')} <strong>${ln.bin_id}</strong> (${t('Tầng')} ${ln.level_num}) • ${t('Lô')} <strong>${ln.lot_code}</strong> • ${ln.take_kg} kg (${t('HSD')} ${ln.expiry_date})
            ${ln.picked ? `<span class="badge badge-success">${t('Đã lấy')}</span>` : `<span class="badge badge-warning">${t('Chờ lấy')}</span>`}
          </div>
        `).join('')
      : `<span style="color:var(--text-muted);font-size:12px;">${t('Chưa gán FEFO')}</span>`;

    let actHtml = '';
    if (o.status === 'fefo_assigned' && hasRole('admin', 'manager', 'picker', 'outbound')) {
      actHtml = `<button class="btn btn-primary btn-touch" onclick="openPickModal('${o.id}')">${t('Quét lấy hàng FEFO (FR-OUT-05)')}</button>`;
    } else if (o.status === 'picked' && hasRole('admin', 'manager', 'packer', 'outbound')) {
      actHtml = `<button class="btn btn-primary btn-sm" onclick="packOrder('${o.id}')">${t('Đóng gói & Sinh QR (FR-OUT-06)')}</button>`;
    } else if (o.status === 'packed') {
      if (hasRole('admin', 'manager', 'outbound')) {
        actHtml = `<button class="btn btn-primary btn-sm" onclick="handoverOrder('${o.id}', ${o.requested_weight_kg})">${t('Bàn giao Tài xế (FR-OUT-07)')}</button>`;
      }
      if (hasRole('admin', 'manager', 'packer', 'outbound')) {
        actHtml += `<button class="btn btn-sm" onclick="downloadReport('shipping_label','pdf','${o.id}')">${t('In Tem PDF')}</button>`;
      }
    } else if (o.status === 'handed_over') {
      if (hasRole('admin', 'manager', 'outbound')) {
        actHtml = `<button class="btn btn-sm" onclick="downloadReport('handover','pdf','${o.id}')">${t('Tải biên bản bàn giao')}</button>`;
      }
      if (hasRole('manager', 'outbound')) {
        if (o.handover_printed_at) {
          actHtml += `<span class="badge badge-success">${t('Đã xác nhận in')}</span>
            <button class="btn btn-primary btn-sm" onclick="shipOrder('${o.id}')">${t('Xác nhận Đã xuất kho (FR-OUT-09)')}</button>`;
        } else {
          actHtml += `<button class="btn btn-sm" onclick="confirmHandoverPrint('${o.id}')">${t('Xác nhận đã in biên bản')}</button>`;
        }
      }
    } else if (o.status === 'shipped') {
      actHtml = `<span class="badge badge-success">${statusLabel('shipped')} (${o.tracking_code})</span>`;
    }
    if (o.tracking_qr_svg) {
      actHtml += qrPreview(o.tracking_qr_svg, o.tracking_code, o.tracking_qr_content, o.tracking_qr_url);
    }

    const customerName = demoCustomerDisplayName(o);
    const originalCustomerName = customerName !== o.customer_name
      ? `<div lang="vi" style="font-size:11px;color:var(--text-muted);">${escAttr(o.customer_name)}</div>`
      : '';

    return `
      <tr>
        <td>${hasRole('admin', 'manager', 'outbound') && !o.wave_id && ['pending', 'fefo_assigned'].includes(o.status) ? `<input type="checkbox" class="wave-chk" aria-label="${t('Chọn đơn để gom Wave')}" value="${o.id}" />` : ''}</td>
        <td><strong>${o.order_code}</strong>${o.wave_id ? `<div class="badge badge-primary">${o.wave_id}</div>` : ''}</td>
        <td>${escAttr(customerName)}${originalCustomerName}<div style="font-size:11px;color:var(--text-muted);">${escAttr(o.customer_contact)}</div></td>
        <td>${escAttr(skuDisplayName(o.sku_code, o.sku_name))}<div style="font-size:12px;font-weight:700;">${o.requested_weight_kg} kg</div></td>
        <td>${pickHtml}</td>
        <td><span class="badge badge-primary">${statusLabel(o.status, 'order')}</span></td>
        <td><div style="display:flex;gap:6px;flex-wrap:wrap;">${actHtml}</div></td>
      </tr>
    `;
  }).join('');

  document.getElementById('notif-log-list').innerHTML = appData.notifications_log.length
    ? appData.notifications_log.map(n => `<div class="alert-item"><div><strong>${escAttr(n.customer)}</strong> (${n.timestamp})<div style="font-size:12px;color:var(--text-muted);">${escAttr(localizedAuditDetail({detail:n.message}))}</div></div></div>`).join('')
    : `<p style="font-size:13px;color:var(--text-muted);">${t('Chưa có thông báo xuất kho nào.')}</p>`;
}

document.getElementById('order-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const weight = document.getElementById('ord-qty');
  const error = document.getElementById('ord-qty-error');
  const amount = window.frostDecimal(weight.value);
  if (!Number.isFinite(amount) || amount <= 0 || Number(amount.toFixed(1)) !== amount) {
    return fieldRetry(error, weight, 'Khối lượng đặt phải lớn hơn 0 và tối đa một chữ số thập phân.');
  }
  const res = await submitRetry(e.currentTarget, weight, error, () => api('/api/order/create', {
    method: 'POST',
    body: JSON.stringify({
      customer_name: document.getElementById('ord-cust').value,
      customer_contact: document.getElementById('ord-contact').value,
      sku_code: document.getElementById('ord-sku').value,
      requested_weight_kg: amount,
    }),
  }));
  if (!res) return;
  showToast(t('Đã tạo đơn {code} & tự động gán lô FEFO.', {code: res.order.order_code}));
  await fetchDashboard();
});

document.getElementById('btn-create-wave').addEventListener('click', async () => {
  const ids = [...document.querySelectorAll('.wave-chk:checked')].map(el => el.value);
  const res = await api('/api/order/wave', { method: 'POST', body: JSON.stringify({ order_ids: ids, criteria: document.getElementById('wave-criteria').value }) });
  showToast(t('Đã gom Wave {code} cho {count} đơn.', {code: res.wave.id, count: res.wave.order_ids.length}));
  await fetchDashboard();
});

window.openPickModal = async function(orderId) {
  const o = appData.orders.find(x => x.id === orderId);
  if (!o) return;
  let pick;
  try {
    pick = await api('/api/order/pick/start', { method: 'POST', body: JSON.stringify({ order_id: orderId }) });
  } catch (_) { return; }
  const next = pick.line;
  document.getElementById('modal-title').textContent = `${t('Picking List')} — ${o.order_code} (FR-OUT-05 / FR-INV-07)`;
  document.getElementById('modal-body').innerHTML = `
    <div class="zone-card" style="margin-bottom:12px;">
      <div>${t('Đến:')} <strong>${t('Khu')} ${next.zone_id} &rarr; ${t('Dãy')} ${next.row_num} &rarr; ${t('Tầng')} ${next.level_num} &rarr; ${t('Ô')} ${next.bin_id}</strong></div>
      <div>${t('Lô FEFO yêu cầu:')} <strong>${next.lot_code}</strong> (${next.take_kg} kg • ${t('HSD')} ${next.expiry_date})</div>
    </div>
    <form id="pick-scan-form" style="display:flex;gap:8px;flex-wrap:wrap;">
      <input type="text" id="pick-scan-code" aria-label="${t('Mã lô FEFO')}" placeholder="${t('Quét hoặc nhập mã lô')}" style="flex:1;padding:10px;border-radius:8px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);" required />
      <button type="submit" class="btn btn-primary btn-touch">${t('Xác nhận Lấy hàng')}</button>
    </form>
    <p id="pick-error" role="alert" style="color:var(--danger)"></p>
  `;
  document.getElementById('modal-backdrop').classList.add('open');
  const lotInput = document.getElementById('pick-scan-code');
  lotInput.focus();
  document.getElementById('pick-scan-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = await submitRetry(e.currentTarget, lotInput, document.getElementById('pick-error'),
      () => api('/api/order/pick', { method: 'POST', body: JSON.stringify({ order_id: orderId, scanned_lot: lotInput.value, pick_token: pick.pick_token }) }));
    if (!ok) return;
    showToast('Khớp lô FEFO! Đã lấy hàng thành công.');
    document.getElementById('modal-backdrop').classList.remove('open');
    await fetchDashboard();
  });
};

window.packOrder = async function(oid) {
  const res = await api('/api/order/pack', { method: 'POST', body: JSON.stringify({ order_id: oid }) });
  showToast(t('Đã đóng gói & sinh vận đơn {code}.', {code: res.order.tracking_code}));
  await fetchDashboard();
};

window.handoverOrder = function(oid, expectedKg) {
  document.getElementById('modal-title').textContent = t('Bàn giao Tài xế');
  document.getElementById('modal-body').innerHTML = `
    <form id="handover-form" novalidate>
      <p>${t('Khối lượng dự kiến:')} <strong>${expectedKg} kg</strong></p>
      <div class="field"><label for="handover-driver">${t('Tên tài xế xe tải')}</label><input id="handover-driver" required /></div>
      <div class="field"><label for="handover-weight">${t('Khối lượng thực giao (kg)')}</label>
        <input id="handover-weight" inputmode="decimal" aria-describedby="handover-error" required /></div>
      <p id="handover-error" role="alert" style="color:var(--danger);font-size:13px;"></p>
      <button id="handover-next" type="submit" class="btn btn-primary">${t('Tiếp tục ký')}</button>
      <div id="handover-sign-stage" hidden>
        <div class="field"><label for="handover-signature">${t('Chữ ký xác nhận điện tử')}</label>
          <input id="handover-signature" aria-describedby="handover-error" /></div>
        <button id="handover-save" type="submit" class="btn btn-primary">${t('Lưu bàn giao')}</button>
      </div>
    </form>
  `;
  document.getElementById('modal-backdrop').classList.add('open');
  const form = document.getElementById('handover-form');
  const driver = document.getElementById('handover-driver');
  const weight = document.getElementById('handover-weight');
  const signature = document.getElementById('handover-signature');
  const stage = document.getElementById('handover-sign-stage');
  const next = document.getElementById('handover-next');
  const save = document.getElementById('handover-save');
  const error = document.getElementById('handover-error');
  let stateChanged = false;
  const resetSignature = () => {
    stage.hidden = true;
    next.style.display = '';
    signature.value = '';
    error.textContent = '';
  };
  weight.addEventListener('input', resetSignature);
  driver.addEventListener('input', resetSignature);
  driver.focus();
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (stateChanged || save.disabled) return;
    error.textContent = '';
    if (!driver.value.trim()) return fieldRetry(error, driver, 'Nhập tên tài xế.');
    const actualKg = window.frostDecimal(weight.value);
    if (!Number.isFinite(actualKg) || actualKg <= 0) return fieldRetry(error, weight, 'Nhập khối lượng thực giao lớn hơn 0.');
    if (actualKg !== expectedKg) return fieldRetry(error, weight, t('Khối lượng thực giao {actual} kg không khớp đơn {expected} kg. Kiểm tra cân và nhập lại; chưa thể ký.', {actual: actualKg, expected: expectedKg}));
    if (stage.hidden) {
      stage.hidden = false;
      next.style.display = 'none';
      signature.focus();
      return;
    }
    if (!signature.value.trim()) return fieldRetry(error, signature, 'Nhập chữ ký xác nhận của tài xế.');
    save.disabled = true;
    try {
      await api('/api/order/handover', { method: 'POST', body: JSON.stringify({ order_id: oid, driver_name: driver.value.trim(), signature: signature.value.trim(), actual_kg: actualKg }) });
    } catch (err) {
      if (err.code !== 'handover_order_state') {
        return fieldRetry(error, signature, err.message || 'Chưa lưu được bàn giao. Vui lòng thử lại.');
      }
      stateChanged = true;
      if (form.isConnected) {
        // This draft no longer matches the order. Do not invite a second signature.
        stage.hidden = true;
        signature.value = '';
        driver.disabled = true;
        weight.disabled = true;
        next.hidden = true;
        error.textContent = workflowErrorText(err.message);
        const back = document.createElement('button');
        back.type = 'button';
        back.className = 'btn';
        back.id = 'handover-return';
        back.textContent = t('Đóng và xem danh sách đơn');
        back.addEventListener('click', () => document.getElementById('modal-close').click());
        form.append(back);
        if (document.getElementById('modal-backdrop').classList.contains('open')) back.focus();
      }
      await fetchDashboard().catch(() => {});
      return;
    } finally {
      if (!stateChanged) save.disabled = false;
    }
    showToast('Tài xế đã ký biên bản bàn giao (FR-OUT-07).');
    document.getElementById('modal-backdrop').classList.remove('open');
    await fetchDashboard();
  });
};

window.confirmHandoverPrint = async function(oid) {
  if (!window.confirm(t('Bạn đã in biên bản bàn giao cho tài xế? Chỉ xác nhận sau khi in xong.'))) return;
  await api('/api/order/handover/confirm-print', { method: 'POST', body: JSON.stringify({ order_id: oid }) });
  showToast('Đã lưu xác nhận in biên bản. Có thể chốt xuất kho.');
  await fetchDashboard();
};

window.shipOrder = async function(oid) {
  try {
    await api('/api/order/ship', { method: 'POST', body: JSON.stringify({ order_id: oid }) });
  } catch (_) { return; }
  showToast('Đã xác nhận xuất kho, trừ tồn & gửi Email/SMS thông báo khách hàng (FR-OUT-08/09)!');
  await fetchDashboard();
};

// ---------------------------------------------------------------------------
// Bottlenecks, Rebalance & Alerts
// ---------------------------------------------------------------------------
function renderBottlenecks() {
  const bn = appData.bottlenecks;
  const seconds = value => value == null ? t('Chưa có mẫu') : t('{sec} giây', {sec:value});
  document.getElementById('dock-time-label').textContent = t('TB nhận tại cửa (quét → đối chiếu): {duration}', {duration:seconds(bn.dock_avg_receiving_sec)});
  document.getElementById('dock-qc-label').textContent = bn.dock_unattributed_qc_temp_count
    ? t('QC lệch nhiệt chưa xác định khu (24 giờ): {count}', {count:bn.dock_unattributed_qc_temp_count}) : '';

  const bnHtml = bn.zones.map(z => `
    <div class="alert-item ${z.has_bottleneck ? 'critical' : ''}" style="border-left-color: ${z.has_bottleneck ? 'var(--danger)' : 'var(--success)'};">
      <div>
        <strong>${escAttr(t(z.zone_name))}</strong>
        <div style="font-size:12px;color:var(--text-muted);margin-top:2px;">
          ${t('Đầy: {fill}% | TB cất: {put} | TB lấy: {pick} | Mẫu nhiệt lệch (24 giờ): {faults}', {fill:z.fill_pct, put:seconds(z.avg_putaway_sec), pick:seconds(z.avg_pick_sec), faults:z.temp_anomaly_count})}
        </div>
        <div style="font-size:12px;color:var(--text-muted);margin-top:4px;">
          ${escAttr(t('QC tại cửa lệch nhiệt, hàng phù hợp khu này (24 giờ): {count}', {count:z.qc_temp_anomaly_count}))}
        </div>
        <div style="margin-top:6px;">
          ${z.bottleneck_types.length
            ? z.bottleneck_types.map(kind => `<span class="badge badge-danger" style="margin-right:4px;">${escAttr(t(kind))}</span>`).join('')
            : `<span class="badge badge-success">${t('Vận hành ổn định')}</span>`}
        </div>
      </div>
    </div>
  `).join('');

  document.getElementById('overview-bottleneck-list').innerHTML = bnHtml;
  document.getElementById('full-bottleneck-table').innerHTML = bnHtml;

  document.getElementById('full-rebalance-list').innerHTML = appData.rebalance.length
    ? appData.rebalance.map(r => `
        <div class="suggestion-card" style="margin-top:0;">
          <div><strong>${escAttr(r.sku_name)}</strong> (${r.lot_code}, ${r.weight_kg}kg)<div style="font-size:12px;color:var(--text-muted);">${r.from_bin} (${r.from_fill}%) &rarr; ${r.to_bin} (${r.to_fill}%)</div></div>
          ${hasRole('manager') ? `<button class="btn btn-primary btn-sm" onclick="quickRebalance('${r.lot_id}','${r.to_bin}')">${t('Lập lệnh điều chuyển')}</button>` : ''}
        </div>
      `).join('')
    : `<p style="font-size:13px;color:var(--text-muted);">${t('Tải trọng các kệ đang cân bằng.')}</p>`;

  document.getElementById('low-fill-list').innerHTML = appData.low_fill_consolidation.length
    ? appData.low_fill_consolidation.map(c => `
        <div class="suggestion-card" style="margin-top:0;">
          <div><strong>${escAttr(t('Ô {bin} ({fill}% < 30%)', {bin:c.from_bin, fill:c.from_fill}))}</strong><div style="font-size:12px;color:var(--text-muted);">${escAttr(c.sku_name)} (${c.weight_kg}kg)${c.to_bin ? ` &rarr; ${t('Gợi ý dồn sang {bin} ({fill}%)', {bin:c.to_bin, fill:c.to_fill})}` : ''}</div></div>
          ${c.to_bin && hasRole('manager') ? `<button class="btn btn-sm" onclick="quickRebalance('${c.lot_id}','${c.to_bin}')">${t('Lập lệnh dồn hàng')}</button>` : ''}
        </div>
      `).join('')
    : `<p style="font-size:13px;color:var(--text-muted);">${t('Không có ô kệ lấp đầy dưới 30%.')}</p>`;
}

window.quickRebalance = async function(lotId, toBin) {
  await api('/api/transfer/create', { method: 'POST', body: JSON.stringify({ lot_id: lotId, to_bin: toBin, execute_now: false }) });
  showToast(t('Đã lập lệnh chuyển sang ô {id}.', {id:toBin}));
  await fetchDashboard();
};

function renderAlerts() {
  const renderList = (list) => list.length
    ? list.map(a => { const label = localizedWarehouseAlert(a); return `
        <div class="alert-item ${a.severity} ${a.acknowledged ? 'acked' : ''}">
          <div><strong>${escAttr(label.title)}</strong><div style="font-size:12px;color:var(--text-muted);">${escAttr(label.message)}</div></div>
          ${a.acknowledged ? `<span class="badge badge-success">${t('Đã xử lý')}</span>` : hasRole('admin', 'manager') ? `<button class="btn btn-sm" onclick="ackAlert('${a.id}')">${t('Xác nhận')}</button>` : ''}
        </div>
      `; }).join('')
    : `<p style="font-size:13px;color:var(--text-muted);">${t('Không có cảnh báo.')}</p>`;

  document.getElementById('overview-alerts-list').innerHTML = renderList(appData.alerts.filter(a => !a.acknowledged).slice(0, 4));
  document.getElementById('full-alerts-list').innerHTML = renderList(appData.alerts);
}

window.ackAlert = async function(aid) {
  await api('/api/alerts/ack', { method: 'POST', body: JSON.stringify({ alert_id: aid }) });
  await fetchDashboard();
};

// ---------------------------------------------------------------------------
// Reports & Audit Trail
// ---------------------------------------------------------------------------
function renderReports() {
  const maxVal = Math.max(1, ...appData.monthly_disposal_history.map(m => m.expired + m.temp_damage));
  document.getElementById('disposal-chart').innerHTML = appData.monthly_disposal_history.map(m => {
    const hExp = Math.round((m.expired / maxVal) * 130);
    const hTmp = Math.round((m.temp_damage / maxVal) * 130);
    return `
      <div class="bar-col">
        <div style="font-size:11px;font-weight:700;">${m.expired + m.temp_damage}</div>
        <div class="bar-stack">
          <div class="bar-exp" style="height:${hExp}px;" title="Quá hạn: ${m.expired}"></div>
          <div class="bar-temp" style="height:${hTmp}px;" title="Hư hỏng nhiệt: ${m.temp_damage}"></div>
        </div>
        <div style="font-size:11px;color:var(--text-muted);">${m.month}</div>
      </div>
    `;
  }).join('');

  renderCurrentAudit(true);
}

function resetAuditTrace() {
  auditSearch?.abort();
  auditSearch = null;
  auditTrace = null;
  document.getElementById('audit-filter-form').reset();
}

function renderCurrentAudit(preserveTrace = false) {
  if (!hasRole('admin', 'manager', 'accountant', 'director')) {
    if (auditSearch || auditTrace) resetAuditTrace();
    renderAuditRows([]);
    return;
  }
  if (preserveTrace && auditTrace !== null) return;
  renderAuditRows(auditTrace ?? appData.audit_logs, auditTrace !== null);
}

function renderAuditRows(logs, filtered = false) {
  if (filtered && logs.length === 0) {
    document.getElementById('audit-tbody').innerHTML = `<tr><td colspan="6">${escAttr(auditT('Không có bản ghi phù hợp.'))}</td></tr>`;
    return;
  }
  document.getElementById('audit-tbody').innerHTML = logs.map(l => `
    <tr>
      <td>${escAttr(l.timestamp)}</td>
      <td><strong>${escAttr(l.username)}</strong> (${escAttr(localizedAuditRole(l.role))})${l.user_id ? `<br><code class="audit-actor-id">${escAttr(l.user_id)}</code>` : ''}</td>
      <td><span class="badge badge-primary">${escAttr(auditT(l.module))}</span></td>
      <td>${escAttr(localizedAuditAction(l.action))}</td>
      <td><strong>${escAttr(l.target_id)}</strong></td>
      <td style="font-size:12px;color:var(--text-muted);">${escAttr(localizedAuditDetail(l))}</td>
    </tr>
  `).join('');
}

document.getElementById('audit-filter-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const q = document.getElementById('audit-q').value.trim();
  const u = document.getElementById('audit-user').value.trim();
  auditSearch?.abort();
  if (!q && !u) {
    resetAuditTrace();
    renderCurrentAudit();
    return;
  }
  const search = new AbortController();
  auditSearch = search;
  const token = authToken;
  try {
    const params = new URLSearchParams({ q, user: u });
    const res = await api(`/api/audit/trace?${params}`, {signal: search.signal});
    if (auditSearch !== search || authToken !== token) return;
    auditTrace = res.logs;
    renderCurrentAudit();
  } catch {
    // The API displays failed responses. A superseded request is intentionally ignored.
  } finally {
    if (auditSearch === search) auditSearch = null;
  }
});

window.downloadReport = function(kind, fmt, id = '') {
  const days = document.getElementById('aging-days')?.value || 90;
  const url = `/api/export?kind=${encodeURIComponent(kind)}&fmt=${encodeURIComponent(fmt)}&days=${days}&id=${encodeURIComponent(id)}&token=${encodeURIComponent(authToken)}&lang=${encodeURIComponent(language)}`;
  window.open(url, '_blank');
  showToast(t('Đang xuất tệp {format}…', {format: fmt.toUpperCase()}));
};

// ---------------------------------------------------------------------------
// Admin Module
// ---------------------------------------------------------------------------
function adminConfigFields(selectId, fieldIds, readSaved) {
  const select = document.getElementById(selectId);
  const fields = fieldIds.map(id => document.getElementById(id));
  let current = null;
  const values = () => fields.map(field => field.value);
  const same = (a, b) => a.every((value, i) => value === b[i]);
  const identity = () => [authToken, select.value];
  function render() {
    const key = identity();
    const saved = readSaved(select.value);
    if (!current || !same(key, current.key) || same(values(), current.saved)) {
      fields.forEach((field, i) => { field.value = saved?.[i] ?? ''; });
      current = {key, saved: values()};
    }
  }
  // A deliberate selection change loads the new record, unlike a background poll.
  select.addEventListener('change', () => { current = null; render(); });
  return {
    render,
    capture: () => ({key: identity(), values: values()}),
    saved(edit) {
      if (current && same(edit.key, identity()) && same(edit.values, values())) {
        current = {key: edit.key, saved: edit.values};
      }
    },
  };
}

const binCapacityFields = adminConfigFields('adm-bin-id', ['adm-bin-w', 'adm-bin-v'], id => {
  const bin = appData?.zones.flatMap(z => z.bins).find(b => b.id === id);
  return bin?.configured ? [bin.max_weight_kg, bin.max_volume_m3] : null;
});
const zoneRangeFields = adminConfigFields('rng-zone', ['rng-min', 'rng-max'], id => {
  const zone = appData?.zones.find(z => z.id === id);
  return zone ? [zone.temp_min, zone.temp_max] : null;
});

function renderAdmin() {
  const bins = appData.zones.flatMap(z => z.bins);
  const binSelect = document.getElementById('adm-bin-id');
  const currentBin = binSelect.value;
  binSelect.replaceChildren(...bins.map(b =>
    new Option(`${b.id} (${b.configured ? `${b.max_weight_kg} kg / ${b.max_volume_m3} m³` : t('Chưa khai báo sức chứa')})`, b.id)
  ));
  if (bins.some(b => b.id === currentBin)) binSelect.value = currentBin;
  syncZoneSelect('adm-new-z', z => t(z.name));
  syncZoneSelect('rng-zone', zoneLabel);
  syncZoneSelect('sim-zone', z => `${zoneLabel(z)} (${z.temp_min} ~ ${z.temp_max}°C)`);
  binCapacityFields.render();
  zoneRangeFields.render();

  const sessionInput = document.getElementById('session-minutes');
  if (!sessionInput.dataset.dirty) sessionInput.value = appData.session_timeout_minutes;

  const roleSelect = document.getElementById('usr-role');
  const currentRole = roleSelect.value;
  roleSelect.replaceChildren(...Object.entries(appData.role_labels).map(([code, label]) =>
    new Option(t(label), code)
  ));
  if (Object.hasOwn(appData.role_labels, currentRole)) roleSelect.value = currentRole;

  document.getElementById('users-tbody').innerHTML = appData.users.map(u => `
    <tr>
      <td>${u.id}</td>
      <td><strong>${escAttr(u.username)}</strong></td>
      <td>${escAttr(u.full_name)}</td>
      <td><span class="badge badge-primary">${t(u.role_label)}</span></td>
      <td>${u.active_sessions}</td>
      <td><span class="badge ${u.status === 'active' ? 'badge-success' : 'badge-danger'}">${statusLabel(u.status)}</span></td>
      <td><button class="btn btn-sm ${u.status === 'active' ? 'btn-danger' : ''}" onclick="lockUser('${u.id}')">${escAttr(t(u.status === 'active' ? 'Khóa & Đăng xuất' : 'Mở khóa'))}</button></td>
    </tr>
  `).join('');
}

document.getElementById('bin-cap-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const edit = binCapacityFields.capture();
  await api('/api/admin/bin-capacity', {
    method: 'POST',
    body: JSON.stringify({
      bin_id: document.getElementById('adm-bin-id').value,
      max_weight_kg: document.getElementById('adm-bin-w').value,
      max_volume_m3: document.getElementById('adm-bin-v').value,
    }),
  });
  binCapacityFields.saved(edit);
  showToast('Đã cập nhật giới hạn sức chứa ô kệ (FR-MIS-07).');
  await fetchDashboard();
});

document.getElementById('zone-create-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.currentTarget;
  const code = document.getElementById('adm-zone-code');
  const ok = await submitRetry(form, code, document.getElementById('zone-create-error'), () => api('/api/admin/zone-create', {
    method: 'POST',
    body: JSON.stringify({
      zone_id: code.value, name: document.getElementById('adm-zone-name').value,
      temp_min: document.getElementById('adm-zone-min').value, temp_max: document.getElementById('adm-zone-max').value,
    }),
  }));
  if (!ok) return;
  const id = code.value.toUpperCase();
  form.reset();
  showToast('Đã thêm khu vực. Hãy khai báo ô kệ trước khi đưa vào sử dụng.');
  await fetchDashboard();
  document.getElementById('adm-new-z').value = id;
});

document.getElementById('bin-create-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await api('/api/admin/bin-create', {
    method: 'POST',
    body: JSON.stringify({
      zone_id: document.getElementById('adm-new-z').value,
      row_num: document.getElementById('adm-new-r').value,
      level_num: document.getElementById('adm-new-l').value,
      col_num: document.getElementById('adm-new-c').value,
      max_weight_kg: 2500,
      max_volume_m3: 12,
    }),
  });
  showToast(t('Đã tạo ô {bin} và sinh mã QR {qr}.', {bin: res.bin.id, qr: res.bin.qr_code}));
  await fetchDashboard();
});

document.getElementById('temp-sim-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/api/mis/temp-sim', {
    method: 'POST',
    body: JSON.stringify({ zone_id: document.getElementById('sim-zone').value, temp_c: document.getElementById('sim-temp').value }),
  });
  showToast('Đã cập nhật nhiệt độ mô phỏng & đối chiếu ngưỡng chuẩn (FR-MIS-09).');
  await fetchDashboard();
});

document.getElementById('zone-range-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const edit = zoneRangeFields.capture();
  await api('/api/admin/zone-temp', {
    method: 'POST',
    body: JSON.stringify({
      zone_id: document.getElementById('rng-zone').value,
      temp_min: document.getElementById('rng-min').value,
      temp_max: document.getElementById('rng-max').value,
    }),
  });
  zoneRangeFields.saved(edit);
  showToast('Đã lưu dải nhiệt độ chuẩn cho khu vực (FR-MIS-08).');
  await fetchDashboard();
});

document.getElementById('session-timeout-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('session-minutes');
  await api('/api/admin/session-timeout', { method: 'POST', body: JSON.stringify({ minutes: input.value }) });
  delete input.dataset.dirty;
  showToast('Đã lưu thời gian tự đăng xuất.');
  await fetchDashboard();
  resetIdleTimer();
});
document.getElementById('session-minutes').addEventListener('input', e => { e.target.dataset.dirty = '1'; });

document.getElementById('user-create-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  await api('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify({
      action: 'create',
      username: document.getElementById('usr-name').value,
      full_name: document.getElementById('usr-full').value,
      role: document.getElementById('usr-role').value,
      password: document.getElementById('usr-pass').value,
    }),
  });
  showToast('Đã tạo tài khoản nhân sự & gán vai trò RBAC.');
  await fetchDashboard();
});

window.lockUser = async function(uid) {
  const res = await api('/api/admin/users', { method: 'POST', body: JSON.stringify({ action: 'lock', user_id: uid, reason: 'Kiểm soát bảo mật Admin' }) });
  showToast(res.result.status === 'locked'
    ? 'Đã khóa tài khoản và thu hồi các phiên (FR-MIS-06).'
    : 'Đã mở khóa tài khoản (FR-MIS-06).');
  await fetchDashboard();
};

// Filters & Refresh
document.getElementById('hm-zone-filter').addEventListener('change', renderHeatmap);
document.getElementById('hm-level-filter').addEventListener('change', renderHeatmap);

// ---------------------------------------------------------------------------
// Profile Drawer
// ---------------------------------------------------------------------------
const assignableRolePermissions = new Map();

function getInitials(name) {
  return (name || '?').split(' ').map(w => w[0]).slice(-2).join('').toUpperCase();
}

window.openProfile = async function() {
  const session = authToken;
  const res = await api('/api/profile');
  if (session !== authToken) return;
  if (!res || res.error) return showToast('Không tải được thông tin tài khoản.', true);

  const isAdminOrMgr = ['admin','manager'].includes(res.role);
  if (isAdminOrMgr && appData?.user?.username !== res.username) {
    // Profile can return before the first dashboard has the account list.
    try { await (initialDashboardRequest ?? fetchDashboard()); } catch {}
    if (session !== authToken) return;
  }
  const canShowRbac = isAdminOrMgr && appData?.user?.username === res.username;

  // Fill info panel
  document.getElementById('drawer-name').textContent = res.full_name;
  document.getElementById('drawer-role-badge').textContent = t(res.role_label);
  const initials = getInitials(res.full_name);
  document.getElementById('drawer-avatar').textContent = initials;
  document.getElementById('dp-username').textContent = res.username;
  document.getElementById('dp-fullname').textContent = res.full_name;
  document.getElementById('dp-email').textContent = res.email || t('(chưa cập nhật)');
  document.getElementById('dp-role').textContent = t(res.role_label);
  const accountStatus = document.createElement('span');
  accountStatus.className = 'badge ' + (res.is_locked ? 'badge-danger' : 'badge-success');
  accountStatus.textContent = statusLabel(res.is_locked ? 'locked' : 'active');
  document.getElementById('dp-status').replaceChildren(accountStatus);

  // Fill permissions
  const perms = res.permissions || [];
  document.getElementById('dp-perms-list').innerHTML = perms.map(p =>
    `<li style="display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--surface-2);border-radius:8px;font-size:13px;">
      <span style="color:var(--success);font-size:16px;">✓</span> ${escAttr(t(p))}
    </li>`
  ).join('');

  // Fill edit form
  document.getElementById('edit-fullname').value = res.full_name;
  document.getElementById('edit-email').value = res.email || '';

  // Show the account panel only when the signed-in user's list is ready.
  document.getElementById('drawer-tab-rbac').style.display = canShowRbac ? '' : 'none';
  if (canShowRbac) {
    const userSel = document.getElementById('rbac-user-select');
    const roleSel = document.getElementById('rbac-role-select');
    const users = (appData.users || []).filter(u => res.role === 'admin' || u.role !== 'admin');
    userSel.replaceChildren(...users.map(u =>
      new Option(`${u.full_name} (${u.username}) · ${t(u.role_label)}`, u.id)
    ));
    assignableRolePermissions.clear();
    const choices = (res.assignable_roles || []).map(role => {
      assignableRolePermissions.set(role.code, role.permissions);
      return new Option(t(role.label), role.code);
    });
    const placeholder = new Option(t('Chọn vai trò mới'), '', true, true);
    placeholder.disabled = true;
    roleSel.replaceChildren(placeholder, ...choices);
    document.getElementById('rbac-perm-preview').textContent = '';
    renderRbacUsersList(users);
  }

  switchDrawerTab('info');
  document.getElementById('profile-drawer').style.display = 'block';
  document.getElementById('profile-backdrop').style.display = 'block';
};

window.closeProfile = function() {
  document.getElementById('profile-drawer').style.display = 'none';
  document.getElementById('profile-backdrop').style.display = 'none';
};

window.switchDrawerTab = function(tab) {
  document.querySelectorAll('.drawer-tab').forEach(t => t.classList.toggle('active', t.dataset.dtab === tab));
  ['info','perms','edit','rbac'].forEach(p => {
    const el = document.getElementById(`dpanel-${p}`);
    if (el) el.style.display = p === tab ? 'block' : 'none';
  });
};

function renderRbacUsersList(users) {
  document.getElementById('rbac-users-list').innerHTML = users.map(u => `
    <div style="display:flex;align-items:center;gap:10px;background:var(--surface-2);border-radius:10px;padding:10px;">
      <div style="width:36px;height:36px;border-radius:50%;background:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px;color:#fff;flex-shrink:0;">${escAttr(getInitials(u.full_name))}</div>
      <div style="flex:1;">
        <div style="font-weight:700;font-size:13px;">${escAttr(u.full_name)}</div>
        <div style="font-size:11px;color:var(--text-muted);">${escAttr(u.username)} · <span class="badge badge-primary" style="font-size:10px;">${t(u.role_label)}</span></div>
      </div>
      ${u.is_locked ? `<span class="badge badge-danger" style="font-size:10px;">${escAttr(statusLabel('locked'))}</span>` : ''}
    </div>
  `).join('');


}

// Update RBAC permission preview on role change
document.getElementById('rbac-role-select')?.addEventListener('change', function() {
  const perms = assignableRolePermissions.get(this.value) || [];
  document.getElementById('rbac-perm-preview').textContent = perms.length
    ? t('Quyền dự kiến: {permissions}', {permissions: perms.map(p => t(p)).join(' • ')})
    : '';
});

// Profile edit form
document.getElementById('profile-edit-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await api('/api/profile/update', {
    method: 'POST',
    body: JSON.stringify({
      full_name: document.getElementById('edit-fullname').value,
      email: document.getElementById('edit-email').value,
    }),
  });
  if (res.status === 'ok') {
    showToast(res.message);
    await fetchDashboard();
    openProfile();
  } else {
    showToast(res.message || 'Lỗi cập nhật.', true);
  }
});

// Change password form
document.getElementById('change-pw-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const newPw = document.getElementById('new-pw').value;
  const cfmPw = document.getElementById('confirm-pw').value;
  if (newPw !== cfmPw) return showToast('Mật khẩu xác nhận không khớp.', true);
  const res = await api('/api/profile/change-password', {
    method: 'POST',
    body: JSON.stringify({ old_password: document.getElementById('old-pw').value, new_password: newPw }),
  });
  if (res.status === 'ok') {
    showToast(res.message);
    document.getElementById('change-pw-form').reset();
  } else {
    showToast(res.message || 'Đổi mật khẩu thất bại.', true);
  }
});

// Assign role form
document.getElementById('assign-role-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await api('/api/admin/assign-role', {
    method: 'POST',
    body: JSON.stringify({
      user_id: document.getElementById('rbac-user-select').value,
      role: document.getElementById('rbac-role-select').value,
    }),
  });
  if (res.status === 'ok') {
    showToast('Đã cập nhật vai trò tài khoản.');
    await fetchDashboard();
    openProfile();
  } else {
    showToast(res.message || 'Phân quyền thất bại.', true);
  }
});

// Profile button click
document.getElementById('profile-btn')?.addEventListener('click', openProfile);

// Default ASN expiry date = today + 90 days
const asnExpEl = document.getElementById('asn-exp');
if (asnExpEl) {
  asnExpEl.value = warehouseDateAfter(90);
}

// Init
loadDemoAccounts();
if (authToken) {
  document.getElementById('auth-overlay').style.display = 'none';
  document.getElementById('main-app').style.display = 'flex';
  startIdleCountdown();
  loadInitialDashboard().catch(() => {});
}
