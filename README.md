# Girlmodel

Phòng trưng bày thời trang 3D bằng tiếng Việt, dùng Be Vietnam Pro và Playfair Display từ Google Fonts. Bản trên nhánh `main` chứa đủ **11 mô hình SPZ, 8 ảnh xem trước và trình xem 3D**. Không cần ZIP gốc để chạy trang.

## Mở trên máy cá nhân

[Tải mã nguồn và dữ liệu](https://github.com/cryptofundsasia-code/girlmodel/archive/refs/heads/main.zip), giải nén rồi mở terminal trong thư mục chứa README này. Dùng Python 3 để phục vụ các tệp tĩnh.

Trên Windows

```powershell
py -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Trên macOS hoặc Linux

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Truy cập [http://127.0.0.1:8000/](http://127.0.0.1:8000/) bằng trình duyệt hiện đại. Mở trực tiếp qua file:// sẽ không tải được mô hình. Có thể đưa nguyên thư mục dist lên máy chủ web tĩnh qua HTTPS, giữ nguyên đường dẫn các tệp.

## Sử dụng

- Chọn ảnh hoặc bấm phím trái, phải để đổi mẫu. Mở **Bộ sưu tập** để truy cập cả 11 mẫu, kể cả ba mẫu chỉ có dữ liệu 3D.
- Chọn **Xem 3D**, kéo để xoay, cuộn hoặc chụm hai ngón để thu phóng. Nhấn Esc để quay lại.
- Biểu tượng trái tim lưu các mẫu có ảnh vào trình duyệt hiện tại.
- Trang chỉ tải mô hình khi mở chế độ 3D. Nếu thiếu WebGL 2, trình xem dùng Canvas với độ chi tiết thấp hơn.

## Mã nguồn và dữ liệu

- `dist/index.html` chứa bố cục và CSS responsive.
- `dist/app.js` quản lý điều hướng, mẫu yêu thích và góc máy.
- `dist/viewer.js` tích hợp trình xem PlayCanvas từ gói SPLAT MODEL. `dist/lite.js` hỗ trợ Canvas.
- `dist/looks.js`, `dist/models/` và `dist/posters/` chứa danh mục, mô hình và ảnh.
- `prepare.py` chỉ cần khi muốn tạo lại dữ liệu và trình xem từ gói SPLAT MODEL ban đầu. Lệnh `python prepare.py splat_model_source.zip` ghi lại các tệp này và yêu cầu đúng phiên bản ZIP gốc.

Mẫu Nhung Ngọc lục được lưu thành hai phần `.part00` và `.part01`. Trình duyệt ghép chúng tự động khi mở mẫu. Nếu cần tệp SPZ gốc, nối hai phần theo thứ tự nhị phân. Máy chủ tĩnh cần phục vụ cả hai phần.
