# Kiểm chứng và giới hạn

Cập nhật 23/10/2026 cho revision tương tác bằng đồ vật (tactile-story). Tuyến vẫn là `orbit → forest → trail → waterfall → meadow → cottage → dig → picnic → freeplay`, nhưng các nút tiến truyện và đường mở thư cũ đã được thay. Các receipt và live drive trước tactile-story bên dưới chỉ là bằng chứng lịch sử.

## Continuous-music — 24/10/2026

Sharou — しゅわしゅわハニーレモン350ml Track 2 loop đã được đóng gói cục bộ, giữ nguyên 3,690,571 byte MP3 nguồn (checksum tại AUDIO-SOURCES.md). Giải gói container và so sánh toàn bộ byte trùng. Bộ kiểm tra tăng lên **87/87 test trong 9 file**; canonical comment-lint, worktree-lint, TypeScript, test và build đều exit 0. Bundle `index-By7c3dVX.js` 639.09 kB; cảnh báo chunk >500 kB còn tồn tại.

Tests mới kiểm tra music/voice pause tách riêng, mở/đóng thư không thay source nhạc, inherited resume không gỡ blocker menu/hidden, packaged music hợp lệ và dữ liệu sai/tampered, roundtrip 3,700,001 byte không tràn stack, loader giữ nguyên MP3 giọng. Nhạc bắt đầu theo cakeRevealed được kiểm tra qua shell/audio mock; không lặp lại toàn tuyến reveal trực tiếp trong lượt này.

Manager đã drive trên production preview desktop Chromium từ checkpoint freeplay thật có thư: Continue → mở thư bằng control bàn phím → đóng → Continue → menu → Continue. Network ghi HTTP200 cùng origin cho năm MP3 giọng và birthday-music.json; code src/public không có URL âm thanh bên ngoài. WebAudio ghi AudioBufferSource/Gain sau tải, cùng context chạy và currentTime tăng 65.501 → 89.192 khi mở thư → 113.120 ở màn Continue sau đóng; không có tạo/hủy node hoặc đổi context qua thư. Menu làm context suspended, resume được kiểm tra riêng. Console warn/error rỗng trong lượt drive. Evidence: `artifacts/local/browser/continuous-music/`; ảnh `letter-open.png`. Trace tải đầu bị truncated nên không coi là log mạng đầy đủ cho mọi tài nguyên; không suy âm thanh nghe được hoặc iPhone thật từ WebAudio telemetry.

Tactile-story bên dưới là baseline lịch sử trước soundtrack. Netlify vẫn do người dùng upload ZIP; iPhone Safari/Chrome thật, nghe qua loa và hiệu năng thiết bị thật chưa được xác minh.

## Tactile-story — baseline trước soundtrack

Build kiểm tra: `index-DZ6JhQKc.js`, 637.94 kB (gzip 166.28 kB), CSS `index-DqlwUTsJ.css`. Vite còn cảnh báo chunk lớn hơn 500 kB; đây chưa phải phép đo tốc độ tải hoặc FPS trên iPhone. Canonical pipeline `run.py` đã exit 0 ở cả comment-lint, worktree-lint, TypeScript, Vitest và build; log hiện tại ghi 78/78 test trong 8 file. Receipt/log tại `.git/harness-ci/`; phải đối chiếu input hashes và revision sau mỗi lần sửa, không dùng một receipt cũ để chứng minh revision mới.

Coverage mới kiểm tra generic advance không thể vượt nhiệm vụ lá/đào/khăn/nến; thứ tự đào trước picnic; token mở hộp trước letterRead; phục hồi mở hộp bị ngắt; migration save v2 thiếu trường letter; dữ liệu thư sai hoặc lộ trước freeplay; pointer drag/defaultPrevented/control không tiến thoại. Audio có test nhạc chưa phát trước reveal, voice cancel không tắt/khởi động lại nhạc, giữ offset qua pause, decode chậm và musicUrl null không fetch. Shell/audio dùng mock; world recovery dùng renderer/asset giả lập. Chúng không chứng minh raycast, hình ảnh hoặc âm thanh trên máy thật.

### Quan sát runtime đã ghi

Nguồn chi tiết: `.codex/workflow/runs/tactile-story/runtime.md` và `artifacts/local/browser/tactile-story/`. Lượt đầu dùng `index-D4f5jatD.js`; những kết quả này không tự bao phủ các sửa sao/lá cuối:

- Touch emulation 844×390: chạm nền vào rừng, mỗi lần chạm tiến một dòng; không còn nút Next xanh, hint thường trực hay toolbar đồ chơi.
- Departure/arrival forest→trail có 83 frame `walk-*.jpg`; đã thấy back view giữ bề ngang và bước đi lệch nhịp. Nhân vật vẫn dùng ảnh still được transform, chưa có drawn walk sheets.
- Ở thác, chạm nền khi lá ở bờ hoặc đã đặt không tiến nhiệm vụ; chạm lá chọn/đặt, chạm cầu lá đã vững mới qua. Menu giữa crossing chỉ có Tiếp tục và Quay lại từ hành tinh.
- TOUCH-01 được phát hiện vì lá nhìn thấy chỉ cao khoảng 18 px tại 844×390; bản cuối thêm vùng chạm rộng vừa quanh vật thể, cần phân biệt với chạm nền.

Manager đã xác nhận trên build cuối `index-DZ6JhQKc.js`: đủ năm sao ở 667×375; chạm sao tại (160,233) kích hoạt, sao bay thành bánh phía trên mặt nhân vật. Tại 844×390, chạm vùng lá đồ chơi ở (132,213), cao hơn lá khoảng 11 px, kích hoạt; chạm đất (92,225) không kích hoạt. Menu còn đúng hai mục và replay từ hành tinh hoạt động. Đây là kiểm tra có tọa độ ở các viewport đã nêu, không suy ra mọi kích thước hoặc thao tác.

Manager đã chạy lại toàn tuyến bằng control công khai trên build cuối: từ hành tinh đến rừng/lối mòn, chọn lá bằng chạm sát phía trên lá (552,239), đặt lá rồi chạm cầu để qua suối; đồng cỏ không nhà; đi tiếp mới tới sân. Chạm nền tại bước lá/xẻng/khăn/nến/hộp/thư không vượt nhiệm vụ; chạm vật tương ứng mới chạy. Bánh xuất hiện trước khăn, trải khăn tại cùng sân, chạm bánh mới ăn mừng; 182 frame `final-celebrate-*` ghi nhận pháo giấy và Usagi nhảy. Chạm hộp chỉ hiện thư, chạm phong thư mới mở dialog. PC 1280×720 không tràn ngang; Tab hiện control đọc thư, Enter mở được. Reload ở 667×375 giữ thư và không tự mở dialog; console warn/error rỗng. Viewport/touch override đã được trả về mặc định sau kiểm tra.

Ảnh cuối gồm `final-meadow.png`, `final-leaf-placed.png`, `final-picnic-ready.png`, `final-freeplay-844.png`, `final-letter-discovered.png`, `final-letter-open.png`, `final-keyboard-pc.png`, `final-restored-667.png`. Các ảnh/frame không có tiền tố final thuộc những build đầu của lượt tactile-story; không thay thế kiểm chứng toàn bộ matrix bên dưới.

### Giới hạn hiện tại

- Giới hạn lịch sử tactile-story: musicUrl còn null ở baseline đó; đã thay bằng nhạc cục bộ trong continuous-music bên trên.
- iPhone Safari/Chrome thật, notch/browser bars/cuộc gọi, FPS và máy iPhone tối thiểu chưa được kiểm tra. Desktop touch emulation không thay thế thiết bị thật.
- Sprite front/back vẫn là still art; choreography sửa không đồng nghĩa đã có walk sheets hoặc người dùng đã duyệt motion.
- WebGL context recovery thật, toàn bộ bàn phím, mọi trạng thái lỗi và các hàng Drive chưa có ghi nhận riêng chưa được xác nhận.
- Netlify deployment chưa được xác nhận; bản ZIP để người dùng tự tải lên. Cảnh báo chunk build còn tồn tại.

## Bằng chứng lịch sử trước tactile-story

### Revision sông và đồng cỏ — lịch sử

Tuyến của lượt lịch sử này: `orbit → forest → trail → waterfall → meadow → cottage → dig → picnic → freeplay`. Canonical pipeline đã chạy ngày 23/10/2026: comment-lint, worktree-lint, TypeScript, Vitest 54/54 test trong 6 file, production build đều exit 0. Receipt tại `.git/harness-ci/result.json`; JS `index-Q98f-0HX.js` khoảng 629 kB, còn cảnh báo chunk >500 kB.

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

## Checkpoint hiện tại

Envelope v2 giữ semantic progress; save v1 bị loại. Save v2 cũ thiếu trường `letter` được chuyển thành `hidden`; giá trị khác hidden/revealed/read hoặc thư đã lộ trước freeplay bị loại.

Nhịp dig chưa commit được phát lại từ đầu sau reload; reveal đã commit giữ bánh và dòng thoại. `leafPlace` giữ selected cho tới completion đúng token; reload khi đang đặt quay về selected để chạm lá đặt lại. Chuẩn bị picnic bị ngắt quay về trạng thái khăn chưa trải, phải chạm khăn lại trước nến. `openTin` bị ngắt trở về freeplay với thư còn ẩn để mở hộp lại; thư đã revealed/read giữ qua reload. Không tự mở dialog thư khi restore; chỉ hành động letterRead hợp lệ mới mở.

Pause trong cùng phiên giữ elapsed, khác với reload. Generic primary không còn thay cho leaf/dig/picnic/candle/tin/letter actions; các mô tả primary/skip của receipt lịch sử không phải procedure hiện tại.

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

- Ghi revision, bundle, viewport, coarse/fine pointer, DPR, trình duyệt và thiết bị thật. Kiểm tra console/Network cho sprite, font và audio.
- Canvas ở `#world canvas`; shell loading `.loading-screen`, lỗi `.fallback-screen`, dọc `.portrait-screen`, pause `.resume-screen`. Loading/portrait/fallback không có đường đọc thư tắt.
- WebGL/asset lỗi phải đưa tới fallback với Thử mở lại; chưa đánh pass lỗi thật nếu mới chỉ test mock.
- Mặc định âm thanh ON và full motion, kể cả save cũ. Trình duyệt vẫn cần gesture để mở audio context. Menu chỉ Tiếp tục và Quay lại từ hành tinh; không còn checkbox âm/chuyển động hay Xem nhanh.
- Năm clip local trong `/assets/audio/` dành cho Usagi/Hachiware; Chiikawa dùng tổng hợp. Xem [nguồn âm](AUDIO-SOURCES.md). Không có microphone hoặc đăng nhập. Nhạc sinh nhật Sharou Track 2 được giải gói từ birthday-music.json cùng origin.
- Kiểm tra key `ngot-birthday-v1` với envelope v2; dữ liệu hỏng hoặc storage không khả dụng không được crash.

## Drive

Đây là procedure của implementation hiện tại. Chỉ các bước được ghi riêng trong runtime mới có kết quả; các hàng còn lại là tiêu chí cần thử.

| Journey | Entry/control | Kết quả cần quan sát |
| --- | --- | --- |
| Orbit | Chạm nền/canvas; Enter hoặc Space ngoài control | Hành tinh quay, không lộ nhà/thác/bánh; bắt đầu vào rừng |
| Thoại và travel | Chạm bất kỳ vùng không phải control; Enter/Space | Mỗi chạm hợp lệ tiến một dòng; drag/tap đúp/control không nuốt nhiều dòng; animation khóa input |
| Thoại dài | Câu dài ở 667×375, 844×390 và PC | Tên có dòng riêng, thoại đủ chỗ, không che tên/mặt/đạo cụ nhiệm vụ |
| Cầu lá | Chạm chính lá để chọn → chạm lại đặt → chờ completion → chạm cầu lá | Chạm nền không làm nhiệm vụ; hai đầu lá tựa đá; không qua khi đang đặt; trio qua cầu theo thứ tự |
| Đồng cỏ | Sau crossing → đọc thoại → chạm nền đi tiếp | Đồi và đường uốn lượn, chưa thấy nhà; đi tiếp riêng mới tới cottage, movement giữ hướng và khoảng cách hợp lý |
| Đào | Sau thoại cottage, chạm xẻng/gò đất | Chạm nền không đào; hộp được đào/phủi/mở tại sân; bánh chỉ lộ đúng nhịp |
| Nhạc lộ bánh | Chạy từ trước dig qua reveal | Không phát trước khi lộ bánh; bắt đầu theo cue, không restart theo thoại; pause/resume giữ vị trí. Có test cue; chưa nghe trên iPhone thật |
| Trải khăn | Sau reveal và thoại, chạm khăn gấp | Không có khăn tương tác trước đào; khăn mở tại chỗ rồi đặt bánh; không wipe lá/travel lại; lời chúc sau completion |
| Sinh nhật | Sau thoại picnic, chạm nến trên bánh | Không dùng microphone; nến tắt, có động tác chúc mừng/sao/pháo giấy; không che mặt; chạm nền sau đó vào freeplay tại chỗ |
| Đồ chơi | Chạm sao, lá và ba nhân vật trong canvas | Vùng chạm gắn đồ vật, nền không kích hoạt; text/hình cùng ý nghĩa, sao không bị mặt/khăn che; lặp được |
| Tìm thư | Freeplay: gợi ý trong hộp → chạm hộp → đợi mở → chạm phong thư | Không có nút đọc thư trực tiếp; mở hộp mới lộ thư; thư đọc/scroll/đóng được, đóng rồi Tiếp tục trở lại đúng scene |
| Menu/bàn phím | Menu/Esc; Tab tới `.keyboard-action` và `.keyboard-toys` | Menu đúng hai mục; Tab làm hiện control bàn phím có focus; Enter/Space trên action thực hiện tác vụ tương ứng, Enter/Space nền chỉ tiến thoại/đường, không vượt puzzle |
| Âm thoại | Sau gesture, đi qua thoại/reaction; pause trong khi decode | Clip theo nhân vật/nội dung, không phát nani cho lời chúc; không chồng/phát muộn sau pause, không restart nhạc theo voice cancel |
| Pause chồng nhau | Menu/thư + ẩn tab; portrait giữa cross/dig/openTin | Không gỡ nhầm pause khác; trở lại cần Tiếp tục, giữ dòng/beat, không nhân đôi cue |
| Reload | Thoại, leaf selected/placed, dig/reveal, preparePicnic, openTin/letter | Giữ semantic progress đã commit; nhịp chưa commit retry được bằng đúng vật; không mở thư sớm hoặc tự mở dialog |
| Replay | `.orbit` trong menu | Về hành tinh, reset tiến trình/thư/nhạc; callback/token cũ không làm scene mới nhảy |
| Context/asset lỗi | Chặn asset hoặc tạo WebGL, mất/khôi phục context | Có fallback/retry; khôi phục cần explicit resume; không còn đọc thư tắt; GPU recovery thật phải có bằng chứng riêng |
| Motion | Mở từ save cũ và hệ điều hành bật reduced motion | App vẫn mặc định full motion theo yêu cầu; không có setting đổi mode. Nhánh reduced-motion nội bộ có test không thay cho UI hiện tại |

Chạy PC thường và touch emulation 844×390, 667×375, 390×844. Portrait gate cần coarse pointer, đổi size đơn thuần trên fine-pointer không đủ. Sau đó kiểm tra iPhone Safari/Chrome thật, safe area/browser bars, xoay máy, rời tab hoặc cuộc gọi. Không suy pass thiết bị thật từ desktop emulation.

## Evidence

Lưu log lệnh cùng exit, revision, screenshot/video theo scene và viewport, console/network errors, phiên bản OS/browser. Gắn evidence với cùng revision/source đã build; ghi từng kết quả pass/fail/unverified. Ảnh mock lịch sử ở `docs/mockups/previews/` chỉ chứng minh mock lịch sử. Không khẳng định art được duyệt, âm chạy trên iPhone, FPS hoặc deployment nếu chưa quan sát.

## Cleanup

Dừng đúng process/session preview do phiên kiểm tra tạo khi không còn cần; không dừng server khác hoặc xóa asset gốc. Nếu giữ preview để người dùng mở, ghi URL/port và cách dừng session. Khôi phục chặn asset/context mô phỏng, xóa riêng checkpoint thử khi cần chạy từ đầu. Không đưa cache, `node_modules`, `dist` hoặc helper tạm vào Git.

## Helpers

Dùng công cụ browser sẵn có và control công khai, không thêm phím developer nhảy cảnh. Các test Vitest gọi public reducer/checkpoint. Thử lại từ đầu bằng menu Quay lại từ hành tinh, hoặc xóa riêng key checkpoint trong môi trường test; không clear toàn bộ storage tùy tiện. Controls canonical CI/review do Manager quản lý; xem config/log hiện tại thay vì suy enforcement từ tài liệu. Nếu RTK làm output sai định dạng, `rtk bypass` dùng để lấy output thật theo RTK.md.
