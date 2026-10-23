# Luồng chơi

Revision 23/10 theo [kế hoạch tương tác](superpowers/plans/2026-10-23-tactile-story.md). Kết quả chạy tách riêng ở [VERIFICATION.md](VERIFICATION.md).

`orbit → forest → trail → waterfall → meadow → cottage → dig → picnic → freeplay`

## Chạm và hành động

| Cảnh | Cách chơi |
| --- | --- |
| Hành tinh | Chạm vùng truyện để vào rừng. Hành tinh không lộ phần thưởng hay địa điểm sau |
| Rừng, lối mòn | Chạm để đọc từng câu rồi cùng đi tiếp |
| Thác | Sau thoại, chạm lá bên bờ để chọn, chạm lại để đặt. Đợi lá nằm vững, chạm lá cầu để qua suối |
| Đồng đồi | Đọc thoại, chạm đi tiếp theo đường uốn tới nhà. Nhà chưa hiện trong cảnh này |
| Sân nhà | Đọc dấu gợi ý rồi chạm xẻng/gò đất để đào tại chỗ |
| Đào bánh | Xem đào, phủi và mở hộp. Bánh xuất hiện trước khi có khăn gấp. Đọc thoại, chạm khăn để trải và đặt bánh |
| Picnic | Đọc lời chúc, chạm bánh/nến để ước và ăn mừng. Sau lễ chạm để ở lại chơi |
| Chơi tự do | Chạm nhân vật, sao và lá để chơi. Gợi ý trong hộp còn gì → chạm hộp mở thư → chạm phong thư để đọc |

Chạm nền chỉ tiến lời thoại và những đoạn đi tiếp; không chọn/đặt lá, đào, trải khăn, thổi nến hoặc tìm thư thay người chơi. Chạm đã xử lý bởi đạo cụ không đồng thời chạy thoại. Kéo tay, chạm đúp sát nhau, input lúc animation hoặc pause không được xếp hàng.

World gửi caption theo token animation. Completion sai token, callback world đã thay thế và hành động sai giai đoạn không đổi tiến trình. Cảnh sân nhà, đào, picnic và freeplay dùng cùng địa điểm; không wipe lá hay cho nhóm rời sân giữa các thao tác.

## Âm thanh

Mặc định bật, full motion. WebAudio mở sau gesture; giọng nhân vật ngắn tách khỏi nhạc. `src/content.ts` có `musicUrl`, để null khi người dùng còn chọn bài. Sau khi nhận file, đặt file nguyên bản vào `public/assets/audio/` và điền đường dẫn `/assets/audio/...`; không có request tới file giả khi null. Nhạc được chuẩn bị sau gesture, chỉ bắt đầu khi bánh xuất hiện. Đổi thoại không khởi động lại nhạc; pause tiếp tục giữ vị trí. Quay lại hành tinh dừng nhạc.

Usagi/Hachiware có năm clip người dùng gửi; Chiikawa là âm tổng hợp. Nguồn và checksum ở [AUDIO-SOURCES.md](AUDIO-SOURCES.md). Chưa có bài nhạc người dùng chọn trong repo.

## Pause, bàn phím và lưu

Menu chỉ có Tiếp tục và Quay lại từ hành tinh. Màn tiếp tục chỉ có Tiếp tục. Menu/thư, tab ẩn, portrait và mất context có lý do pause riêng; gỡ một lý do không gỡ lý do khác. Điện thoại dọc mời xoay ngang; PC dùng cửa sổ thường.

Enter/Space hỗ trợ thao tác hiện tại khi focus ngoài control; Tab tới control cho bàn phím và Escape mở menu. Các control nhiệm vụ cho bàn phím không phải nút xanh luôn hiện trong game. Bàn phím không bỏ qua các cổng nhiệm vụ của reducer.

Storage key `ngot-birthday-v1`, envelope v2. V1 bị từ chối; save v2 trước khi có thư được bổ sung trạng thái thư hidden. Dữ liệu mâu thuẫn bị loại. Reload giữa đặt lá về selected; giữa đào về dig/ready; giữa trải khăn về picnic/ready chưa chuẩn bị; giữa mở hộp về hidden để mở lại. Các mốc hoàn tất giữ nguyên; thư đã tìm được vẫn xuất hiện. Không tự mở dialog thư lúc restore. Nội dung thư sửa tại `src/content.ts`.
