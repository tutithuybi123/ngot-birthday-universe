# Kiểm chứng và giới hạn

## Giai đoạn hiện tại: thiết kế

Mock HTML là bố cục tĩnh để chọn phương án. Việc mở được mock và xem bố cục chỉ chứng minh artifact thiết kế render được trên trình duyệt đã dùng. Không chứng minh Three.js, raycast, âm thanh, iOS hoặc Netlify.

### Đã chạy ngày 22/10/2026

- Mở mock qua HTTP local trong Codex in-app browser; xem đủ bốn bố cục.
- Đo viewport 1280×800, 844×390 và 390×844: đủ bốn scene, không có tràn ngang ở document. Đây là thay đổi viewport trình duyệt desktop, không phải thử trên iPhone.
- Không có tài nguyên bên ngoài trong mock; các liên kết điều hướng A/B/C/D là anchor nội bộ.
- Ảnh render: `docs/mockups/previews/desktop-board.png`; số đo: `docs/mockups/previews/layout-check.json`.
- Server local chỉ phục vụ `docs/mockups`, ở `127.0.0.1:4173`, được giữ để người dùng duyệt. Có thể mở file HTML trực tiếp khi server đã dừng.
- Chưa có package manifest, app source hoặc pipeline build ứng dụng. Không coi check thiết kế là lint/test/build production.

## Quy trình dành cho bản chính — CHƯA CHẠY

### Launch

Sau khi có scaffold: cài dependency theo lockfile, chạy lệnh development đã định nghĩa trong package.json; kiểm tra cả build production trên HTTP. Ghi commit và URL Netlify preview. Không coi mở file HTML trực tiếp là smoke test production.

### Doctor

Kiểm tra renderer hỗ trợ trên thiết bị; đường dẫn sprite/font/audio; lỗi console; kích thước viewport thật; DPR; safe area; nhạc bị chặn cần thao tác; cảnh báo WebGL/context loss. Khi thiếu WebGL cần lời nhắn và cách đọc lời chúc.

### Drive

| Hành trình | Hành động | Kết quả quan sát được |
| --- | --- | --- |
| iPhone dọc | Mở link | Thấy lời mời xoay; không có nội dung bị cắt không thể thoát |
| iPhone ngang | Xoay máy rồi vào chơi | Canvas vừa vùng dùng được, chữ/nút không dưới notch hoặc home indicator |
| Đổi hướng giữa chừng | Nghịch cảnh, xoay dọc rồi ngang | Tiến trình giữ nguyên, input hoạt động tiếp, chỉ một vòng lặp render |
| Chạm và kéo | Chạm nhân vật; kéo scene | Mỗi thao tác có phản hồi; kéo không vô tình chọn vật thể |
| Điều ước | Thực hiện tương tác chính hoặc mở lời chúc trực tiếp | Đến đúng lời chúc; có đóng, mở lại và chơi lại |
| Âm thanh nếu có | Vào chơi, mute/unmute, rời tab và quay lại | Không tự hứa autoplay; có thể chơi dù audio thất bại |
| PC | Cửa sổ thường và thu hẹp, dùng chuột/phím | Không hiện gate điện thoại; thao tác chính dùng được bằng controls/phím |
| Tải lại | Refresh URL production | Asset không 404, không phụ thuộc cache development |
| Khả năng đọc | Giảm chuyển động, zoom chữ, tắt WebGL giả lập | Còn đường đọc lời chúc; không bị khóa sau animation |

DOM selector, điều khiển bàn phím chính xác và tác vụ lệnh sẽ được điền theo implementation; đây chưa phải procedure đã chạy.

### Evidence

Lưu build log, phiên bản thiết bị/iOS/trình duyệt, ảnh hoặc video journey và lỗi console gắn với cùng revision. Desktop hoặc giả lập kích thước iPhone không thay thế kiểm tra iPhone thật. Mục tiêu đề xuất để đo: tải đầu gọn, thao tác phản hồi ngay, hoạt ảnh ổn định trên thiết bị mục tiêu; chưa có số FPS/MB nào được xác nhận.

### Cleanup

Dừng server tạm sau phiên kiểm tra, đóng helper không còn dùng, giữ asset người dùng gốc và không đưa công cụ tải tạm vào repo.

### Helpers

Ưu tiên công cụ browser sẵn có; chỉ thêm Playwright hoặc helper vào repo khi có journey thật cần tự động hóa. Canonical lint/test/build và CI GitHub sẽ được cấu hình cùng scaffold, kiểm tra guard chấp nhận ca hợp lệ và từ chối ca lỗi thật. Chưa có enforcement ứng dụng tại giai đoạn thiết kế.
