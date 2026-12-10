# noxhhappyhome.com.vn

Trang tĩnh Nhà ở xã hội Happy Home Dĩ An, chạy trên GitHub Pages (thay web WordPress cũ trên hosting P.A, gỡ 10/12/2026).

- `index.html`, `assets/`: trang và mã giao diện.
- `anh/`: ảnh webp đã nén (tạo bằng `python _cong-cu/nen-anh.py` từ ảnh gốc).
- `wp-content/uploads/2025/01/`: ảnh gốc giữ đúng đường dẫn cũ để link ảnh Google đã lập chỉ mục không bị 404.
- `_cong-cu/apps-script/Ma.gs`: mã Apps Script nhận form (Google Sheet + thư báo), dự án "Happy Home Dĩ An - Nhận form noxhhappyhome.com.vn" ở tài khoản marketing. URL `/exec` dán vào `URL_FORM` trong `assets/main.js`.
- `CNAME`: tên miền riêng. DNS ở PA Việt Nam: bản ghi A `@` về 185.199.108.153, .109.153, .110.153, .111.153; CNAME `www` về `tungpro3004.github.io`.

Sửa xong: commit, push nhánh `main`, GitHub tự đăng sau 1-2 phút.
