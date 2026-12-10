/* Happy Home Dĩ An - menu, xem ảnh, form đăng ký */
(function () {
  'use strict';

  // Địa chỉ Apps Script nhận form (Google Sheet + email). Đổi tại đây khi tạo lại script.
  var URL_FORM = 'https://script.google.com/macros/s/AKfycbxvegcDa_-1NSuWKD9AxigWFQJ1fzHwO5_bm0D3bt9LHBEKa379LfYAol3WmRq1zR_f/exec';

  // Menu điện thoại
  var nut = document.querySelector('.nut-menu');
  var menu = document.getElementById('menu-chinh');
  if (nut && menu) {
    nut.addEventListener('click', function () {
      var mo = menu.classList.toggle('mo');
      nut.setAttribute('aria-expanded', mo ? 'true' : 'false');
      nut.setAttribute('aria-label', mo ? 'Đóng menu' : 'Mở menu');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { menu.classList.remove('mo'); nut.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Xem ảnh lớn
  var hop = document.querySelector('.hop-anh');
  if (hop && typeof hop.showModal === 'function') {
    var anhLon = hop.querySelector('img');
    document.querySelectorAll('.mo-anh').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var nho = a.querySelector('img');
        anhLon.src = a.getAttribute('href');
        anhLon.alt = nho ? nho.alt : '';
        hop.showModal();
      });
    });
    hop.addEventListener('click', function () { hop.close(); });
  }

  // Đo lượt bấm gọi, Zalo
  function suKien(ten, thongTin) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: ten }, thongTin || {}));
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-su-kien]');
    if (a) suKien(a.getAttribute('data-su-kien'), { link_url: a.href });
  });

  // Lấy utm từ đường dẫn để biết khách đến từ đâu
  var thamSo = new URLSearchParams(location.search);
  var nguon = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'].forEach(function (k) {
    var v = thamSo.get(k);
    if (v) nguon[k] = v.slice(0, 200);
  });
  try {
    if (Object.keys(nguon).length) sessionStorage.setItem('hh_nguon', JSON.stringify(nguon));
    else nguon = JSON.parse(sessionStorage.getItem('hh_nguon') || '{}');
  } catch (err) { /* trình duyệt chặn sessionStorage */ }

  // Form đăng ký
  function chuanSdt(s) { return (s || '').replace(/[^\d+]/g, '').replace(/^\+84/, '0').replace(/^84(?=\d{9}$)/, '0'); }

  document.querySelectorAll('.form-dk').forEach(function (form) {
    var bao = form.querySelector('.form-dk__bao');
    var nutGui = form.querySelector('button');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      bao.classList.remove('loi');
      var cu = form.querySelector('.wpcf7-response-output');
      if (cu) cu.remove();
      var ten = form.ten.value.trim();
      var sdt = chuanSdt(form.sdt.value);
      if (form.website.value) return; // máy spam
      if (ten.length < 2) { bao.textContent = 'Anh/chị nhập giúp họ tên.'; bao.classList.add('loi'); form.ten.focus(); return; }
      if (!/^0\d{9}$/.test(sdt)) { bao.textContent = 'Số điện thoại chưa đúng, anh/chị kiểm lại giúp (10 số).'; bao.classList.add('loi'); form.sdt.focus(); return; }
      if (!URL_FORM) { bao.textContent = 'Anh/chị gọi giúp hotline 096 555 6161 để được tư vấn ngay.'; bao.classList.add('loi'); return; }

      var duLieu = new URLSearchParams({
        ten: ten.slice(0, 100),
        sdt: sdt,
        vi_tri_form: form.getAttribute('data-vi-tri') || '',
        trang: location.href.slice(0, 300),
        nguon: JSON.stringify(nguon)
      });
      nutGui.disabled = true;
      bao.textContent = 'Đang gửi...';
      fetch(URL_FORM, { method: 'POST', mode: 'no-cors', body: duLieu })
        .then(function () {
          // Khung báo mang lớp .wpcf7-response-output và câu cũ của form WordPress:
          // trình kích hoạt chuyển đổi Ads trong GTM-P76QPGHV bắt đúng khung và câu này, đừng đổi.
          bao.textContent = '';
          var xacNhan = document.createElement('p');
          xacNhan.className = 'form-dk__bao wpcf7-response-output';
          xacNhan.setAttribute('role', 'status');
          xacNhan.textContent = 'Happy Home đã nhận được yêu cầu của quý khách! Chuyên viên sẽ gọi lại sớm.';
          bao.parentNode.insertBefore(xacNhan, bao.nextSibling);
          form.reset();
          suKien('dang_ky_thanh_cong', { vi_tri_form: form.getAttribute('data-vi-tri') });
          if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form_location: form.getAttribute('data-vi-tri') });
        })
        .catch(function () {
          bao.textContent = 'Chưa gửi được. Anh/chị gọi giúp hotline 096 555 6161.';
          bao.classList.add('loi');
        })
        .then(function () { nutGui.disabled = false; });
    });
  });
})();
