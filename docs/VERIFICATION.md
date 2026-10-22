# Kiểm chứng và giới hạn

Cập nhật 22/10/2026 cho game tám cảnh đã được duyệt. Phân biệt kết quả lệnh đã chạy và journey trình duyệt cần evidence riêng.

## Kết quả worker đã chạy

| Lệnh | Exit | Evidence quan sát |
| --- | --- | --- |
| `npm install` | 0 | 46 package, audit 0 vulnerabilities |
| `rtk bypass npm test` | 0 | 2 file, 10 test pass: leaf gate, travel lock, stale/duplicate token/replay, dig skip reveal, pause, đủ tuyến tới freeplay, checkpoint hợp lệ/lỗi/mâu thuẫn và interrupted enter |
| `rtk bypass npm run lint` | 0 | TypeScript `tsc --noEmit` |
| `rtk bypass npm run build` | 0 | `dist/index.html`, JS/CSS và Nunito self-host; JS khoảng 613 kB trước gzip, cảnh báo chunk >500 kB |

Test travel lock và checkpoint mâu thuẫn được quan sát fail trước khi sửa, sau đó pass. Lần test đầu fail do story module chưa tồn tại; lần build đầu fail do world adapter chưa tích hợp. `npm run lint` ban đầu bị RTK trả output lỗi parse ESLint; bypass cho kết quả TypeScript thật. Đây không phải browser/runtime proof. Số package/chunk là snapshot lượt chạy, có thể đổi khi Manager tích hợp sửa tiếp.

Trong vòng sửa causal story/caption tiếp theo, worker chạy `rtk bypass npm test` exit 0 với 12 test. Hai ca mới kiểm tra một xác nhận cottage nối vào excavation và cue chỉ hợp lệ trong token đang chạy (giữ qua pause, từ chối sau kết thúc/replay); đã quan sát fail trước implementation. Sau khi world callback tích hợp, `rtk bypass npm run lint` và `rtk bypass npm run build` cũng exit 0; build snapshot này có JS 618.62 kB, gzip 159.78 kB. Journey/choreography vẫn cần Manager xem chuyển động thật trên cùng revision.

Vòng sửa đặt lá: `rtk bypass npm test` exit 0, 14 progression/checkpoint test pass. Đã quan sát 3 failure trước sửa vì leaf lập tức thành `placed`. Nay cả raycast `leafPlace` và primary tạo `placeLeaf` giữ selected, từ chối crossing/next/skip/token cũ, commit placed chỉ khi token đúng kết thúc; checkpoint giữa placement trở lại selected. `rtk bypass npm run lint` và `rtk bypass npm run build` exit 0; JS snapshot 620.32 kB, gzip 160.25 kB. Đây là snapshot trước các thay đổi back-view/code choreography tiếp theo.

World hiện có `src/world/choreography.ts`, `tests/choreography.test.ts` và back texture sinh bằng code đang được sửa. Chưa ghi nhận kết quả chạy các ca mới trong tài liệu này. Cần test thực và video đúng revision cho quay lưng/đi qua cầu/đáp chân/tin–cake placement, không suy pass từ sự tồn tại file hoặc kết quả 14 test story ở trên.

## Trạng thái chưa xác nhận

Người dùng vừa báo nhiều lỗi logic và animation thiếu tự nhiên. Choreography và thoại dẫn dắt đang được sửa; mọi journey cần chạy lại trên revision sau sửa. Các kết quả worker ở trên chỉ thuộc snapshot trước vòng này.

Không dùng kiểm tra mock cũ để chứng minh game mới. Worker chưa chạy journey trình duyệt mới hoặc iPhone thật. Art/motion cần duyệt qua render; ảnh still không chứng minh walk animation. Netlify chưa có URL/live deployment được báo xác nhận. Không có FPS, tuổi máy iPhone tối thiểu hoặc mức tải thực tế được đo.

## Launch

Dùng Node >=22.12, cài theo lockfile:

```powershell
npm ci
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Mở `http://127.0.0.1:4173/`. Development dùng `npm run dev`, lấy URL thật từ terminal. Ghi revision và worktree trước khi drive; build phải tương ứng source được xem. Dùng HTTP thay file URL. Netlify dùng build `npm run build`, publish `dist`, Node22 theo `netlify.toml`; account/access và quyền public/private cần kiểm tra riêng.

## Doctor

- Ghi viewport, coarse/fine pointer, DPR, trình duyệt và thiết bị thật. Kiểm tra console và Network có sprite/font tải thành công.
- Canvas ở `#world canvas`; shell loading `.loading-screen`, lỗi `.fallback-screen`, dọc `.portrait-screen`, pause `.resume-screen`.
- Kiểm tra WebGL tạo được renderer. Chặn asset hoặc WebGL để thử đường lỗi; phải còn Đọc lời chúc và Thử mở lại, không spinner vô hạn.
- Kiểm tra settings mặc định âm OFF; tone chỉ sau gesture. Không có yêu cầu microphone, nhạc ngoài hoặc đăng nhập.
- `localStorage` có key `ngot-birthday-v1`; storage không khả dụng hoặc dữ liệu hỏng phải không crash.

## Drive

Bảng dưới là procedure theo implementation; chưa được worker chạy. Manager bổ sung kết quả và artifact thật sau drive, không đánh dấu pass theo việc có selector.

| Journey | Entry/control | Kết quả cần quan sát |
| --- | --- | --- |
| Orbit | `#world canvas` hoặc `.story-area .primary` / Ghé thăm | Cầu có che khuất phía sau, đất/mây lệch tốc độ; không thấy nhà/thác/bánh/tuyến nhiệm vụ khi quay; cùng vào rừng |
| Rừng và lối mòn | `.story-area .primary`, Enter/Space khi focus ngoài control | Hiện nguyên từng câu, gọi Ngọt; tap đúp không nuốt nhiều dòng; controls khóa trong travel |
| Cầu lá | Chọn lá → Đặt lá → chờ `placeLeaf` → Qua thôi hoặc raycast vật tương ứng | Trong lúc lá bay không được qua; chỉ báo đặt vững sau completion, hai đầu tựa hai đá; nhóm qua hồ nông, không xuống dòng thác |
| Nhà và đào | Đọc thoại/tờ giấy → Đào cùng nhau | Không kể thìa rơi khi chưa có thìa trên sân khấu; không có bánh trước reveal; một xác nhận nối travel tới đào hộp kín, phủi sạch rồi mở |
| Thời điểm lời thoại | Đọc trail trước khi rời cảnh, đọc cottage trước đào | Quả sồi được mô tả đang thấy, không kể đã lăn trước animation; câu chữ không khẳng định động tác/vật thể chưa hiện |
| Skip | `.skip` chỉ hiện khi animation dig | Dừng đúng dig reveal, còn đủ thoại reveal, không tự đến picnic |
| Sinh nhật | Tới picnic → đọc lời chúc → Thổi nến → Ở lại chơi | Không xin microphone; sau vỗ tay vẫn chờ xác nhận, tới freeplay không tự rời |
| Freeplay | `[data-toy="stars"]`, `leaf`, `tin`, ba tên nhân vật hoặc canvas | Phản ứng riêng; lá nhỏ bên khăn độc lập cầu lá ở thác |
| Menu và bàn phím | `.menu-button`, Esc, Tab, `.continue`, `.quick` | Focus rõ; Xem nhanh chỉ bỏ thoại cảnh hiện tại; tiếp tục không phát input tồn đọng |
| Thư mọi ngả | `.open-letter`, `.portrait-letter`, `.loading-letter`, `.fallback-letter`, `.resume-letter` | `.letter-dialog` đọc/scroll/đóng được, không cần thắng game, không tự nhảy scene |
| Pause chồng nhau | Menu/thư + ẩn tab; portrait giữa cross/dig | Không lý do nào gỡ pause của lý do khác; quay lại phải Tiếp tục; đúng dòng/beat, không nhân đôi cue |
| Reload | Refresh giữa thoại, leaf selected/placed, dig chạy và reveal | Mốc ổn định hợp nghĩa; beat chưa commit có thể phát lại từ đầu, beat đã commit không phát lại |
| Replay | `.replay` và `.orbit` trong menu | Chơi lại từ forest hoặc orbit riêng; callback token cũ không làm tiến trình mới nhảy cảnh |
| Context lỗi | Mất/khôi phục context hoặc chặn tạo WebGL | Màn phục hồi rõ, đọc thư/retry được; context hồi cần explicit resume |
| Reduced motion | `.motion` / hệ điều hành trước mở trang | Quả cầu đứng mặc định, chuyển cảnh êm; không bỏ thoại/hành động |

Chạy khung PC thường, desktop 844×390 và 390×844. Muốn kiểm tra portrait gate trong giả lập phải mô phỏng coarse pointer; thay size đơn thuần trên desktop fine-pointer không bật gate. Sau đó thử iPhone Safari và Chrome thật, notch/home indicator/browser bars, xoay máy, cuộc gọi hoặc rời tab. Desktop emulation không thay thế iPhone proof.

## Evidence

Lưu log lệnh cùng exit, revision, screenshot/video theo scene và viewport, console/network errors, phiên bản OS/browser. Gắn evidence với cùng revision/source đã build; ghi từng kết quả pass/fail/unverified. Ảnh mock lịch sử ở `docs/mockups/previews/` chỉ chứng minh mock lịch sử. Không khẳng định art được duyệt, âm chạy trên iPhone, FPS hoặc deployment nếu chưa quan sát.

## Cleanup

Dừng đúng process/session preview do phiên kiểm tra tạo khi không còn cần; không dừng server khác hoặc xóa asset gốc. Nếu giữ preview để người dùng mở, ghi URL/port và cách dừng session. Khôi phục chặn asset/context mô phỏng, xóa riêng checkpoint thử khi cần chạy từ đầu. Không đưa cache, `node_modules`, `dist` hoặc helper tạm vào Git.

## Helpers

Dùng công cụ browser sẵn có và control công khai, không thêm phím developer nhảy cảnh. Các test Vitest gọi public reducer/checkpoint. Thử lại từ đầu bằng menu Xem lại hành tinh, hoặc xóa riêng key checkpoint trong môi trường test; không clear toàn bộ storage tùy tiện. Controls canonical CI/review do Manager quản lý; xem config/log hiện tại thay vì suy enforcement từ tài liệu. Nếu RTK làm output sai định dạng, `rtk bypass` dùng để lấy output thật theo RTK.md.
