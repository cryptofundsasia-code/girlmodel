# Girlmodel

Phòng trưng bày thời trang tiếng Việt với Be Vietnam Pro và Playfair Display từ Google Fonts. Chọn một trong 8 ảnh hoặc mở Bộ sưu tập để truy cập cả 11 mô hình. Các mẫu có ảnh có thể được lưu vào trình duyệt hiện tại.

## Chạy trên máy cá nhân

Cần Python 3.9 trở lên và bản gốc splat_model_source.zip. Đặt tệp ZIP cạnh prepare.py rồi chạy trong thư mục dự án.

```sh
python prepare.py splat_model_source.zip
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

Mở http://127.0.0.1:8000/ trên trình duyệt hiện đại. Không mở trực tiếp bằng file://. Có thể triển khai toàn bộ thư mục dist trên máy chủ web tĩnh qua HTTPS.

## Cấu trúc

- dist/index.html chứa giao diện và CSS responsive.
- dist/app.js quản lý điều hướng, trạng thái yêu thích và các góc máy.
- dist/lite.js dựng điểm 3D bằng Canvas trên thiết bị thiếu WebGL 2. Chế độ này giảm độ chi tiết và có thể chậm khi xoay.
- prepare.py lấy dữ liệu từ gói SPLAT MODEL do người dùng cung cấp và kết nối trình xem PlayCanvas có sẵn với giao diện mới. Bộ chuyển đổi phụ thuộc phiên bản gói gốc.

Kho công khai chỉ lưu mã giao diện, bộ dựng nhẹ và công cụ chuẩn bị. Không đưa tệp ZIP, ảnh, mô hình hay thư viện trích xuất lên kho. Kiểm tra quyền phân phối trước khi công khai tài nguyên.
