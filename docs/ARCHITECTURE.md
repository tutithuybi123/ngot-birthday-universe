# Cấu trúc mã đề xuất

Trạng thái: thiết kế, chưa scaffold ứng dụng. Vite + TypeScript thuần và Three.js đã được người dùng chọn. Cây dưới đây là đích triển khai sau khi duyệt mock.

```text
index.html
package.json
package-lock.json
tsconfig.json
vite.config.ts
netlify.toml
src/
  main.ts
  styles.css
  content.ts
  app.ts
  world/
    createWorld.ts
    birthdayScene.ts
    cameraJourney.ts
    characters.ts
    props.ts
    interactions.ts
  platform/
    viewport.ts
    audio.ts
    quality.ts
public/
  assets/
    sprites/
    audio/
    fonts/
tests/
  birthday-flow.spec.ts
docs/
  DESIGN-BRIEF.md
  ARCHITECTURE.md
  TECHNICAL-RESEARCH.md
  VERIFICATION.md
  mockups/
```

## Chủ sở hữu từng cơ chế

| Phần | Trách nhiệm duy nhất | Ranh giới |
| --- | --- | --- |
| `app.ts` | Trạng thái trải nghiệm: mời vào, chơi, hiện lời chúc, chơi lại | Nhận hành động có nghĩa từ world/UI; không giữ tọa độ mesh |
| `content.ts` | Nickname, lời chúc, chữ ký, cấu hình nội dung | Không hardcode nội dung riêng trong mesh hoặc shader |
| `createWorld.ts` | Một renderer, camera, vòng lặp và dispose | Scene không tự mở vòng lặp thứ hai |
| `birthdayScene.ts` | Lắp scene đã duyệt, cập nhật chuyển động theo thời gian | Không tạo thêm renderer hoặc tự đăng ký sự kiện toàn cục |
| `cameraJourney.ts` | Đường đi camera từ quỹ đạo xuống khu picnic | Chỉ đọc beat từ app; không tự giữ tiến trình truyện hoặc đánh dấu nhặt quà |
| `characters.ts`, `props.ts` | Factory nhân vật/sprite và vật thể | Dùng tài nguyên chung, giải phóng qua world |
| `interactions.ts` | Raycast và phân biệt kéo/chạm, chọn mục tiêu | Pointer events dùng chung cho chuột và cảm ứng; không giữ tiến trình sinh nhật riêng |
| `viewport.ts` | Kích thước canvas, safe area, lời mời xoay máy | Điện thoại dọc hiện gate; PC hẹp vẫn dùng UI desktop, không tự suy máy từ tỉ lệ khung hình đơn lẻ |
| `audio.ts` | Bật/tắt/phát nhạc theo thao tác thật và trạng thái ứng dụng | Lỗi phát phải có UI phục hồi; không bắt buộc có nhạc để chơi |
| `quality.ts` | Chất lượng render và giới hạn tải | Chia sẻ cùng world; không đổi nội dung hoặc cơ chế chơi |

Đây là phân chia trách nhiệm, chưa phải boundary được lint/type/test thực thi. Khi triển khai sẽ thêm kiểm tra theo rủi ro thực tế.

## Đường đi của một thao tác

Pointer → interactions → hành động có nghĩa như `wishRequested` → app → cập nhật cảnh và UI. Một owner quyết định trạng thái. Nội dung lời chúc được đưa vào DOM để dễ đọc, chọn chữ và kiểm tra accessibility; cảnh 3D giữ phần chơi.

## Phạm vi bản đầu

Hướng sửa theo phản hồi: một hành tinh nhìn từ xa, zoom xuống một khu vực đi bộ nhỏ rồi tìm bánh và picnic. Một world, ba nhân vật, tối đa ba thao tác tìm/chuẩn bị chính, một reveal, chơi lại, âm thanh tùy chọn. Các beat của truyện thuộc `app.ts`, theo chuỗi đề xuất `orbit → arrival → search → picnic → wish`; scene và camera cùng nhận beat này, không giữ bản sao trạng thái.

Nhân vật ưu tiên sprite 2D giữ nét và tỉ lệ theo reference chính thức đã duyệt. Không tự biến nhân vật thành mô hình thú bông 3D. Đạo cụ/địa hình dựng bằng code với nét viền và shading nhẹ thống nhất; sprite nhân vật không nhận ánh sáng vật lý làm đổi màu bản gốc. Sprite sheet/pose chuyển động phải được duyệt riêng, không coi ảnh reference đứng yên là animation hoàn chỉnh.

Chưa cần React, router, backend, cơ sở dữ liệu, vật lý toàn phần hoặc WebGPU. Dùng chuyển động có chủ ý, ít pose nhưng đúng biểu cảm thay vì squash khuôn mặt quá mức. Không làm map nhiều màn hoặc tìm đường vật lý đầy đủ trong mốc hai ngày.

## Render và nền tảng

Đề xuất WebGLRenderer theo tài liệu phiên bản Three.js được pin tại lúc scaffold. Dùng mesh đơn giản, sprite có alpha, ánh sáng ít và bóng giả khi phù hợp. Chất lượng có mức thấp; giới hạn DPR là mục tiêu triển khai, số cụ thể phải đo trên thiết bị. Khi tab ẩn dừng công việc không cần thiết, khi trở lại không để animation nhảy vì delta quá lớn.

Gate dọc chỉ hiển thị hướng dẫn; không dùng CSS xoay cả trang giả landscape, không phụ thuộc Fullscreen API hoặc khóa hướng máy. Khung ngang phải tính phần khuyết màn hình và thanh trình duyệt. Chuyển dọc/ngang không làm mất tiến trình.

## Git và Netlify

`main` giữ bản đã kiểm tra. Khi triển khai dùng nhánh tính năng nếu có thay đổi song song. Commit lockfile; không commit node_modules, dist, khóa truy cập hoặc dữ liệu runtime của workflow.

Đích Netlify đề xuất: build `npm run build`, publish `dist`, kết nối repo private qua tài khoản của người dùng. GitHub private không tự làm URL Netlify riêng tư. Chưa có kết nối Netlify hay deployment nào được xác nhận.

## Gói công việc sau khi duyệt

1. Manager chốt acceptance và scene; worker nền tảng sở hữu khởi tạo Vite, viewport, runtime lifecycle; worker mỹ thuật sở hữu scene/nhân vật theo interface đã thống nhất.
2. Chỉ song song khi file ownership tách được; app state và tích hợp thuộc một owner tại từng thời điểm.
3. Manager kiểm tra canonical CI, đăng ký review có evidence, chạy journey và giữ danh sách lỗi/giới hạn còn lại.

CI ứng dụng được thiết lập khi có scaffold và lệnh build/lint/test thật. Giai đoạn mock hiện tại không chứng minh WebGL hoặc runtime iOS.
