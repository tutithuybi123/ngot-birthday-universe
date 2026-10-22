# Vũ trụ sinh nhật của Ngọt

Một quà sinh nhật tương tác nhỏ theo chủ đề Chiikawa ngoài vũ trụ. Stack đã duyệt: Vite + TypeScript thuần + Three.js. Điện thoại chơi ngang; PC dùng cửa sổ trình duyệt bình thường. Mục tiêu hoàn thành chậm nhất 24/10/2026.

## Hiện trạng

Giai đoạn thiết kế game theo cốt truyện: người dùng đã chấp nhận tạo hình ba nhân vật. Hướng mới là hành tinh cầu quay giấu toàn bộ bất ngờ → rừng → lối mòn → thác/cầu lá → nhà → cutscene đào hộp bánh → picnic → chơi tự do. Hai agent thiết kế riêng kịch bản và luồng chơi; Manager tích hợp để người tạo quà duyệt. Chưa có ứng dụng Three.js hoặc bản Netlify được triển khai.

## Tài liệu

- [Mock năm khung của vòng trước](docs/mockups/index.html)
- [Brief và lựa chọn concept](docs/DESIGN-BRIEF.md)
- [Cấu trúc mã đề xuất](docs/ARCHITECTURE.md)
- [Nghiên cứu tài liệu chính thức](docs/TECHNICAL-RESEARCH.md)
- [Kế hoạch kiểm chứng](docs/VERIFICATION.md)
- [Thông tin sản phẩm đã chốt](PRODUCT.md)
- [Câu chuyện và hành động từng cảnh](docs/STORYBOARD.md)
- [Luồng chơi, camera và tương tác của game mới](docs/GAME-FLOW.md)
- [Nghiên cứu tính cách](docs/research/CHIIKAWA-CANON.md)
- [Nghiên cứu tạo hình](docs/research/CHIIKAWA-ART.md)
- [Theo dõi phản hồi cần duyệt](docs/REVISION-TRACKER.md)

[Ảnh bộ mock đầu đã bị phản hồi](docs/mockups/previews/desktop-board.png) · [Số đo layout cũ](docs/mockups/previews/layout-check.json)

[Ảnh storyboard sửa](docs/mockups/previews/revision-board.png) · [Số đo layout bản sửa](docs/mockups/previews/revision-layout.json)

Mở file `docs/mockups/index.html` bằng trình duyệt để xem mock lịch sử. Các ảnh và số đo ở trên chứng minh vòng mock trước hiển thị được; chúng không đại diện cho game tám cảnh mới hoặc chứng minh animation.

## Mốc tiếp theo

Duyệt kịch bản tám cảnh và luồng tương tác mới; sau đó lập kế hoạch triển khai và dựng một lát chơi từ rừng đến thác để kiểm tra nhân vật, thoại, chuyển cảnh và thao tác lá. Tạo hình hiện tại giữ nguyên. Lời chúc/chữ ký/nhạc chưa được cung cấp. Không tự coi ngày 24 là ngày sinh nhật.

## Bảo mật nội dung cá nhân

Repo GitHub mặc định private. Git không chứa khóa truy cập hoặc dữ liệu runtime của workflow. URL Netlify có chính sách truy cập riêng; private source không đồng nghĩa private website.
