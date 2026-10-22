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
  story/
    script.ts
    progression.ts
    checkpoint.ts
  ui/
    dialogue.ts
    menu.ts
  world/
    createWorld.ts
    sceneDirector.ts
    scenes/
      orbit.ts
      forest.ts
      trail.ts
      waterfall.ts
      cottage.ts
      dig.ts
      picnic.ts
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
| `app.ts` | Lắp story/world/UI và chuyển pause/resume, dispose | Không giữ bản sao tiến trình truyện |
| `story/progression.ts` | Owner duy nhất của scene, dòng thoại, hành động hợp lệ, beat đã hoàn tất | Nhận action có nghĩa; xuất snapshot cho UI/world; chặn action lặp hoặc sai thời điểm |
| `story/script.ts` | Nội dung tám scene, thoại và điều kiện đi tiếp | Được đối chiếu với storyboard; không điều khiển renderer |
| `story/checkpoint.ts` | Lưu/đọc snapshot có version tại mốc ổn định | Không lưu mesh, timer hoặc frame; dữ liệu lỗi khởi động lại an toàn với lối đọc thư |
| `ui/dialogue.ts`, `ui/menu.ts` | Hiện thoại DOM, nút Tiếp, menu, lời nhắn | Đọc snapshot và gửi action; không tự tăng dòng thoại |
| `content.ts` | Nickname, lời chúc, chữ ký, cấu hình nội dung | Không hardcode nội dung riêng trong mesh hoặc shader |
| `createWorld.ts` | Một renderer, camera, vòng lặp và dispose | Scene không tự mở vòng lặp thứ hai |
| `sceneDirector.ts`, `scenes/` | Lắp/hủy các scene và chạy chuyển cảnh trong cùng renderer | Một scene tương tác tại mỗi thời điểm; lúc chuyển cảnh hai lớp có thể cùng hiển thị nhưng không nhận input |
| `cameraJourney.ts` | Camera, zoom, wipe xuyên mây/lá và cutscene theo beat | Báo hoàn tất bằng ID beat; không tự đổi scene hoặc nhân đôi sự kiện khi resume |
| `characters.ts`, `props.ts` | Factory nhân vật/sprite và vật thể | Dùng tài nguyên chung, giải phóng qua world |
| `interactions.ts` | Raycast và phân biệt kéo/chạm, chọn mục tiêu | Pointer events dùng chung cho chuột và cảm ứng; không giữ tiến trình sinh nhật riêng |
| `viewport.ts` | Kích thước canvas, safe area, lời mời xoay máy | Điện thoại dọc hiện gate; PC hẹp vẫn dùng UI desktop, không tự suy máy từ tỉ lệ khung hình đơn lẻ |
| `audio.ts` | Bật/tắt/phát nhạc theo thao tác thật và trạng thái ứng dụng | Lỗi phát phải có UI phục hồi; không bắt buộc có nhạc để chơi |
| `quality.ts` | Chất lượng render và giới hạn tải | Chia sẻ cùng world; không đổi nội dung hoặc cơ chế chơi |

Đây là phân chia trách nhiệm, chưa phải boundary được lint/type/test thực thi. Khi triển khai sẽ thêm kiểm tra theo rủi ro thực tế.

## Đường đi của một thao tác

Pointer/DOM → hành động có nghĩa → `progression` → snapshot cho world/UI. Camera báo hoàn tất với ID beat; owner chỉ chấp nhận một lần. Một cử chỉ tạo một action, input đang chuyển cảnh không xếp hàng cho cảnh kế. Nội dung lời chúc được đưa vào DOM để dễ đọc, chọn chữ và kiểm tra accessibility; cảnh 3D giữ phần chơi.

## Phạm vi bản đầu

Đề xuất theo phản hồi mới: `orbit → forest → trail → waterfall → cottage → dig → picnic → freeplay`. Đây là các scene riêng theo tuyến truyện, dùng lại cây, cỏ, đá, vật liệu và sprite. `freeplay` dùng lại cảnh picnic với tương tác mở; không cần một world/renderer khác. Ngọt là người bạn thứ tư không hiện avatar. Di chuyển nhóm bằng diễn hoạt sau tap, không cần joystick/pathfinding.

Quả cầu chỉ có lục địa trừu tượng, mây, màu và ánh sáng; không gắn các địa điểm truyện lên mặt cầu kể cả phía sau. Mọi góc quay đều không tiết lộ bánh/nhà/thác. Camera zoom vào mây rồi chuyển sang scene rừng riêng trong lúc khung hình được che kín. Cảm giác liền mạch không đòi tải toàn bộ bản đồ lên quả cầu.

Hành động chính: vào rừng, xem dấu lạ, đặt lá bằng chọn-đặt hoặc kéo, xác nhận đào một lần rồi xem cutscene, thổi nến bằng chạm. Thư luôn mở từ menu. Quay máy/ẩn tab giữ checkpoint scene và beat, lúc tiếp tục chỉ phát lại beat chưa hoàn tất; tải lại về mốc có nghĩa gần nhất. Chuẩn hành vi chi tiết ở [GAME-FLOW.md](GAME-FLOW.md).

Nhân vật ưu tiên sprite 2D giữ nét và tỉ lệ theo reference chính thức đã duyệt. Không tự biến nhân vật thành mô hình thú bông 3D. Đạo cụ/địa hình dựng bằng code với nét viền và shading nhẹ thống nhất; sprite nhân vật không nhận ánh sáng vật lý làm đổi màu bản gốc. Sprite sheet/pose chuyển động phải được duyệt riêng, không coi ảnh reference đứng yên là animation hoàn chỉnh.

Chưa cần React, router, backend, cơ sở dữ liệu, vật lý toàn phần hoặc WebGPU. Nhiều scene được nối có chủ ý thay cho bản đồ đi tự do. Dùng ít pose nhưng đúng biểu cảm; không squash khuôn mặt quá mức. Tạo hình still hiện tại được chấp nhận; chuyển động không được làm thay đổi tỉ lệ hoặc mảng màu.

## Render và nền tảng

Đề xuất WebGLRenderer theo tài liệu phiên bản Three.js được pin tại lúc scaffold. Dùng mesh đơn giản, sprite có alpha, ánh sáng ít và bóng giả khi phù hợp. Chất lượng có mức thấp; giới hạn DPR là mục tiêu triển khai, số cụ thể phải đo trên thiết bị. Khi tab ẩn dừng công việc không cần thiết, khi trở lại không để animation nhảy vì delta quá lớn.

Gate dọc chỉ hiển thị hướng dẫn; không dùng CSS xoay cả trang giả landscape, không phụ thuộc Fullscreen API hoặc khóa hướng máy. Khung ngang phải tính phần khuyết màn hình và thanh trình duyệt. Chuyển dọc/ngang không làm mất tiến trình.

## Git và Netlify

`main` giữ bản đã kiểm tra. Khi triển khai dùng nhánh tính năng nếu có thay đổi song song. Commit lockfile; không commit node_modules, dist, khóa truy cập hoặc dữ liệu runtime của workflow.

Đích Netlify đề xuất: build `npm run build`, publish `dist`, kết nối repo private qua tài khoản của người dùng. GitHub private không tự làm URL Netlify riêng tư. Chưa có kết nối Netlify hay deployment nào được xác nhận.

## Gói công việc sau khi duyệt

1. Sau khi duyệt truyện, Manager lập lát triển khai và interface. Worker nền tảng sở hữu runtime/story/UI; worker mỹ thuật sở hữu scene/nhân vật theo file ownership tách biệt.
2. Chỉ song song khi file ownership tách được; app state và tích hợp thuộc một owner tại từng thời điểm.
3. Lát đầu phải chơi từ rừng qua thác được với thoại, chuyển cảnh, đặt lá và pause/resume; sau đó hoàn tất orbit, nhà, đào bánh và picnic. Manager kiểm tra canonical CI, đăng ký review có evidence, chạy journey và giữ danh sách lỗi/giới hạn còn lại.

CI ứng dụng được thiết lập khi có scaffold và lệnh build/lint/test thật. Giai đoạn mock hiện tại không chứng minh WebGL hoặc runtime iOS.
