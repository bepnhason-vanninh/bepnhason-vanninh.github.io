/* =====================================================================
   BẾP NHÀ SON - XỬ LÝ TRÊN TRANG
   Không cần sửa file này. Món, giá, trạng thái sửa bằng Pages CMS (file
   thucdon.js). Thông tin quán nằm ở products.js.

   Trang này không lưu và không gửi thông tin của khách đi đâu:
   đơn chỉ nằm trong trang đang mở, khi bấm nút thì được chép vào
   bộ nhớ tạm của máy khách để khách tự dán vào Zalo.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Tiện ích nhỏ ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function str(v) { return v === null || v === undefined ? '' : String(v).trim(); }
  function onlyDigits(v) { return str(v).replace(/\D/g, ''); }

  function esc(v) {
    return str(v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Bỏ dấu tiếng Việt để tìm "che com" ra "Chè cốm"
  function boDau(v) {
    return str(v)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/\s+/g, ' ');
  }

  function fmtMoney(n) {
    return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + 'đ';
  }

  function fmtQty(q) {
    return String(Math.round(q * 10) / 10).replace('.', ',');
  }

  function fmtPhone(d) {
    if (d.length === 10) return d.slice(0, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7);
    if (d.length === 11) return d.slice(0, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7);
    return d;
  }

  function firstWord(s) {
    return str(s).split(/\s+/)[0] || '';
  }

  function focusEl(el) {
    if (!el) return;
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  }

  function warn(msg) {
    if (window.console && console.warn) console.warn('[Bếp Nhà Son] ' + msg);
  }

  var TT_CON = 'Còn hàng';
  var TT_TRUOC = 'Nhận đặt trước';
  var TT_HET = 'Hết';
  var MAX_QTY = 99;
  var THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  /* ---------- Ảnh món: nhớ ảnh nào có, ảnh nào thiếu ----------
     Ảnh thiếu hoặc lỗi thì gỡ thẻ ảnh đi, đĩa tròn ghi tên món hiện ra.
     Nhớ lại để lần vẽ sau không tải lại ảnh thiếu. */
  var imgState = {};
  window.BNS_IMG = function (img, ok) {
    var key = img.getAttribute('data-img');
    if (ok && img.naturalWidth > 0) {
      imgState[key] = 'ok';
      img.classList.add('is-loaded');
    } else {
      imgState[key] = 'fail';
      if (img.parentNode) img.parentNode.removeChild(img);
    }
  };

  /* ---------- Đọc products.js (thông tin quán) và thucdon.js (các món) ---------- */
  var shopOk = !!window.SHOP && typeof window.SHOP === 'object';
  var RAW_SHOP = shopOk ? window.SHOP : {};
  var monOk = !!window.THUCDON && Array.isArray(window.THUCDON.mon);
  var RAW_PRODUCTS = monOk ? window.THUCDON.mon : [];

  var shop = {
    ten: str(RAW_SHOP.ten) || 'Bếp Nhà Son',
    sdt: onlyDigits(RAW_SHOP.sdt),
    facebook: str(RAW_SHOP.facebook),
    nguoinhan: str(RAW_SHOP.nguoinhan) || 'Son',
    khuvuc: str(RAW_SHOP.khuvuc),
    goiy: Array.isArray(RAW_SHOP.goiy) ? RAW_SHOP.goiy.map(str) : []
  };

  // Giá ghi 25000 hay "25.000" đều được
  function parseGia(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = typeof v === 'number' ? v : Number(String(v).replace(/[^\d]/g, ''));
    return isFinite(n) && n > 0 ? Math.round(n) : null;
  }

  // Giá sỉ: [{ tu: 5, gia: 590000 }, ...] -> sắp theo số lượng tăng dần
  function parseGiasi(v, giaLe) {
    if (!Array.isArray(v) || giaLe === null) return [];
    return v
      .map(function (b) { return b && typeof b === 'object' ? { tu: Number(b.tu), gia: parseGia(b.gia) } : null; })
      .filter(function (b) { return b && isFinite(b.tu) && b.tu > 1 && b.gia !== null; })
      .sort(function (a, b) { return a.tu - b.tu; });
  }

  function parseTT(v) {
    var k = boDau(v);
    if (k.indexOf('het') === 0) return TT_HET;
    if (k.indexOf('dat truoc') >= 0) return TT_TRUOC;
    if (k && k.indexOf('con') !== 0) warn('Trạng thái "' + v + '" không rõ, tạm hiện là "Còn hàng".');
    return TT_CON;
  }

  function isKg(donvi) {
    var k = boDau(donvi);
    return k === 'ky' || k === 'ki' || k === 'kg';
  }

  var products = [];
  var byId = {};
  var idCoSan = {};
  RAW_PRODUCTS.forEach(function (r) { if (r && str(r.id)) idCoSan[str(r.id)] = true; });

  // Món thêm bằng Pages CMS không có id, món nhân đôi thì trùng id của món gốc.
  // Cả hai trường hợp, web tự đặt id theo tên món: "Bánh tét" -> "banh-tet".
  function taoId(ten) {
    var goc = boDau(ten).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'mon';
    var id = goc;
    for (var n = 2; idCoSan[id] || byId[id]; n++) id = goc + '-' + n;
    return id;
  }

  RAW_PRODUCTS.forEach(function (r, i) {
    if (!r || typeof r !== 'object') return;
    var ten = str(r.ten);
    if (!ten) { warn('Món thứ ' + (i + 1) + ' thiếu tên nên không hiện.'); return; }
    var id = str(r.id);
    var anhRieng = id ? 'images/' + id + '.jpg' : '';
    if (!id || byId[id]) id = taoId(ten);
    var p = {
      id: id,
      ten: ten,
      nhom: str(r.nhom) || 'Món khác',
      gia: parseGia(r.gia),
      donvi: str(r.donvi),
      tt: parseTT(r.tt),
      anh: str(r.anh) || anhRieng,
      mota: str(r.mota),
      gioithieu: str(r.gioithieu)
    };
    p.kg = isKg(p.donvi);
    p.giasi = parseGiasi(r.giasi, p.gia);
    p.step = p.kg ? 0.5 : 1;
    p.het = p.tt === TT_HET;
    p.key = boDau(p.ten + ' ' + p.nhom + ' ' + p.mota);
    products.push(p);
    byId[id] = p;
  });

  shop.goiy.forEach(function (id) {
    if (!byId[id]) warn('Món gợi ý "' + id + '" không có trong thực đơn.');
  });

  // Thứ tự nhóm: theo NHOM trong products.js, nhóm lạ thêm vào cuối
  var groups = [];
  (Array.isArray(window.NHOM) ? window.NHOM : []).forEach(function (n) {
    n = str(n);
    if (n && groups.indexOf(n) < 0 && products.some(function (p) { return p.nhom === n; })) groups.push(n);
  });
  products.forEach(function (p) {
    if (groups.indexOf(p.nhom) < 0) groups.push(p.nhom);
  });

  /* ---------- Phần tử trên trang ---------- */
  var el = {
    dataError: $('#dataError'),
    topbar: $('#topbar'),
    nav: $('#mainNav'),
    navToggle: $('#navToggle'),
    tabs: $('#menuTabs'),
    grid: $('#menuGrid'),
    cartTitle: $('#cartTitle'),
    cartCountText: $('#cartCountText'),
    cartList: $('#cartList'),
    cartTotal: $('#cartTotal'),
    cartError: $('#cartError'),
    search: $('#suggestSearch'),
    sgList: $('#suggestList'),
    sgEmpty: $('#suggestEmpty'),
    sgAll: $('#suggestAll'),
    form: $('#orderForm'),
    fTen: $('#fTen'),
    fSdt: $('#fSdt'),
    fDiachi: $('#fDiachi'),
    fNgay: $('#fNgay'),
    fGio: $('#fGio'),
    fGhichu: $('#fGhichu'),
    eTen: $('#eTen'),
    eSdt: $('#eSdt'),
    eDiachi: $('#eDiachi'),
    eNgay: $('#eNgay'),
    formError: $('#formError'),
    zaloBtn: $('#zaloBtn'),
    copyResult: $('#copyResult'),
    copyMsg: $('#copyMsg'),
    copyLabel: $('#copyLabel'),
    copyText: $('#copyText'),
    copyAgain: $('#copyAgain'),
    detail: $('#detail'),
    detailBox: $('#detailBox'),
    detailScroll: $('#detailScroll'),
    detailPhoto: $('#detailPhoto'),
    detailText: $('#detailText'),
    detailAction: $('#detailAction'),
    toast: $('#toast'),
    mbarCart: $('.mbar-cart')
  };

  if (!shopOk || !monOk) {
    el.dataError.textContent = shopOk
      ? 'Thực đơn chưa hiện được vì file thucdon.js đang bị lỗi. Cách lấy lại bản cũ có trong HUONG-DAN.txt, mục 4.'
      : 'Trang chưa hiện đủ vì file products.js đang bị lỗi (thường do thiếu dấu phẩy, dấu ngoặc kép hoặc dấu ngoặc). Mở products.js và kiểm tra lại chỗ vừa sửa.';
    el.dataError.hidden = false;
  }

  /* ---------- Điền thông tin quán (mọi số điện thoại lấy từ SHOP.sdt) ---------- */
  function fillShop() {
    var tel = shop.sdt ? 'tel:' + shop.sdt : '';
    var zalo = shop.sdt ? 'https://zalo.me/' + shop.sdt : '';
    $$('[data-tel]').forEach(function (a) { if (tel) a.setAttribute('href', tel); });
    $$('[data-zalo]').forEach(function (a) { if (zalo) a.setAttribute('href', zalo); });
    $$('[data-sdt]').forEach(function (s) { if (shop.sdt) s.textContent = fmtPhone(shop.sdt); });
    $$('[data-fb]').forEach(function (a) { if (shop.facebook) a.setAttribute('href', shop.facebook); });
    $$('[data-khuvuc]').forEach(function (s) { if (shop.khuvuc) s.textContent = shop.khuvuc; });
    $$('[data-year]').forEach(function (s) { s.textContent = String(new Date().getFullYear()); });
  }

  /* ---------- Đơn hàng (chỉ nằm trong trang, không lưu) ---------- */
  var cart = []; // [{ id, qty }]

  function lineOf(id) {
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id) return cart[i];
    return null;
  }

  function qtyOf(id) {
    var l = lineOf(id);
    return l ? l.qty : 0;
  }

  function qtyText(p, q) {
    return fmtQty(q) + (p.donvi ? ' ' + p.donvi : '');
  }

  // Đơn giá theo số lượng (có giá sỉ thì lấy bậc cao nhất đã đạt)
  function unitPrice(p, q) {
    if (p.gia === null) return null;
    var g = p.gia;
    p.giasi.forEach(function (b) { if (q >= b.tu) g = b.gia; });
    return g;
  }

  // Bậc giá sỉ đang áp dụng, không có thì null
  function tierOf(p, q) {
    var t = null;
    p.giasi.forEach(function (b) { if (q >= b.tu) t = b; });
    return t;
  }

  function tierNote(p, q) {
    var t = tierOf(p, q);
    return t ? ' (giá từ ' + t.tu + (p.donvi ? ' ' + p.donvi : '') + ')' : '';
  }

  function lineTotal(p, q) {
    var g = unitPrice(p, q);
    return g === null ? null : Math.round(g * q);
  }

  function totals() {
    var t = { sum: 0, priced: 0, pending: 0 };
    cart.forEach(function (l) {
      var p = byId[l.id];
      if (!p) return;
      var lt = lineTotal(p, l.qty);
      if (lt === null) t.pending++;
      else { t.sum += lt; t.priced++; }
    });
    return t;
  }

  function addItem(id) {
    var p = byId[id];
    if (!p || p.het) return;
    if (lineOf(id)) { incItem(id); return; }
    cart.push({ id: id, qty: 1 });
    afterChange();
    toast('Đã thêm ' + p.ten + ' (' + qtyText(p, 1) + ')');
    bump();
  }

  function incItem(id) {
    var p = byId[id];
    var l = lineOf(id);
    if (!p || !l) return;
    l.qty = Math.min(MAX_QTY, Math.round((l.qty + p.step) * 2) / 2);
    afterChange();
  }

  function decItem(id) {
    var p = byId[id];
    var l = lineOf(id);
    if (!p || !l) return;
    l.qty = Math.round((l.qty - p.step) * 2) / 2;
    if (l.qty <= 0) {
      cart.splice(cart.indexOf(l), 1);
      toast('Đã bỏ ' + p.ten + ' khỏi đơn');
    }
    afterChange();
  }

  function afterChange() {
    refreshMenuActions();
    renderDetailAction();
    renderCart();
    renderSuggest();
    updateCounts();
    if (cart.length) el.cartError.hidden = true;
    if (triedSubmit) validate(false);
    hideCopyResult();
  }

  /* ---------- Vẽ ảnh món và đĩa tròn ---------- */
  // Ảnh đã biết là thiếu thì bỏ qua, chữ tên món phía sau hiện ra
  function imgHtml(p, cls, alt, attrs) {
    if (!p.anh || imgState[p.anh] === 'fail') return '';
    return '<img class="' + cls + (imgState[p.anh] === 'ok' ? ' is-loaded' : '') + '"' +
      ' src="' + esc(p.anh) + '" alt="' + esc(alt) + '" ' + attrs + ' decoding="async"' +
      ' data-img="' + esc(p.anh) + '" onload="BNS_IMG(this,1)" onerror="BNS_IMG(this,0)">';
  }

  function plateHtml(p, size) {
    var label = size === 'sm' ? firstWord(p.ten) : p.ten;
    return '<div class="plate plate-' + size + '" aria-hidden="true">' +
      '<span class="plate-name">' + esc(label) + '</span>' +
      imgHtml(p, 'plate-img', '', 'width="400" height="400" loading="lazy"') +
      '</div>';
  }

  // Tên món, nhấn vào thì mở chi tiết. CSS kéo vùng nhấn rộng ra cả ô món.
  function nameLink(p) {
    return '<a class="open-link" href="#mon-' + esc(encodeURIComponent(p.id)) + '" data-open="' + esc(p.id) + '">' +
      esc(p.ten) + '</a>';
  }

  function ttClass(tt) {
    if (tt === TT_HET) return 'tt-het';
    if (tt === TT_TRUOC) return 'tt-truoc';
    return 'tt-con';
  }

  function priceHtml(p) {
    if (p.gia === null) return 'Liên hệ báo giá';
    return fmtMoney(p.gia) + (p.donvi ? ' <span class="per">/ ' + esc(p.donvi) + '</span>' : '');
  }

  function priceText(p) {
    if (p.gia === null) return 'Liên hệ báo giá';
    return fmtMoney(p.gia) + (p.donvi ? ' / ' + p.donvi : '');
  }

  function tiersHtml(p) {
    if (!p.giasi.length) return '';
    return '<ul class="card-tiers">' + p.giasi.map(function (b) {
      return '<li>Từ ' + b.tu + (p.donvi ? ' ' + esc(p.donvi) : '') + ': ' + fmtMoney(b.gia) + '</li>';
    }).join('') + '</ul>';
  }

  function stepperHtml(p, q, scope) {
    var a = ' data-id="' + esc(p.id) + '" data-scope="' + scope + '"';
    return '<div class="stepper" role="group" aria-label="Số lượng ' + esc(p.ten) + '">' +
      '<button class="step-btn" type="button" data-act="dec"' + a + ' aria-label="Bớt ' + esc(p.ten) + '">&minus;</button>' +
      '<span class="step-qty" aria-live="polite">' + esc(qtyText(p, q)) + '</span>' +
      '<button class="step-btn" type="button" data-act="inc"' + a + ' aria-label="Thêm ' + esc(p.ten) + '"' +
      (q >= MAX_QTY ? ' disabled' : '') + '>+</button>' +
      '</div>';
  }

  /* ---------- Thực đơn ---------- */
  var activeGroup = groups[0] || '';

  function renderTabs() {
    el.tabs.innerHTML = groups.map(function (g, i) {
      var sel = g === activeGroup;
      return '<button class="tab" type="button" role="tab" id="tab-' + i + '"' +
        ' aria-controls="menuGrid" aria-selected="' + sel + '" tabindex="' + (sel ? '0' : '-1') + '"' +
        ' data-group="' + esc(g) + '">' + esc(g) + '</button>';
    }).join('');
  }

  function actionHtml(p, scope) {
    if (p.het) return '<button class="btn btn-add" type="button" disabled>Tạm hết</button>';
    var q = qtyOf(p.id);
    if (!q) {
      return '<button class="btn btn-red btn-add" type="button" data-act="add" data-id="' + esc(p.id) + '"' +
        ' data-scope="' + scope + '">Thêm vào đơn</button>';
    }
    return stepperHtml(p, q, scope);
  }

  function cardHtml(p) {
    return '<article class="card' + (p.het ? ' is-out' : '') + '" data-card="' + esc(p.id) + '">' +
      plateHtml(p, 'lg') +
      '<span class="tt ' + ttClass(p.tt) + '">' + esc(p.tt) + '</span>' +
      '<h3 class="card-name">' + nameLink(p) + '</h3>' +
      (p.mota ? '<p class="card-desc">' + esc(p.mota) + '</p>' : '') +
      '<p class="card-price' + (p.gia === null ? ' is-ask' : '') + '">' + priceHtml(p) + '</p>' +
      tiersHtml(p) +
      '<p class="card-more" aria-hidden="true">Xem chi tiết</p>' +
      '<div class="card-action" data-action-for="' + esc(p.id) + '">' + actionHtml(p, 'menu') + '</div>' +
      '</article>';
  }

  function renderMenu() {
    var items = products.filter(function (p) { return p.nhom === activeGroup; });
    var idx = groups.indexOf(activeGroup);
    if (idx >= 0) el.grid.setAttribute('aria-labelledby', 'tab-' + idx);
    el.grid.innerHTML = items.length
      ? items.map(cardHtml).join('')
      : '<p class="menu-empty">Thực đơn đang cập nhật. Bạn gọi hoặc nhắn Zalo để hỏi món nhé.</p>';
  }

  function refreshMenuActions() {
    $$('[data-action-for]', el.grid).forEach(function (box) {
      var p = byId[box.getAttribute('data-action-for')];
      if (p) box.innerHTML = actionHtml(p, 'menu');
    });
  }

  function setGroup(g, focusTab) {
    if (groups.indexOf(g) < 0) return false;
    activeGroup = g;
    renderTabs();
    renderMenu();
    if (focusTab) focusEl($('[data-group="' + cssEsc(g) + '"]', el.tabs));
    return true;
  }

  function cssEsc(v) {
    return window.CSS && CSS.escape ? CSS.escape(v) : String(v).replace(/["\\]/g, '\\$&');
  }

  /* ---------- Chi tiết món ----------
     Mỗi món có địa chỉ riêng: #mon-<id>. Nhờ vậy nút Lùi của điện thoại đóng
     chi tiết chứ không thoát trang, và gửi link thẳng tới một món được. */
  var detailId = '';          // món đang mở, '' là đang đóng
  var detailOpener = null;    // chỗ khách vừa nhấn, đóng lại thì trả về đó
  var detailFromPage = false; // mở từ trong trang (không phải từ link gửi tới)

  function hashId() {
    var m = /^#mon-(.+)$/.exec(location.hash);
    if (!m) return '';
    try { return decodeURIComponent(m[1]); } catch (e) { return ''; }
  }

  function syncDetail() {
    var id = hashId();
    if (id && Object.prototype.hasOwnProperty.call(byId, id)) openDetail(byId[id]);
    else closeDetail();
  }

  function renderDetailAction() {
    var p = byId[detailId];
    if (!p) return;
    el.detailAction.innerHTML = actionHtml(p, 'detail') +
      (qtyOf(p.id) ? '<a class="btn btn-red" href="#datmon" data-detail-order>Xem đơn (' + cart.length + ' món)</a>' : '');
  }

  function openDetail(p) {
    if (detailId === p.id) return;
    detailId = p.id;
    el.detailPhoto.innerHTML = '<span class="detail-noimg" aria-hidden="true">' + esc(p.ten) + '</span>' +
      imgHtml(p, 'detail-img', p.ten, 'width="800" height="800"');
    el.detailText.innerHTML =
      '<span class="tt ' + ttClass(p.tt) + '">' + esc(p.tt) + '</span>' +
      '<h2 class="detail-name" id="detailName">' + esc(p.ten) + '</h2>' +
      '<p class="detail-price">' + priceHtml(p) + '</p>' +
      tiersHtml(p) +
      (p.mota ? '<p class="detail-line">' + esc(p.mota) + '</p>' : '') +
      (p.donvi ? '<p class="detail-line">Bán theo ' + esc(p.donvi) + (p.kg ? ', đặt được nửa ký' : '') + '</p>' : '') +
      (p.gioithieu ? '<h3 class="detail-h">Giới thiệu</h3><p class="detail-intro">' + esc(p.gioithieu) + '</p>' : '');
    renderDetailAction();
    el.detail.hidden = false;
    lockBehind(true);
    el.detailScroll.scrollTop = 0;
    focusEl(el.detailBox);
  }

  function closeDetail() {
    if (!detailId) return;
    var id = detailId;
    detailId = '';
    detailFromPage = false;
    el.detail.hidden = true;
    lockBehind(false);
    focusEl(detailOpener && document.contains(detailOpener) ? detailOpener : $('[data-open="' + cssEsc(id) + '"]'));
    detailOpener = null;
  }

  // Khách bấm đóng: trả địa chỉ trang về như trước khi mở
  function dismissDetail() {
    if (!detailId) return;
    var goBack = detailFromPage;
    closeDetail();
    if (goBack) { history.back(); return; }
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* bỏ qua */ }
  }

  // Khóa phần trang phía sau khi đang xem chi tiết
  function lockBehind(on) {
    var root = document.documentElement;
    var bar = window.innerWidth - root.clientWidth; // bề rộng thanh cuộn trên máy tính
    root.style.paddingRight = on && bar > 0 ? bar + 'px' : '';
    root.classList.toggle('is-detail-open', on);
    $$('.skip-link, .topbar, main, .footer, .mbar').forEach(function (n) { n.inert = on; });
  }

  /* ---------- Đơn của bạn ---------- */
  function renderCart() {
    var t = totals();
    el.cartCountText.textContent = cart.length ? '(' + cart.length + ' món)' : '';

    if (!cart.length) {
      el.cartList.innerHTML =
        '<div class="cart-empty">' +
        '<div class="plate plate-sm" aria-hidden="true"></div>' +
        '<p><strong>Đơn đang trống.</strong></p>' +
        '<p>Bấm “Thêm vào đơn” ở <a href="#thucdon">thực đơn</a>, hoặc chọn món gợi ý bên dưới.</p>' +
        '</div>';
      el.cartTotal.innerHTML = '';
      return;
    }

    el.cartList.innerHTML = '<ul class="cart-list">' + cart.map(function (l) {
      var p = byId[l.id];
      if (!p) return '';
      var lt = lineTotal(p, l.qty);
      return '<li class="cart-item" data-line="' + esc(p.id) + '">' +
        plateHtml(p, 'sm') +
        '<div class="ci-top">' +
        '<p class="ci-name">' + esc(p.ten) + '</p>' +
        (lt === null
          ? '<p class="ci-price is-wait">chờ báo giá</p>'
          : '<p class="ci-price">' + esc(fmtMoney(unitPrice(p, l.qty)) + (p.donvi ? ' / ' + p.donvi : '') + tierNote(p, l.qty)) + '</p>') +
        '</div>' +
        '<div class="ci-bottom">' +
        stepperHtml(p, l.qty, 'cart') +
        (lt === null ? '' : '<span class="ci-line">' + fmtMoney(lt) + '</span>') +
        '</div>' +
        '</li>';
    }).join('') + '</ul>';

    el.cartTotal.innerHTML =
      '<div class="cart-sum">' +
      '<div class="sum-row"><span>Tạm tính</span><strong id="cartSum">' +
      (t.priced ? fmtMoney(t.sum) : 'Chờ báo giá') + '</strong></div>' +
      '<p class="sum-note">Chưa gồm món chờ báo giá và phí giao.</p>' +
      (t.pending ? '<p class="sum-note">' + t.pending + ' món chờ báo giá: ' + esc(shop.nguoinhan) + ' báo giá khi xác nhận đơn.</p>' : '') +
      '</div>';
  }

  /* ---------- Gợi ý món ---------- */
  var showAll = false;

  function goiyOrder(list) {
    // món trong SHOP.goiy lên trước, còn lại theo thứ tự thực đơn
    return list.slice().sort(function (a, b) {
      var ia = shop.goiy.indexOf(a.id);
      var ib = shop.goiy.indexOf(b.id);
      ia = ia < 0 ? 1000 + products.indexOf(a) : ia;
      ib = ib < 0 ? 1000 + products.indexOf(b) : ib;
      return ia - ib;
    });
  }

  function sgItemHtml(p) {
    return '<li class="sg-item">' +
      plateHtml(p, 'sm') +
      '<div class="sg-info">' +
      '<p class="sg-name">' + nameLink(p) + '</p>' +
      '<p class="sg-price">' + esc(priceText(p)) + '</p>' +
      '</div>' +
      '<button class="btn btn-red btn-add-sm" type="button" data-act="add" data-id="' + esc(p.id) + '"' +
      ' data-scope="suggest" aria-label="Thêm ' + esc(p.ten) + ' vào đơn">Thêm</button>' +
      '</li>';
  }

  function renderSuggest() {
    var raw = str(el.search.value);
    var q = boDau(raw);
    var available = products.filter(function (p) { return !p.het && !qtyOf(p.id); });
    var list;
    var emptyMsg = '';

    if (q) {
      var words = q.split(' ');
      var match = function (p) { return words.every(function (w) { return p.key.indexOf(w) >= 0; }); };
      list = goiyOrder(available.filter(match));
      if (!list.length) {
        var inCart = products.filter(function (p) { return qtyOf(p.id) && match(p); });
        var out = products.filter(function (p) { return p.het && match(p); });
        emptyMsg = 'Không thấy món nào khớp “' + raw + '”.';
        if (inCart.length) emptyMsg += ' ' + inCart.map(function (p) { return p.ten; }).join(', ') + ' đã có trong đơn của bạn.';
        if (out.length) emptyMsg += ' ' + out.map(function (p) { return p.ten; }).join(', ') + ' đang hết.';
      }
    } else if (showAll) {
      list = goiyOrder(available);
      if (!list.length) emptyMsg = 'Bạn đã chọn hết các món đang bán.';
    } else {
      list = shop.goiy
        .map(function (id) { return byId[id]; })
        .filter(function (p) { return p && !p.het && !qtyOf(p.id); })
        .slice(0, 5);
      if (!list.length) emptyMsg = 'Bạn đã chọn hết món gợi ý. Bấm “Xem hết món” để chọn thêm.';
    }

    el.sgList.innerHTML = list.map(sgItemHtml).join('');
    el.sgList.hidden = !list.length;
    el.sgEmpty.textContent = emptyMsg;
    el.sgEmpty.hidden = !emptyMsg;
    el.sgAll.hidden = !!q;
    el.sgAll.textContent = showAll ? 'Thu gọn' : 'Xem hết món';
    el.sgAll.setAttribute('aria-expanded', String(showAll));
  }

  /* ---------- Số món trên nút ---------- */
  function updateCounts() {
    var n = cart.length;
    $$('[data-cart-count]').forEach(function (s) { s.textContent = String(n); });
    $$('[data-cart-badge]').forEach(function (s) { s.textContent = String(n); s.hidden = !n; });
  }

  function bump() {
    var b = el.mbarCart;
    if (!b) return;
    b.classList.remove('is-bump');
    void b.offsetWidth;
    b.classList.add('is-bump');
  }

  var toastTimer = null;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.toast.classList.remove('is-show'); }, 2200);
  }

  /* ---------- Giữ chỗ bấm sau khi vẽ lại ---------- */
  function restoreFocus(scope, id, act) {
    if (scope === 'suggest') {
      focusEl($('[data-act="add"]', el.sgList) || el.search);
      return;
    }
    var root = scope === 'menu' ? el.grid : scope === 'detail' ? el.detailAction : el.cartList;
    var prefs = act === 'add' ? ['inc', 'add'] : act === 'inc' ? ['inc', 'dec'] : ['dec', 'add'];
    for (var i = 0; i < prefs.length; i++) {
      var b = $('[data-id="' + cssEsc(id) + '"][data-act="' + prefs[i] + '"]', root);
      if (b && !b.disabled) { focusEl(b); return; }
    }
    if (scope === 'cart') focusEl($('[data-act="dec"]', el.cartList) || el.cartTitle);
  }

  /* ---------- Form đặt hàng ---------- */
  var triedSubmit = false;

  function todayISO() {
    var d = new Date();
    var m = d.getMonth() + 1;
    var day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function normalizePhone(v) {
    var d = str(v).replace(/[\s.\-()]/g, '');
    if (d.indexOf('+84') === 0) d = '0' + d.slice(3);
    else if (/^84\d{9,10}$/.test(d)) d = '0' + d.slice(2);
    return d;
  }

  function setFieldError(input, box, msg) {
    if (msg) {
      box.textContent = msg;
      box.hidden = false;
      input.setAttribute('aria-invalid', 'true');
    } else {
      box.textContent = '';
      box.hidden = true;
      input.removeAttribute('aria-invalid');
    }
  }

  // Trả về danh sách lỗi; showCart = true thì báo cả lỗi đơn trống
  function validate(showCart) {
    var errs = [];
    var ten = str(el.fTen.value);
    var sdtRaw = str(el.fSdt.value);
    var sdt = normalizePhone(sdtRaw);
    var diachi = str(el.fDiachi.value);
    var ngay = str(el.fNgay.value);

    var mTen = ten ? '' : 'Bạn ghi tên người nhận nhé.';
    var mSdt = !sdtRaw
      ? 'Bạn ghi số điện thoại để ' + shop.nguoinhan + ' gọi xác nhận nhé.'
      : (/^0\d{9,10}$/.test(sdt) ? '' : 'Số điện thoại chưa đúng. Bạn kiểm tra lại giúp (10 hoặc 11 chữ số, bắt đầu bằng 0).');
    var mDiachi = diachi ? '' : 'Bạn ghi địa chỉ giao nhé.';
    var mNgay = ngay && /^\d{4}-\d{2}-\d{2}$/.test(ngay) && ngay < todayISO() ? 'Ngày này đã qua, bạn chọn lại nhé.' : '';

    setFieldError(el.fTen, el.eTen, mTen);
    setFieldError(el.fSdt, el.eSdt, mSdt);
    setFieldError(el.fDiachi, el.eDiachi, mDiachi);
    setFieldError(el.fNgay, el.eNgay, mNgay);

    if (!cart.length) {
      errs.push({ name: 'món trong đơn', input: null });
      if (showCart) {
        el.cartError.textContent = 'Đơn đang trống. Bạn chọn ít nhất một món nhé.';
        el.cartError.hidden = false;
      }
    }
    if (mTen) errs.push({ name: 'tên', input: el.fTen });
    if (mSdt) errs.push({ name: 'số điện thoại', input: el.fSdt });
    if (mDiachi) errs.push({ name: 'địa chỉ', input: el.fDiachi });
    if (mNgay) errs.push({ name: 'ngày nhận', input: el.fNgay });

    if (triedSubmit) showFormError(errs);
    return errs;
  }

  function showFormError(errs) {
    if (!errs.length) {
      el.formError.hidden = true;
      el.formError.innerHTML = '';
      return;
    }
    var fieldErrs = errs.filter(function (e) { return e.input; });
    var noItems = errs.length !== fieldErrs.length;
    var parts = [];
    if (noItems) parts.push('Đơn đang trống: bạn chọn món ở <a href="#thucdon">thực đơn</a> hoặc phần gợi ý nhé.');
    if (fieldErrs.length) {
      parts.push('Còn thiếu hoặc chưa đúng: ' + fieldErrs.map(function (e) { return e.name; }).join(', ') + '. Xem chỗ báo đỏ phía trên.');
    }
    el.formError.innerHTML = parts.join(' ');
    el.formError.hidden = false;
  }

  function whenText() {
    var d = str(el.fNgay.value);
    var g = str(el.fGio.value);
    var parts = [];
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
    if (m) {
      var dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
      parts.push(THU[dt.getDay()] + ', ' + m[3] + '/' + m[2] + '/' + m[1]);
    } else if (d) {
      parts.push(d);
    }
    if (g) parts.push('lúc ' + g);
    return parts.length ? parts.join(' ') : 'chưa hẹn, nhờ ' + shop.nguoinhan + ' báo giờ giao';
  }

  function oneLine(v) {
    return str(v).replace(/\s*\n\s*/g, ', ');
  }

  function buildOrderText() {
    var t = totals();
    var L = [];
    L.push('ĐƠN ĐẶT MÓN - ' + shop.ten.toUpperCase());
    L.push('');
    L.push('MÓN:');
    cart.forEach(function (l, i) {
      var p = byId[l.id];
      if (!p) return;
      var q = p.donvi ? qtyText(p, l.qty) : 'số lượng ' + fmtQty(l.qty);
      var lt = lineTotal(p, l.qty);
      L.push((i + 1) + '. ' + p.ten + ': ' + q +
        (lt === null ? ' (chờ báo giá)' : ' x ' + fmtMoney(unitPrice(p, l.qty)) + ' = ' + fmtMoney(lt) + tierNote(p, l.qty)));
    });
    L.push('');
    L.push('Tạm tính: ' + (t.priced ? fmtMoney(t.sum) : 'chờ báo giá'));
    L.push('(Chưa gồm món chờ báo giá và phí giao)');
    L.push('');
    L.push('NGƯỜI NHẬN:');
    L.push('Tên: ' + oneLine(el.fTen.value));
    L.push('Số điện thoại: ' + str(el.fSdt.value));
    L.push('Địa chỉ: ' + oneLine(el.fDiachi.value));
    L.push('Ngày giờ nhận: ' + whenText());
    if (str(el.fGhichu.value)) L.push('Ghi chú: ' + oneLine(el.fGhichu.value));
    L.push('');
    L.push('Nhờ ' + shop.nguoinhan + ' xác nhận giá và giờ giao.');
    return L.join('\n');
  }

  /* ---------- Chép đơn và mở Zalo ---------- */
  function zaloUrl() {
    return shop.sdt ? 'https://zalo.me/' + shop.sdt : '';
  }

  // Cách chép chạy được trên hầu hết điện thoại, kể cả trình duyệt trong Facebook
  function copyByExec(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.setAttribute('aria-hidden', 'true');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.style.fontSize = '16px';
    ta.style.border = '0';
    ta.style.padding = '0';
    document.body.appendChild(ta);
    var active = document.activeElement;
    var ok = false;
    try {
      focusEl(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      ok = document.execCommand('copy');
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    if (active && active.focus) focusEl(active);
    return !!ok;
  }

  function copyText(text, done) {
    var ok = false;
    try { ok = copyByExec(text); } catch (e) { ok = false; }
    if (ok) { done(true, true); return; }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      var pr;
      try { pr = navigator.clipboard.writeText(text); } catch (e2) { pr = null; }
      if (pr && pr.then) {
        pr.then(function () { done(true, false); }, function () { done(false, false); });
        return;
      }
    }
    done(false, false);
  }

  function openZalo() {
    var url = zaloUrl();
    if (!url) return false;
    var w = null;
    try { w = window.open(url, '_blank'); } catch (e) { w = null; }
    if (w) {
      try { w.opener = null; } catch (e2) { /* bỏ qua */ }
      return true;
    }
    return false;
  }

  function selectCopyText() {
    var ta = el.copyText;
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      ta.scrollTop = 0;
    } catch (e) { /* bỏ qua */ }
  }

  function showCopyResult(copied, opened) {
    var who = shop.nguoinhan;
    el.copyResult.hidden = false;
    el.copyResult.classList.toggle('is-fail', !copied);
    if (copied) {
      el.copyLabel.textContent = 'Nội dung đã chép';
      el.copyMsg.textContent = opened
        ? 'Đã chép đơn. Zalo của ' + who + ' đang mở: bạn dán vào khung chat rồi bấm gửi. Nếu Zalo chưa mở, bấm “Mở Zalo”.'
        : 'Đã chép đơn. Bấm “Mở Zalo”, rồi dán vào khung chat và bấm gửi.';
    } else {
      el.copyLabel.textContent = 'Nội dung đơn (đã bôi đen sẵn)';
      el.copyMsg.textContent = 'Máy của bạn không cho chép tự động. Nội dung đơn đã được bôi đen ở khung dưới: bấm giữ vào chữ, chọn Sao chép, rồi bấm “Mở Zalo” và dán vào khung chat gửi ' + who + '.';
      el.copyResult.scrollIntoView({ block: 'center', behavior: 'auto' });
      selectCopyText();
    }
  }

  function hideCopyResult() {
    if (!el.copyResult.hidden) el.copyResult.hidden = true;
  }

  function onSubmit(e) {
    e.preventDefault();
    triedSubmit = true;
    var errs = validate(true);
    if (errs.length) {
      var firstField = null;
      for (var i = 0; i < errs.length; i++) if (errs[i].input) { firstField = errs[i].input; break; }
      if (firstField) {
        firstField.scrollIntoView({ block: 'center', behavior: 'auto' });
        focusEl(firstField);
      }
      return;
    }
    var text = buildOrderText();
    el.copyText.value = text;
    copyText(text, function (copied) {
      var opened = copied ? openZalo() : false;
      showCopyResult(copied, opened);
    });
  }

  function onCopyAgain() {
    var text = el.copyText.value;
    copyText(text, function (copied) {
      if (copied) {
        el.copyResult.classList.remove('is-fail');
        el.copyLabel.textContent = 'Nội dung đã chép';
        el.copyMsg.textContent = 'Đã chép lại đơn. Bấm “Mở Zalo”, rồi dán vào khung chat và bấm gửi.';
      } else {
        showCopyResult(false, false);
      }
    });
  }

  /* ---------- Menu điện thoại ---------- */
  function setNav(open) {
    el.navToggle.setAttribute('aria-expanded', String(open));
    el.navToggle.setAttribute('aria-label', open ? 'Đóng menu' : 'Mở menu');
    el.nav.classList.toggle('is-open', open);
  }

  /* ---------- Gắn sự kiện ---------- */
  function bindEvents() {
    // Thêm / bớt món ở mọi nơi (thực đơn, đơn, gợi ý)
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var actBtn = t.closest('[data-act]');
      if (actBtn) {
        e.preventDefault();
        if (actBtn.disabled) return;
        var id = actBtn.getAttribute('data-id');
        var act = actBtn.getAttribute('data-act');
        var scope = actBtn.getAttribute('data-scope');
        if (act === 'add') addItem(id);
        else if (act === 'inc') incItem(id);
        else if (act === 'dec') decItem(id);
        restoreFocus(scope, id, act);
        return;
      }

      var open = t.closest('[data-open]');
      if (open) {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return; // khách mở thẻ mới
        detailOpener = open;
        if (hashId() === open.getAttribute('data-open')) { e.preventDefault(); syncDetail(); }
        else detailFromPage = true; // trình duyệt đổi địa chỉ, rồi hashchange mở chi tiết
        return;
      }
      if (t.closest('[data-detail-close]')) { dismissDetail(); return; }
      if (t.closest('[data-detail-order]')) {
        // Thay địa chỉ món bằng #datmon, để bấm Lùi thì về lại thực đơn
        e.preventDefault();
        closeDetail();
        location.replace('#datmon');
        return;
      }

      var tab = t.closest('[data-group]');
      if (tab && el.tabs.contains(tab)) {
        setGroup(tab.getAttribute('data-group'), true);
        return;
      }

      var jump = t.closest('[data-goto-tab]');
      if (jump) setGroup(jump.getAttribute('data-goto-tab'), false);

      if (t.closest('.nav a')) setNav(false);
      else if (el.nav.classList.contains('is-open') && !t.closest('#mainNav') && !t.closest('#navToggle')) setNav(false);
    });

    // Phím mũi tên trên các tab
    el.tabs.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'Home' && k !== 'End') return;
      e.preventDefault();
      var i = groups.indexOf(activeGroup);
      if (k === 'ArrowRight') i = (i + 1) % groups.length;
      else if (k === 'ArrowLeft') i = (i - 1 + groups.length) % groups.length;
      else if (k === 'Home') i = 0;
      else i = groups.length - 1;
      setGroup(groups[i], true);
    });

    el.navToggle.addEventListener('click', function () {
      setNav(el.navToggle.getAttribute('aria-expanded') !== 'true');
    });

    window.addEventListener('hashchange', syncDetail);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && detailId) { dismissDetail(); return; }
      if (e.key === 'Escape' && el.nav.classList.contains('is-open')) {
        setNav(false);
        focusEl(el.navToggle);
      }
    });

    // Tìm món
    el.search.addEventListener('input', renderSuggest);
    el.search.addEventListener('search', renderSuggest);
    el.search.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') e.preventDefault();
    });

    el.sgAll.addEventListener('click', function () {
      showAll = !showAll;
      renderSuggest();
    });

    // Form
    el.form.addEventListener('submit', onSubmit);
    el.form.addEventListener('input', function (e) {
      if (e.target === el.copyText) return;
      hideCopyResult();
      if (triedSubmit) validate(false);
    });
    el.copyAgain.addEventListener('click', onCopyAgain);
    el.copyText.addEventListener('focus', function () { el.copyText.select(); });

    el.fNgay.setAttribute('min', todayISO());

    // Bóng mờ dưới menu khi cuộn
    var onScroll = function () {
      el.topbar.classList.toggle('is-scrolled', (window.pageYOffset || document.documentElement.scrollTop) > 4);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Tô đậm mục menu đang xem
    if ('IntersectionObserver' in window) {
      var links = $$('.nav a[href^="#"]');
      var map = {};
      links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.removeAttribute('aria-current'); });
          var a = map[en.target.id];
          if (a) a.setAttribute('aria-current', 'true');
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(map).forEach(function (id) {
        var s = document.getElementById(id);
        if (s) io.observe(s);
      });
    }
  }

  /* ---------- Bắt đầu ---------- */
  fillShop();
  renderTabs();
  renderMenu();
  renderCart();
  renderSuggest();
  updateCounts();
  bindEvents();
  syncDetail(); // khách mở từ link thẳng tới một món

  // Dùng cho kiểm tra thử, không ảnh hưởng khách
  window.BNS = {
    cart: function () { return cart.map(function (l) { return { id: l.id, qty: l.qty }; }); },
    orderText: buildOrderText,
    groups: groups.slice()
  };
})();
