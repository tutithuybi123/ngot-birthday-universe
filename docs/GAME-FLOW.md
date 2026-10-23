# Luồng chơi hiện tại

Revision ngày 23/10/2026 theo [kế hoạch sông và đồng cỏ](superpowers/plans/2026-10-23-river-meadow.md). Đây là mô tả implementation và tiêu chí cần kiểm chứng; kết quả chạy thực tế tách riêng ở [VERIFICATION.md](VERIFICATION.md).

`orbit → forest → trail → waterfall → meadow → cottage → dig → picnic → freeplay`

## Cổng tiến trình

| Cảnh | Hành động và kết quả |
| --- | --- |
| `orbit` | Chạm cầu hoặc **Ghé thăm** tạo token enter; hoàn tất mới mở thoại rừng. Cầu không chứa địa điểm hay phần thưởng của tuyến sau |
| `forest` | Đọc lời mời, xác nhận rồi travel tới trail |
| `trail` | Đọc dấu vụn/quả sồi, xác nhận rồi travel tới waterfall |
| `waterfall` | Lá shore → selected; đặt lá tạo token placeLeaf, vẫn selected đến completion. Chỉ khi placed mới được cross. Qua xong commit crossed rồi travel tới meadow |
| `meadow` | Đồng cỏ không thấy nhà; đọc thoại, **Đi tiếp tới nhà** mới travel tới cottage |
| `cottage` | Đọc giấy/xẻng/gò đất trước sân; **Đào cùng nhau** đổi sang dig và khởi động đào tại chỗ, không travel |
| `dig` | Token dig hoặc **Bỏ qua** đưa đến reveal. Sau thoại reveal, **Trải khăn picnic** khởi động preparePicnic cùng sân |
| `picnic` | Completion chuẩn bị commit picnicPrepared=true rồi mới mở thoại chúc. **Thổi nến** tạo celebrate; hoàn tất vẫn chờ **Ở lại chơi**, vào freeplay trực tiếp |
| `freeplay` | Đồ chơi phát phản ứng hình/câu ngắn, không đổi scene hoặc semantic progress. Replay từ forest hoặc orbit là lựa chọn riêng |

Thác bên phải, nước chảy về trái phía trước; cầu lá bắc qua suối nông. Nhà, đào, trải khăn và freeplay dùng cùng bãi cỏ mở với vị trí đạo cụ nhất quán. Bánh chưa hiện trước khi hộp kín được đào, phủi và mở. Nhãn góc trái trên đã bỏ để giữ bất ngờ.

## Input và thoại

Một câu hiện nguyên dòng. **Tiếp** tiến một dòng; **Xem nhanh** chỉ bỏ phần thoại hiện tại tới hành động chờ. Không có hàng đợi tap; animation/travel chặn hành động tiếp và token cũ/lặp không được commit. Chọn lá rồi đặt lá bằng nút hoặc raycast là đường chơi hỗ trợ; không yêu cầu kéo chính xác. Enter/Space gọi hành động chính khi focus ngoài control, Esc mở menu và Tab tới control DOM.

Caption do world gửi theo token animation. Phản ứng freeplay từ canvas và nút DOM dùng cùng callback; shell chỉ nhận lúc loaded, không pause và ở freeplay. Callback của world bị thay thế không được cập nhật UI/truyện. Âm bị hủy khi pause/mute hoặc thoại mới, không phát chồng sau decode chậm.

## Pause và checkpoint

Menu, thư, portrait, hidden tab và context loss có lý do pause độc lập; bỏ một lý do không tự xóa lý do khác. Tiếp tục cần thao tác rõ, không phát lại input đã chạm. Pause trong phiên giữ elapsed của renderer; reload chỉ giữ mốc semantic, không frame.

- Storage key vẫn `ngot-birthday-v1`, nhưng envelope hiện là **version 2**. Bản v1 bị từ chối để reset an toàn về orbit; không migration tiến trình v1 sang tuyến mới.
- Checkpoint kiểm tra scene/phase và tổ hợp leaf, cake, picnicPrepared, candle; dữ liệu sai hoặc storage bị chặn không được làm crash đường chơi/đọc thư.
- Reload giữa placement về selected/ready để đặt lại. Cầu/qua suối đã commit giữ nguyên.
- Acceptance STATE-03 giữ dig là giao dịch atomic: chưa commit reveal thì reload về dig/ready, chạm **Đào cùng nhau** để đào lại bằng token mới. Không lưu riêng các đoạn đào/phủi/mở. Reveal và dòng thoại đã commit được giữ.
- Reload giữa chuẩn bị picnic về picnic/ready với picnicPrepared=false; **Trải khăn picnic** phát lại chuẩn bị, không được nhảy thẳng tới nến.
- Lựa chọn âm/chuyển động được lưu trong checkpoint hợp lệ. Replay trong phiên giữ lựa chọn đó.

## Freeplay và thư

Sao giấy thành bánh kỷ niệm; lá nhỏ nâng lời chúc; hộp có lời cảm ơn; từng bạn có phản ứng riêng. Có thể lặp/reset phản ứng. Lá cầu ở thác không biến thành lá đồ chơi. Thư có trong menu, portrait, loading, fallback và pause.

Điện thoại dọc hiện lời mời xoay và giữ tiến trình; không khóa hướng bằng quyền hệ thống. Âm mặc định OFF, bật sau gesture; không microphone. Chi tiết clip và fallback ở [AUDIO-SOURCES.md](AUDIO-SOURCES.md). Real iPhone, chất lượng chuyển động và deployment cần evidence riêng.
