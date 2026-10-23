# Nguồn âm thanh

Đối chiếu file cục bộ ngày 23/10/2026. Người dùng cung cấp các trang Myinstants; dự án chọn năm clip bên dưới. HTML trang nguồn và MP3 tải gốc nằm tại `artifacts/local/audio-sources/`. Năm file được đưa vào `public/assets/audio/` có SHA-256 trùng bản tải gốc, không nén lại hoặc chuyển mã.

Đây là bản đăng trên nền tảng cộng đồng. Tên trang và việc tải được file không chứng minh bản ghi do chủ sở hữu Chiikawa phát hành chính thức, người tải có quyền cấp phép, hoặc dự án đã có giấy phép tái sử dụng. Tài liệu này ghi provenance kỹ thuật; không phải chứng nhận bản quyền. Clip là tiếng phản ứng ngắn, không đọc hoặc dịch đầy đủ câu thoại tiếng Việt.

## Năm clip được chọn

| File trong `public/assets/audio/` | Bytes | Trang người dùng gửi | MP3 nguồn |
| --- | ---: | --- | --- |
| `usagi-yaha.mp3` | 53376 | [usagi yahaaaaaa](https://www.myinstants.com/en/instant/usagi-yahaaaaaa-49847/) | [MP3](https://www.myinstants.com/media/sounds/usagi-yahaaaaaa.mp3) |
| `usagi-una.mp3` | 10752 | [chiikawa usagi una](https://www.myinstants.com/en/instant/chiikawa-usagi-una-63012/) | [MP3](https://www.myinstants.com/media/sounds/chiikawa-usagi-una.mp3) |
| `usagi-haiyaha.mp3` | 25580 | [Haiyaha!](https://www.myinstants.com/en/instant/haiyaha-15850/) | [MP3](https://www.myinstants.com/media/sounds/haiyaha.mp3) |
| `hachiware-oi.mp3` | 46530 | [Hachiware - Oi](https://www.myinstants.com/en/instant/hachiware-oi-6090/) | [MP3](https://www.myinstants.com/media/sounds/hachiware-oi_FYOX2Q7.mp3) |
| `hachiware-nani.mp3` | 17516 | [nani nani](https://www.myinstants.com/en/instant/nani-nani-41887/) | [MP3](https://www.myinstants.com/media/sounds/nani-nani.mp3) |

| File | SHA-256 |
| --- | --- |
| `usagi-yaha.mp3` | `24c90a762dac639c710e50498ce75faf20fac18d9ffd2a9eaebc2cbef332ef95` |
| `usagi-una.mp3` | `0cb4219ad51b20580479f5f3a1b6d1762e50c30fa9f8238d791740227647cbc5` |
| `usagi-haiyaha.mp3` | `2f1fdff7b4ead618cd5a6c8e2a5a3bd0f632dc3ef4d7ec93a0347952b4639993` |
| `hachiware-oi.mp3` | `a01cd6b367ab1d11083d2108fb6ae02823a154c7fe7b79b9e93916c7df757098` |
| `hachiware-nani.mp3` | `14ceabe575ce67ad800ced0a9b171379db9c8637f69caf167dcc33085da0c808` |

Bản tải gốc mang tên slug trang, ví dụ `usagi-yahaaaaaa-49847.mp3`; file HTML cùng stem ghi URL MP3. Không coi các clip khác trong thư mục evidence là asset đã được chọn, và không gán toàn bộ đợt link thứ hai cho Hachiware chỉ vì vị trí trong danh sách.

## Cách dùng trong game

- Usagi: mặc định yaha; câu Ura/Una chọn una; Yaha!!/Haiyaha chọn haiyaha.
- Hachiware: mặc định oi, bao gồm lời chúc sinh nhật; nội dung tò mò như “có gì”, “gì nhỉ”, “gì đấy”, “dấu lạ” chọn nani.
- Chiikawa chưa có clip được xác minh trong bộ chọn. Hiện dùng âm tổng hợp có cấu hình riêng; không được mô tả là giọng thật Chiikawa. Lỗi tải/decode clip cũng dùng fallback tổng hợp theo nhân vật.
- Âm mặc định OFF. Gesture tạo/resume một AudioContext, preload/decode buffer cục bộ rồi phát trong chính context đó. Pause, mute, lời thoại mới và dispose hủy yêu cầu cũ; không để decode chậm phát lại cue đã hết hạn.

Kiểm thử mock audio xác nhận lựa chọn và vòng đời yêu cầu; chưa chứng minh loa, chính sách autoplay hoặc playback trên iPhone thật. Không có nhạc nền hoặc yêu cầu microphone.
