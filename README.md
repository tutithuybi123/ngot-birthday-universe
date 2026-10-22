# Chuyến phiêu lưu sinh nhật của Ngọt

Game sinh nhật tám cảnh bằng Vite, TypeScript thuần và Three.js. Người dùng đã duyệt truyện và tạo hình still của ba nhân vật ngày 22/10/2026; implementation đã có và build local thành công. Mỹ thuật chuyển động, iPhone thật và Netlify chưa được xác nhận nghiệm thu.

Phản hồi mới nhất chỉ ra nhiều lỗi animation và logic chưa tự nhiên. Choreography và độ rõ nguyên nhân/hành động đang được sửa; không coi tuyến chơi hiện có là trải nghiệm hoàn tất.

## Chơi

`orbit → forest → trail → waterfall → cottage → dig → picnic → freeplay`

Chạm hành tinh để ghé rừng, đọc lời mời, theo dấu, chọn và đặt lá làm cầu, khám phá căn nhà rồi đào chiếc hộp kín. Bánh chỉ xuất hiện ở cuối cutscene sau khi hộp được phủi sạch và mở ra. Thổi nến bằng nút, sau đó có thể ở lại nghịch sao giấy, lá nhỏ, hộp bánh và ba người bạn.

Hành tinh mở đầu là mesh cầu thật với lớp mây quay khác tốc độ; không có nhà, thác, bánh hoặc tuyến nhiệm vụ trên bề mặt. Các cảnh mặt đất được dựng riêng bằng code. Nhân vật dùng PNG chính thức đã chấp nhận, crop bỏ nhãn, giữ tỉ lệ; chuyển động bằng transform ảnh still, chưa có sprite sheet đi bộ vẽ riêng.

Điện thoại dùng khung ngang. Thiết bị có con trỏ thô ở khung dọc hiện lời mời xoay và vẫn đọc được thư. PC dùng cửa sổ thường. Enter/Space thực hiện thao tác chính khi focus ngoài control; Esc mở menu; Tab dùng các nút DOM. Chạm đúp và thao tác trong chuyển cảnh bị chặn, không xếp hàng.

Âm thanh mặc định tắt. Bật trong menu phát âm sine nhẹ từ Web Audio sau thao tác; không có bài nhạc hoặc file audio được cung cấp. Lời chúc mặc định chung, không chữ ký, sửa tại [src/content.ts](src/content.ts). Thoại nằm ở [src/story/script.ts](src/story/script.ts).

## Chạy local

Dùng Node 22.12 trở lên; Netlify chọn Node 22.

```powershell
npm ci
npm run dev
```

```powershell
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Mở URL do terminal in ra. `lint` chạy TypeScript; `test` chạy Vitest; build xuất `dist`. Không mở `index.html` bằng file URL để chơi production. Dependency được pin trong manifest/lockfile, font Nunito Việt/Latin được self-host trong build.

## Netlify

[netlify.toml](netlify.toml) đặt build `npm run build`, publish `dist`, Node `22`. Kết nối repo qua tài khoản Netlify hoặc tải thư mục `dist` lên giao diện deploy sau khi build. Chưa có URL deployment được xác nhận. Repo GitHub private và quyền truy cập website là hai cấu hình riêng.

## Tài liệu và evidence

- [Sản phẩm hiện tại](docs/PRODUCT.md), [kiến trúc](docs/ARCHITECTURE.md), [quy trình kiểm chứng](docs/VERIFICATION.md).
- [Storyboard đã duyệt](docs/STORYBOARD.md), [luồng chơi](docs/GAME-FLOW.md), [kế hoạch triển khai](docs/superpowers/plans/2026-10-22-birthday-game.md).
- [Visual system](DESIGN.md), [revision tracker](docs/REVISION-TRACKER.md), [nghiên cứu tạo hình](docs/research/CHIIKAWA-ART.md).
- Mock lịch sử ở [docs/mockups/index.html](docs/mockups/index.html); không dùng ảnh mock để chứng minh runtime mới.

Worker đã chạy thành công `npm install`, 10 test, TypeScript và production build ngày 22/10/2026. Browser journey của Manager phải có evidence riêng; không suy kiểm chứng iPhone từ desktop đổi viewport. Build hiện có cảnh báo JS chunk lớn hơn 500 kB.
