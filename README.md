# Thiệp cưới Minh Nhật và Phương Trinh

HTML, CSS, JS thuần, không cần cài đặt. Mở `index.html` để xem; đưa cả thư mục lên hosting tĩnh bất kỳ để gửi khách.

Trang đang chạy: https://pmnhatswe.github.io/nhattrinh/. Nếu đổi địa chỉ, sửa `og:url` và `og:image` trong `index.html` để ảnh hiện đúng khi chia sẻ qua Zalo, Facebook.

## Hộp quà mừng

Điền ngân hàng, số tài khoản và ảnh QR vào `GIFTS` ở đầu `script.js`. Để trống cả hai bên thì phần này tự ẩn.

## Đổi nhạc nền

Thay file `assets/music.mp3` bằng bài khác, giữ nguyên tên. Bản hiện tại là Canon in D của Pachelbel (đã hết bản quyền), tạo bằng máy tính.

## Ghi tên khách

Thêm `?khach=` vào cuối liên kết: `https://pmnhatswe.github.io/nhattrinh/?khach=Gia đình anh Tuấn`

## Nhận xác nhận tham dự

1. Tạo một Google Sheet, mở **Tiện ích mở rộng > Apps Script**, dán nội dung `apps-script.gs`.
2. **Triển khai > Tùy chọn triển khai mới > Ứng dụng web**. Thực thi với tư cách: **Tôi**. Người có quyền truy cập: **Bất kỳ ai**.
3. Dán URL kết thúc bằng `/exec` vào `ENDPOINT` ở đầu `script.js`.

Phản hồi (gồm số điện thoại, nơi ở, số người, lời nhắn) nằm ở trang "Tham dự" trong Sheet, không hiện trên thiệp.
