# Theo dõi chỉnh sửa — 22/10/2026

Phản hồi người dùng là evidence cho duyệt thiết kế. Code/build/test chỉ chứng minh phần tương ứng, không thay việc duyệt art hoặc thiết bị thật.

| ID | Nguyên nhân | Evidence và phạm vi | Trạng thái | Điều kiện đóng |
| --- | --- | --- | --- | --- |
| ART-01 | Mascot đầu chưa giống reference | Người dùng xác nhận ba nhân vật hiện tại được ngày 22/10/2026; PNG chính thức crop bỏ tên, giữ palette/aspect | Đã chấp nhận still hiện tại | Giữ likeness; chuyển động transform ảnh still chưa phải walk sheet mới |
| ART-02 | Đạo cụ/môi trường chưa thống nhất thế giới | Có landscape/props bằng code, palette rừng/kem/nâu; chưa có xác nhận art runtime từ người dùng | Implementation có; chờ duyệt art | Xem render thật forest/waterfall/cottage/dig/picnic và đánh giá nét, tỉ lệ, chiều sâu |
| NARR-01 | Concept cũ chưa có hành trình | Truyện tám cảnh và luồng chơi đã được người dùng duyệt ngày 22/10/2026; shell đủ thoại/hành động | Duyệt truyện; đã implement | Manager drive và lưu evidence đúng thứ tự/reveal trước nghiệm thu runtime |
| ORBIT-01 | Hành tinh cũ lộ địa điểm | `world/orbit.ts` dùng SphereGeometry, lớp mây/khí quyển riêng; landscape không gắn lên cầu | Implementation có; chờ runtime evidence | Quan sát quay/che khuất và vào rừng, không có spoiler ở mọi phía |
| STATE-01 | Tap/callback/gián đoạn có thể nhảy beat | Reducer token, travel lock, input cooldown, pause reasons và checkpoint validator; 10 test pass ở lượt worker | Focused checks pass | Manager chạy double-tap, pause chồng, reload và stale/corrupt recovery trên journey thật |
| DEVICE-01 | Chưa xác nhận nền tảng đích | CSS ngang thấp, coarse-pointer portrait gate, safe-area và reduced motion đã có | Chưa xác nhận iPhone thật | Safari/Chrome iPhone thật, xoay/rời tab, controls không che mặt hoặc nằm dưới system UI |
| DEPLOY-01 | Chưa có hosting live | Netlify build/publish/Node22 config và production `dist` build được | Chưa xác nhận Netlify | Account/access, deploy thành công, URL/assets/visibility kiểm tra thật |
| ANIM-01 | Animation và logic chưa tự nhiên | Phản hồi mới nhất của người dùng: nhiều lỗi diễn hoạt và logic; Manager đang giao sửa choreography, kiểm tra động cơ từng nhịp | Open, đang sửa | Drive video đúng nhịp, không trượt/bật vô cớ, hành động có chuẩn bị và kết quả rõ |
| NARR-02 | Thoại chưa giải thích đủ nguyên nhân/hành động | Các nhịp trail, kế hoạch lá, dấu ở nhà cần dẫn dắt rõ và cho Ngọt biết tap tiếp làm gì | Open, chờ scope shell/story | Thoại ngắn có động cơ, không spoil bánh, phối hợp caption cutscene và chuyển động |

## Những bản đã được thay thế

Bốn concept đầu và mock năm khung vẫn ở `mockups/`; ảnh `desktop-board.png`, `revision-board.png` và số đo tương ứng là lịch sử phản hồi, không phải game tám cảnh hiện tại. Base vòng sửa mock: `5397789486f0c1063adf22b70c0a5f051e7a9252`.

## Ranh giới nội dung

Câu chuyện sinh nhật là tác phẩm mới do dự án sáng tác, tham chiếu tính cách từ báo cáo nguồn chính thức. Không giả là tập Chiikawa chính thức. Lời chúc trong `src/content.ts` hiện chung, không chữ ký hoặc ngày sinh tự đặt. Chưa có nhạc/file audio người dùng cung cấp; tone synth tùy chọn mặc định tắt.

## Đánh giá tiếp theo

Manager kiểm tra integrated patch, chạy procedure ở `VERIFICATION.md` và lưu artifact theo revision. Không đánh dấu resolved chỉ bằng số lượng asset, TypeScript, mock hoặc dự kiến animation. Mọi finding mới giữ ID ổn định và được gửi đúng owner; controls/review ledger thuộc Manager.
