# Vòng sửa thiết kế Chiikawa — 22/10/2026

Base: `5397789486f0c1063adf22b70c0a5f051e7a9252`.

Phản hồi trực tiếp của người dùng là evidence quyết định. Ảnh render cũ chỉ chứng minh bố cục đã hiển thị, không chứng minh tạo hình giống Chiikawa.

| ID | Nguyên nhân | Evidence và phạm vi | Trạng thái | Điều kiện đóng |
| --- | --- | --- | --- | --- |
| ART-01 | Tự dựng mascot từ mô tả chung, chưa đối chiếu hình chính thức | Người dùng nhận xét ba nhân vật trong mock không giống Chiikawa; `docs/mockups/index.html` bản base | Open | Đối chiếu reference chính thức đã xem, sửa shape/markings/biểu cảm, trình người dùng duyệt; không tự gọi là giống hoàn toàn |
| ART-02 | Đạo cụ và môi trường là space pastel chung, chưa thống nhất nét vẽ của thế giới | Phản hồi người dùng yêu cầu objects cũng giống thế giới Chiikawa | Open | Art bible có nguồn, mock meadow/props dùng cùng nét và hệ màu, user thấy hợp thế giới |
| NARR-01 | Bốn concept chưa có một hành trình theo tính cách nhân vật | Người dùng chốt hành tinh → zoom vào thế giới của Ngọt → tìm bánh → picnic | Open | Storyboard cho thấy camera, hành động của Ngọt, phản ứng riêng của từng bạn và kết thúc sinh nhật |

## Gói công việc

1. Agent nghiên cứu canon: tính cách, cách giao tiếp, đời sống và nhịp kể; phân biệt nguồn chính thức với câu chuyện mới do dự án viết.
2. Agent nghiên cứu visual: xem hình chính thức, chỉ ra sai khác của mock cũ, xác định bộ reference và quy tắc nét/đạo cụ.
3. Worker thiết kế: dựng lại bảng duyệt từ hai báo cáo, ưu tiên cảnh chơi và storyboard, không dùng bố cục landing page thay sân chơi.
4. Manager: tích hợp, xem render, cập nhật cấu trúc mã và Git; giữ độ giống ở trạng thái chờ người dùng đánh giá.

## Ràng buộc kiểm chứng

- Lưu URL gốc và loại nguồn cho hình tham chiếu; không đánh đồng hình ref với sprite animation đã hoàn thiện.
- Không nhận một bộ sprite khi các nhân vật bị kéo sai tỉ lệ, mất vệt màu đặc trưng hoặc dùng cùng một khuôn mặt.
- Không nhận scene khi từng đạo cụ theo một phong cách nét/shading khác nhau.
- Không nhận storyboard chỉ có lời kể mà không chỉ ra người dùng sẽ chạm/kéo gì.
- Mock phải hiển thị rõ đây là câu chuyện sinh nhật do dự án sáng tác, chưa phải tập truyện chính thức hoặc game đã chạy.
- Độ giống và tính cách là đánh giá cần nguồn và người duyệt; một script đếm asset không thể chứng minh các tiêu chí này.
