# Kiểm chứng và giới hạn

## Giai đoạn hiện tại: thiết kế

### Vòng sửa Chiikawa

Bộ duyệt hiện tại là storyboard năm cảnh với reference nhân vật chính thức. Ảnh bộ bốn concept bên dưới được giữ như evidence lịch sử của phản hồi chưa giống; không dùng làm evidence cho bản sửa.

- Manager đã xem đủ năm cảnh trên HTTP local; trang duyệt ở `http://127.0.0.1:4173/mockups/`. Server hiện chỉ phục vụ thư mục `docs`, không phục vụ repository metadata.
- Ảnh bản sửa: `docs/mockups/previews/revision-board.png`; số đo layout: `docs/mockups/previews/revision-layout.json`.
- Đã kiểm tra viewport desktop 1280×800, ngang 844×390 và dọc 390×844; đây là browser desktop đổi kích thước, không phải iPhone thật.
- Ba PNG reference có URL và SHA-256; giữ nguyên byte, khung SVG chỉ lấy vùng nhân vật. Bản đứng yên này chưa chứng minh biểu cảm, đi bộ hoặc động tác.
- Nghiên cứu chỉ bao gồm nguồn đã nêu trong hai báo cáo, không phải toàn bộ manga/anime.
- Chưa có Three.js, camera zoom thật, gameplay, audio hoặc deployment. Mục “Drive” bên dưới dành cho app sau này, chưa chạy.

Mock HTML là bố cục tĩnh để chọn phương án. Việc mở được mock và xem bố cục chỉ chứng minh artifact thiết kế render được trên trình duyệt đã dùng. Không chứng minh Three.js, raycast, âm thanh, iOS hoặc Netlify.

### Lịch sử kiểm tra bộ bốn concept đầu ngày 22/10/2026

- Mở mock qua HTTP local trong Codex in-app browser; xem đủ bốn bố cục.
- Đo viewport 1280×800, 844×390 và 390×844: đủ bốn scene, không có tràn ngang ở document. Đây là thay đổi viewport trình duyệt desktop, không phải thử trên iPhone.
- Không có tài nguyên bên ngoài trong mock; các liên kết điều hướng A/B/C/D là anchor nội bộ.
- Ảnh render: `docs/mockups/previews/desktop-board.png`; số đo: `docs/mockups/previews/layout-check.json`.
- Lúc kiểm tra bộ đầu, server chỉ phục vụ `docs/mockups` ở `127.0.0.1:4173`; sau đó đã được thay bằng server `docs` nêu ở vòng sửa. Có thể mở file HTML trực tiếp khi server đã dừng.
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
