# Bản thiết kế để duyệt — 22/10/2026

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
