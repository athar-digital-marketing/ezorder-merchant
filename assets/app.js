/* عميل الـAPI: كل الروابط من config.js عشان نقل الدومين يبقى تغيير واحد */
const CFG = window.EZ_CONFIG || {};
const API = (CFG.API_BASE || 'https://ezorder.store/api').replace(/\/$/, '');
const TOKEN_KEY = 'ez_merchant_token';

const $ = (id) => document.getElementById(id);
const normPh = (v) => {
  let s = (v || '').replace(/[^0-9]/g, '');
  if (s.startsWith('20') && s.length === 12) s = '0' + s.slice(2);
  if (s.length === 10 && s.startsWith('1')) s = '0' + s;
  return s;
};

async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'content-type': 'application/json' };
  const t = token || localStorage.getItem(TOKEN_KEY);
  if (t) headers.authorization = 'Bearer ' + t;
  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  let data = {};
  try { data = await res.json(); } catch (_) {}
  if (!res.ok) {
    const err = new Error((data && data.error) || 'حصل خطأ، جرب تاني');
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function showMsg(el, text, ok) {
  el.textContent = text;
  el.className = 'msg ' + (ok ? 'ok' : 'err');
}

/* ---------- index page ---------- */
function initIndex() {
  if (localStorage.getItem(TOKEN_KEY)) {
    location.href = 'dashboard.html';
    return;
  }
  const loginForm = $('loginForm');
  const regForm = $('regForm');
  const tabLogin = $('tabLogin');
  const tabRegister = $('tabRegister');

  const support = $('support');
  if (support) {
    const wa = (CFG.SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
    support.href = wa
      ? 'https://wa.me/' + wa + '?text=' + encodeURIComponent('مرحبًا، محتاج مساعدة في حساب التاجر على إيزي أوردر')
      : '#';
    support.target = '_blank';
    support.rel = 'noopener';
  }

  const setTab = (login) => {
    tabLogin.classList.toggle('on', login);
    tabRegister.classList.toggle('on', !login);
    loginForm.classList.toggle('hide', !login);
    regForm.classList.toggle('hide', login);
  };
  tabLogin.onclick = () => setTab(true);
  tabRegister.onclick = () => setTab(false);

  loginForm.onsubmit = async (e) => {
    e.preventDefault();
    const msg = $('loginMsg');
    const phone = normPh($('lphone').value);
    const password = $('lpass').value.trim();
    if (phone.length !== 11) return showMsg(msg, 'اكتب رقم موبايل صحيح (11 رقم)');
    if (password.length < 4) return showMsg(msg, 'اكتب كلمة السر');
    const btn = loginForm.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      const r = await api('/login', { method: 'POST', body: { phone, password } });
      if (!r.token) throw new Error('تعذر الدخول');
      const role = (r.user && r.user.role) || '';
      if (role && role !== 'shop' && role !== 'admin') {
        throw new Error('الحساب ده مش حساب تاجر');
      }
      localStorage.setItem(TOKEN_KEY, r.token);
      localStorage.setItem('ez_merchant_user', JSON.stringify(r.user || {}));
      location.href = 'dashboard.html';
    } catch (err) {
      showMsg(msg, err.message);
    } finally {
      btn.disabled = false;
    }
  };

  // cities
  const gov = $('rgov');
  const city = $('rcity');
  let cities = [];
  api('/cities').then((r) => {
    cities = r.cities || [];
    const govs = r.govs || [];
    gov.innerHTML = '<option value="">اختار</option>' + govs.map((g) => `<option>${g}</option>`).join('');
  }).catch(() => {});

  gov.onchange = () => {
    const list = cities.filter((c) => c.gov === gov.value);
    city.innerHTML = list.length
      ? '<option value="">اختار</option>' + list.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')
      : '<option value="">مفيش مدن</option>';
  };

  regForm.onsubmit = async (e) => {
    e.preventDefault();
    const msg = $('regMsg');
    const shopName = $('rshop').value.trim();
    const name = $('rname').value.trim();
    const phone = normPh($('rphone').value);
    const contact = normPh($('rcontact').value);
    const email = $('remail').value.trim();
    const cityId = city.value ? Number(city.value) : null;
    const password = $('rpass').value.trim();
    const password2 = $('rpass2').value.trim();
    if (!shopName) return showMsg(msg, 'اكتب اسم المحل');
    if (!name) return showMsg(msg, 'اكتب اسم صاحب المحل');
    if (phone.length !== 11) return showMsg(msg, 'اكتب رقم موبايل صحيح (11 رقم)');
    if (!gov.value || !cityId) return showMsg(msg, 'اختار المحافظة والمدينة');
    if (password.length < 6) return showMsg(msg, 'كلمة السر 6 حروف أو أرقام على الأقل');
    if (password !== password2) return showMsg(msg, 'كلمتا السر مش متطابقتين');
    if (!$('rconsent').checked) return showMsg(msg, 'لازم توافق على الشروط وسياسة الخصوصية');
    const btn = regForm.querySelector('button[type=submit]');
    btn.disabled = true;
    try {
      const body = {
        consent: true,
        role: 'shop',
        name,
        phone,
        password,
        shopName,
        gov: gov.value,
        city: cityId
      };
      if (contact) body.contact = contact;
      if (email) body.email = email;
      const r = await api('/register', { method: 'POST', body });
      if (r.token) {
        localStorage.setItem(TOKEN_KEY, r.token);
        localStorage.setItem('ez_merchant_user', JSON.stringify(r.user || {}));
        showMsg(msg, 'تم إنشاء المحل. جاري فتح اللوحة…', true);
        setTimeout(() => (location.href = 'dashboard.html'), 900);
      } else {
        showMsg(msg, 'تم التسجيل. ادخل برقمك وكلمة السر.', true);
        setTimeout(() => setTab(true), 1200);
      }
    } catch (err) {
      showMsg(msg, err.message);
    } finally {
      btn.disabled = false;
    }
  };
}

/* ---------- dashboard page ---------- */
async function initDashboard() {
  if (!localStorage.getItem(TOKEN_KEY)) {
    location.href = 'index.html';
    return;
  }
  const user = JSON.parse(localStorage.getItem('ez_merchant_user') || '{}');
  $('who').textContent = user.name || 'محلي';
  $('logout').onclick = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem('ez_merchant_user');
    location.href = 'index.html';
  };

  try {
    const me = await api('/me');
    const u = me.user || me;
    if (u && u.name) $('who').textContent = u.name;
  } catch (e) {
    if (e.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      location.href = 'index.html';
      return;
    }
  }

  try {
    const s = await api('/shop-admin/stats');
    const box = $('stats');
    const items = [
      ['طلبات النهارده', s.today ?? s.ordersToday ?? 0],
      ['إجمالي الطلبات', s.orders ?? s.totalOrders ?? 0],
      ['مبيعات النهارده', (s.salesToday ?? s.revenueToday ?? 0) + ' ج.م'],
      ['عدد المنتجات', s.products ?? 0]
    ];
    box.innerHTML = items.map(([k, v]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div></div>`).join('');
  } catch (e) {
    $('stats').innerHTML = `<div class="empty">${e.message}</div>`;
  }

  const statusAr = {
    new: 'جديد', pending: 'جديد', accepted: 'مقبول', preparing: 'بيتجهز',
    ready: 'جاهز', assigned: 'مع مندوب', picked: 'مع مندوب', on_the_way: 'في الطريق',
    delivered: 'اتسلّم', done: 'اتسلّم', canceled: 'ملغي', rejected: 'مرفوض'
  };

  async function loadOrders() {
    const box = $('orders');
    box.innerHTML = '<div class="empty">بتحميل الطلبات…</div>';
    try {
      const r = await api('/shop-admin/orders');
      const list = r.orders || r.items || (Array.isArray(r) ? r : []);
      if (!list.length) {
        box.innerHTML = '<div class="empty">مفيش طلبات لسه.</div>';
        return;
      }
      box.innerHTML = list.slice(0, 50).map((o) => {
        const st = String(o.status || '');
        const cls = st === 'delivered' || st === 'done' ? 'ok' : (st === 'canceled' || st === 'rejected' ? 'bad' : '');
        return `<div class="item"><div><div><b>#${o.code || o.id}</b> — ${o.customerName || o.name || 'عميل'}</div>
          <div class="m">${(o.total ?? 0)} ج.م • ${o.itemsCount ?? ''} صنف</div></div>
          <span class="badge ${cls}">${statusAr[st] || st || '—'}</span></div>`;
      }).join('');
    } catch (e) {
      box.innerHTML = `<div class="empty">${e.message}</div>`;
    }
  }

  async function loadProducts() {
    const box = $('products');
    box.innerHTML = '<div class="empty">بتحميل المنتجات…</div>';
    try {
      const r = await api('/shop-admin/products');
      const list = r.products || r.items || (Array.isArray(r) ? r : []);
      if (!list.length) {
        box.innerHTML = '<div class="empty">مفيش منتجات. ضيف أول منتج من الموقع.</div>';
        return;
      }
      box.innerHTML = list.slice(0, 50).map((p) => `<div class="item"><div><b>${p.name}</b>
        <div class="m">${p.section || ''}</div></div>
        <span class="badge">${p.price ?? 0} ج.م</span></div>`).join('');
    } catch (e) {
      box.innerHTML = `<div class="empty">${e.message}</div>`;
    }
  }

  $('reload').onclick = () => { loadOrders(); loadProducts(); };
  loadOrders();
  loadProducts();
}

document.addEventListener('DOMContentLoaded', () => {
  if ($('loginForm')) initIndex();
  if ($('orders')) initDashboard();
});
