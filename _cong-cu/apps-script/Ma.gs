/**
 * Happy Home Dĩ An - nhận form đăng ký từ noxhhappyhome.com.vn
 * Ghi vào Google Sheet "Khách Happy Home Dĩ An" và gửi thư báo.
 *
 * Cài đặt (một lần):
 *  1. Chạy hàm caiDat() để tạo Sheet (Sếp bấm Cho phép quyền).
 *  2. Triển khai > Triển khai mới > Ứng dụng web: chạy bằng "Tôi", ai cũng truy cập được.
 *  3. Dán URL /exec vào URL_FORM trong assets/main.js của web.
 */

// Thêm địa chỉ nhận thư báo khách mới, cách nhau bằng dấu phẩy. Để trống thì gửi về chính tài khoản chạy script.
var NHAN_THU = '';
var TEN_TRANG = 'Khach';
var COT = ['Thời gian', 'Họ tên', 'Số điện thoại', 'Vị trí form', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'Trang'];

function caiDat() {
  var bang = layBang_();
  Logger.log('Sheet: ' + bang.getUrl());
}

function doGet() {
  return ContentService.createTextOutput('ok');
}

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return tra_('bo-qua');

  var sdt = String(p.sdt || '').replace(/[^\d]/g, '').replace(/^84(?=\d{9}$)/, '0');
  if (!/^0\d{9}$/.test(sdt)) return tra_('sai-sdt');

  // Chống gửi lặp: cùng số trong 10 phút chỉ ghi một lần
  var dem = CacheService.getScriptCache();
  if (dem.get('sdt_' + sdt)) return tra_('trung');
  dem.put('sdt_' + sdt, '1', 600);

  var nguon = {};
  try { nguon = JSON.parse(p.nguon || '{}') || {}; } catch (loi) { nguon = {}; }

  var ten = sach_(p.ten, 100);
  var dong = [
    new Date(), ten, "'" + sdt, sach_(p.vi_tri_form, 30),
    sach_(nguon.utm_source, 100), sach_(nguon.utm_medium, 100), sach_(nguon.utm_campaign, 150),
    sach_(nguon.utm_term, 150), sach_(nguon.utm_content, 100), sach_(nguon.gclid, 200),
    sach_(p.trang, 300)
  ];

  var khoa = LockService.getScriptLock();
  khoa.waitLock(10000);
  try {
    layBang_().getSheetByName(TEN_TRANG).appendRow(dong);
  } finally {
    khoa.releaseLock();
  }

  try {
    var nhan = NHAN_THU || Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({
      to: nhan,
      subject: 'Khách mới Happy Home Dĩ An: ' + ten + ' - ' + sdt,
      body: 'Khách đăng ký trên noxhhappyhome.com.vn\n\n' +
        'Họ tên: ' + ten + '\n' +
        'Số điện thoại: ' + sdt + '\n' +
        'Vị trí form: ' + sach_(p.vi_tri_form, 30) + '\n' +
        'Nguồn: ' + (sach_(nguon.utm_source, 100) || 'không có utm') + ' / ' + sach_(nguon.utm_campaign, 150) + '\n' +
        'Từ khóa: ' + sach_(nguon.utm_term, 150) + '\n' +
        'Thời gian: ' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm dd/MM/yyyy') + '\n\n' +
        'Sheet: ' + layBang_().getUrl()
    });
  } catch (loiThu) {
    console.error('Gửi thư lỗi: ' + loiThu);
  }
  return tra_('ok');
}

function layBang_() {
  var thuocTinh = PropertiesService.getScriptProperties();
  var id = thuocTinh.getProperty('SHEET_ID');
  var bang;
  if (id) {
    bang = SpreadsheetApp.openById(id);
  } else {
    bang = SpreadsheetApp.create('Khách Happy Home Dĩ An (noxhhappyhome.com.vn)');
    thuocTinh.setProperty('SHEET_ID', bang.getId());
    var trang = bang.getSheets()[0];
    trang.setName(TEN_TRANG);
    trang.appendRow(COT);
    trang.setFrozenRows(1);
    trang.getRange(1, 1, 1, COT.length).setFontWeight('bold');
    trang.getRange('A:A').setNumberFormat('dd/MM/yyyy HH:mm');
    bang.setSpreadsheetTimeZone('Asia/Ho_Chi_Minh');
  }
  return bang;
}

// Bỏ ký tự đầu có thể biến ô thành công thức (= + - @), cắt độ dài
function sach_(giaTri, toiDa) {
  var s = String(giaTri == null ? '' : giaTri).replace(/[\r\n\t]+/g, ' ').trim();
  s = s.replace(/^[=+\-@]+/, '');
  return s.slice(0, toiDa);
}

function tra_(kq) {
  return ContentService.createTextOutput(JSON.stringify({ kq: kq })).setMimeType(ContentService.MimeType.JSON);
}
