# Chiikawa: visual reference và hướng sửa

Ngày kiểm tra: 22/10/2026. Agent visual đã xem PNG nhân vật chính thức và ảnh mock cũ; Manager kiểm tra thêm metadata PNG. Nhận xét tạo hình được tách khỏi đề xuất triển khai.

## Nguồn đã xem

- [Trang nhân vật anime chính thức](https://www.anime-chiikawa.jp/chara.html), [trang anime](https://www.anime-chiikawa.jp/).
- [Chiikawa PNG](https://www.anime-chiikawa.jp/images/img_chara_01.png), [Hachiware PNG](https://www.anime-chiikawa.jp/images/img_chara_02.png), [Usagi PNG](https://www.anime-chiikawa.jp/images/img_chara_03.png).
- [Trang nhân vật tiếng Anh chính thức](https://www.chiikawaofficial.com/characters). Agent đã xem các profile image tương ứng; không dùng ảnh tìm ngẫu nhiên làm chuẩn.

## ART-01: sai khác với bộ mock cũ

| Nhân vật | Mock cũ | Reference chính thức đã xem |
| --- | --- | --- |
| Chiikawa | Đầu/thân tách, tai cao gập, mắt chấm và má không có nét | Silhouette tròn liền mạch, chân tay ngắn, tai tròn nhỏ; mắt có highlight, lông mày, miệng nhỏ và má hồng có vạch |
| Hachiware | Mũ xanh chung và tai tam giác dài | Mảng xanh phân đôi đặc trưng trên đầu và mặt trắng; đầu/thân tròn gọn; pose tiếng Anh có đuôi xanh nhỏ, pose mặt trước anime không lộ đuôi |
| Usagi | Thỏ vàng chung, tai thuôn và mặt đơn giản | Cặp tai dựng với lòng tai hồng; thân màu kem vàng nhạt, tay chân ngắn, lông mày và miệng biểu cảm riêng |

Không dùng một khuôn mặt chung cho cả ba. Không kéo giãn chiều ngang hoặc dọc của ảnh. Chưa có reference pose 3/4 được xác minh trong lượt nghiên cứu này.

## Metadata được Manager kiểm tra trực tiếp

PNG anime có palette transparency (tRNS); chuyển đọc RGBA cho alpha từ 0 đến 255. Màu xám trong trình xem không chứng minh ảnh có nền xám. Nhân vật và nhãn tên nằm ở hai vùng riêng:

| Asset | Kích thước gốc | Vùng nhân vật theo các hàng có alpha | Vùng trống kế tiếp | Nhãn tên |
| --- | --- | --- | --- | --- |
| img_chara_01.png | 247×357 | y 0–272 | 273–310 | 311–356 |
| img_chara_02.png | 247×366 | y 1–276 | 277–319 | 320–365 |
| img_chara_03.png | 247×432 | y 1–356 | 357–385 | 386–431 |

Đây là đo dữ liệu alpha, không phải phép đo tỉ lệ giải phẫu. Mock mới có thể giữ nguyên file gốc và dùng khung SVG viewport để hiển thị vùng nhân vật, không sửa pixel hoặc vẽ lại mặt. File gốc và nguồn phải đi cùng artifact. Những ảnh này là reference đứng yên, chưa phải sprite sheet/pose animation hoàn thiện.

## ART-02: hệ nét của thế giới

Quan sát: nhân vật có contour mềm, nét tối ấm, mảng màu phẳng, chi tiết ít và biểu cảm rõ. Đạo cụ mock cũ dùng hình học bóng/gradient chung nên chưa cùng ngôn ngữ.

Đề xuất cho cảnh tự sáng tác: cỏ thành cụm nhỏ, đường mòn bo mềm, nhà/giỏ/bánh/khăn dùng cùng nét viền ấm, góc tròn và bóng tiếp đất nhẹ. Bánh kem có lớp cream mềm, dâu và nến; không dùng metallic/glass/bloom hoặc các hộp quà sắc cạnh làm motif chính. Không tuyên bố một căn nhà hay món ăn cụ thể là canon nếu chưa có nguồn.

## Chiến lược bản duyệt

- Hình nhân vật chính thức được dùng làm chuẩn và reference comp để loại sai lệch silhouette của bộ SVG cũ.
- Cảnh/đạo cụ do code dựng, không dùng ảnh AI làm nền; không ghép cả panel truyện thành sân chơi.
- Bản chính: sprite 2D giữ nét trong world Three.js có chiều sâu vừa phải; camera và vật thể có animation. Pose, bước đi, biểu cảm và thông tin nguồn cho asset cuối cần duyệt riêng.
- So sánh đủ ba nhân vật ở cỡ hiển thị thật, cùng tỉ lệ tự nhiên; người dùng quyết định độ giống. Manager không tự đóng ART-01 bằng một script hoặc lời khẳng định.

## Giới hạn

Đã đọc nguồn và xem reference tĩnh; chưa chứng minh chuyển động, iPhone, vật liệu Three.js hoặc kết quả triển khai. Tính cách lấy từ báo cáo CANON bên cạnh; cảnh hành tinh/tìm bánh/picnic là câu chuyện mới của Ngọt.
