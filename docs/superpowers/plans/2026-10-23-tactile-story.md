# Tương tác trong chuyến đi của Ngọt

## Yêu cầu đã chốt

Ngày 23/10, người dùng yêu cầu Manager giao subagent thiết kế và sửa các vấn đề trong ba ảnh phản hồi. Giữ Vite, TypeScript thuần, Three.js, tạo hình hiện tại, tuyến chín cảnh, mặc định âm thanh và chuyển động đầy đủ. Menu chỉ có Tiếp tục và Quay lại từ hành tinh.

- Chạm bất kỳ vùng truyện để đọc tiếp và đi tiếp; bỏ nút xanh và câu “Một lần chạm, một câu chuyện nhỏ”.
- Nhiệm vụ cần chạm đúng đồ vật: lá, gò đất/xẻng, khăn gấp, bánh/nến. Chạm nền không hoàn thành nhiệm vụ.
- Qua suối ra đồng đồi có con đường uốn, chưa thấy nhà. Ba bạn đi có thứ tự và nhịp riêng.
- Đào bánh trước; bánh lộ rồi mới có khăn gấp để trải. Giữ cùng sân nhà, không thêm chuyển cảnh lá.
- Sinh nhật ấm áp trước rồi ăn mừng vui với Usagi, sao và pháo giấy. Người dùng tự chọn nhạc; nhạc bắt đầu khi bánh xuất hiện. Không giả rằng đã có file nhạc.
- Sao giấy và đồ tương tác phải nhìn thấy, chạm được, có kết quả rõ. Thoại dài không đè tên người nói.
- Hachiware gợi ý trong hộp còn gì; chạm hộp mở ra phong thư, chạm thư mới đọc. Nội dung thư hiện tại để người dùng tự sửa.

## Phạm vi và chủ sở hữu

| Gói | Chủ sở hữu | Tệp |
| --- | --- | --- |
| Shell, trạng thái truyện, lưu tiến trình, audio | tactile_shell | app, styles, story, platform/audio và tests tương ứng |
| Cảnh đồi, diễn xuất, đạo cụ và raycast | tactile_world | world và world/choreography tests |
| Hợp đồng chung, cấu hình nội dung, ghép và kiểm chứng | Manager | contracts, content, docs, artifact và Git |

State sở hữu tiến trình ở reducer. `letter` có hidden/revealed/read; `openTin` là animation có token. Các action nhiệm vụ riêng không được thay bằng primary. World phát cue nhạc ở frame bánh đầu tiên; audio nhạc sống độc lập với audio thoại. World đánh dấu pointerup đã xử lý; shell không tiến thêm từ cùng lần chạm.

## Kiểm chứng có thể bác bỏ kết quả

1. Reducer từ chối chạm nền để vượt lá/đào/trải khăn/nến/thư; chấp nhận đúng thứ tự action. Token cũ, pause và checkpoint không vượt bước.
2. Shell bỏ nút next và hint thừa, thoại và người nói ở luồng bố cục riêng, control menu không làm tiến truyện.
3. Chơi toàn tuyến bằng tap nền và raycast thật. Chạm nền ở mỗi nhiệm vụ không thay đổi tiến trình. Chạm đồ mới chạy hành động tương ứng.
4. Xem đường đồi và frame di chuyển; kiểm tra sao, khăn, hộp và thư không bị che tại 844×390, 667×375; portrait có gate và trở lại đúng chỗ; desktop bình thường.
5. Thử menu/pause giữa hành động, mở/đóng thư, reload sau thư. Check nhạc bằng lifecycle tests; file nhạc thật và iPhone thật là mục còn chờ nếu chưa được cung cấp/thiết bị chưa có.
6. Canonical CI, independent review đăng ký theo revision, Git push được phép và ZIP build hiện tại có so sánh bytes.

## Chạy và dọn

Kiểm tra cổng trước khi chạy. Preview tạm dùng 4173; không dừng server của người dùng. Chỉ dùng control công khai để chơi, không sửa checkpoint bằng script. Lưu ảnh mới ở `artifacts/local/browser/tactile-story/`. Kết thúc bỏ viewport override và dừng preview đã tạo.

Giữ lịch sử review hiện có. Lượt này tăng trần từ 6 lên 9 review và 4 lên 6 push bằng revise-budget có lý do; dừng khi đạt acceptance hoặc hết vòng.
