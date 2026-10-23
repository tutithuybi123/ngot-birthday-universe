# Ngọt và chuyến đi tìm chiếc bánh

Ngày 23/10/2026: storyboard chín cảnh theo [revision sông và đồng cỏ](superpowers/plans/2026-10-23-river-meadow.md). Truyện và still nhân vật đã được duyệt trước đó; điều này không tự xác nhận animation hay render mới. Thời lượng đích 5–7 phút chưa được đo trên thiết bị.

Đây là truyện sinh nhật do dự án sáng tác, không phải tập Chiikawa chính thức. Tính cách tham chiếu từ [nghiên cứu canon](research/CHIIKAWA-CANON.md). Ngọt là người bạn thứ tư, không cần avatar; ba bạn trò chuyện trực tiếp với Ngọt.

## Chín cảnh hiện tại

| ID | Hình và diễn biến | Xác nhận của người chơi |
| --- | --- | --- |
| `orbit` | Cầu xanh có mây quay khác tốc độ; không địa danh, bánh hoặc tuyến nhiệm vụ trên mặt cầu | Chạm cầu hoặc **Ghé thăm**, vào cùng điểm trong rừng |
| `forest` | Gặp Chiikawa, Hachiware, Usagi dưới tán cây; chưa thấy đích | Đọc lời mời rồi **Đi cùng các bạn** |
| `trail` | Vụn nhỏ dẫn về tiếng nước; thoại mô tả quả sồi đang thấy, không kể cú lăn chưa diễn ra | Đọc thoại rồi theo dấu |
| `waterfall` | Thác bên phải cấp nước cho dòng suối uốn về trái phía trước; lá nằm trên bờ, cầu qua đoạn nông giữa hai điểm tựa | Chọn lá, đặt lá, chờ đặt xong rồi **Qua thôi**; từng bạn qua lần lượt |
| `meadow` | Ra khỏi rừng: trời rộng, mây lớn, đồi thấp, cây xa và đường uốn; chưa thấy nhà | Đọc phản ứng rồi **Đi tiếp tới nhà** |
| `cottage` | Nhà lớn hơn nhân vật, ở bãi cỏ mở; giấy vẽ khăn picnic, xẻng và gò đất trước sân | **Đào cùng nhau** bắt đầu đào ngay tại đó |
| `dig` | Cùng bãi sân: đào hộp kín, phủi sạch rồi mở; bánh chỉ lộ cuối nhịp. Thoại giải thích món quà và vụn bánh quy | **Bỏ qua** diễn hoạt tới reveal nếu muốn; đọc phản ứng rồi **Trải khăn picnic** |
| `picnic` | Ngay bãi sân ấy: trải khăn và đặt bánh bằng nhịp `preparePicnic`, sau đó mới mở lời chúc | Đọc lời chúc, **Thổi nến** bằng nút, rồi **Ở lại chơi** |
| `freeplay` | Giữ bữa picnic và nhóm bạn tại chỗ | Nghịch đồ chơi, đọc thư, chơi lại hoặc xem lại hành tinh |

`cottage → dig → picnic → freeplay` thay hành động trong một bãi cỏ. Không có nhịp rời sân, wipe lá hoặc dịch chuyển cả cảnh giữa các bước này. Không đặt tiêu đề cảnh/sinh nhật ở góc trái trên để tránh lộ bất ngờ.

## Đồ chơi sau đoạn kết

- Sao giấy ghép thành chiếc bánh kỷ niệm.
- Lá nhỏ nâng lên mang lời chúc; độc lập với lá cầu vẫn ở thác.
- Hộp mở để lộ lời cảm ơn.
- Chạm từng nhân vật có phản ứng riêng.

Nút DOM và vật thể trên canvas gọi cùng cơ chế phản ứng, gồm hình và câu ngắn; có thể chơi lại mà không đổi tiến trình truyện. Không có điểm số, game over hoặc nhiệm vụ mới bắt buộc.

## Nhịp và khả năng tiếp cận

Thoại hiện nguyên câu. Một cử chỉ chỉ tiến một bước; chuyển cảnh/animation khóa hành động kế tiếp. Giảm chuyển động giữ thứ tự và các điểm xác nhận. Thư có trong menu, portrait, loading, fallback và pause. Điện thoại chơi ngang, PC dùng cửa sổ thường.

Ảnh trước đã duyệt vẫn là still được transform; back view dựng bằng code, chưa có walk sheet vẽ riêng. Âm mặc định tắt; Usagi/Hachiware có clip nguồn cộng đồng và Chiikawa dùng fallback tổng hợp, xem [nguồn âm thanh](AUDIO-SOURCES.md). Lời thoại tiếng Việt vẫn hiển thị đầy đủ, clip chỉ là phản ứng ngắn.

Xem [luồng và checkpoint](GAME-FLOW.md), [bằng chứng và giới hạn](VERIFICATION.md). Không suy duyệt art, iPhone hoặc deployment từ storyboard.
