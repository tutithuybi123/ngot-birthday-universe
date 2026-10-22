# Vòng sửa thiết kế Chiikawa — 22/10/2026

Base: `5397789486f0c1063adf22b70c0a5f051e7a9252`.

Phản hồi trực tiếp của người dùng là evidence quyết định. Ảnh render cũ chỉ chứng minh bố cục đã hiển thị, không chứng minh tạo hình giống Chiikawa.

| ID | Nguyên nhân | Evidence và phạm vi | Trạng thái | Điều kiện đóng |
| --- | --- | --- | --- | --- |
| ART-01 | Tự dựng mascot từ mô tả chung, chưa đối chiếu hình chính thức | Người dùng ban đầu phản hồi chưa giống; sau bản sửa xác nhận “mấy nhân vật thì ok r” ngày 22/10/2026 | Resolved for current still art | Giữ tạo hình hiện tại; pose chuyển động mới cần đối chiếu riêng, không coi still art là sprite animation hoàn thiện |
| ART-02 | Đạo cụ và môi trường là space pastel chung, chưa thống nhất nét vẽ của thế giới | Phản hồi người dùng yêu cầu objects cũng giống thế giới Chiikawa | Open | Art bible có nguồn, mock meadow/props dùng cùng nét và hệ màu, user thấy hợp thế giới |
| NARR-01 | Bốn concept chưa có một hành trình theo tính cách nhân vật | Phản hồi mới thay năm khung tĩnh bằng game nhiều cảnh: rừng → thác/lá → nhà/dấu bánh → đào bánh → sinh nhật | Open, revised acceptance | Kịch bản có thoại trực tiếp với Ngọt, thao tác chạm đi tiếp, chuyển cảnh và cutscene; người dùng duyệt truyện mới |
| ORBIT-01 | Hành tinh dạng mô hình trưng bày lộ hết cảnh, thiếu cảm giác địa cầu quay | Người dùng yêu cầu chỉ thấy hành tinh Chiikawa từ bên ngoài, không lộ bất ngờ | Open | Quả cầu quay có chiều sâu và che khuất phía sau; không thấy nhà, tuyến nhiệm vụ hoặc bánh từ quỹ đạo; runtime cần kiểm chứng bằng chuyển động |

## Điều chỉnh thành game theo cốt truyện

Người dùng đã chốt tạo hình ba nhân vật. Bản HTML năm khung ở `mockups/` là evidence vòng trước; không đại diện cho hướng game mới. [Kịch bản](STORYBOARD.md) và [luồng chơi](GAME-FLOW.md) là bản đề xuất mới để duyệt trước khi dựng bản chạy. Manager điều phối hai scope riêng: viết truyện và thiết kế tương tác/chuyển cảnh. Mục tiêu kiểm tra hiện tại là tính đầy đủ, nhất quán của thiết kế; chưa có bằng chứng hành tinh quay, cutscene hoặc game hoạt động.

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
