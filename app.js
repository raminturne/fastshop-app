(function () {
'use strict';
var API = 'https://zhxywrbfxdiffkxajotw.supabase.co/functions/v1/miniapp';
var BOT = 'https://t.me/FastGptsbot';
var tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
var MOCK = /[?&]mock=1/.test(location.search) && !(tg && tg.initData);
var $app = document.getElementById('app'), $layer = document.getElementById('layer');

var S = {
  view: 'home', prev: 'home', boot: null, nums: null, ord: null, tx: null,
  sp: { days: 0, users: 1 }, nu: { svc: '', c: 0, all: false },
  wa: { amt: 200000, custom: 0, f: 'all' }, faq: 0, numsErr: '', lastView: '',
  pd: { id: 0, qty: 1, q: null }, bo: { qty: 5, code: '' }, pay: null, pw: {}, rn: null, shown: null, dir: 'up', after: null
};
var TABS = ['home', 'shop', 'orders', 'wallet', 'guide'];
function isSub(v) { return TABS.indexOf(v) < 0; }

/* ---------- helpers ---------- */
function fa(n) { return Number(n || 0).toLocaleString('fa-IR'); }
function fad(s) { return String(s).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ic(d, st) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"' + (st ? ' style="' + st + '"' : '') + '><path d="' + d + '"/></svg>'; }
function thousand(n) { return fa(Math.round(n / 1000)) + ' هزار'; }
var I = {
  home: 'M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z',
  shop: 'M6 8h12l1 12H5zM9 8V7a3 3 0 0 1 6 0v1',
  box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  wallet: 'M4 7a2 2 0 0 1 2-2h11v3M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-1zM16 13.5h.01',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01',
  bolt: 'M13 3 5 13h6l-1 8 8-10h-6z', sim: 'M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9 12h6v6H9zM12 12v6',
  music: 'M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  rocket: 'M5 19c0-6 4-13 14-14-1 10-8 14-14 14zM5 19l5-5M9 8H5M16 15v4', wind: 'M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h6',
  gift: 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0',
  headset: 'M5 13v-1a7 7 0 0 1 14 0v1M5 13h3v5H6a1 1 0 0 1-1-1zM19 13h-3v5h2a1 1 0 0 0 1-1zM18 18c0 2-2 3-5 3',
  plus: 'M12 5v14M5 12h14', back: 'M9 6l6 6-6 6', fwd: 'M15 6l-6 6 6 6', down: 'M6 9l6 6 6-6',
  copy: 'M9 9h10v11H9zM5 15V4h10', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5', card: 'M3 6h18v12H3zM3 10h18M7 15h4',
  up: 'M12 19V5M6 11l6-6 6 6', dn: 'M12 5v14M6 13l6 6 6-6', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  android: 'M5 17a7 7 0 0 1 14 0zM8 7 6.5 4.5M16 7l1.5-2.5M9.5 13h.01M14.5 13h.01', win: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z',
  check: 'M5 12.5l4.5 4.5L19 7.5', x: 'M6 6l12 12M18 6L6 18', users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5',
  tg: 'M21 4 3 11l6 2m12-9-9 14-3-5m12-9L9 13'
};
var DARK_LOGO = { tiktok: 1, x: 1, apple: 1 };
function logo(key, st, cls) {
  if (!key) return '<span class="lg ' + (cls || '') + '"' + (st ? ' style="' + st + '"' : '') + '>' + ic(I.sim, 'color:#5B2FD6') + '</span>';
  return '<span class="lg ' + (DARK_LOGO[key] ? 'dk ' : key === 'snapchat' ? 'yl ' : '') + (cls || '') + '"' + (st ? ' style="' + st + '"' : '') + '><img src="assets/logo/' + key + '.svg" alt=""></span>';
}
function flag(code, cls) { return '<img class="' + (cls || 'flag') + '" src="assets/flag/' + esc(code) + '.png" alt="" data-err="hide">'; }
function haptic(kind) { try { if (!tg) return; if (kind === 'ok' || kind === 'error') tg.HapticFeedback.notificationOccurred(kind === 'ok' ? 'success' : 'error'); else tg.HapticFeedback.impactOccurred('light'); } catch (e) {} }
function dateFa(iso) {
  try { var d = new Date(iso); return new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long' }).format(d) + ' · ' + new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false }).format(d); } catch (e) { return ''; }
}
function daysLeft(iso) { return (Date.parse(iso) - Date.now()) / 86400000; }
function leftText(iso) {
  var d = daysLeft(iso);
  if (d <= 0) return 'تمام شده';
  if (d >= 1) return fa(Math.ceil(d)) + ' روز مانده';
  var h = d * 24; return h >= 1 ? fa(Math.floor(h)) + ' ساعت مانده' : fa(Math.max(1, Math.floor(h * 60))) + ' دقیقه مانده';
}
function spanOf(d) { return d <= 30 ? 30 : d <= 90 ? 90 : d <= 180 ? 180 : 365; }
function daysLabel(d) { return d === 30 ? 'یک ماهه' : d === 60 ? 'دو ماهه' : d === 90 ? 'سه ماهه' : d === 180 ? 'شش ماهه' : d === 365 ? 'یک ساله' : fa(d) + ' روزه'; }

var toastT = 0;
function toast(msg) {
  var old = document.querySelector('.toast'); if (old) old.remove();
  var el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.appendChild(el); clearTimeout(toastT); toastT = setTimeout(function () { el.remove(); }, 2400);
}
function copy(text, what) {
  var done = function () { haptic('ok'); toast((what || 'متن') + ' کپی شد'); };
  var fallback = function () {
    var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); done(); } catch (e) { toast('کپی نشد'); } t.remove();
  };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
}

/* ---------- sheet ---------- */
var sheetLocked = false;
function sheet(o) {
  sheetLocked = !!o.locked;
  var acts = (o.acts || []).map(function (a) {
    return '<button class="' + (a.sec ? 'sec' : 'wide glass') + '" data-a="' + a.a + '"' + (a.arg != null ? ' data-arg="' + esc(a.arg) + '"' : '') + (a.what ? ' data-what="' + esc(a.what) + '"' : '') + '>' + esc(a.label) + '</button>';
  }).join('');
  $layer.innerHTML = '<div class="scrim" data-a="scrim"><div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(o.title || '') + '"><div class="grab"></div>' +
    (o.icon ? '<div class="okic ' + (o.icon === 'ok' ? 'glass' : 'card') + '">' + ic(o.icon === 'ok' ? I.check : o.icon === 'tg' ? I.tg : I.x, o.icon === 'ok' ? 'stroke-width:2.6' : 'color:var(--acct)') + '</div>' : '') +
    (o.title ? '<h2' + (o.icon ? ' style="text-align:center"' : '') + '>' + esc(o.title) + '</h2>' : '') +
    '<div class="body"' + (o.icon ? ' style="text-align:center"' : '') + '>' + (o.html || '') + '</div><div class="acts">' + acts + '</div></div></div>';
}
function busy(text) {
  sheetLocked = true;
  $layer.innerHTML = '<div class="scrim"><div class="sheet" role="status"><div class="grab"></div><div class="row" style="justify-content:center;padding:18px 0 10px"><span class="spin dk" style="width:28px;height:28px;border-width:3px"></span><b style="font-size:16px">' + esc(text) + '</b></div></div></div>';
}
function closeSheet() { sheetLocked = false; $layer.innerHTML = ''; }

/* ---------- api ---------- */
function api(op, extra) {
  if (MOCK) return mock(op, extra || {});
  var body = { op: op, initData: tg ? tg.initData : '' };
  for (var k in (extra || {})) body[k] = extra[k];
  return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json(); })
    .catch(function () { return { ok: false, error: 'net', msg: 'اتصال برقرار نشد. اینترنت را بررسی کن و دوباره امتحان کن.' }; });
}
function nonce() { return Date.now().toString(36) + Math.floor(Math.random() * 46655).toString(36); }
// One purchase, one key: if the connection drops and the customer tries the same item again, it cannot be charged twice.
var pending = { key: '', n: '' };
function nonceFor(key) { if (pending.key !== key) pending = { key: key, n: nonce() }; return pending.n; }
function settle(r) { if (!(r && r.error === 'net')) pending = { key: '', n: '' }; }
var NET_BUY = 'اتصال قطع شد. اول «سرویس‌ها» و موجودی‌ات را نگاه کن؛ اگر خرید ثبت نشده بود، دوباره بزن.';
function setBalance(r) { if (r && typeof r.balance === 'number' && S.boot) S.boot.balance = r.balance; }

/* ---------- pieces ---------- */
function nav(active, anim) {
  var items = [['home', 'خانه', I.home], ['shop', 'فروشگاه', I.shop], ['orders', 'سرویس‌ها', I.box], ['wallet', 'کیف پول', I.wallet], ['guide', 'راهنما', I.help]];
  return '<nav class="nav' + (anim ? ' anim' : '') + '" aria-label="بخش‌ها">' + items.map(function (x) {
    return '<button data-a="go" data-arg="' + x[0] + '"' + (x[0] === active ? ' class="on glass" aria-current="page"' : '') + '>' + ic(x[2]) + '<span>' + x[1] + '</span></button>';
  }).join('') + '</nav>';
}
function tiles() {
  var b = S.boot, out = [], sw = b.sw;
  if (sw.speedo && b.speedo.plans.length) {
    var min = Math.min.apply(null, b.speedo.plans.map(function (p) { return p.price; }));
    out.push('<button class="tile card" data-a="go" data-arg="speedo"><span class="i54 glass">' + ic(I.bolt) + '</span>' + (b.speedo.stock > 0 ? '<span class="tag">پرفروش</span>' : '<span class="tag out">ناموجود</span>') +
      '<span class="nm">Speedo</span><span class="pr">از <b>' + thousand(min) + '</b> تومان</span></button>');
  }
  if (sw.pva) {
    out.push('<button class="tile card" data-a="go" data-arg="numbers"><span class="i54 glass">' + ic(I.sim) + '</span><span class="tag new">جدید</span>' +
      '<span class="nm">شماره مجازی</span><span class="pr">' + (b.pva_min ? 'از <b>' + thousand(b.pva_min) + '</b> تومان' : 'کد تایید فوری') + '</span></button>');
  }
  var muse = b.products.filter(function (p) { return p.product === 'muse'; })[0];
  if (sw.muse && muse) out.push('<button class="tile card" data-a="product" data-arg="' + muse.id + '"><span class="i54 tint">' + ic(I.music) + '</span><span class="nm">اکانت Muse</span><span class="pr"><b>' + thousand(muse.price) + '</b> تومان</span></button>');
  if (sw.boost && b.boost && b.boost.u1) out.push('<button class="tile card" data-a="go" data-arg="boost"><span class="i54 tint">' + ic(I.rocket) + '</span><span class="nm">بوست Muse</span><span class="pr">هر بوست <b>' + thousand(b.boost.u16) + '</b> تا <b>' + thousand(b.boost.u1) + '</b></span></button>');
  var gem = b.products.filter(function (p) { return p.product === 'gemini'; });
  if (sw.gemini && gem.length) {
    var gmin = Math.min.apply(null, gem.map(function (p) { return p.price; })), any = gem.some(function (p) { return p.left > 0; });
    out.push('<button class="tile card" data-a="gemini">' + logo('gemini', 'width:54px;height:54px;border-radius:18px') + (any ? '<span class="tag">۱۸ ماهه</span>' : '<span class="tag out">ناموجود</span>') +
      '<span class="nm">Gemini</span><span class="pr">' + (gem.length > 1 ? 'از ' : '') + '<b>' + thousand(gmin) + '</b> تومان</span></button>');
  }
  return out.length ? '<div class="grid2">' + out.join('') + '</div>' : '<div class="card empty" style="margin-top:12px;border-radius:22px">فروش موقتا بسته است. کمی بعد دوباره سر بزن.</div>';
}
function trialBanner() {
  var b = S.boot; if (!b.sw.trial) return '';
  var mins = b.trial_minutes || 120, span = mins % 60 === 0 ? fa(mins / 60) + ' ساعته' : fa(mins) + ' دقیقه‌ای';
  return '<div class="soft banner">' + ic(I.gift, 'width:30px;height:30px;color:var(--acct)') + '<div style="flex:1"><div style="font-size:16px;font-weight:800">تست رایگان ' + span + '</div><div class="mut" style="font-size:13px">Speedo را قبل از خرید امتحان کن</div></div><button class="glass gbtn" data-a="trial">دریافت</button></div>';
}
function bestAccount() {
  var a = (S.boot.accounts || []).filter(function (x) { return x.active && daysLeft(x.expires_at) > 0; });
  a.sort(function (x, y) { return Date.parse(y.expires_at) - Date.parse(x.expires_at); });
  return a[0] || null;
}

function balHtml() { return '<span data-bal>' + fa(S.shown == null ? S.boot.balance : S.shown) + '</span>'; }
function wcard() {
  var b = S.boot, u = b.user, name = ((u.first_name || '') + ' ' + (u.last_name || '')).trim() || u.username || 'Fast Shop';
  var id = String(u.id || '0000'), tail = ('0000' + id).slice(-4);
  return '<div class="glass wcard"><div class="wtop"><span class="chipic" aria-hidden="true"></span><span class="brand">FAST SHOP</span></div>' +
    '<div class="lbl">موجودی کیف پول</div><div class="amt">' + balHtml() + ' <small>تومان</small></div>' +
    '<div class="foot"><span class="nm">' + esc(name) + '</span><span class="no">•••• ' + esc(tail) + '</span></div></div>';
}
var balRaf = 0;
function tickBal() {
  var b = S.boot; if (!b) return;
  if (S.shown == null) { S.shown = b.balance; return; }
  if (S.shown === b.balance || balRaf) return;
  var from = S.shown, to = b.balance, t0 = 0, dur = 1100;
  var step = function (t) {
    if (!t0) t0 = t;
    var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = Math.round(from + (to - from) * e);
    S.shown = v;
    var els = document.querySelectorAll('[data-bal]');
    for (var i = 0; i < els.length; i++) els[i].textContent = fa(v);
    if (k < 1 && S.boot) { to = S.boot.balance; balRaf = requestAnimationFrame(step); }
    else {
      balRaf = 0; S.shown = S.boot ? S.boot.balance : to;
      for (var j = 0; j < els.length; j++) { els[j].textContent = fa(S.shown); var par = els[j].parentNode; par.classList.remove('bump'); void par.offsetWidth; par.classList.add('bump'); }
    }
  };
  balRaf = requestAnimationFrame(step);
}
function celebrate(plus) {
  haptic('ok');
  var old = document.querySelector('.fx'); if (old) old.remove();
  var el = document.createElement('div'); el.className = 'fx'; el.setAttribute('aria-hidden', 'true');
  var cols = ['#C9B8FF', '#8E63FF', '#FFFFFF', '#6A3DF0', '#F0ABFC', '#A5F3FC'], h = '<span class="ring"></span><span class="ring b"></span><span class="ring c"></span>';
  for (var i = 0; i < 30; i++) {
    var ang = (i / 30) * Math.PI * 2 + Math.random() * .4, dist = 120 + Math.random() * 190;
    h += '<i style="--x:' + Math.round(Math.cos(ang) * dist) + 'px;--y:' + Math.round(Math.sin(ang) * dist + 60) + 'px;--r:' + Math.round(Math.random() * 720 - 360) + 'deg;background:' + cols[i % cols.length] + ';animation-delay:' + (.12 + Math.random() * .18).toFixed(2) + 's;width:' + (6 + Math.round(Math.random() * 7)) + 'px;height:' + (6 + Math.round(Math.random() * 9)) + 'px' + (i % 3 === 0 ? ';border-radius:50%' : '') + '"></i>';
  }
  h += '<span class="badge glass">' + ic(I.check) + '</span>' + (plus ? '<span class="plus">' + esc(plus) + '</span>' : '');
  el.innerHTML = h; document.body.appendChild(el);
  setTimeout(function () { el.remove(); }, 1750);
}
function credsHtml(a, note) {
  return '<div class="kv" style="margin-top:6px;text-align:right"><div><span class="k">نام کاربری</span><span class="val ltr" style="color:var(--text)">' + esc(a.username) + '</span><button class="cp" data-a="copy" data-arg="' + esc(a.username) + '" data-what="نام کاربری" aria-label="کپی نام کاربری">' + ic(I.copy) + '</button></div>' +
    '<div><span class="k">رمز عبور</span><span class="val ltr" style="color:var(--text)">' + esc(a.password) + '</span><button class="cp" data-a="copy" data-arg="' + esc(a.password) + '" data-what="رمز عبور" aria-label="کپی رمز عبور">' + ic(I.copy) + '</button></div></div>' + (note ? '<p style="margin-top:12px">' + note + '</p>' : '');
}
function itemsHtml(items) {
  return items.map(function (x) { return '<div class="item"><span class="ltr">' + esc(x) + '</span><button class="cp bg" data-a="copy" data-arg="' + esc(x) + '" data-what="متن" aria-label="کپی">' + ic(I.copy) + '</button></div>'; }).join('');
}

/* ---------- views ---------- */
function vHome() {
  var b = S.boot, u = b.user, name = (u.first_name || u.username || 'دوست عزیز'), init = Array.from(name)[0] || 'F';
  var acc = bestAccount(), h = '';
  h += '<div class="row"><div class="ava"><i style="position:relative">' + esc(init) + (u.photo_url ? '<img src="' + esc(u.photo_url) + '" alt="" style="position:absolute;inset:0" referrerpolicy="no-referrer" data-err="remove">' : '') + '</i><b></b></div>' +
    '<div style="flex:1;min-width:0"><div class="mut" style="font-size:13px">سلام، خوش آمدی</div><div style="font-size:21px;font-weight:800;line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(name) + '</div></div>' +
    '<button class="card sq" data-a="go" data-arg="guide" aria-label="پشتیبانی و راهنما">' + ic(I.headset) + '</button><img class="fg" src="assets/fg.jpg" alt="Fast Shop"></div>';
  if (b.test) h += '<div class="testbar" style="margin:12px 0 -6px">حالت آزمایشی · فقط ادمین این صفحه را می‌بیند</div>';
  h += wcard() + '<div class="wacts"><button class="glass" data-a="go" data-arg="wallet">' + ic(I.plus, 'stroke-width:2.4') + 'افزایش موجودی</button><button class="sec" data-a="ref">' + ic(I.users, 'width:22px;height:22px;color:var(--acct)') + 'دعوت دوستان' + (b.ref_percent ? ' · ' + fa(b.ref_percent) + '٪' : '') + '</button></div>';
  if (S.pay) h += payBanner();
  if (acc) {
    var d = daysLeft(acc.expires_at), pct = Math.max(4, Math.min(100, Math.round(d / spanOf(d) * 100)));
    h += '<button class="card row" data-a="go" data-arg="orders" style="margin-top:14px;border-radius:22px;padding:14px;text-align:right;width:100%"><span class="glass" style="width:54px;height:54px;border-radius:18px;display:flex;align-items:center;justify-content:center;flex:none">' + ic(I.bolt, 'width:28px;height:28px') + '</span>' +
      '<span style="flex:1;min-width:0"><span class="between"><b style="font-size:16px;font-weight:800">Speedo' + (acc.trial ? ' · تست' : '') + '</b><span class="pos" style="font-size:13px;font-weight:700">' + leftText(acc.expires_at) + '</span></span>' +
      '<span class="bar" style="margin-top:10px"><i style="width:' + pct + '%"></i></span></span>' + ic(I.fwd, 'color:var(--mut)') + '</button>';
  }
  if (b.sw.pva) {
    var five = [['telegram', 'تلگرام', 'Telegram'], ['whatsapp', 'واتساپ', 'WhatsApp'], ['openai', 'ChatGPT', 'OpenAI/ChatGPT'], ['gmail', 'جیمیل', 'Google (Gmail)'], ['instagram', 'اینستاگرام', 'Instagram']];
    h += '<div class="between" style="margin-top:22px"><h2 style="font-size:19px;font-weight:800">شماره مجازی برای</h2><button class="link" style="font-size:13px;padding:6px 0" data-a="go" data-arg="numbers">همهٔ سرویس‌ها</button></div><div class="logos">' +
      five.map(function (x) { return '<button data-a="numsvc" data-arg="' + esc(x[2]) + '">' + logo(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>';
  }
  h += '<h2 style="margin-top:22px;font-size:19px;font-weight:800">فروشگاه</h2>' + tiles() + trialBanner();
  return page(h, 'home');
}
function vShop() {
  var h = '<div class="top"><h1>فروشگاه</h1><img class="fg" src="assets/fg.jpg" alt="" style="width:44px;height:44px;border-radius:15px"></div>' +
    '<div class="soft banner" style="margin-top:14px">' + ic(I.wallet, 'width:28px;height:28px;color:var(--acct)') + '<div style="flex:1;font-size:14px;line-height:1.65"><b style="font-weight:800">موجودی: ' + balHtml() + ' تومان</b><br><span class="mut">خرید از کیف پول، تحویل فوری</span></div><button class="glass gbtn" data-a="go" data-arg="wallet">شارژ</button></div>' +
    tiles() + trialBanner();
  return page(h, 'shop');
}
function spPick() {
  var plans = S.boot.speedo.plans, days = [];
  plans.forEach(function (p) { if (days.indexOf(p.days) < 0) days.push(p.days); });
  days.sort(function (a, b) { return a - b; });
  if (days.indexOf(S.sp.days) < 0) S.sp.days = days[0];
  var users = plans.filter(function (p) { return p.days === S.sp.days; }).map(function (p) { return p.users; }).sort(function (a, b) { return a - b; });
  if (users.indexOf(S.sp.users) < 0) S.sp.users = users[0];
  var plan = plans.filter(function (p) { return p.days === S.sp.days && p.users === S.sp.users; })[0];
  return { days: days, users: users, plan: plan, plans: plans };
}
function vSpeedo() {
  var b = S.boot, k = spPick(), plan = k.plan, h = '';
  h += '<div class="top sub"><button class="card sq" data-a="back" aria-label="بازگشت">' + ic(I.back) + '</button><h1>Speedo</h1><button class="link" data-a="go" data-arg="guide">راهنمای نصب</button></div>';
  h += '<div class="glass hero"><span class="big">' + ic(I.bolt) + '</span><div style="flex:1"><div style="font-size:26px;font-weight:900;line-height:1.3">Speedo</div><div style="font-size:14px;opacity:.88">یک اکانت برای همهٔ دستگاه‌ها</div>' +
    '<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><span class="pl">ویندوز</span><span class="pl">اندروید</span><span class="pl">مک</span></div></div></div>';
  if (b.sw.trial) {
    var mins = b.trial_minutes || 120;
    h += '<button class="soft row" data-a="trial" style="margin-top:14px;min-height:60px;padding:10px 16px;border-radius:20px;width:100%;text-align:right">' + ic(I.gift, 'width:28px;height:28px;color:var(--acct)') +
      '<span style="flex:1;font-size:14px;line-height:1.6"><b style="font-weight:800">اول رایگان امتحان کن.</b> تست ' + (mins % 60 === 0 ? fa(mins / 60) + ' ساعته' : fa(mins) + ' دقیقه‌ای') + ' روی اینترنت خودت</span>' + ic(I.fwd, 'color:var(--acct)') + '</button>';
  }
  if (!plan) return page(h + '<div class="card empty" style="margin-top:16px;border-radius:22px">فعلا پلنی برای فروش نیست.</div>', '');
  h += '<h2 class="h2">مدت اشتراک</h2><div class="grid3">' + k.days.map(function (d) {
    var p = k.plans.filter(function (x) { return x.days === d && x.users === S.sp.users; })[0] || k.plans.filter(function (x) { return x.days === d; })[0];
    return '<button class="opt' + (d === S.sp.days ? ' on' : '') + '" style="height:76px" data-a="spdays" data-arg="' + d + '" aria-pressed="' + (d === S.sp.days) + '"><span>' + daysLabel(d) + '</span><small>ماهی ' + thousand(p.price / (d / 30)) + '</small></button>';
  }).join('') + '</div>';
  h += '<h2 class="h2">تعداد کاربر هم‌زمان</h2><div class="grid3">' + k.users.map(function (u) {
    return '<button class="opt' + (u === S.sp.users ? ' on' : '') + '" style="height:60px" data-a="spusers" data-arg="' + u + '" aria-pressed="' + (u === S.sp.users) + '">' + fa(u) + ' کاربر</button>';
  }).join('') + '</div>';
  var monthly = k.plans.filter(function (x) { return x.days === 30 && x.users === plan.users; })[0];
  var save = monthly ? monthly.price * (plan.days / 30) - plan.price : 0;
  h += '<div class="card sum"><div><span class="mut">پلن انتخابی</span><b>' + daysLabel(plan.days) + ' · ' + fa(plan.users) + ' کاربر</b></div><div><span class="mut">موجودی کیف پول</span><b>' + fa(b.balance) + ' تومان</b></div>' +
    (plan.base > plan.price ? '<div><span class="mut">تخفیف این روزها</span><b class="pos">' + fa(plan.base - plan.price) + ' تومان</b></div>' : '') +
    (save > 0 ? '<div><span class="mut">صرفه‌جویی نسبت به ماهانه</span><b class="pos">' + fa(save) + ' تومان</b></div>' : '') + '</div>';
  var need = plan.price - b.balance, btn;
  if (b.speedo.stock <= 0) btn = '<button class="cta card" disabled>ناموجود</button>';
  else if (need <= 0) btn = '<button class="cta glass" data-a="spbuy">خرید از کیف پول</button>';
  else btn = '<button class="cta sm glass" data-a="topupneed" data-arg="' + need + '">شارژ ' + fa(need) + ' و خرید</button>';
  var bar = '<div class="ctabar"><div style="flex:1;min-width:0"><div class="mut" style="font-size:13px">قابل پرداخت</div><div class="v">' + fa(plan.price) + ' <small>تومان</small></div></div>' + btn + '</div>';
  return page(h, '', bar);
}
function nuPick() {
  var list = S.nums.services, cur = list.filter(function (x) { return x.name === S.nu.svc; })[0] || list[0];
  if (cur) S.nu.svc = cur.name;
  var row = cur ? (cur.countries[S.nu.c] || cur.countries[0]) : null;
  return { list: list, cur: cur, row: row };
}
function vNumbers() {
  var b = S.boot, h = '';
  h += '<div class="top sub"><button class="card sq" data-a="back" aria-label="بازگشت">' + ic(I.back) + '</button><h1>شماره مجازی</h1><button class="link" data-a="rules">قوانین</button></div>';
  h += '<div class="soft row" style="margin-top:14px;border-radius:20px;padding:12px 14px">' + ic(I.shield, 'width:28px;height:28px;color:var(--acct)') + '<div style="font-size:14px;line-height:1.65"><b style="font-weight:800">کد نیاید، پول کامل برمی‌گردد.</b><br>شماره ۲۰ دقیقه فعال است و کد همین‌جا می‌آید.</div></div>';
  if (!S.nums) {
    if (S.numsErr) return page(h + '<div class="card empty" style="margin-top:16px;border-radius:22px">' + esc(S.numsErr) + '<br><button class="link" data-a="numsreload">تلاش دوباره</button></div>', '');
    return page(h + '<div class="grid3" style="margin-top:20px">' + new Array(7).join('<div class="sk" style="height:106px"></div>') + '</div><div class="sk" style="height:220px;margin-top:20px"></div>', '');
  }
  var k = nuPick();
  if (!k.cur) return page(h + '<div class="card empty" style="margin-top:16px;border-radius:22px">فعلا شماره‌ای موجود نیست. کمی بعد دوباره سر بزن.</div>', '');
  var shown = k.list, more = false;
  if (!S.nu.all && k.list.length > 6) {
    shown = k.list.slice(0, 5);
    if (shown.indexOf(k.cur) < 0) shown[4] = k.cur;
    more = true;
  }
  h += '<h2 class="h2" style="margin-top:20px">برای کدام سرویس؟</h2><div class="grid3">' + shown.map(function (s) {
    return '<button class="svc' + (s.name === k.cur.name ? ' on' : '') + '" data-a="nusvc" data-arg="' + esc(s.name) + '" aria-pressed="' + (s.name === k.cur.name) + '">' + logo(s.logo) + '<span>' + esc(s.fa) + '</span></button>';
  }).join('');
  if (more) {
    var rest = k.list.filter(function (s) { return shown.indexOf(s) < 0; }).slice(0, 3);
    h += '<button class="svc" data-a="nuall"><span class="stack">' + rest.map(function (s) { return logo(s.logo); }).join('') + '</span><span>بقیه (' + fa(k.list.length - 5) + ')</span></button>';
  }
  h += '</div>';
  h += '<div class="between" style="margin-top:20px"><h2 style="font-size:18px;font-weight:800">کشور</h2><span class="mut" style="font-size:13px">از ارزان به گران</span></div><div class="card list">' + k.cur.countries.map(function (c, i) {
    var on = c === k.row;
    return '<button class="crow' + (on ? ' on' : '') + '" data-a="nuc" data-arg="' + i + '" aria-pressed="' + on + '">' + flag(c.flag) + '<span style="flex:1;min-width:0"><span class="nm">' + esc(c.fa) + '</span><span class="sb"' + (i === 0 ? ' style="color:var(--pos)"' : '') + '>' + (i === 0 ? 'ارزان‌ترین · ۲۰ دقیقه‌ای' : 'شمارهٔ ۲۰ دقیقه‌ای') + '</span></span>' +
      '<span class="pr"><b>' + fa(c.price) + '</b><small>تومان</small></span><span class="radio" aria-hidden="true"></span></button>';
  }).join('') + '</div>';
  var need = k.row.price - b.balance;
  var btn = need <= 0 ? '<button class="cta glass" data-a="nubuy">دریافت شماره</button>' : '<button class="cta sm glass" data-a="topupneed" data-arg="' + need + '">شارژ ' + fa(need) + ' و خرید</button>';
  var bar = '<div class="ctabar"><div style="flex:1;min-width:0"><div class="mut" style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(k.cur.fa) + ' · ' + esc(k.row.fa) + '</div><div class="v">' + fa(k.row.price) + ' <small>تومان</small></div></div>' + btn + '</div>';
  return page(h, '', bar);
}
var AMOUNTS = [100000, 200000, 300000, 500000, 1000000, 2000000];
var AMLABEL = ['۱۰۰ هزار', '۲۰۰ هزار', '۳۰۰ هزار', '۵۰۰ هزار', '۱ میلیون', '۲ میلیون'];
var TXI = { speedo: I.bolt, muse: I.music, muse_boost: I.rocket, boost: I.rocket, windscribe: I.wind, pva: I.sim };
var TXL = { topup: 'شارژ کیف پول', purchase: 'خرید', refund: 'برگشت پول', referral: 'هدیهٔ دعوت', admin: 'اصلاح موجودی' };
function waAmount() { return S.wa.custom > 0 ? S.wa.custom : S.wa.amt; }
function vWallet() {
  var b = S.boot, h = '', last = S.tx ? S.tx.filter(function (t) { return t.kind === 'topup' && t.amount > 0; })[0] : null;
  h += '<div class="top"><h1>کیف پول</h1><img class="fg" src="assets/fg.jpg" alt="" style="width:44px;height:44px;border-radius:15px"></div>';
  h += wcard();
  if (last) h += '<div class="between mut" style="margin-top:10px;font-size:13px;padding:0 6px"><span>آخرین شارژ: ' + fa(last.amount) + ' تومان</span><span>' + dateFa(last.at).split(' · ')[0] + '</span></div>';
  if (S.pay) h += payBanner();
  else if (b.topup_pending) h += '<div class="note warn"><b style="color:inherit">یک رسید در انتظار بررسی داری.</b> رسید شارژ ' + fa(b.topup_pending.amount) + ' تومان هنوز تایید یا رد نشده؛ تا آن موقع شارژ تازه ممکن نیست.</div>';
  h += '<h2 class="h2">مبلغ شارژ</h2><div class="grid3" id="amts">' + AMOUNTS.map(function (a, i) {
    var on = !S.wa.custom && S.wa.amt === a;
    return '<button class="opt amt' + (on ? ' on' : '') + '" data-a="amt" data-arg="' + a + '" aria-pressed="' + on + '">' + AMLABEL[i] + '</button>';
  }).join('') + '</div>';
  h += '<label class="card field"><span class="mut" style="font-size:13px;white-space:nowrap">مبلغ دلخواه</span><input id="custom" inputmode="numeric" autocomplete="off" placeholder="مثلا ۲۵۰٬۰۰۰" value="' + (S.wa.custom ? fa(S.wa.custom) : '') + '" aria-label="مبلغ دلخواه به تومان" class="ltr" style="text-align:left"><span class="mut" style="font-size:13px">تومان</span></label>';
  h += '<div class="card pay"><div class="row">' + ic(I.card, 'width:28px;height:28px;color:var(--acct)') + '<span style="flex:1"><span style="display:block;font-size:15px;font-weight:800">کارت به کارت</span><span class="mut" style="display:block;font-size:12.5px">تایید خودکار، معمولا در چند دقیقه</span></span></div>' +
    '<div style="height:1px;background:var(--line)"></div><div class="mut" style="font-size:13px;line-height:1.75">با زدن دکمهٔ زیر، <b style="color:var(--text)">شماره کارت و مبلغ دقیق واریز</b> همین‌جا نمایش داده می‌شود. همان مبلغ را واریز کن تا موجودی خودکار اضافه شود.</div>' +
    '<button class="wide glass" data-a="topup" id="topupbtn">ادامهٔ پرداخت ' + fa(waAmount()) + ' تومان</button></div>';
  var F = [['all', 'همه'], ['in', 'شارژ'], ['out', 'خرید']];
  h += '<div class="row" style="margin-top:22px;gap:8px"><h2 style="flex:1;font-size:18px;font-weight:800">تراکنش‌ها</h2>' + F.map(function (f) { return '<button class="flt' + (S.wa.f === f[0] ? ' on' : '') + '" data-a="txf" data-arg="' + f[0] + '" aria-pressed="' + (S.wa.f === f[0]) + '">' + f[1] + '</button>'; }).join('') + '</div>';
  if (!S.tx) h += '<div class="sk" style="height:140px;margin-top:12px"></div>';
  else {
    var rows = S.tx.filter(function (t) { return S.wa.f === 'all' || (S.wa.f === 'in') === (t.amount > 0); });
    h += '<div class="card list">' + (rows.length ? rows.map(function (t) {
      var inn = t.amount > 0, pr = t.product || '', icon;
      if (pr.indexOf('logo:') === 0) icon = logo(pr.slice(5));
      else if (pr === 'gemini') icon = logo('gemini');
      else if (TXI[pr]) icon = '<span class="i44 tint">' + ic(TXI[pr]) + '</span>';
      else icon = '<span class="i44' + (inn ? ' in' : '') + '">' + ic(t.kind === 'referral' ? I.gift : inn ? I.dn : I.up) + '</span>';
      return '<div class="trow">' + icon + '<span style="flex:1;min-width:0"><span class="t">' + esc(fad(t.title || TXL[t.kind] || 'تراکنش')) + '</span><span class="d">' + (t.sub ? esc(fad(t.sub)) + ' · ' : '') + dateFa(t.at) + '</span></span>' +
        '<span style="text-align:left"><span class="n ltr" style="display:block' + (inn ? ';color:var(--pos)' : '') + '">' + (inn ? '+' : '−') + fa(Math.abs(t.amount)) + '</span><span class="d" style="font-size:11.5px;color:var(--mut)">مانده ' + fa(t.after) + '</span></span></div>';
    }).join('') : '<div class="empty">هنوز تراکنشی نیست.</div>') + '</div>';
  }
  return page(h, 'wallet');
}
var NST = { pending: ['در حال آماده‌سازی', 'ac'], active: ['منتظر کد', 'ac'], code: ['کد رسید', 'ok'], cancelled: ['لغو شد', 'gr'], timeout: ['کد نیامد', 'gr'], failed: ['انجام نشد', 'gr'] };
function numOpen(n) { return n.status === 'pending' || n.status === 'active' || (n.status === 'code' && n.expires_at && Date.parse(n.expires_at) > Date.now() - 30 * 60000); }
function mmss(iso) { var s = Math.max(0, Math.floor((Date.parse(iso) - Date.now()) / 1000)); return fad(String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')); }
function numCard(n) {
  var st = NST[n.status] || [n.status, 'gr'], h = '<div class="card svcard"><div class="row">' + logo(n.logo) + '<span style="flex:1;min-width:0"><span style="display:block;font-size:17px;font-weight:800">شماره برای ' + esc(n.fa) + '</span>' +
    '<span class="mut" style="display:flex;align-items:center;gap:6px;font-size:13px">' + flag(n.flag, 'mini') + esc(n.country_fa) + ' · سفارش ' + fad(n.id) + '</span></span><span class="chip ' + st[1] + '">' + st[0] + '</span></div>';
  if (n.number) h += '<div class="row" style="margin-top:14px;gap:10px"><span class="num ltr">' + esc(n.number) + '</span><button class="cp bg" data-a="copy" data-arg="' + esc(n.number) + '" data-what="شماره" aria-label="کپی شماره">' + ic(I.copy) + '</button></div>';
  if (n.status === 'code' && n.code) {
    h += '<div class="code"><span style="flex:1"><span class="mut" style="display:block;font-size:13px">کد تایید</span><span class="c ltr">' + esc(n.code) + '</span></span><button class="glass sq" style="width:52px;height:52px;border-radius:17px" data-a="copy" data-arg="' + esc(n.code) + '" data-what="کد" aria-label="کپی کد">' + ic(I.copy) + '</button></div>';
    if (n.expires_at && Date.parse(n.expires_at) > Date.now()) h += '<button class="wide" style="margin-top:12px;height:52px;border-radius:17px;background:var(--surf2);font-size:14.5px;font-weight:700" data-a="numcheck" data-arg="' + n.id + '">کد تازه لازم دارم</button>';
  } else if (n.status === 'active' || n.status === 'pending') {
    h += '<div class="soft wait">' + ic(I.clock, 'color:var(--acct)') + '<span style="flex:1;line-height:1.6">' + (n.status === 'pending' ? 'شماره در حال آماده شدن است…' : 'شماره را در ' + esc(n.fa) + ' وارد کن. کد همین‌جا می‌آید.') + '</span>' + (n.expires_at ? '<b class="ltr" data-exp="' + esc(n.expires_at) + '">' + mmss(n.expires_at) + '</b>' : '') + '</div>' +
      '<div class="two" style="margin-top:12px"><button class="glass" data-a="numcheck" data-arg="' + n.id + '">بررسی کد</button>' + (n.can_cancel ? '<button class="sec" data-a="numcancel" data-arg="' + n.id + '">لغو و برگشت پول</button>' : '') + '</div>';
  }
  return h + '</div>';
}
function accCard(a) {
  var d = daysLeft(a.expires_at), live = a.active && d > 0, pct = Math.max(3, Math.min(100, Math.round(d / spanOf(d) * 100)));
  var h = '<div class="card svcard"><div class="row"><span class="i54 glass">' + ic(I.bolt) + '</span><span style="flex:1;min-width:0"><span style="display:block;font-size:17px;font-weight:800">Speedo' + (a.trial ? ' · تست رایگان' : '') + '</span>' +
    '<span class="mut" style="display:block;font-size:13px">' + fa(a.devices) + ' کاربر هم‌زمان</span></span><span class="chip ' + (live ? 'ok' : 'no') + '">' + (live ? 'فعال' : 'تمام شده') + '</span></div>';
  if (live) h += '<div class="between" style="margin-top:14px;font-size:13.5px"><span class="mut">زمان باقی‌مانده</span><b style="font-weight:800">' + leftText(a.expires_at).replace(' مانده', '') + '</b></div><div class="bar" style="margin-top:8px;height:10px"><i style="width:' + pct + '%"></i></div>';
  h += '<div class="kv"><div><span class="k">نام کاربری</span><span class="val ltr">' + esc(a.username) + '</span><button class="cp" data-a="copy" data-arg="' + esc(a.username) + '" data-what="نام کاربری" aria-label="کپی نام کاربری">' + ic(I.copy) + '</button></div>' +
    (S.pw[a.username]
      ? '<div><span class="k">رمز عبور</span><span class="val ltr">' + esc(S.pw[a.username]) + '</span><button class="cp" data-a="copy" data-arg="' + esc(S.pw[a.username]) + '" data-what="رمز عبور" aria-label="کپی رمز عبور">' + ic(I.copy) + '</button></div>'
      : '<div><span class="k">رمز عبور</span><span class="val mut" style="letter-spacing:3px">••••••••</span><button class="link" style="padding:10px 8px;font-size:13.5px" data-a="pwshow" data-arg="' + esc(a.username) + '">نمایش</button></div>') + '</div>';
  h += '<div class="two">' + (a.trial ? '<button class="glass" data-a="go" data-arg="speedo">خرید اشتراک</button>' : S.boot.sw.renew ? '<button class="glass" data-a="renew" data-arg="' + esc(a.username) + '">تمدید</button>' : '') + '<button class="sec" data-a="go" data-arg="guide">راهنمای اتصال</button></div>';
  if (live) h += '<button class="link" style="display:block;margin:6px auto -6px;font-size:13px;color:var(--mut)" data-a="pwnew" data-arg="' + esc(a.username) + '">ساخت رمز تازه</button>';
  return h + '</div>';
}
var BST = { queued: ['در صف', 'ac'], processing: ['در حال انجام', 'ac'], completed: ['انجام شد', 'ok'], maxed_310b: ['اکانت به سقف رسید', 'gr'], invalid_code: ['کد دعوت اشتباه بود', 'no'], failed_refunded: ['انجام نشد، پول برگشت', 'gr'] };
function boostCard(x) {
  var st = BST[x.status] || [x.status, 'gr'], pct = Math.max(3, Math.min(100, Math.round(x.done / Math.max(1, x.qty) * 100)));
  return '<div class="card svcard"><div class="row"><span class="i54 glass">' + ic(I.rocket) + '</span><span style="flex:1;min-width:0"><span style="display:block;font-size:17px;font-weight:800">بوست Muse × ' + fa(x.qty) + '</span>' +
    '<span class="mut" style="display:block;font-size:13px">کد دعوت <span class="ltr">' + esc(x.code) + '</span> · سفارش ' + fad(x.order) + '</span></span><span class="chip ' + st[1] + '">' + st[0] + '</span></div>' +
    '<div class="between" style="margin-top:14px;font-size:13.5px"><span class="mut">انجام‌شده</span><b style="font-weight:800">' + fa(x.done) + ' از ' + fa(x.qty) + '</b></div><div class="bar" style="margin-top:8px;height:10px"><i style="width:' + pct + '%"></i></div>' +
    (x.refunded > 0 ? '<div class="note"><b>' + fa(x.refunded) + ' تومان</b> بابت بوست‌های انجام‌نشده به کیف پولت برگشت.</div>' : '') +
    (x.final ? '' : '<div class="two"><button class="glass" data-a="bostat" data-arg="' + x.id + '">به‌روزرسانی وضعیت</button></div>') + '</div>';
}
function vOrders() {
  var h = '', o = S.ord;
  if (!o) return page('<div class="top"><h1>سرویس‌های من</h1></div><div class="sk" style="height:250px;margin-top:14px"></div><div class="sk" style="height:180px;margin-top:12px"></div>', 'orders');
  var accs = o.accounts.slice().sort(function (a, b) { return (daysLeft(b.expires_at) > 0) - (daysLeft(a.expires_at) > 0) || Date.parse(b.expires_at) - Date.parse(a.expires_at); }).filter(function (a, i) { return daysLeft(a.expires_at) > -30 || i === 0; }).slice(0, 5);
  var open = o.numbers.filter(numOpen), live = accs.filter(function (a) { return a.active && daysLeft(a.expires_at) > 0; }).length + open.filter(function (n) { return n.status !== 'code'; }).length;
  h += '<div class="top"><h1>سرویس‌های من</h1>' + (live ? '<span class="chip ok" style="font-size:13px;padding:6px 12px">' + fa(live) + ' سرویس فعال</span>' : '') + '</div>';
  var bst = (o.boosts || []).filter(function (x, i) { return !x.final || (i === 0 && Date.now() - Date.parse(x.at) < 86400000); });
  h += open.map(numCard).join('') + bst.map(boostCard).join('') + accs.map(accCard).join('');
  if (!open.length && !accs.length && !bst.length) h += '<div class="card empty" style="margin-top:14px;border-radius:24px;padding:32px 16px"><div style="font-size:16px;font-weight:800;color:var(--text)">هنوز سرویسی نداری</div><div style="margin-top:6px">اولین خریدت را از فروشگاه انجام بده.</div><button class="glass gbtn" style="margin:16px auto 0" data-a="go" data-arg="shop">رفتن به فروشگاه</button></div>';
  var past = o.orders.map(function (x) { return { t: x.created_at, kind: 'o', x: x }; }).concat(o.numbers.filter(function (n) { return !numOpen(n); }).map(function (n) { return { t: n.created_at, kind: 'n', x: n }; }));
  past.sort(function (a, b) { return Date.parse(b.t) - Date.parse(a.t); });
  if (past.length) {
    var PI = { speedo: I.bolt, muse: I.music, windscribe: I.wind, muse_boost: I.rocket };
    var NS = { cancelled: 'لغو شد، پول برگشت', timeout: 'کد نیامد، پول برگشت', failed: 'انجام نشد، پول برگشت', code: 'کد دریافت شد' };
    h += '<div class="between" style="margin-top:22px"><h2 style="font-size:18px;font-weight:800">سفارش‌های قبلی</h2><span class="mut" style="font-size:13px">' + fa(past.length) + ' سفارش</span></div><div class="card list">' + past.slice(0, 40).map(function (p) {
      var x = p.x;
      if (p.kind === 'n') return '<div class="trow">' + logo(x.logo) + '<span style="flex:1;min-width:0"><span class="t">شماره برای ' + esc(x.fa) + '</span><span class="d"' + (x.status !== 'code' ? ' style="color:var(--pos)"' : '') + '>سفارش ' + fad(x.id) + ' · ' + (NS[x.status] || '') + '</span></span><span class="n" style="font-size:15px">' + fa(x.price) + '</span></div>';
      var icon = x.product === 'gemini' ? logo('gemini') : x.product === 'premium' ? logo('telegram') : '<span class="i44 tint">' + ic(PI[x.product] || I.box) + '</span>';
      var inner = icon + '<span style="flex:1;min-width:0"><span class="t">' + (x.product === 'speedo' ? 'Speedo ' : '') + esc(x.title) + (x.qty > 1 ? ' × ' + fa(x.qty) : '') + '</span><span class="d">سفارش ' + fad(x.id) + ' · ' + dateFa(x.created_at).split(' · ')[0] + ' · ' + (x.status === 'approved' ? 'تحویل شد' : x.status === 'rejected' ? 'رد شد' : 'در انتظار') + '</span></span><span class="n" style="font-size:15px">' + fa(x.price) + '</span>';
      return x.has && x.status === 'approved' ? '<button class="trow tap" data-a="ordshow" data-arg="' + x.id + '">' + inner + ic(I.fwd, 'color:var(--mut);width:20px;height:20px') + '</button>' : '<div class="trow">' + inner + '</div>';
    }).join('') + '</div>';
  }
  return page(h, 'orders');
}
var FAQ = [
  ['کد شماره مجازی نیامد، چه می‌شود؟', 'اگر تا ۲۰ دقیقه کد نرسد، سفارش خودکار لغو می‌شود و کل پول به کیف پولت برمی‌گردد. خودت هم می‌توانی قبل از رسیدن کد لغو کنی.'],
  ['کیف پول را چطور شارژ کنم؟', 'در بخش «کیف پول» مبلغ را انتخاب کن. شماره کارت و مبلغ دقیق همان‌جا نمایش داده می‌شود؛ همان عدد را کارت به کارت کن تا موجودی خودکار اضافه شود.'],
  ['Speedo روی چند دستگاه کار می‌کند؟', 'به تعداد کاربری که خریدی، هم‌زمان وصل می‌شود. روی ویندوز، اندروید و مک.'],
  ['قبل از خرید می‌توانم امتحان کنم؟', 'بله. تست رایگان Speedo را از صفحهٔ خانه بگیر و روی اینترنت خودت امتحان کن.'],
  ['رمز اکانتم را از کجا ببینم؟', 'در «سرویس‌ها»، کنار رمز عبور «نمایش» را بزن. از همان‌جا می‌توانی رمز تازه هم بسازی.'],
  ['پولم به کارتم برمی‌گردد؟', 'برگشت پول شماره مجازی به کیف پول ربات است و می‌توانی با آن دوباره خرید کنی. برای موارد دیگر با پشتیبانی صحبت کن.']
];
function vGuide() {
  var h = '<div class="top"><h1>راهنما</h1></div>';
  h += '<label class="card field" style="margin-top:14px;height:54px;color:var(--mut)">' + ic(I.search) + '<input id="q" type="search" placeholder="جستجو در راهنما" aria-label="جستجو در راهنما" style="font-size:15px;font-weight:400"></label>';
  var dl = S.boot.dl || {}, dls = [];
  if (dl.apk) dls.push('<button class="card dl" data-a="dl" data-arg="apk"><span class="i44">' + ic(I.android) + '</span>اندروید</button>');
  if (dl.win) dls.push('<button class="card dl" data-a="dl" data-arg="win"><span class="i44">' + ic(I.win) + '</span>ویندوز</button>');
  if (dl.mac_arm || dl.mac_intel) dls.push('<button class="card dl" data-a="dlmac">' + logo('apple') + 'مک</button>');
  if (dl.linux) dls.push('<button class="card dl" data-a="dl" data-arg="linux"><span class="i44">' + ic(I.box) + '</span>لینوکس</button>');
  if (dl.msi) dls.push('<button class="card dl" data-a="dl" data-arg="msi"><span class="i44">' + ic(I.win) + '</span>ویندوز MSI</button>');
  if (dls.length) h += '<h2 class="h2">دانلود برنامهٔ Speedo</h2><div class="grid3">' + dls.join('') + '</div>';
  var steps = [['برنامه را نصب کن', 'از دکمه‌های بالا، برای دستگاه خودت'], ['نام کاربری و رمز را وارد کن', 'هر دو در بخش «سرویس‌ها» هست'], ['دکمهٔ اتصال را بزن', 'وصل نشد؟ پشتیبانی کنارت است']];
  h += '<h2 class="h2">اتصال در ۳ قدم</h2><div class="card list">' + steps.map(function (s, i) { return '<div class="step"><span class="n glass">' + fa(i + 1) + '</span><span><b>' + s[0] + '</b><small>' + s[1] + '</small></span></div>'; }).join('') + '</div>';
  h += '<h2 class="h2">سوال‌های پرتکرار</h2><div id="faq" style="margin-top:12px;display:flex;flex-direction:column;gap:8px">' + FAQ.map(function (q, i) {
    return '<div class="card faq' + (i === S.faq ? ' on' : '') + '"><button data-a="faq" data-arg="' + i + '" aria-expanded="' + (i === S.faq) + '"><span style="flex:1">' + q[0] + '</span>' + ic(I.down) + '</button><div>' + q[1] + '</div></div>';
  }).join('') + '<div class="card empty" id="noq" style="display:none;border-radius:20px">چیزی پیدا نشد. از پشتیبانی بپرس.</div></div>';
  h += '<div class="soft banner" style="border-radius:24px;padding:16px"><img src="assets/fg.jpg" alt="" style="width:54px;height:54px;border-radius:18px;object-fit:cover;flex:none"><div style="flex:1;min-width:0"><div style="font-size:16px;font-weight:800">پشتیبانی ۲۴ ساعته</div><div class="mut" style="font-size:13px">دستیار هوشمند، و آدم واقعی هر وقت لازم شد</div></div><button class="glass gbtn" style="height:48px;border-radius:16px" data-a="support">گفتگو</button></div>';
  return page(h, 'guide');
}
function page(inner, navKey, bar) {
  var anim = S.lastView !== S.view; S.lastView = S.view;
  return '<main class="page' + (bar ? ' hasbar' : '') + (anim ? ' anim ' + S.dir : '') + '"' + (anim ? '' : ' style="animation:none"') + '>' + inner + '</main>' + (bar || '') + (navKey ? nav(navKey, anim) : '');
}
/* ---- product page (Gemini, Muse) ---- */
function pdPlan() { return S.boot.products.filter(function (p) { return p.id === S.pd.id; })[0] || null; }
function pdTotal(p) { var q = S.pd.q; return q && q.plan === p.id && q.qty === S.pd.qty ? q.total : 0; }
function vProduct() {
  var b = S.boot, p = pdPlan(), h = '';
  h += '<div class="top sub"><button class="card sq" data-a="back" aria-label="بازگشت">' + ic(I.back) + '</button><h1>' + (p ? esc(p.title) : 'محصول') + '</h1></div>';
  if (!p) return page(h + '<div class="card empty" style="margin-top:16px;border-radius:22px">این محصول دیگر فعال نیست.</div>', '');
  var muse = p.product === 'muse', invite = p.kind === 'invite', q = S.pd.q && S.pd.q.plan === p.id ? S.pd.q : null;
  var left = muse ? null : (q && q.left != null ? q.left : p.left), out = !muse && !(left > 0), max = muse ? 20 : Math.max(1, Math.min(20, left || 1));
  h += '<div class="glass hero">' + (muse ? '<span class="big">' + ic(I.music) + '</span>' : logo('gemini')) + '<div style="flex:1;min-width:0"><div style="font-size:22px;font-weight:900;line-height:1.4">' + esc(p.title) + '</div><div style="font-size:14px;opacity:.9">' + thousand(p.price) + ' تومان' + (invite ? '' : ' · هر عدد') + '</div>' +
    '<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><span class="pl">تحویل فوری</span>' + (p.warranty_days > 0 ? '<span class="pl">' + fa(p.warranty_days) + ' روز گارانتی</span>' : '<span class="pl">بدون گارانتی</span>') + (!muse && left > 0 ? '<span class="pl">' + fa(left) + ' عدد موجود</span>' : '') + '</div></div></div>';
  var pts = muse ? ['اکانت آمادهٔ Muse، بلافاصله بعد از خرید همین‌جا نمایش داده می‌شود.', 'قیمت پایین به خاطر نداشتن گارانتی است؛ تعویض یا برگشت پول ندارد.', 'بعد از خرید، در «سرویس‌ها» همیشه در دسترس است.']
    : invite ? ['جمنای پرو ۱۸ ماهه روی جیمیل خودت فعال می‌شود.', 'بعد از خرید، جیمیلت را می‌دهی و دعوت‌نامه برایت می‌آید.', p.warranty_days > 0 ? fa(p.warranty_days) + ' روز گارانتی دارد.' : 'این پلن گارانتی ندارد.']
    : ['لینک فعال‌سازی جمنای پرو ۱۸ ماهه، بلافاصله بعد از خرید همین‌جا نمایش داده می‌شود.', 'می‌توانی اشتراک را با ۵ نفر دیگر در گروه خانوادهٔ گوگل شریک شوی.', p.warranty_days > 0 ? fa(p.warranty_days) + ' روز گارانتی دارد.' : 'این پلن گارانتی ندارد.'];
  h += '<div class="card" style="margin-top:14px;border-radius:24px;padding:16px"><ul class="bul" style="margin-top:0">' + pts.map(function (x) { return '<li>' + ic(I.check) + '<span>' + x + '</span></li>'; }).join('') + '</ul></div>';
  if (!invite && !out) h += '<div class="card row" style="margin-top:12px;border-radius:24px;padding:12px 16px"><span style="flex:1;font-size:16px;font-weight:800">تعداد</span><div class="stepper"><button data-a="pdq" data-arg="1" aria-label="بیشتر"' + (S.pd.qty >= max ? ' disabled' : '') + '>' + ic(I.plus) + '</button><b>' + fa(S.pd.qty) + '</b><button data-a="pdq" data-arg="-1" aria-label="کمتر"' + (S.pd.qty <= 1 ? ' disabled' : '') + '><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button></div></div>';
  var total = pdTotal(p), est = total || p.price * S.pd.qty, unit = total ? total / S.pd.qty : p.price;
  h += '<div class="card sum" style="margin-top:12px">' + (S.pd.qty > 1 ? '<div><span class="mut">قیمت هر عدد</span><b>' + fa(unit) + ' تومان</b></div>' : '') +
    (total && unit < p.price ? '<div><span class="mut">تخفیف خرید تعدادی</span><b class="pos">' + fa((p.price - unit) * S.pd.qty) + ' تومان</b></div>' : '') +
    '<div><span class="mut">موجودی کیف پول</span><b>' + fa(b.balance) + ' تومان</b></div></div>';
  var need = est - b.balance, btn;
  if (out) btn = '<button class="cta card" disabled>ناموجود</button>';
  else if (!total) btn = '<button class="cta glass" disabled><span class="spin"></span></button>';
  else if (need <= 0) btn = '<button class="cta glass" data-a="pdbuy">خرید از کیف پول</button>';
  else btn = '<button class="cta sm glass" data-a="topupneed" data-arg="' + need + '">شارژ ' + fa(need) + ' و خرید</button>';
  return page(h, '', '<div class="ctabar"><div style="flex:1;min-width:0"><div class="mut" style="font-size:13px">قابل پرداخت</div><div class="v">' + fa(est) + ' <small>تومان</small></div></div>' + btn + '</div>');
}
var quoteT = 0;
function loadQuote(now) {
  clearTimeout(quoteT);
  quoteT = setTimeout(function () {
    var id = S.pd.id, qty = S.pd.qty;
    api('quote', { plan: id, qty: qty }).then(function (r) {
      if (S.pd.id !== id || S.pd.qty !== qty) return;
      if (r.ok) { S.pd.q = r; setBalance(r); } else toast(r.msg || 'قیمت گرفته نشد.');
      if (S.view === 'product') render();
    });
  }, now ? 0 : 260);
}
/* ---- Muse boost ---- */
function boUnit(q) { var x = S.boot.boost || {}; return q >= 16 ? x.u16 : x.u1; }
function vBoost() {
  var b = S.boot, q = S.bo.qty, total = boUnit(q) * q, h = '';
  h += '<div class="top sub"><button class="card sq" data-a="back" aria-label="بازگشت">' + ic(I.back) + '</button><h1>بوست Muse</h1></div>';
  h += '<div class="glass hero"><span class="big">' + ic(I.rocket) + '</span><div style="flex:1"><div style="font-size:24px;font-weight:900;line-height:1.3">+1B توکن</div><div style="font-size:14px;opacity:.9">به ازای هر بوست، روی اکانت فعلی خودت</div>' +
    '<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap"><span class="pl">فقط با کد دعوت</span><span class="pl">برگشت خودکار پول</span></div></div></div>';
  h += '<h2 class="h2">تعداد بوست</h2><div class="grid3">' + [1, 5, 10, 16, 30].map(function (n) {
    return '<button class="opt' + (n === q ? ' on' : '') + '" style="height:64px" data-a="boqty" data-arg="' + n + '" aria-pressed="' + (n === q) + '"><span>' + fa(n) + ' بوست</span>' + (n >= 16 ? '<small>تخفیف‌دار</small>' : '') + '</button>';
  }).join('') + '<div class="stepper" style="justify-content:space-between"><button data-a="bostep" data-arg="1" aria-label="بیشتر"' + (q >= 30 ? ' disabled' : '') + '>' + ic(I.plus) + '</button><b>' + fa(q) + '</b><button data-a="bostep" data-arg="-1" aria-label="کمتر"' + (q <= 1 ? ' disabled' : '') + '><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button></div></div>';
  h += '<h2 class="h2">کد دعوت اکانت Muse</h2><label class="card field code"><input id="bcode" class="ltr" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="AB12CD" value="' + esc(S.bo.code) + '" aria-label="کد دعوت"></label>' +
    '<div class="note">کد دعوت را در سایت Muse، بخش <b>Invite / Referral</b> می‌بینی. فقط خود کد را وارد کن، بدون لینک و فاصله.</div>';
  h += '<div class="card sum" style="margin-top:12px"><div><span class="mut">قیمت هر بوست</span><b>' + fa(boUnit(q)) + ' تومان</b></div><div><span class="mut">موجودی کیف پول</span><b>' + fa(b.balance) + ' تومان</b></div></div>' +
    '<div class="note">هر اکانت در کل حداکثر <b>۳۰ بوست</b> ظرفیت دارد. اگر کد اشتباه باشد یا اکانت زودتر به سقف برسد، پول بوست‌های انجام‌نشده <b>خودکار به کیف پولت برمی‌گردد</b>.</div>';
  var need = total - b.balance;
  var btn = need <= 0 ? '<button class="cta glass" data-a="bobuy">شروع بوست</button>' : '<button class="cta sm glass" data-a="topupneed" data-arg="' + need + '">شارژ ' + fa(need) + ' و خرید</button>';
  return page(h, '', '<div class="ctabar"><div style="flex:1;min-width:0"><div class="mut" style="font-size:13px">' + fa(q) + ' بوست</div><div class="v">' + fa(total) + ' <small>تومان</small></div></div>' + btn + '</div>');
}
/* ---- paying a top-up, inside the app ---- */
function cardFmt(c) { return String(c).replace(/(\d{4})(?=\d)/g, '$1 '); }
function payBanner() {
  return '<button class="soft banner" data-a="go" data-arg="pay" style="width:100%;text-align:right"><span class="dot"></span><span style="flex:1;font-size:14px;line-height:1.65"><b style="font-weight:800">منتظر واریز ' + fa(S.pay.pay) + ' تومان</b><br><span class="mut">شماره کارت و وضعیت پرداخت</span></span>' + ic(I.fwd, 'color:var(--acct)') + '</button>';
}
function vPay() {
  var y = S.pay, h = '<div class="top sub"><button class="card sq" data-a="back" aria-label="بازگشت">' + ic(I.back) + '</button><h1>پرداخت</h1><button class="link" data-a="paycancel">انصراف</button></div>';
  if (!y) return page(h + '<div class="card empty" style="margin-top:16px;border-radius:22px">پرداختی در جریان نیست.<br><button class="link" data-a="go" data-arg="wallet">رفتن به کیف پول</button></div>', '');
  h += '<div class="glass payamt"><div style="font-size:14px;font-weight:600;opacity:.9">' + (y.auto ? 'دقیقا همین مبلغ را واریز کن' : 'مبلغ واریز') + '</div><div class="v ltr">' + fa(y.pay) + ' <small>تومان</small></div>' +
    '<div class="row" style="margin-top:12px;gap:8px"><button class="cpy" data-a="copy" data-arg="' + y.pay + '" data-what="مبلغ به تومان">' + ic(I.copy) + 'کپی تومان</button><button class="cpy" data-a="copy" data-arg="' + (y.pay * 10) + '" data-what="مبلغ به ریال">' + ic(I.copy) + 'کپی ریال</button></div></div>';
  if (y.auto) h += '<div class="note"><b>چرا عدد رُند نیست؟</b> این عدد مخصوص توست تا واریزت خودکار شناخته شود. کیف پولت <b>کامل ' + fa(y.amount) + ' تومان</b> شارژ می‌شود.</div>';
  h += '<div class="card cardbox"><div class="between" style="align-items:center"><span class="mut" style="font-size:13px">شماره کارت</span>' + ic(I.card, 'color:var(--acct)') + '</div><div class="cardno" style="margin-top:10px">' + esc(cardFmt(y.card)) + '</div>' +
    (y.holder ? '<div class="mut" style="margin-top:6px;text-align:center;font-size:14px">به نام <b style="color:var(--text)">' + esc(y.holder) + '</b></div>' : '') +
    '<button class="wide glass" style="margin-top:14px" data-a="copy" data-arg="' + esc(y.card) + '" data-what="شماره کارت">' + ic(I.copy) + 'کپی شماره کارت</button></div>';
  if (y.auto) h += '<div class="soft live"><span class="dot"></span><span style="flex:1"><b style="font-weight:800">منتظر واریز تو هستیم…</b><br><span class="mut">لازم نیست کاری بکنی؛ معمولا چند دقیقه بعد از واریز، موجودی همین‌جا اضافه می‌شود.</span></span></div>' +
    '<div class="note">تا چند دقیقه تایید نشد؟ عکس رسید را در چت ربات بفرست تا دستی بررسی شود. <button class="link" style="padding:0;font-size:13.5px" data-a="tgclose">رفتن به چت ربات</button></div>';
  else h += '<div class="soft live">' + ic(I.clock, 'width:28px;height:28px;color:var(--acct)') + '<span style="flex:1"><b style="font-weight:800">بعد از واریز، عکس رسید را در چت ربات بفرست.</b><br><span class="mut">بعد از تایید، موجودی همین‌جا اضافه می‌شود.</span></span></div><button class="wide glass" style="margin-top:12px" data-a="tgclose">رفتن به چت ربات برای ارسال رسید</button>';
  return page(h, '');
}
var VIEWS = { home: vHome, shop: vShop, speedo: vSpeedo, numbers: vNumbers, wallet: vWallet, orders: vOrders, guide: vGuide, product: vProduct, boost: vBoost, pay: vPay };
function render() {
  if (!S.boot) return;
  $app.innerHTML = (VIEWS[S.view] || vHome)();
  tickBal();
  try { if (tg) { if (isSub(S.view)) tg.BackButton.show(); else tg.BackButton.hide(); } } catch (e) {}
}
function go(v) {
  if (!VIEWS[v]) return;
  if (v === 'speedo' && !(S.boot.sw.speedo && S.boot.speedo.plans.length)) return toast('فروش Speedo فعلا بسته است.');
  if (v !== S.view) {
    var a = TABS.indexOf(S.view), z = TABS.indexOf(v);
    S.dir = a >= 0 && z >= 0 ? (z > a ? 'fwd' : 'bck') : z < 0 ? 'up' : 'bck';
    if (!isSub(S.view)) S.prev = S.view;
    S.view = v;
  }
  render(); window.scrollTo(0, 0);
  if (v === 'numbers') { if (!S.nums) loadNums(); else if (!S.nums.accepted) askRules(true); }
  if (v === 'wallet') loadTx();
  if (v === 'orders') loadOrders();
  if (v === 'product') loadQuote(true);
}
function loadNums() {
  S.numsErr = '';
  api('numbers').then(function (r) {
    if (r.ok) { S.nums = r; setBalance(r); } else S.numsErr = r.msg || 'بارگذاری نشد.';
    if (S.view === 'numbers') { render(); if (r.ok && !r.accepted) askRules(true); }
  });
}
function loadTx() { api('tx').then(function (r) { if (r.ok) { S.tx = r.tx; setBalance(r); if (S.view === 'wallet' && document.activeElement && document.activeElement.id !== 'custom') render(); else if (S.view === 'wallet' && !document.getElementById('custom')) render(); } }); }
var ordSig = '';
function loadOrders(quiet) {
  return api('orders').then(function (r) {
    if (!r.ok) { if (!quiet) toast(r.msg || 'بارگذاری نشد.'); return; }
    var sig = JSON.stringify([r.numbers, r.accounts, r.orders.length, r.balance]);
    S.ord = r; S.boot.accounts = r.accounts; setBalance(r);
    if (sig !== ordSig && S.view === 'orders') { ordSig = sig; render(); }
  });
}
setInterval(function () {
  var els = document.querySelectorAll('[data-exp]');
  for (var i = 0; i < els.length; i++) els[i].textContent = mmss(els[i].getAttribute('data-exp'));
}, 1000);
setInterval(function () {
  if (S.view === 'orders' && S.ord && !sheetLocked && !document.hidden && S.ord.numbers.some(function (n) { return n.status === 'pending' || n.status === 'active'; })) loadOrders(true);
}, 6000);
// while a payment is expected, the balance is watched wherever the customer is in the app
setInterval(function () {
  var y = S.pay; if (!y || document.hidden || !S.boot) return;
  if (Date.now() - y.at > 45 * 60000) { S.pay = null; if (S.view === 'pay') go('wallet'); else render(); return; }
  api('pulse').then(function (r) {
    if (!r.ok || S.pay !== y) return;
    if (r.last_topup && r.last_topup.id > y.since) return paid(r);
    setBalance(r);
  });
}, 5000);
function paid(r) {
  var got = r.last_topup.amount, after = S.after;
  S.pay = null; S.tx = null; S.after = null; S.boot.topup_pending = null;
  if (!sheetLocked) closeSheet();
  celebrate('+' + fa(got) + ' تومان');
  setBalance(r);
  if (S.view === 'pay' || S.view === 'wallet') go(after || 'wallet'); else render();
  setTimeout(function () { toast('کیف پولت ' + fa(got) + ' تومان شارژ شد ✅'); }, 1500);
}

/* ---------- actions ---------- */
function done(msg) { haptic('error'); sheet({ icon: 'x', title: 'انجام نشد', html: '<p>' + esc(msg || 'دوباره امتحان کن.') + '</p>', acts: [{ a: 'close', label: 'باشه', sec: true }] }); }
function ok(title, html, acts, plus) { celebrate(plus); sheet({ icon: 'ok', title: title, html: html, acts: acts }); }
var RULES = '<p><b>این شماره چیست؟</b><br>یک شمارهٔ موقت ۲۰ دقیقه‌ای برای گرفتن کد تایید. فقط کد همان سرویسی را می‌گیرد که انتخاب می‌کنی و بعد از ۲۰ دقیقه از دست می‌رود؛ برای حسابت حتما رمز و تایید دو مرحله‌ای بگذار.</p>' +
  '<p><b>چه وقت پولت برمی‌گردد؟</b><br>اگر تا ۲۰ دقیقه کدی نیاید، یا قبل از رسیدن کد «لغو» را بزنی، کل مبلغ به کیف پولت برمی‌گردد.</p>' +
  '<p><b>چه وقت برنمی‌گردد؟</b><br>بعد از رسیدن کد؛ حتی اگر سایت کد را قبول نکند یا بعدا حساب را ببندد. همچنین اگر شماره را در سرویس دیگری وارد کرده باشی.</p>' +
  '<p><b>نکته‌ها</b><br>برگشت پول فقط به کیف پول ربات است، نه کارت. تضمینی نیست که هر سایت این شماره را قبول کند؛ اگر قبول نکرد، قبل از رسیدن کد لغو کن و کشور دیگری را امتحان کن. استفاده فقط برای کارهای قانونی است و مسئولیت آن با خریدار است.</p>';
function confirmNumber() {
  var k = nuPick(); if (!k.row) return;
  sheet({ title: 'تایید خرید شماره', html: '<p><b>' + esc(k.cur.fa) + ' · ' + esc(k.row.fa) + '</b> · ۲۰ دقیقه</p><p><b>' + fa(k.row.price) + ' تومان</b> از کیف پولت کم می‌شود و شماره همان لحظه نمایش داده می‌شود. اگر کد نیاید یا قبل از کد لغو کنی، کل مبلغ برمی‌گردد.</p>',
    acts: [{ a: 'nugo', label: 'خرید · ' + fa(k.row.price) + ' تومان' }, { a: 'close', label: 'انصراف', sec: true }] });
}
function buyNumber() {
  var k = nuPick(); if (!k.row) return;
  busy('در حال گرفتن شماره…');
  api('buy_number', { service_id: k.row.id, price: k.row.price, nonce: nonceFor('nu' + k.row.id) }).then(function (r) {
    settle(r);
    if (r.error === 'net') return done(NET_BUY);
    if (r.ok) {
      haptic('ok'); setBalance(r); closeSheet(); S.ord = null; ordSig = ''; S.view = 'orders'; S.prev = 'home'; render(); window.scrollTo(0, 0); loadOrders();
      celebrate(); toast(r.order && r.order.number ? 'شماره آماده است ✅' : 'سفارش ثبت شد'); return;
    }
    if (r.error === 'price_changed') { S.nums = null; loadNums(); }
    if (r.error === 'rules') { S.nums.accepted = false; return askRules(); }
    done(r.msg);
  });
}
var rulesFirst = false;
function askRules(first) {
  rulesFirst = !!first;
  sheet({ title: 'قوانین شماره مجازی', html: (first ? '<p><b>قبل از شروع، این چند خط را بخوان و تایید کن.</b></p>' : '') + RULES, locked: !!first,
    acts: [{ a: 'rulesok', label: first ? 'خواندم و قبول دارم' : 'خواندم و قبول دارم، ادامه' }, { a: first ? 'rulesback' : 'close', label: 'بازگشت', sec: true }] });
}
function confirmSpeedo() {
  var k = spPick(), p = k.plan, b = S.boot; if (!p) return;
  var warn = b.sw.irancell ? '<p style="color:var(--warn)">Speedo فعلا فقط روی اینترنت ایرانسل کار می‌کند؛ روی همراه اول وصل نمی‌شود.</p>' : '';
  if (!b.speedo.confirmed) {
    var acts = [{ a: 'spgo', arg: 't', label: 'بله، وصل شد · خرید ' + fa(p.price) + ' تومان' }];
    if (b.sw.trial) acts.push({ a: 'trial', label: 'اول تست رایگان می‌گیرم', sec: true });
    acts.push({ a: 'close', label: 'انصراف', sec: true });
    return sheet({ title: 'تست رایگان را امتحان کردی؟', html: '<p>قبل از اولین خرید، <b>تست رایگان</b> را روی اینترنت خودت امتحان کن. اگر وصل شد، خرید را ادامه بده.</p><p><b>' + daysLabel(p.days) + ' · ' + fa(p.users) + ' کاربر</b></p>' + warn, acts: acts });
  }
  sheet({ title: 'تایید خرید Speedo', html: '<p><b>' + daysLabel(p.days) + ' · ' + fa(p.users) + ' کاربر</b></p><p><b>' + fa(p.price) + ' تومان</b> از کیف پولت کم می‌شود. نام کاربری و رمز همین‌جا نمایش داده می‌شود.</p>' + warn,
    acts: [{ a: 'spgo', label: 'خرید · ' + fa(p.price) + ' تومان' }, { a: 'close', label: 'انصراف', sec: true }] });
}
function buySpeedo(tested) {
  var p = spPick().plan; if (!p) return;
  busy('در حال ساخت اکانت…');
  api('buy_speedo', { plan: p.id, price: p.price, nonce: nonceFor('sp' + p.id), tested: !!tested }).then(function (r) {
    settle(r);
    if (r.error === 'net') return done(NET_BUY);
    if (r.ok) {
      setBalance(r); S.ord = null; ordSig = ''; S.boot.speedo.confirmed = true; render();
      if (r.account) S.pw[r.account.username] = r.account.password;
      return ok('اکانت Speedo آماده است', '<p>سفارش ' + fad(r.order.id) + ' · <b>' + esc(r.order.title) + '</b></p>' + (r.account ? credsHtml(r.account, 'برنامه را نصب کن و با همین نام کاربری و رمز وارد شو.') : '<p>مشخصات اکانت در «سرویس‌ها» است.</p>'),
        [{ a: 'toguide', label: 'دانلود برنامه و راهنما' }, { a: 'toorders', label: 'سرویس‌های من', sec: true }]);
    }
    if (r.error === 'need_test') return confirmSpeedo();
    if (r.error === 'price_changed' || r.error === 'low_balance' || r.error === 'sold_out') reboot();
    done(r.msg);
  });
}
function getTrial() {
  busy('در حال ساخت اکانت تست…');
  api('trial').then(function (r) {
    if (!r.ok) return done(r.msg);
    if (r.queued) return sheet({ icon: 'tg', title: 'در صف اکانت تست هستی', html: '<p>ظرفیت اکانت تست الان پر است. به محض آزاد شدن جا، نام کاربری و رمز در چت ربات برایت می‌آید و در «سرویس‌ها» هم دیده می‌شود.</p>', acts: [{ a: 'close', label: 'باشه', sec: true }] });
    if (r.accounts) S.boot.accounts = r.accounts;
    S.ord = null; ordSig = ''; S.pw[r.account.username] = r.account.password; render();
    var html = credsHtml(r.account, (r.account.expires_at ? '<b>' + leftText(r.account.expires_at) + '.</b> ' : '') + 'برنامه را نصب کن، وارد شو و روی اینترنت خودت امتحان کن.');
    var acts = [{ a: 'toguide', label: 'دانلود برنامه و راهنما' }, { a: 'close', label: 'بستن', sec: true }];
    if (r.again) sheet({ icon: 'ok', title: 'اکانت تست تو', html: '<p>قبلا اکانت تست گرفته‌ای؛ مشخصاتش این است:</p>' + html, acts: acts }); else ok('اکانت تست ساخته شد', html, acts);
  });
}
function showPw(name) {
  toast('در حال دریافت…');
  api('secret', { username: name }).then(function (r) { if (!r.ok) return done(r.msg); S.pw[r.username] = r.password; haptic(); if (S.view === 'orders') render(); });
}
function renewOpen(name) {
  busy('در حال آماده‌سازی تمدید…');
  api('renew_plans', { username: name }).then(function (r) {
    if (!r.ok) return done(r.msg);
    S.rn = r; setBalance(r);
    var a = r.account, html = '<p>اکانت <b class="ltr">' + esc(a.username) + '</b> · ' + (daysLeft(a.expires_at) > 0 ? leftText(a.expires_at) : 'تمام شده') + ' · ' + fa(a.devices) + ' کاربر</p>';
    if (!r.plans.length) return sheet({ title: 'تمدید Speedo', html: html + '<p>الان نمی‌شود تمدید کرد: اعتبار هر اکانت حداکثر <b>۶ ماه</b> می‌شود و اکانتت نزدیک همین سقف است. چند روز دیگر دوباره سر بزن.</p>', acts: [{ a: 'close', label: 'باشه', sec: true }] });
    html += '<p>روزهای پلن <b>به روزهای باقی‌مانده اضافه می‌شود</b>؛ نام کاربری و رمز عوض نمی‌شود.</p>' + (r.hidden ? '<p>پلن‌های بلندتر نمایش داده نشدند، چون اعتبار هر اکانت حداکثر ۶ ماه می‌شود.</p>' : '') +
      (a.devices > 1 ? '<p style="color:var(--warn)">اکانتت ' + fa(a.devices) + ' کاربره است؛ با پلن کم‌کاربرتر، کاربرهای اضافه از همان لحظه حذف می‌شوند.</p>' : '');
    sheet({ title: 'تمدید Speedo', html: html, acts: r.plans.map(function (p) { return { a: 'rnpick', arg: p.id, label: daysLabel(p.days) + ' · ' + fa(p.users) + ' کاربر · ' + fa(p.price) + ' تومان', sec: p.users !== a.devices }; }).concat([{ a: 'close', label: 'انصراف', sec: true }]) });
  });
}
function renewPick(id) {
  var r = S.rn, p = r && r.plans.filter(function (x) { return x.id === id; })[0]; if (!p) return closeSheet();
  var a = r.account, until = new Date(Math.max(Date.parse(a.expires_at), Date.now()) + p.days * 86400000), need = p.price - S.boot.balance;
  var html = '<p><b>' + daysLabel(p.days) + ' · ' + fa(p.users) + ' کاربر</b> برای <b class="ltr">' + esc(a.username) + '</b></p><p>اعتبار جدید: تا <b>' + new Intl.DateTimeFormat('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' }).format(until) + '</b></p>' +
    (p.was ? '<p>تخفیف ویژه: <s>' + fa(p.was) + '</s> ← <b>' + fa(p.price) + ' تومان</b></p>' : '') +
    (p.users < a.devices && daysLeft(a.expires_at) > 0 ? '<p style="color:var(--warn)">با این تمدید، از همین الان ' + fa(a.devices - p.users) + ' کاربر اضافه حذف می‌شود.</p>' : '');
  if (need > 0) return sheet({ title: 'موجودی کافی نیست', html: html + '<p>برای این تمدید <b>' + fa(need) + ' تومان</b> دیگر لازم داری.</p>', acts: [{ a: 'topupneed', arg: need, label: 'شارژ ' + fa(need) + ' تومان' }, { a: 'close', label: 'انصراف', sec: true }] });
  sheet({ title: 'تایید تمدید', html: html + '<p><b>' + fa(p.price) + ' تومان</b> از کیف پولت کم می‌شود.</p>', acts: [{ a: 'rngo', arg: p.id, label: 'تمدید · ' + fa(p.price) + ' تومان' }, { a: 'close', label: 'انصراف', sec: true }] });
}
function renewGo(id) {
  var r = S.rn, p = r && r.plans.filter(function (x) { return x.id === id; })[0]; if (!p) return closeSheet();
  busy('در حال تمدید…');
  api('renew', { username: r.account.username, plan: p.id, price: p.price, nonce: nonceFor('rn' + r.account.username + p.id) }).then(function (x) {
    settle(x);
    if (x.error === 'net') return done(NET_BUY);
    if (!x.ok) return done(x.msg);
    setBalance(x); if (x.accounts) S.boot.accounts = x.accounts; S.ord = null; ordSig = ''; S.rn = null; render(); if (S.view === 'orders') loadOrders(true);
    ok('اکانت تمدید شد', '<p>سفارش ' + fad(x.order.id) + ' · <b class="ltr">' + esc(r.account.username) + '</b></p>' + (x.account ? '<p>اعتبار جدید: <b>' + leftText(x.account.expires_at) + '</b></p>' : '') + '<p>نام کاربری و رمز همان قبلی است.</p>', [{ a: 'close', label: 'عالی', sec: true }]);
  });
}
function confirmProduct() {
  var p = pdPlan(), total = p && pdTotal(p); if (!p || !total) return;
  var nw = !(p.warranty_days > 0);
  sheet({ title: nw ? 'تایید شرایط: بدون گارانتی' : 'تایید خرید', html: '<p><b>' + esc(p.title) + (S.pd.qty > 1 ? ' × ' + fa(S.pd.qty) : '') + '</b></p>' +
    (nw ? (p.product === 'muse' ? '<p>این اکانت <b>هیچ گارانتی‌ای ندارد</b> و قیمت پایینش به همین دلیل است. اگر بعد از تحویل از کار بیفتد یا بسته شود، <b>تعویض یا برگشت پول انجام نمی‌شود</b>.</p>' : '<p>این پلن <b>گارانتی ندارد</b>. اگر اشتراک زودتر از موعد تمام شود، هزینه برگشت داده نمی‌شود.</p>') : '') +
    '<p><b>' + fa(total) + ' تومان</b> از کیف پولت کم می‌شود' + (p.kind === 'invite' ? '.' : ' و همین‌جا تحویل می‌گیری.') + '</p>',
    acts: [{ a: 'pdgo', label: (nw ? 'قبول دارم · خرید ' : 'خرید · ') + fa(total) + ' تومان' }, { a: 'close', label: 'انصراف', sec: true }] });
}
function buyProduct() {
  var p = pdPlan(), total = p && pdTotal(p); if (!p || !total) return;
  busy('در حال ثبت خرید…');
  api('buy_product', { plan: p.id, qty: S.pd.qty, total: total, ok: true, nonce: nonceFor('pd' + p.id + '_' + S.pd.qty) }).then(function (r) {
    settle(r);
    if (r.error === 'net') return done(NET_BUY);
    if (!r.ok) { if (r.error === 'price_changed' || r.error === 'low_balance') { reboot(); loadQuote(true); } return done(r.msg); }
    setBalance(r); S.ord = null; ordSig = ''; S.pd.q = null; render(); loadQuote(true);
    var o = r.order;
    if (o.need_gmail) return ok('خرید انجام شد', '<p>سفارش ' + fad(o.id) + ' · <b>' + esc(o.title) + '</b></p><p>برای فعال‌سازی، <b>جیمیلت را در چت ربات بفرست</b>؛ دعوت‌نامه به همان جیمیل می‌آید.</p>', [{ a: 'tgclose', label: 'رفتن به چت و ارسال جیمیل' }, { a: 'close', label: 'بعدا', sec: true }]);
    ok('خرید انجام شد', '<p>سفارش ' + fad(o.id) + ' · <b>' + esc(o.title) + (o.qty > 1 ? ' × ' + fa(o.qty) : '') + '</b></p>' + (o.items.length ? itemsHtml(o.items) + '<p style="margin-top:12px">همیشه در «سرویس‌ها ← سفارش‌های قبلی» هم هست.</p>' : '<p>تحویل تا چند لحظهٔ دیگر در «سرویس‌ها» دیده می‌شود.</p>'),
      [{ a: 'toorders', label: 'سرویس‌های من' }, { a: 'close', label: 'بستن', sec: true }]);
  });
}
function codeOk(c) { return /^[A-Za-z0-9]{4,16}$/.test(c); }
function confirmBoost() {
  var q = S.bo.qty, c = S.bo.code.trim().replace(/^@/, ''), total = boUnit(q) * q;
  if (!codeOk(c)) { haptic('error'); var el = document.getElementById('bcode'); if (el) el.focus(); return toast('کد دعوت اکانت Muse را درست وارد کن.'); }
  sheet({ title: 'تایید بوست Muse', html: '<p>کد دعوت: <b class="ltr">' + esc(c) + '</b></p><p><b>' + fa(q) + ' بوست</b> (+' + fa(q) + 'B توکن)</p><p><b>' + fa(total) + ' تومان</b> از کیف پولت کم می‌شود. اگر کد اشتباه باشد یا اکانت زودتر به سقف ۳۰ بوست برسد، پول بوست‌های انجام‌نشده خودکار برمی‌گردد.</p>',
    acts: [{ a: 'bogo', label: 'شروع بوست · ' + fa(total) + ' تومان' }, { a: 'close', label: 'انصراف', sec: true }] });
}
function buyBoost() {
  var q = S.bo.qty, c = S.bo.code.trim().replace(/^@/, ''), total = boUnit(q) * q;
  busy('در حال ثبت بوست…');
  api('boost', { qty: q, code: c, total: total, nonce: nonceFor('bo' + q + c) }).then(function (r) {
    settle(r);
    if (r.error === 'net') return done(NET_BUY);
    if (!r.ok) { if (r.error === 'price_changed' || r.error === 'low_balance') reboot(); return done(r.msg); }
    setBalance(r); S.ord = null; ordSig = ''; render();
    var x = r.boost, st = BST[x.status] || [x.status];
    ok('بوست ثبت شد', '<p>سفارش ' + fad(x.order) + ' · <b>' + fa(x.qty) + ' بوست</b> برای <b class="ltr">' + esc(x.code) + '</b></p><p>وضعیت: <b>' + st[0] + '</b>' + (x.final ? '' : ' · پیشرفت کار در «سرویس‌ها» دیده می‌شود.') + '</p>' + (x.refunded > 0 ? '<p>' + fa(x.refunded) + ' تومان به کیف پولت برگشت.</p>' : ''),
      [{ a: 'toorders', label: 'دیدن وضعیت' }, { a: 'close', label: 'بستن', sec: true }]);
  });
}
function startTopup() {
  var amt = waAmount();
  if (!(amt >= 10000)) return toast('حداقل مبلغ شارژ ۱۰ هزار تومان است.');
  if (amt > 100000000) return toast('این مبلغ خیلی زیاد است.');
  haptic(); busy('در حال آماده‌سازی پرداخت…');
  api('topup', { amount: amt }).then(function (r) {
    if (!r.ok) { if (r.pending) { S.boot.topup_pending = r.pending; render(); } return done(r.msg); }
    closeSheet(); setBalance(r); S.pay = r.pay; S.pay.at = Date.now(); go('pay');
  });
}
function showOrder(id) {
  busy('در حال دریافت…');
  api('order', { id: id }).then(function (r) {
    if (!r.ok) return done(r.msg);
    var o = r.order, html = '<p>سفارش ' + fad(o.id) + (o.qty > 1 ? ' · ' + fa(o.qty) + ' عدد' : '') + '</p>';
    if (o.account) { S.pw[o.account.username] = o.account.password; html += credsHtml(o.account); }
    else if (o.items.length) html += itemsHtml(o.items);
    else if (o.need_gmail) html += '<p>برای فعال‌سازی، جیمیلت را در چت ربات بفرست.</p>';
    else html += '<p>برای این سفارش چیزی برای نمایش نیست. اگر مشکلی هست، به پشتیبانی پیام بده.</p>';
    sheet({ title: (o.product === 'speedo' ? 'Speedo ' : '') + o.title, html: html, acts: [{ a: 'close', label: 'بستن', sec: true }] });
  });
}
function refSheet() {
  var b = S.boot, r = b.ref || {}, share = 'https://t.me/share/url?url=' + encodeURIComponent(r.link || '') + '&text=' + encodeURIComponent('اکانت Speedo، جمنای پرو و شماره مجازی رو از این ربات بگیر 👇');
  sheet({ title: 'دعوت دوستان', html: '<p>از <b>هر خرید</b> دوستانی که با لینک تو وارد ربات می‌شوند، <b>' + fa(b.ref_percent) + '٪</b> به کیف پولت اضافه می‌شود.</p>' +
    '<div class="kv" style="text-align:right"><div><span class="k">دعوت‌شده‌ها</span><span class="val" style="color:var(--text)">' + fa(r.count || 0) + ' نفر</span></div><div><span class="k">درآمد تا الان</span><span class="val" style="color:var(--text)">' + fa(r.earned || 0) + ' تومان</span></div></div>' +
    '<div class="item" style="margin-top:12px"><span class="ltr">' + esc(r.link || '') + '</span><button class="cp bg" data-a="copy" data-arg="' + esc(r.link || '') + '" data-what="لینک دعوت" aria-label="کپی لینک دعوت">' + ic(I.copy) + '</button></div>',
    acts: [{ a: 'tolink', arg: share, label: 'ارسال برای دوستان' }, { a: 'copy', arg: r.link || '', what: 'لینک دعوت', label: 'کپی لینک', sec: true }, { a: 'close', label: 'بستن', sec: true }] });
}
function download(os) {
  busy('در حال ارسال فایل…');
  api('download', { os: os }).then(function (r) {
    if (!r.ok) return done(r.msg);
    haptic('ok');
    sheet({ icon: 'tg', title: 'فایل در چت ربات است', html: '<p>فایل نصب همین الان در چت ربات برایت فرستاده شد. فایل‌های تلگرام فقط از داخل چت دانلود می‌شوند.</p>', acts: [{ a: 'tgclose', label: 'رفتن به چت و دریافت فایل' }, { a: 'close', label: 'می‌مانم', sec: true }] });
  });
}
function reboot() { api('boot').then(function (r) { if (r.ok) { S.boot = r; render(); } }); }

function act(a, d, el, ev) {
  var arg = d.arg;
  switch (a) {
    case 'go': haptic(); return go(arg);
    case 'back': return go(S.prev || 'home');
    case 'scrim': if (ev && ev.target === el && !sheetLocked) closeSheet(); return;
    case 'close': return closeSheet();
    case 'tgclose': closeSheet(); try { if (tg) tg.close(); } catch (e) {} return;
    case 'toorders': closeSheet(); return go('orders');
    case 'copy': return copy(arg, d.what);
    case 'toguide': closeSheet(); return go('guide');
    case 'trial': haptic(); return getTrial();
    case 'product': haptic(); closeSheet(); S.pd = { id: Number(arg), qty: 1, q: null }; return go('product');
    case 'pdq': { haptic(); S.pd.qty = Math.max(1, Math.min(20, S.pd.qty + Number(arg))); render(); return loadQuote(); }
    case 'pdbuy': haptic(); return confirmProduct();
    case 'pdgo': return buyProduct();
    case 'boqty': haptic(); S.bo.qty = Number(arg); return render();
    case 'bostep': haptic(); S.bo.qty = Math.max(1, Math.min(30, S.bo.qty + Number(arg))); return render();
    case 'bobuy': return confirmBoost();
    case 'bogo': return buyBoost();
    case 'bostat': { busy('در حال بررسی…'); return api('boost_status', { id: Number(arg) }).then(function (r) { closeSheet(); if (!r.ok) return done(r.msg); setBalance(r); ordSig = ''; loadOrders(true); toast((BST[r.boost.status] || [r.boost.status])[0] + ' · ' + fa(r.boost.done) + ' از ' + fa(r.boost.qty)); }); }
    case 'renew': haptic(); return renewOpen(arg);
    case 'rnpick': return renewPick(Number(arg));
    case 'rngo': return renewGo(Number(arg));
    case 'pwshow': return showPw(arg);
    case 'pwnew': return sheet({ title: 'ساخت رمز تازه', html: '<p>برای <b class="ltr">' + esc(arg) + '</b> رمز تازه ساخته شود؟</p><p style="color:var(--warn)">همهٔ دستگاه‌هایی که با این اکانت وارد شده‌اند خارج می‌شوند و باید با رمز تازه وارد شوند.</p>', acts: [{ a: 'pwnewgo', arg: arg, label: 'بله، رمز تازه بساز' }, { a: 'close', label: 'انصراف', sec: true }] });
    case 'pwnewgo': { busy('در حال ساخت رمز…'); return api('reset_pw', { username: arg }).then(function (r) { if (!r.ok) return done(r.msg); S.pw[r.username] = r.password; render(); ok('رمز تازه ساخته شد', credsHtml(r, 'با همین رمز دوباره وارد برنامه شو.'), [{ a: 'close', label: 'بستن', sec: true }]); }); }
    case 'ordshow': return showOrder(Number(arg));
    case 'ref': haptic(); return refSheet();
    case 'dl': haptic(); return download(arg);
    case 'dlmac': { var dm = S.boot.dl || {}, ma = []; if (dm.mac_arm) ma.push({ a: 'dl', arg: 'mac_arm', label: 'Apple Silicon (M1 و جدیدتر)' }); if (dm.mac_intel) ma.push({ a: 'dl', arg: 'mac_intel', label: 'Intel', sec: !!dm.mac_arm }); ma.push({ a: 'close', label: 'انصراف', sec: true });
      return sheet({ title: 'Speedo برای مک (آزمایشی)', html: '<p>از منوی Apple، <b>About This Mac</b> را باز کن: اگر نوشته <b>Chip: Apple M…</b> فایل Apple Silicon، و اگر نوشته <b>Processor: Intel…</b> فایل Intel را بگیر.</p>', acts: ma }); }
    case 'support': haptic(); return sheet({ title: 'پشتیبانی', html: '<p>هر سوال یا مشکلی داشتی، در تلگرام به پشتیبانی پیام بده. شماره سفارشت را هم بنویس تا سریع‌تر رسیدگی شود.</p>', acts: [{ a: 'tolink', arg: S.boot.support, label: 'گفتگو با پشتیبانی' }, { a: 'close', label: 'بستن', sec: true }] });
    case 'paycancel': return sheet({ title: 'انصراف از پرداخت', html: '<p>اگر واریز نکرده‌ای، می‌توانی برگردی. اگر <b>واریز کرده‌ای</b>، همین‌جا بمان تا تایید شود.</p>', acts: [{ a: 'paydrop', label: 'واریز نکرده‌ام، برگرد', sec: true }, { a: 'close', label: 'می‌مانم' }] });
    case 'paydrop': closeSheet(); S.pay = null; S.after = null; return go('wallet');
    case 'rulesback': closeSheet(); return go(S.prev || 'home');
    case 'gemini': {
      var gem = S.boot.products.filter(function (p) { return p.product === 'gemini'; });
      if (gem.length === 1) return act('product', { arg: gem[0].id });
      return sheet({ title: 'Gemini', html: '<p>کدام را می‌خواهی؟</p>', acts: gem.map(function (p) { return { a: 'product', arg: p.id, label: p.title + ' · ' + thousand(p.price) + (p.left > 0 ? '' : ' · ناموجود'), sec: !(p.left > 0) }; }).concat([{ a: 'close', label: 'انصراف', sec: true }]) });
    }
    case 'numsvc': S.nu.svc = arg; S.nu.c = 0; return go('numbers');
    case 'numsreload': render(); return loadNums();
    case 'nusvc': haptic(); S.nu.svc = arg; S.nu.c = 0; return render();
    case 'nuall': S.nu.all = true; return render();
    case 'nuc': haptic(); S.nu.c = Number(arg); return render();
    case 'rules': return sheet({ title: 'قوانین شماره مجازی', html: RULES, acts: [{ a: 'close', label: 'متوجه شدم', sec: true }] });
    case 'nubuy': haptic(); return S.nums.accepted ? confirmNumber() : askRules();
    case 'rulesok': busy('در حال ثبت…'); return api('rules_ok').then(function (r) { if (!r.ok) return done(r.msg); S.nums.accepted = true; if (rulesFirst) { closeSheet(); haptic('ok'); toast('قوانین تایید شد ✅'); } else confirmNumber(); });
    case 'nugo': return buyNumber();
    case 'spdays': haptic(); S.sp.days = Number(arg); return render();
    case 'spusers': haptic(); S.sp.users = Number(arg); return render();
    case 'spbuy': haptic(); return confirmSpeedo();
    case 'spgo': return buySpeedo(arg === 't');
    case 'topupneed': closeSheet(); S.after = isSub(S.view) && S.view !== 'pay' ? S.view : null; S.wa.custom = Math.max(10000, Math.ceil(Number(arg) / 1000) * 1000); return go('wallet');
    case 'amt': haptic(); S.wa.amt = Number(arg); S.wa.custom = 0; return render();
    case 'txf': S.wa.f = arg; return render();
    case 'topup': return startTopup();
    case 'faq': { var i = Number(arg); S.faq = S.faq === i ? -1 : i; var all = document.querySelectorAll('#faq .faq'); for (var j = 0; j < all.length; j++) { all[j].classList.toggle('on', j === S.faq); all[j].firstChild.setAttribute('aria-expanded', j === S.faq); } return; }
    case 'numcheck': {
      busy('در حال بررسی کد…');
      return api('num_check', { id: Number(arg), now: true }).then(function (r) {
        closeSheet(); if (!r.ok) return done(r.msg);
        setBalance(r); toast(r.order.status === 'code' ? 'کد رسید ✅' : r.order.status === 'active' ? 'هنوز کدی نیامده' : 'وضعیت به‌روز شد'); if (r.order.status === 'code') haptic('ok'); loadOrders(true);
      });
    }
    case 'numcancel': return sheet({ title: 'لغو شماره', html: '<p>شماره لغو می‌شود و مبلغ آن کامل به کیف پولت برمی‌گردد. مطمئنی؟</p>', acts: [{ a: 'numcancelgo', arg: arg, label: 'بله، لغو کن' }, { a: 'close', label: 'نه، بماند', sec: true }] });
    case 'numcancelgo': {
      busy('در حال لغو…');
      return api('num_cancel', { id: Number(arg) }).then(function (r) { if (!r.ok) { done(r.msg); return loadOrders(true); } closeSheet(); setBalance(r); haptic('ok'); render(); toast('لغو شد و مبلغ برگشت ✅'); loadOrders(true); });
    }
    case 'retry': return start();
    case 'tolink': try { if (tg) tg.openTelegramLink(arg); else location.href = arg; } catch (e) { location.href = arg; } return;
  }
}
document.addEventListener('error', function (e) {
  var t = e.target;
  if (t && t.tagName === 'IMG') { if (t.getAttribute('data-err') === 'remove') t.remove(); else if (t.getAttribute('data-err')) t.style.visibility = 'hidden'; }
}, true);
document.addEventListener('click', function (e) {
  var el = e.target.closest ? e.target.closest('[data-a]') : null;
  if (!el || el.disabled) return;
  act(el.getAttribute('data-a'), el.dataset, el, e);
});
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.id === 'custom') {
    var digits = t.value.replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, '').slice(0, 9);
    S.wa.custom = Number(digits) || 0; t.value = S.wa.custom ? fa(S.wa.custom) : '';
    var chips = document.querySelectorAll('#amts .opt');
    for (var i = 0; i < chips.length; i++) chips[i].classList.toggle('on', !S.wa.custom && Number(chips[i].getAttribute('data-arg')) === S.wa.amt);
    var btn = document.getElementById('topupbtn'); if (btn) btn.textContent = 'ادامهٔ پرداخت ' + fa(waAmount()) + ' تومان';
  }
  if (t.id === 'bcode') { t.value = t.value.replace(/[^A-Za-z0-9]/g, '').slice(0, 16).toUpperCase(); S.bo.code = t.value; }
  if (t.id === 'q') {
    var q = t.value.trim(), items = document.querySelectorAll('#faq .faq'), n = 0;
    for (var j = 0; j < items.length; j++) { var hit = !q || (FAQ[j][0] + ' ' + FAQ[j][1]).indexOf(q) >= 0; items[j].style.display = hit ? '' : 'none'; if (hit) n++; if (q && hit) items[j].classList.add('on'); }
    document.getElementById('noq').style.display = n ? 'none' : '';
  }
});

/* ---------- start ---------- */
function theme() {
  var light = MOCK ? /[?&]theme=light/.test(location.search) : !!(tg && tg.colorScheme === 'light');
  document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
  try { var c = light ? '#F4F1FB' : '#0A0911'; tg.setHeaderColor(c); tg.setBackgroundColor(c); if (tg.setBottomBarColor) tg.setBottomBarColor(c); } catch (e) {}
}
function fatal(title, msg, btn) {
  $app.innerHTML = '<div class="center"><img class="fg" src="assets/fg.jpg" alt="" style="width:72px;height:72px;border-radius:24px"><b style="font-size:19px;font-weight:800">' + esc(title) + '</b><p>' + esc(msg) + '</p>' + (btn || '') + '</div>';
}
function start() {
  if (!MOCK && !(tg && tg.initData)) return fatal('Fast Shop', 'این صفحه فقط از داخل تلگرام باز می‌شود. ربات را باز کن و دکمهٔ «فروشگاه» را بزن.', '<a class="glass gbtn" href="' + BOT + '">باز کردن ربات</a>');
  api('boot').then(function (r) {
    if (!r.ok) return fatal(r.error === 'closed' ? 'به‌زودی' : 'باز نشد', r.msg || 'دوباره امتحان کن.', r.error === 'closed' || r.error === 'auth' ? '' : '<button class="glass gbtn" data-a="retry">تلاش دوباره</button>');
    S.boot = r; render();
  });
}
try {
  if (tg) {
    theme(); tg.ready(); tg.expand(); tg.onEvent('themeChanged', theme);
    tg.BackButton.onClick(function () { if ($layer.innerHTML) { if (!sheetLocked) closeSheet(); } else go(S.prev || 'home'); });
    if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
  }
} catch (e) {}
start();

/* ---------- sample data, only for looking at the pages outside Telegram (?mock=1) ---------- */
function mock(op, x) {
  var M = mock.d || (mock.d = {
    balance: 209000, accepted: false,
    nums: [{ id: 2, service: 'Telegram', fa: 'تلگرام', logo: 'telegram', country: 'CA', country_fa: 'کانادا', flag: 'ca', price: 389000, number: '+14385550142', status: 'active', can_cancel: true, code: null, sms: null, expires_at: new Date(Date.now() + 17.7 * 60000).toISOString(), created_at: new Date().toISOString() },
      { id: 1, service: 'Facebook', fa: 'فیسبوک', logo: 'facebook', country: 'AR', country_fa: 'آرژانتین', flag: 'ar', price: 118000, number: '+5491155550123', status: 'cancelled', can_cancel: false, code: null, sms: null, expires_at: '2026-12-07T18:30:28Z', created_at: '2026-12-07T18:10:26Z' }]
  });
  var acc = [{ username: 'fast_user01', expires_at: new Date(Date.now() + 142 * 86400000).toISOString(), active: true, devices: 2, trial: false }];
  var out;
  if (op === 'boot') out = { ok: true, user: { id: 1, first_name: 'کاربر نمونه', last_name: '', username: 'sample', photo_url: '' }, admin: true, test: false, balance: M.balance, support: 'https://t.me/Fastasell', ref_percent: 10, pva_min: 53000,
    sw: { wallet: true, speedo: true, gemini: true, muse: true, boost: true, windscribe: true, pva: true, trial: true, renew: true, irancell: false }, trial_minutes: 120,
    speedo: { stock: 600, confirmed: true, plans: [[4, 30, 1, 149000], [5, 30, 2, 229000], [18, 30, 3, 299000], [8, 90, 1, 289000], [9, 90, 2, 389000], [19, 90, 3, 489000], [28, 180, 1, 449000], [29, 180, 2, 599000], [30, 180, 3, 749000]].map(function (p) { return { id: p[0], title: daysLabel(p[1]), days: p[1], users: p[2], price: p[3], base: p[3] }; }) },
    products: [{ id: 20, title: 'اکانت Muse', product: 'muse', kind: 'link', price: 50000, base: 50000, left: null }, { id: 12, title: 'جمنای ۱۸ ماهه دعوتی', product: 'gemini', kind: 'invite', price: 199000, base: 199000, left: 0 }, { id: 10, title: 'جمنای ۱۸ ماهه', product: 'gemini', kind: 'link', price: 379000, base: 379000, left: 4 }],
    accounts: acc, nums_open: 1, boost: { u1: 15000, u16: 14000 }, ref: { link: 'https://t.me/FastGptsbot?start=ref_1', count: 7, earned: 184000, partner: false }, renew_pct: 0, topup_pending: null,
    dl: { win: true, apk: true, msi: true, linux: true, mac_arm: true, mac_intel: true } };
  else if (op === 'numbers') {
    var C = function (rows) { return rows.map(function (r, i) { return { id: 'svc' + r[0] + i, c: r[0], fa: r[1], flag: r[0], price: r[2] }; }); };
    var sv = [['Telegram', 'تلگرام', 'telegram', [['ca', 'کانادا', 389000], ['us', 'آمریکا', 706000], ['gb', 'انگلیس', 1323000]]], ['WhatsApp', 'واتساپ', 'whatsapp', [['ca', 'کانادا', 588000], ['us', 'آمریکا', 1323000]]],
      ['OpenAI/ChatGPT', 'ChatGPT / Codex', 'openai', [['id', 'اندونزی', 118000], ['ar', 'آرژانتین', 118000], ['co', 'کلمبیا', 118000], ['us', 'آمریکا', 177000], ['gb', 'انگلیس', 441000], ['ca', 'کانادا', 588000]]],
      ['Claude', 'Claude', 'claude', [['us', 'آمریکا', 142000], ['br', 'برزیل', 160000]]], ['Google (Gmail)', 'گوگل / Gmail', 'gmail', [['ca', 'کانادا', 118000], ['us', 'آمریکا', 383000]]], ['Instagram', 'اینستاگرام', 'instagram', [['ca', 'کانادا', 118000], ['us', 'آمریکا', 165000]]],
      ['Apple', 'اپل', 'apple', [['us', 'آمریکا', 90000]]], ['TikTok', 'تیک‌تاک', 'tiktok', [['us', 'آمریکا', 106000], ['tr', 'ترکیه', 130000]]], ['Discord', 'دیسکورد', 'discord', [['us', 'آمریکا', 53000]]], ['X', 'X (توییتر)', 'x', [['us', 'آمریکا', 80000]]],
      ['Microsoft (Outlook)', 'مایکروسافت', 'microsoft', [['us', 'آمریکا', 70000], ['za', 'آفریقای جنوبی', 95000]]], ['Facebook', 'فیسبوک', 'facebook', [['ar', 'آرژانتین', 118000]]], ['Snapchat', 'اسنپ‌چت', 'snapchat', [['us', 'آمریکا', 75000]]],
      ['Amazon', 'آمازون', 'amazon', [['us', 'آمریکا', 88000], ['au', 'استرالیا', 120000]]], ['Steam', 'استیم', 'steam', [['ph', 'فیلیپین', 60000]]], ['LinkedIn', 'لینکدین', 'linkedin', [['us', 'آمریکا', 99000], ['ch', 'سوئیس', 180000]]],
      ['Netflix', 'نتفلیکس', 'netflix', [['us', 'آمریکا', 77000], ['at', 'اتریش', 140000]]], ['Tinder', 'تیندر', 'tinder', [['us', 'آمریکا', 48000]]], ['Yahoo', 'یاهو', 'yahoo', [['us', 'آمریکا', 66000], ['be', 'بلژیک', 150000]]], ['SIGNAL', 'سیگنال', 'signal', [['us', 'آمریکا', 91000], ['cl', 'شیلی', 99000]]], ['Uber', 'اوبر', 'uber', [['us', 'آمریکا', 72000]]]];
    out = { ok: true, accepted: M.accepted, balance: M.balance, services: sv.map(function (s) { var c = C(s[3]); return { name: s[0], fa: s[1], logo: s[2], min: c[0].price, countries: c }; }) };
  } else if (op === 'orders') out = { ok: true, balance: M.balance, accounts: acc, numbers: M.nums, boosts: M.boosts || [], orders: [{ id: 12, title: 'اکانت Muse', price: 50000, status: 'approved', product: 'muse', qty: 1, has: true, created_at: '2026-12-06T13:12:16Z' }, { id: 11, title: 'شش ماهه', price: 599000, status: 'approved', product: 'speedo', qty: 1, has: true, created_at: '2026-12-03T15:54:06Z' }, { id: 10, title: 'جمنای ۱۸ ماهه', price: 379000, status: 'approved', product: 'gemini', qty: 1, has: true, created_at: '2026-10-17T06:47:17Z' }] };
  else if (op === 'tx') out = { ok: true, balance: M.balance, tx: [{ id: 6, amount: 22900, after: 209000, kind: 'referral', at: '2026-12-07T19:02:00Z', title: 'هدیهٔ دعوت دوستان', sub: '', product: '' }, { id: 4, amount: 118000, after: 186100, kind: 'refund', at: '2026-12-07T18:11:05Z', title: 'برگشت پول شماره فیسبوک', sub: 'سفارش 1', product: 'logo:facebook' }, { id: 3, amount: -118000, after: 68100, kind: 'purchase', at: '2026-12-07T18:10:26Z', title: 'شماره مجازی فیسبوک', sub: 'سفارش 1 · آرژانتین', product: 'logo:facebook' }, { id: 2, amount: 200000, after: 186100, kind: 'topup', at: '2026-12-07T18:10:06Z', title: 'شارژ کیف پول', sub: 'کارت به کارت', product: '' }, { id: 1, amount: -50000, after: 10000, kind: 'purchase', at: '2026-12-06T13:12:16Z', title: 'اکانت Muse', sub: 'سفارش 12', product: 'muse' }, { id: 0, amount: -599000, after: 60000, kind: 'purchase', at: '2026-12-03T15:54:06Z', title: 'Speedo شش ماهه · 2 کاربر', sub: 'سفارش 11', product: 'speedo' }] };
  else if (op === 'rules_ok') { M.accepted = true; out = { ok: true }; }
  else if (op === 'buy_number') { M.balance -= x.price; M.nums.unshift({ id: 3, service: 'x', fa: 'سرویس نمونه', logo: 'openai', country: 'US', country_fa: 'آمریکا', flag: 'us', price: x.price, number: '+12025550173', status: 'active', can_cancel: true, code: null, sms: null, expires_at: new Date(Date.now() + 20 * 60000).toISOString(), created_at: new Date().toISOString() }); out = { ok: true, order: M.nums[0], balance: M.balance }; }
  else if (op === 'num_check') { var n = M.nums.filter(function (q) { return q.id === x.id; })[0]; if (x.now && n.status === 'active') { n.status = 'code'; n.code = '58219'; } out = { ok: true, order: n, balance: M.balance }; }
  else if (op === 'num_cancel') { var c = M.nums.filter(function (q) { return q.id === x.id; })[0]; c.status = 'cancelled'; M.balance += c.price; out = { ok: true, order: c, balance: M.balance }; }
  else if (op === 'buy_speedo') { if (x.price > M.balance) out = { ok: false, error: 'low_balance', msg: 'موجودی کیف پول کافی نیست.' }; else { M.balance -= x.price; out = { ok: true, order: { id: 2001, title: 'یک ماهه', price: x.price }, balance: M.balance, account: { username: 'fast_new77', password: 'Sample-Pass-1', expires_at: new Date(Date.now() + 30 * 86400000).toISOString() } }; } }
  else if (op === 'topup') { M.polls = 0; out = { ok: true, balance: M.balance, pay: { amount: x.amount, pay: x.amount - 137, auto: true, card: '6037000011112222', holder: 'نام نمونه', since: 5 } }; M.topAmt = x.amount; }
  else if (op === 'pulse') { M.polls = (M.polls || 0) + 1; if (M.polls === 2 && M.topAmt) { M.balance += M.topAmt; M.topId = 9; } out = { ok: true, balance: M.balance, last_topup: M.topId ? { id: M.topId, amount: M.topAmt } : { id: 5, amount: 200000 }, pending: null }; if (M.polls > 2) M.topId = 0; }
  else if (op === 'quote') { var u1 = x.plan === 20 ? (x.qty >= 5 ? 45000 : 50000) : x.plan === 10 ? 379000 : 199000; out = { ok: true, plan: x.plan, qty: x.qty, unit: u1, total: u1 * x.qty, left: x.plan === 20 ? null : x.plan === 10 ? 4 : 0, balance: M.balance }; }
  else if (op === 'buy_product') { if (x.total > M.balance) out = { ok: false, error: 'low_balance', msg: 'موجودی کیف پول کافی نیست.' }; else { M.balance -= x.total; var its = []; for (var qi = 0; qi < x.qty; qi++) its.push(x.plan === 20 ? 'sample' + (qi + 1) + '@mail.example : Pass-' + (1000 + qi) : 'https://example.com/redeem/SAMPLE' + (qi + 1)); out = { ok: true, balance: M.balance, order: { id: 2002, title: x.plan === 20 ? 'اکانت Muse' : 'جمنای ۱۸ ماهه', price: x.total, qty: x.qty, product: x.plan === 20 ? 'muse' : 'gemini', kind: 'link', items: its, need_gmail: false } }; } }
  else if (op === 'trial') out = { ok: true, again: false, account: { username: 'trial_demo', password: 'Try-12345', expires_at: new Date(Date.now() + 2 * 3600000).toISOString() }, accounts: acc };
  else if (op === 'secret') out = { ok: true, username: x.username, password: 'Sample-Pass-1' };
  else if (op === 'reset_pw') out = { ok: true, username: x.username, password: 'New-Pass-2' };
  else if (op === 'renew_plans') out = { ok: true, balance: M.balance, account: { username: x.username, expires_at: acc[0].expires_at, devices: 2 }, room_days: 38, hidden: 6, plans: [{ id: 4, title: 'یک ماهه', days: 30, users: 1, price: 149000, was: 0 }, { id: 5, title: 'یک ماهه', days: 30, users: 2, price: 199000, was: 229000 }, { id: 18, title: 'یک ماهه', days: 30, users: 3, price: 299000, was: 0 }] };
  else if (op === 'renew') { M.balance -= x.price; out = { ok: true, balance: M.balance, order: { id: 2003, title: 'یک ماهه', price: x.price }, accounts: acc, account: { username: x.username, expires_at: new Date(Date.now() + 172 * 86400000).toISOString(), active: true, devices: 2, trial: false } }; }
  else if (op === 'boost') { M.balance -= x.total; M.boosts = [{ id: 1, order: 2004, code: x.code, qty: x.qty, total: x.total, done: 0, refunded: 0, status: 'processing', at: new Date().toISOString(), final: false }]; out = { ok: true, balance: M.balance, boost: M.boosts[0] }; }
  else if (op === 'boost_status') { var bb = M.boosts[0]; bb.done = bb.qty; bb.status = 'completed'; bb.final = true; out = { ok: true, balance: M.balance, boost: bb }; }
  else if (op === 'order') out = { ok: true, order: x.id === 11 ? { id: 11, title: 'شش ماهه', product: 'speedo', kind: null, qty: 1, status: 'approved', items: [], account: { username: 'fast_user01', password: 'Sample-Pass-1' }, need_gmail: false } : { id: x.id, title: x.id === 12 ? 'اکانت Muse' : 'جمنای ۱۸ ماهه', product: x.id === 12 ? 'muse' : 'gemini', kind: 'link', qty: 1, status: 'approved', items: [x.id === 12 ? 'sample@mail.example : Pass-1000' : 'https://example.com/redeem/SAMPLE'], account: null, need_gmail: false } };
  else out = { ok: true };
  return new Promise(function (res) { setTimeout(function () { res(JSON.parse(JSON.stringify(out))); }, op === 'boot' ? 150 : 450); });
}
})();
