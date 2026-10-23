# Kiến trúc implementation

Vite + TypeScript thuần + Three.js, một renderer và một chủ sở hữu tiến trình. [contracts.ts](../src/contracts.ts) là ranh giới chung của story, shell và renderer.

## Mã hiện có

```text
src/
  main.ts, app.ts, styles.css, content.ts, contracts.ts
  story/script.ts, progression.ts, checkpoint.ts
  platform/viewport.ts, audio.ts
  world/index.ts, resources.ts, characters.ts, props.ts, orbit.ts, landscape.ts, choreography.ts
public/assets/sprites/chiikawa.png, hachiware.png, usagi.png
tests/progression.test.ts, checkpoint.test.ts
```

| Owner | Trách nhiệm và ranh giới |
| --- | --- |
| `story/progression.ts` | Reducer/controller duy nhất giữ scene, dòng thoại, lá, reveal, picnicPrepared, nến và animation token; từ chối sai phase, stale token, completion lặp và tiến trình lúc pause |
| `story/script.ts` | Thoại nguyên câu, tên nhân vật và cảnh; không điều khiển renderer |
| `story/checkpoint.ts` | Encode/decode version 2, chỉ chấp nhận tổ hợp finite state hợp lệ; không lưu timer/mesh/frame |
| `app.ts` | Lắp DOM/world/controller; cooldown input 280 ms; lý do pause menu/letter/portrait/hidden/context; fallback, retry và explicit resume |
| `content.ts` | Lời chúc chung có thể sửa; không chữ ký hoặc dữ kiện riêng tự đặt |
| `world/index.ts` | Một WebGLRenderer/camera/loop; raycast, beat, chuyển cảnh, đồ chơi, context events và dispose |
| `world/orbit.ts` | SphereGeometry có texture đất trừu tượng, lớp mây, khí quyển và rotation khác tốc độ; không chứa địa điểm truyện |
| `world/landscape.ts`, `props.ts`, `resources.ts` | Cảnh mặt đất và đạo cụ bằng mesh/CanvasTexture; tài nguyên giải phóng cùng world |
| `world/characters.ts` | Load PNG, crop vùng nhân vật, giữ aspect/palette; bóng giả và chuyển động ảnh still |
| `world/choreography.ts` | Hình học vị trí và hướng nhìn cho chuyển động; back view/code choreography đang được worker sửa và cần evidence riêng |
| `platform/viewport.ts` | visualViewport, resize, coarse-pointer portrait gate; không khóa hướng máy |
| `platform/audio.ts` | Clip cục bộ theo nhân vật/nội dung, cache buffer decode trong AudioContext được resume sau gesture; fallback tổng hợp, cancel/pause/mute và generation gate; audio không quyết định truyện |

## Hành động và animation

DOM/raycast → `GameAction` → reducer → một snapshot → DOM + `World.update`.

World xuất `createWorld(container, emit, present?, react?): Promise<World>` với `update`, `resize`, `playToy`, `dispose`. Renderer báo `animationDone(token)`; reducer quyết định commit. Renderer sở hữu timeline caption và gọi `present(WorldCue)` gồm token, text, speaker tùy chọn và scene đang thấy. Shell chỉ nhận cue trùng animation đang chạy, giữ qua pause và xóa khi token đổi/kết thúc/replay; không tự đặt timer caption hoặc cập nhật DOM mỗi frame. Token tăng xuyên replay trong cùng runtime, callback cũ không thể hoàn tất beat mới. Chuyển cảnh surface dùng `travel` và khóa input cho tới completion; `enter`, `placeLeaf`, `cross`, `dig`, `preparePicnic`, `celebrate` có gate riêng. Không có hàng đợi tap.

`leafPlace` hoặc nút Đặt lá tạo token `placeLeaf`, vẫn giữ leaf=`selected` trong lúc lá di chuyển. Reducer chỉ commit `placed` khi token đó hoàn tất; trong nhịp này không được qua cầu, next hoặc skip. UI không tuyên bố hai đầu lá tựa vững trước completion. Test progression/checkpoint kiểm tra ca hợp lệ, token cũ/lặp và khôi phục lúc đặt lá bị gián đoạn; không coi số lượng test lịch sử là tổng hiện tại.

Tuyến hiện tại là orbit → forest → trail → waterfall → meadow → cottage → dig → picnic → freeplay. Cross hoàn tất mới travel ra meadow chưa thấy nhà; meadow cần xác nhận mới travel tới cottage. Xác nhận Đào cùng nhau ở cottage bắt đầu token dig tại chỗ. Sau reveal, Trải khăn picnic chạy preparePicnic ở cùng bãi cỏ; completion commit picnicPrepared rồi mới mở thoại chúc. Vào freeplay trực tiếp sau nến, không travel. Checkpoint dig chưa commit vẫn có thể cần một thao tác rõ để phát lại beat. Replay/restore không dùng transition không token che một scene trong khi thoại đã được mở.

Pause giữ beat đang chạy, renderer ngừng tăng thời gian. Rời tab, portrait, menu, thư và context loss có lý do độc lập; bỏ một lý do không tự gỡ các lý do khác. Trở lại có nút Tiếp tục. Reduced motion giữ thứ tự/thoại và đổi chuyển động theo state.

## Checkpoint

WorldReaction gồm toy, text và speaker tùy chọn. World sở hữu phản ứng đồ vật; shell nhận cùng callback cho nút DOM và raycast, hiện câu ngắn và phát âm theo speaker. Callback emit/present/react đều bị gate theo generation của world, token caption và trạng thái loaded/pause/freeplay tương ứng. Shell bỏ tiêu đề scene trên header để tránh lộ sinh nhật.

LocalStorage key `ngot-birthday-v1`, envelope version 2. Version 1 bị từ chối/reset về orbit, không migration tiến trình cũ. Snapshot ổn định lưu lựa chọn âm thanh/chuyển động, scene, thoại và semantic flags. Animation đang chạy được encode về mốc ổn định: travel về đầu cảnh đích; enter/placeLeaf/cross/dig/preparePicnic/celebrate về điểm bắt đầu beat chưa commit. Placement đang chạy về selected/ready và yêu cầu đặt lại, không được khôi phục thành cầu đã đặt. Reload giữa preparePicnic về picnic/ready với picnicPrepared=false; primary phải chuẩn bị lại trước nến. Reload không lưu frame hay tự cấp lại phần thưởng. Dữ liệu lỗi hoặc mâu thuẫn bị loại, ứng dụng về orbit. Storage bị chặn không làm mất đường chơi hoặc đọc thư.

Theo điều chỉnh acceptance STATE-03 của Manager, dig là một giao dịch atomic khoảng 5 giây. Không lưu riêng đoạn đào, phủi và mở: reload trước commit reveal về dig/ready, cakeRevealed=false, leaf=crossed; primary khởi động lại toàn bộ dig bằng token mới. Reveal đã commit và dòng thoại giữ nguyên sau reload. Pause trong cùng phiên giữ elapsed trong renderer, khác với checkpoint trên reload. Đây là giới hạn đã chấp nhận, thay thế lời hứa persistence từng beat con ở thiết kế ban đầu.

## Render và tài nguyên

Sphere mở đầu và landscape là hai cây scene riêng, không ghép hành trình lên mặt cầu. Ba PNG chính thức được crop bỏ tên ở runtime (247×273, 247×277, 247×357); không phải sprite sheet đi bộ. World hiện giới hạn DPR 1.6 và delta 0.05 s. Đây là cấu hình, chưa chứng minh FPS trên iPhone.

Back texture được dựng bằng code; choreography có kiểm tra tại `tests/choreography.test.ts`. Bộ 27 ca và live drive tám cảnh trước revision sông/đồng cỏ là snapshot lịch sử; xem kết quả mới và giới hạn ở [VERIFICATION.md](VERIFICATION.md). Recovery dùng renderer/asset giả lập. Geometry hoặc orchestration pass không chứng minh GPU recovery hay độ tự nhiên trên iPhone. Front-view PNG đã chấp nhận không tự cấp approval cho hình vẽ lưng mới.

Nunito Việt/Latin đóng gói từ `@fontsource/nunito`. Năm MP3 cục bộ được preload/decode vào cùng AudioContext đã gesture-resume; không dùng HTMLAudio.play để khởi động clip sau timer. Hachiware oi dùng cho lời chúc, nani cho nội dung tò mò; Usagi chọn yaha/una/haiyaha. Chiikawa/failure dùng âm tổng hợp. Nguồn và SHA-256 tại [AUDIO-SOURCES.md](AUDIO-SOURCES.md); mặc định sound OFF, không nhạc nền. Nút thư có tại menu, portrait, loading, fallback và pause. Khi tạo world thất bại hoặc quá thời gian chờ, shell có đọc thư/retry; context loss cũng có màn phục hồi.

## Build và hosting

Manifest/lockfile pin Three 0.186.1, Vite 8.3.5, TypeScript 7.0.2, Vitest 5.0.5. `npm run lint` là `tsc --noEmit`; `npm test` là `vitest run`; `npm run build` là `vite build`. Netlify build `npm run build`, publish `dist`, Node 22 (tối thiểu 22.12 cho công cụ hiện tại). Các controls/CI do Manager quản lý, không suy trạng thái enforcement từ kiến trúc này.
