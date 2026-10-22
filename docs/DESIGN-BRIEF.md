# Hành tinh Ngọt — bản sửa để duyệt

## Hướng hiện tại theo phản hồi ngày 22/10/2026

Người dùng phản hồi rằng các nhân vật mock đầu chưa giống Chiikawa và muốn cả thế giới/đạo cụ thống nhất nét vẽ. Bốn phương án A/B/C/D bên dưới chỉ còn là lịch sử đề xuất, không phải vòng chọn hiện tại.

Người dùng đã chấp nhận ba nhân vật, nhưng yêu cầu thay cốt truyện và cách chơi. Hướng hiện tại là **game phiêu lưu chạm để đi tiếp**: hành tinh cầu quay không lộ địa điểm → rừng → lối mòn → thác/cầu lá → ngôi nhà và dấu lạ → cutscene đào hộp bánh → sinh nhật → chơi tự do. Xem [kịch bản tám cảnh](STORYBOARD.md) và [luồng chơi](GAME-FLOW.md).

### Tiêu chí sửa

- Nhân vật dùng reference chính thức để giữ silhouette, mặt và mảng màu; không dùng mascot chung đổi màu.
- Cảnh chơi chiếm khung; không dùng bố cục chữ lớn bên trái/vật thể bên phải thay cho sân chơi.
- Cỏ, nhà, đường, lá, hộp và bánh cùng nét viền mềm, màu ít bóng; các cảnh là nhiều góc trong một thế giới, nhưng không trưng bày lên mặt cầu.
- Ba nhân vật có hành động khác nhau theo nghiên cứu: Chiikawa thận trọng, Hachiware động viên, Usagi khám phá trước.
- Hành tinh phải đọc thành khối cầu quay: trục nghiêng, mặt đất/mây lệch tốc độ, mép sáng và che khuất phía sau. Không có mô hình nhà, thác, đường đi hoặc bánh ở bất kỳ mặt nào.
- Ngọt là người bạn thứ tư qua góc nhìn camera. Các bạn gọi tên và đợi Ngọt chạm để đi tiếp; cả nhóm hiện diện xuyên suốt chuyến đi.
- Tám scene có thoại ngắn, hiệu ứng chuyển cảnh và cutscene liên tục sau một lần xác nhận. Luôn có đường đọc lời nhắn trực tiếp; chạm thay kéo làm được mọi nhiệm vụ.

### Tài liệu và cách dựng

[Nghiên cứu tính cách](research/CHIIKAWA-CANON.md) và [nghiên cứu visual](research/CHIIKAWA-ART.md) tách nguồn canon khỏi câu chuyện mới. Bản duyệt giữ nguyên still reference nhân vật chính thức, nguồn/SHA-256 ở [manifest](mockups/assets/sources.json); khung SVG chỉ hiển thị vùng nhân vật. Chưa có sprite sheet hay pose animation hoàn thiện.

Vite + TypeScript + Three.js giữ nguyên: sprite 2D cho nhân vật; code dựng không gian, camera và đạo cụ. Không dùng ảnh AI làm nền hoặc biến nhân vật thành thú bông 3D. Điện thoại ngang, PC bình thường; không phụ thuộc khóa hướng.

### Trạng thái

Trình tự rừng → thác → nhà → đào bánh do người dùng yêu cầu; kịch bản chi tiết và diễn hoạt đang được đề xuất. [Revision tracker](REVISION-TRACKER.md) đóng ART-01 cho still art, giữ ART-02/NARR-01 và ORBIT-01 để duyệt/kiểm chứng đúng phạm vi. HTML năm khung là vòng trước, chưa sửa thành game mới. Mục tiêu giao ngày 24/10 giữ nguyên; ưu tiên hoàn tất tuyến truyện và input trước hiệu ứng phụ, kiểm tra iPhone và Netlify khi có bản chạy. Chưa có tác vụ tự chạy theo lịch.

---

## Lịch sử đề xuất đầu — đã được thay thế

## Đích đến

Ngọt mở link trên iPhone, xoay ngang, chạm để vào một vũ trụ Chiikawa nhỏ. Trong vài giây đầu phải thấy một vật thể có thể nghịch. Một hành động ngắn dẫn đến lời chúc sinh nhật, sau đó vẫn chơi tiếp và xem lại lời chúc được.

Đây là đề xuất thiết kế, chưa phải concept được duyệt. Các nút và vật thể trong mock là minh họa vị trí; chưa chứng minh tương tác Three.js.

## Tiêu chí duyệt mock

- Bốn bố cục khác nhau rõ ràng, cùng chủ đề dễ thương và nickname Ngọt.
- Mỗi hướng có một vật thể trung tâm, một hành động chơi chính và một khoảnh khắc mở lời chúc.
- Khung chơi ngang cho điện thoại; màn dọc mời xoay máy. PC dùng cửa sổ bình thường.
- Không dùng ảnh AI làm nền; sprite nhân vật cần duyệt nét và độ giống trước khi đưa vào bản chính.
- Có thể hoàn thành một concept đã chọn trong thời gian còn lại đến 24/10.

## Bốn phương án

| Hướng | Vật thể và không gian | Ngọt nghịch gì | Khoảnh khắc sinh nhật | Đánh đổi |
| --- | --- | --- | --- | --- |
| A — Picnic trên trăng | Bánh kem trên đảo trăng; ba bạn Chiikawa quây quanh | Chạm bạn nhỏ, nhặt sao, chạm nến để ước | Nến tắt, sao bay lên và mở thư | Dễ làm trọn, rõ sinh nhật; sandbox nhỏ hơn C |
| B — Chuyến tàu sao | Tàu nhỏ chạy dọc đường ray xuyên các hành tinh | Chạm ga để tàu đến, nhặt quà ở mỗi điểm | Ga cuối mở một hành tinh bánh kem | Có câu chuyện; camera và chuyển ga cần nhiều thời gian hơn |
| C — Hành tinh bỏ túi | Một hành tinh đồ chơi, nhà nhỏ và đồ vật Chiikawa | Kéo xoay hành tinh, chạm đồ vật để bật phản ứng | Nhặt đủ sao thì hộp quà bật mở | Cảm giác sandbox mạnh; phải xử lý kéo và chạm nhất quán |
| D — Bưu điện giữa sao | Hộp thư, phong bì và các vệ tinh nhỏ | Chạm chọn thư, xem từng mẩu nhắn | Thư cuối là lời chúc chính và pháo giấy | Nhiều chất riêng; cần lời nhắn cá nhân để có sức nặng |

Đề xuất của Manager: **cách chơi của C + bánh kem/điều ước của A** để giữ cảm giác sandbox và khoảnh khắc sinh nhật. Nếu phải giảm phạm vi, A là phương án dự phòng dễ làm trọn hơn. Giới hạn một không gian, ba nhân vật, ba tương tác chính và một lời chúc sẽ phù hợp hạn chót hơn một thế giới nhiều màn. Đây là đề xuất, chưa được người dùng chọn.

## Luồng đề xuất cho bản chính

1. Màn dọc điện thoại: tranh nhỏ và dòng “Ngọt ơi, xoay ngang để ghé vũ trụ này nhé”.
2. Màn ngang/PC: cảnh hiện sẵn; nút “Vào chơi” kích hoạt âm thanh nếu có nhạc.
3. Chơi tự do: chạm nhân vật; nghịch vật thể; chuẩn bị điều ước. Có nút mở lời chúc trực tiếp để không bị kẹt sau trò chơi.
4. Lời chúc: nội dung Việt ngữ thật do người tặng duyệt, có đóng và mở lại.
5. Quay lại cảnh; có thể chơi lại. Không cần đăng nhập hoặc lưu dữ liệu trên máy chủ.

Không yêu cầu micro để thổi nến. Dùng chạm hoặc nhấn giữ để tránh xin quyền và phụ thuộc tiếng ồn.

## Mốc thực hiện đề xuất

| Ngày | Kết quả cần có |
| --- | --- |
| 22/10 | Duyệt mock, chốt một scene và tương tác; GitHub private có bản thiết kế |
| 23/10 | Bản chơi được: Three.js, thao tác chạm, lời chúc, rotate gate; đưa bản thử lên Netlify |
| 24/10 | Thử trên iPhone thật, sửa lỗi Safari/Chrome, kiểm tra âm thanh/rotate/load lại; chốt URL |

Đây là kế hoạch công việc khi tiếp tục triển khai; chưa có tác vụ tự chạy theo lịch. Nếu duyệt trễ, ưu tiên hoàn thiện một scene và giảm số đồ vật phụ.

## Cần duyệt tiếp

Chọn A/B/C/D hoặc ghép phần thích từ hai hướng; sau đó duyệt tạo hình nhân vật. Lời chúc, chữ ký và nhạc có thể bổ sung sau khi scene đã được chốt. Không cần chọn lại stack hoặc quy trình.
