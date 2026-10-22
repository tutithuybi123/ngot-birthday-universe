# Storyboard: Một buổi picnic ở hành tinh Ngọt

Mở `index.html` hoặc server preview sẵn có tại `http://127.0.0.1:4173/mockups/`. Không cần JavaScript hay package. Đây là bảng duyệt tĩnh thay bộ bốn concept cũ.

## Năm khung

1. Hành tinh: thấy cùng căn nhà mái hồng, đường mòn và bãi picnic từ quỹ đạo.
2. Dấu bánh: hạ camera xuống bãi cỏ, Chiikawa phát hiện dấu vết; Hachiware động viên.
3. Cầu lá: ba bạn cùng vượt rãnh rất nông, có lá và đích đặt.
4. Tìm bánh: Usagi tới trước, khăn giỏ được nhấc lên, lộ bánh kem dâu.
5. Picnic: về đúng bãi cỏ, khăn gingham đã trải và bánh ở giữa các bạn.

Ba thao tác nhiệm vụ dự kiến: chạm vụn bánh, đặt lá, mở khăn. Link điều hướng giữa năm cảnh hoạt động; thao tác trò chơi và camera chưa hoạt động. Luôn có phương án vào thẳng picnic trong thiết kế.

## Hình ảnh và nguồn

Ảnh PNG trong `assets/` là reference chính thức, giữ nguyên pixel. Nested SVG viewport chỉ hiển thị vùng nhân vật và ẩn nhãn tên: Chiikawa 247×273 trong ảnh 247×357; Hachiware 247×277 trong ảnh 247×366; Usagi 247×357 trong ảnh 247×432. Cùng chiều rộng hiển thị, không kéo giãn khuôn mặt. Các ảnh và hash do Manager cung cấp ở `assets/sources.json`.

- [Trang nhân vật anime chính thức](https://www.anime-chiikawa.jp/chara.html)
- [Tính cách nhân vật chính thức](https://www.chiikawaofficial.com/characters)
- [Báo cáo art](../research/CHIIKAWA-ART.md)
- [Báo cáo canon](../research/CHIIKAWA-CANON.md)

© Nagano / Chiikawa production committee. Các still phục vụ đối chiếu tạo hình trong reference comp; đây chưa phải license hay sprite animation hoàn chỉnh. Không AI background. Đạo cụ, cây cỏ, căn nhà và hành tinh là vector/code tự dựng cho câu chuyện sinh nhật mới, không tuyên bố là địa điểm canon.

## Hiển thị và giới hạn

Khung cảnh chuẩn 844×390, co theo chiều rộng. Trang review đọc được khi điện thoại dọc. Bản chính dự kiến chơi ngang với lời mời xoay; PC dùng cửa sổ bình thường. Chưa có Three.js, camera zoom, drag/tap gameplay, pose mới, âm thanh hoặc thư cá nhân. Các pose đứng chỉ đại diện vị trí; biểu cảm và động tác nhân vật còn cần thiết kế.

Chưa chạy browser hoặc kiểm tra iPhone trong gói công việc này. Manager thực hiện duyệt render và hành trình preview.
