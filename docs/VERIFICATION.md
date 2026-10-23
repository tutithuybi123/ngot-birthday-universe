# Kiểm chứng và giới hạn

Cập nhật 23/10/2026 cho revision chín cảnh có đồng cỏ. Receipt 27 test và live drive tám cảnh bên dưới là bằng chứng lịch sử trước revision này; không chứng minh tuyến mới. Evidence hiện tại nằm ở phần ngay dưới.

## Revision sông và đồng cỏ — phạm vi hiện tại

Tuyến hiện tại: `orbit → forest → trail → waterfall → meadow → cottage → dig → picnic → freeplay`. Canonical pipeline đã chạy ngày 23/10/2026: comment-lint, worktree-lint, TypeScript, Vitest 54/54 test trong 6 file, production build đều exit 0. Receipt tại `.git/harness-ci/result.json`; JS `index-Q98f-0HX.js` khoảng 629 kB, còn cảnh báo chunk >500 kB.

Coverage bổ sung gồm route qua meadow, dig/preparePicnic tại chỗ, checkpoint v2 và restart chuẩn bị picnic, callback world cũ, phản ứng đồ chơi qua shell, buffer audio trong context gesture-resume, lựa chọn clip theo thoại và cancel khi mute/pause/decode chậm/resume lỗi. Test shell/audio dùng mock; recovery dùng renderer/asset giả lập, không chứng minh phát âm trên iPhone hay recovery GPU thật.

Manager đã chơi tuyến chín cảnh bằng control công khai trên production preview, touch emulation 844×390; đã xem frame qua cầu, đào và chuẩn bị picnic, xác nhận đồng bằng không nhà, tới nhà bằng hành động riêng, đào/trải khăn không đổi địa điểm, thổi nến và vào freeplay tại chỗ. Đã sửa sau quan sát: lá bị thoại che, cast/đạo cụ quá thấp, hộp chồng bánh, nền hở và lời chúc lá bị Usagi che. Đã thử ba đồ chơi và chạm trực tiếp hộp bằng raycast; kết quả giữ lại và text khớp. 667×375 đã quan sát picnic/freeplay, 390×844 có màn xoay ngang; trở lại ngang cần Tiếp tục và giữ đúng bước thổi nến. Ảnh/frames mới ở `artifacts/local/browser/river-meadow/`; ảnh ở thư mục cha thuộc tuyến cũ. Sửa cuối VIS-01 đưa backdrop cây ở thác ra xa; đã reload và lấy mẫu lại qua cầu ở 844×390, cả ba bạn hiện rõ ở bờ xa (crossing-clear-final.json, crossing-landed-final.jpg). Console warn/error rỗng ở lượt cuối. WebAudio trace có local MP3 và AudioBufferSource/Oscillator activity; desktop Chromium không chứng minh tiếng trên iPhone thật. Các mục Drive khác chưa có kết quả riêng vẫn chưa xác nhận.

## Receipt lịch sử trước revision đồng cỏ — 23/10/2026

Receipt: `.git/harness-ci/result.json`, `ok: true`, `failure: null`, head `21bbc39234927431c416b22d71eec00126e6f0b1`, base `67c9a530c46ce9cc828aeac7358707a455fd61dd`. Cả năm stage exit 0; thời gian ghi trong receipt là 12.794 giây. Receipt chứa hash từng input và log; kết quả thuộc snapshot đó, không tự bao phủ thay đổi sau lượt chạy.

| Stage / lệnh | Exit | Evidence |
| --- | --- | --- |
| `comment-lint` / guard diff theo base | 0 | `.git/harness-ci/0.log` |
| `worktree-lint` / guard worktree | 0 | `.git/harness-ci/1.log` |
| `npm run lint` | 0 | `.git/harness-ci/2.log`; TypeScript `tsc --noEmit` |
| `npm run test` | 0 | `.git/harness-ci/3.log`; 4 file, 27 test pass |
| `npm run build` | 0 | `.git/harness-ci/4.log`; 28 module, `dist/index.html`, JS/CSS và Nunito self-host |

Build snapshot: JS 622.44 kB, gzip 161.14 kB; Vite vẫn cảnh báo chunk lớn hơn 500 kB. Đây là số kích thước build, chưa phải mức tải hoặc hiệu năng đo trên iPhone.

## Phạm vi 27 test

- 9 progression: đúng thứ tự truyện, travel lock, một xác nhận nối tới dig, cue đúng token, leaf-placement gate, stale/duplicate token, dig skip reveal, pause và tuyến tới freeplay.
- 6 checkpoint: dữ liệu lỗi/mâu thuẫn bị loại, preferences, interrupted entry/placement, uncommitted dig phát lại bằng token mới và reveal/dòng thoại đã commit giữ qua reload.
- 5 choreography: vị trí nghỉ tránh đạo cụ, khoảng cách nhân vật, đường qua cầu, quay tại hai đầu, các ca invalid bị từ chối và bánh/nắp hộp đạt vị trí ổn định trước completion.
- 7 world recovery: placeLeaf/cross/dig/celebrate sau context loss và tạo world mới, frozen pose khi pause, đúng surface/caption và một completion sau resume; travel recovery, entry orbit→forest và thứ tự render khăn picnic so với nhân vật/bóng/bánh.

World recovery chạy renderer, canvas, ảnh và DOM giả lập; dùng object graph Three.js thật để kiểm tra orchestration. Đây là bằng chứng cấu trúc, trạng thái và luồng callback, không xác nhận driver WebGL/context recovery thật, ảnh tải được trên iPhone, raycast bằng tay hay chất lượng chuyển động. Choreography kiểm tra dữ liệu hình học, không chứng minh back-view đẹp hoặc động tác tự nhiên.

## Live drive lịch sử tám cảnh của Manager — 23/10/2026

Manager đã chơi bản production `dist` tại `http://localhost:5173/`, viewport 844×390 với coarse pointer trên trình duyệt desktop. Đây là journey thực qua các control công khai; phạm vi quan sát cụ thể như sau, không phải toàn bộ matrix phía dưới.

| Hành trình | Quan sát được |
| --- | --- |
| Replay orbit → forest → trail → waterfall → cottage → dig | Entry/travel hiển thị theo thứ tự; đã lấy mẫu khung hình trong chuyển cảnh |
| Đặt lá | Nút bị disable trong lúc lá di chuyển; chỉ đổi thành Qua thôi sau placement hoàn tất |
| Qua cầu | Các bạn quay lưng trước khi đi, lần lượt đi qua cầu sang bờ xa rồi chuyển tới cottage |
| Đào một lần xác nhận | Nhịp nối tới hộp kín, caption phủi hộp, nâng/giữ bánh; reveal cuối ổn định |
| Picnic → thổi nến → freeplay | Nút thổi nến hoạt động, không yêu cầu microphone; sau đó vào được freeplay |
| Toy và thư | Đã gọi tất cả nút toy; chưa khẳng định từng phản ứng hình ảnh đều được kiểm chứng. Thư mở/đóng được và quay lại bằng explicit resume |

Ảnh lấy mẫu trong `artifacts/local/browser/`:

- [orbit-final.png](../artifacts/local/browser/orbit-final.png).
- Travel: `travel-final-5.jpg`, `travel-final-15.jpg`, `travel-final-25.jpg`.
- Cross: `cross-final-15.jpg`, `cross-final-45.jpg`, `cross-final-75.jpg`, `cross-final-110.jpg`.
- Dig: `dig-final-50.jpg`, `dig-final-85.jpg`, `dig-final-115.jpg`, `dig-final-150.jpg`, `dig-final-185.jpg`.
- [reveal-final.png](../artifacts/local/browser/reveal-final.png).

Trước lượt lấy mẫu lịch sử đó, Manager cũng kiểm tra cùng code ở 390×844/coarse: portrait gate và thư hoạt động, xoay ngang rồi Tiếp tục giữ đúng thoại picnic. Thử chặn sprite đưa tới fallback có đọc thư và retry; sau khi gỡ chặn, retry thành công. Đây là lỗi tải asset được thử thật, không phải thử mất/khôi phục GPU context. Console warn/error trả rỗng tại thời điểm lượt đó.

Chưa chạy lại live toàn bộ bàn phím, reduced motion hoặc Bỏ qua ở lượt cuối. Các sprite front/back vẫn là ảnh still được transform, không có walk cycle khớp xương. Duyệt art/motion của người dùng còn mở; iPhone thật, GPU context recovery thật và các tiêu chí chưa nêu trong bảng vẫn chưa được xác nhận.

## Checkpoint đã chấp nhận

Điều chỉnh acceptance STATE-03: toàn nhịp dig chưa commit khoảng 5 giây được phép phát lại từ đầu sau reload; chưa có checkpoint từng đoạn đào/phủi/mở. Reveal đã commit giữ bánh và dòng thoại; đặt lá/qua cầu đã commit giữ semantic progress. Pause trong cùng phiên giữ elapsed, khác với reload. Test đi bằng public actions tới dig, encode/decode, primary phát lại bằng token mới, từ chối completion cũ và giữ reveal/dòng thoại đã commit.

`leafPlace` và primary tạo token `placeLeaf`, giữ selected trong lúc lá di chuyển. Chỉ completion đúng mới commit placed và cho qua; next/cross/skip và token cũ không thể vượt nhịp đó. Reload giữa placement trở lại selected để đặt lại.

## Snapshot lịch sử

Các lượt 10, 12, 14, 19 test và focused checkpoint 6/6 là mốc phát triển trước receipt 27 test trên, không phải kết quả cuối song song. Các build cũ khoảng 613–620 kB đã được thay bằng build snapshot 622.44 kB. Lượt cài ban đầu `npm install` exit 0, audit 0 vulnerabilities tại thời điểm đó; không xem audit lịch sử là kiểm tra dependency mới.

Travel lock, checkpoint mâu thuẫn, cottage→dig/cue và placement có các ca regression được quan sát fail trước khi sửa. Test interrupted-dig xác nhận hành vi đã tồn tại theo acceptance mới, không giả rằng có persistence từng đoạn. Test đầu từng lỗi vì chưa có story module; build đầu từng lỗi thiếu world adapter. `npm run lint` ban đầu bị RTK trả output lỗi parse ESLint; bypass khi đó lấy kết quả TypeScript thật. Những lỗi lịch sử này không thay thế receipt canonical mới nhất.

## Giới hạn và evidence còn thiếu

Các sửa causal dialogue, tokened placement, choreography/back view và world recovery đã có trong code; test coverage và live drive được tách riêng ở trên. Live drive xác nhận những bước đã ghi, chưa đóng toàn bộ matrix hoặc thay cho duyệt art/motion sau phản hồi người dùng. Không suy các mục chưa thử từ canonical CI hoặc từ việc đi hết tuyến chính.

Art/motion và back view cần duyệt qua render; front PNG được chấp nhận không tự chứng minh pose/animation mới. Mock cũ không chứng minh game hiện tại. Chưa xác nhận iPhone Safari/Chrome thật, FPS, tuổi máy iPhone tối thiểu hoặc lượng tải thực tế. Netlify chưa có URL/live deployment được báo xác nhận. Desktop emulation không thay thế kiểm tra iPhone thật.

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
- Kiểm tra settings mặc định âm OFF; clip/fallback chỉ sau gesture. Kiểm tra năm request `/assets/audio/` tải/decode được, chọn giọng theo nhân vật/nội dung, mute/pause chặn phát muộn; xem [nguồn âm](AUDIO-SOURCES.md). Không có microphone, nhạc nền ngoài hoặc đăng nhập.
- `localStorage` có key `ngot-birthday-v1` với envelope version 2; bản v1 reset về orbit. Storage không khả dụng hoặc dữ liệu hỏng phải không crash.

## Drive

Bảng dưới là procedure đầy đủ theo implementation. Phần đã chạy có kết quả riêng ở mục Live drive của Manager; những mục còn lại là acceptance cần thử, không đánh dấu pass theo việc có selector.

| Journey | Entry/control | Kết quả cần quan sát |
| --- | --- | --- |
| Orbit | `#world canvas` hoặc `.story-area .primary` / Ghé thăm | Cầu có che khuất phía sau, đất/mây lệch tốc độ; không thấy nhà/thác/bánh/tuyến nhiệm vụ khi quay; cùng vào rừng |
| Rừng và lối mòn | `.story-area .primary`, Enter/Space khi focus ngoài control | Hiện nguyên từng câu, gọi Ngọt; tap đúp không nuốt nhiều dòng; controls khóa trong travel |
| Cầu lá | Chọn lá → Đặt lá → chờ `placeLeaf` → Qua thôi hoặc raycast vật tương ứng | Trong lúc lá bay không được qua; chỉ báo đặt vững sau completion, hai đầu tựa hai đá; nhóm qua hồ nông, không xuống dòng thác |
| Đồng cỏ | Hoàn tất qua cầu → thoại meadow → Đi tiếp tới nhà | Trời rộng, mây/đồi/đường uốn, chưa thấy nhà; phải xác nhận thêm mới tới cottage |
| Nhà và đào | Đọc thoại/tờ giấy → Đào cùng nhau | Nhà ở bãi cỏ mở, gò đất trước sân; không kể vật chưa hiện; một xác nhận đào tại chỗ, không travel; hộp kín được phủi trước khi mở bánh |
| Chuẩn bị picnic | Reveal → Trải khăn picnic | Khăn mở và bánh được đặt ngay cùng sân, vị trí nhà/đạo cụ giữ nhất quán; không wipe lá hoặc cả nhóm rời sân; thoại chúc chỉ sau completion |
| Thời điểm lời thoại | Đọc trail trước khi rời cảnh, đọc cottage trước đào | Quả sồi được mô tả đang thấy, không kể đã lăn trước animation; câu chữ không khẳng định động tác/vật thể chưa hiện |
| Skip | `.skip` chỉ hiện khi animation dig | Dừng đúng dig reveal, còn đủ thoại reveal, không tự đến picnic |
| Sinh nhật | Chuẩn bị xong → đọc lời chúc → Thổi nến → Ở lại chơi | Không xin microphone; sau vỗ tay vẫn chờ xác nhận, vào freeplay tại chỗ; không tiêu đề sinh nhật góc trái trên |
| Freeplay | `[data-toy="stars"]`, `leaf`, `tin`, ba tên nhân vật hoặc canvas | Sao thành bánh kỷ niệm, lá nâng lời chúc, hộp có lời cảm ơn; text và hình đồng nhất, nút/canvas cùng phản ứng, lặp được; lá cầu độc lập |
| Âm thanh | Bật âm sau gesture, đi thoại và toy; pause/mute trong lúc clip tải | Usagi/Hachiware dùng clip theo thoại, lời chúc Hachiware không phát nani; Chiikawa tổng hợp; không phát chồng hoặc phát muộn sau pause/mute; thử resume/decode lỗi |
| Menu và bàn phím | `.menu-button`, Esc, Tab, `.continue`, `.quick` | Focus rõ; Xem nhanh chỉ bỏ thoại cảnh hiện tại; tiếp tục không phát input tồn đọng |
| Thư mọi ngả | `.open-letter`, `.portrait-letter`, `.loading-letter`, `.fallback-letter`, `.resume-letter` | `.letter-dialog` đọc/scroll/đóng được, không cần thắng game, không tự nhảy scene |
| Pause chồng nhau | Menu/thư + ẩn tab; portrait giữa cross/dig | Không lý do nào gỡ pause của lý do khác; quay lại phải Tiếp tục; đúng dòng/beat, không nhân đôi cue |
| Reload | Refresh giữa thoại, leaf selected/placed, dig/reveal và preparePicnic | Placement chưa commit về selected; đào chưa reveal về dig/ready để chạm Đào cùng nhau phát lại; chuẩn bị picnic chưa commit phải trải khăn lại trước nến; reveal/đặt lá/qua cầu đã commit giữ nguyên; v1 reset an toàn về orbit |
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
