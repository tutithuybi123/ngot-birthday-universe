# Luồng chơi: chuyến đi tìm bánh cùng Ngọt

Trạng thái: bản thiết kế để duyệt, chưa phải game đã chạy. Kịch bản sinh nhật và các sự kiện trong chuyến đi là nội dung mới cho món quà; tính cách nhân vật dựa theo `docs/research/CHIIKAWA-CANON.md`. Mục tiêu là một chuyến phiêu lưu tương tác ngắn, khoảng 5–7 phút, rồi ở lại nghịch trong picnic.

## Cảm giác chơi

Ngọt là người đang có mặt cùng Chiikawa, Hachiware và Usagi; góc nhìn đặt ở vị trí của Ngọt, không cần avatar riêng. Ba bạn chủ động rủ Ngọt đi, nhìn và nói trực tiếp với em. Người chơi đọc hoặc bỏ nhanh phần chữ, chạm để đi tiếp, chọn manh mối, giúp đặt lá và đào chiếc hộp. Không có game over, đồng hồ đếm ngược hay thao tác chính bắt buộc phải kéo chính xác.

Mỗi cảnh chỉ có một việc chính nhìn thấy rõ. Khi không ở trong lời thoại/cutscene, nút **Đi tiếp** hoặc vật thể đang chờ tương tác hiện rõ. Có thể bấm vật thể thay nút để làm cùng hành động. Kéo là lựa chọn thêm cho cảm giác nghịch; chạm vật rồi chạm điểm đặt luôn làm được nhiệm vụ trên điện thoại.

## Mở đầu: hành tinh đang quay

Hành tinh tròn, có những mảng lục địa trừu tượng, mây và dải xanh dịu. Không đặt địa danh hay điểm nhiệm vụ nào lên bề mặt; rừng xuất hiện sau khi camera hạ xuống scene riêng. Các scene rừng, thác, nhà và picnic không được mô hình hóa trên mặt cầu, kể cả nửa khuất. Vì vậy quay đủ một vòng cũng không hé mái nhà, thác nước, đường nhiệm vụ, bữa picnic hay bánh. Không bày các địa điểm thành sơ đồ trên mặt cầu.

Quả cầu tự xoay chậm quanh một trục hơi nghiêng. Một dải sáng chạy qua mép khí quyển, các lớp mây trôi chậm hơn mặt đất, vùng đang ở phía sau bị đường viền hành tinh che. Chuyển động có nhiều dấu hiệu lệch tốc độ để đọc thành một khối cầu trong không gian, thay vì một họa tiết phẳng xoay tại chỗ. Ngọt có thể chạm bất kỳ phần nào đang nhìn thấy của quả cầu hoặc nút **Ghé thăm**; cả hai đều chọn cùng một điểm hạ cánh được định sẵn trong rừng, không đợi bề mặt quay tới vị trí nào.

Ngọt chạm **Ghé thăm** hoặc chạm vào phần quả cầu đang nhìn thấy; cả hai mở cùng một chuyển cảnh ngay lập tức. Tán cây đi ngang tiền cảnh che khung hình; khi mở ra, camera đã thấp ngang tầm nhóm bạn ở trong rừng. Không cần chờ quả cầu xoay, và không dựng quả địa cầu với toàn bộ cốt truyện lộ trên mặt.

## Luồng cảnh và tiến trình

| ID | Cảnh và trạng thái | Hành động của Ngọt | Chuyển cảnh và phản hồi |
| --- | --- | --- | --- |
| `orbit` | Quả cầu tròn quay giữa trời, không có địa danh/nhiệm vụ/bánh trên bề mặt | Chạm **Ghé thăm** hoặc bất kỳ phần quả cầu nào đang nhìn thấy | Cùng vào một điểm hạ cánh trong rừng; camera zoom xuyên mây, tán cây lướt che màn hình rồi mở ra. |
| `forest` | Cả ba bạn gặp Ngọt dưới tán cây; chỉ thấy lối mòn, không thấy đích | Chạm **Đi cùng các bạn** sau lời mời | Nhóm nhập vào lối mòn; camera theo sau ở độ cao nhân vật. |
| `trail` | Dấu vụn kỳ lạ trên đất chạy về phía tiếng nước | Chạm dấu vụn để xem; sau đoạn phản ứng có nút **Theo dấu** | Một bạn bước lên trước, camera men theo các thân cây đang lướt qua hai bên. Tiếng nước dẫn vào cảnh thác. |
| `waterfall` | Thác và một hồ nước nông chắn ngang con đường; một chiếc lá lớn có gân nằm gần bờ, hai đầu hồ có phiến đá làm điểm tựa | Chạm lá, rồi chạm phiến đá phía bên kia; có thể kéo lá thay thế | Lá trượt thành cầu qua mặt hồ và tựa lên đá hai đầu. Cả nhóm đi qua lần lượt; giọt nước lướt qua ống kính để chuyển sang mái nhà thấp sau cây. |
| `cottage` | Nhà gỗ nhỏ khuất trong rừng; vệt vụn dừng cạnh xẻng đồ chơi, tờ giấy vẽ khăn picnic và gò đất có nơ | Chạm dấu lạ hoặc tờ giấy để báo nhóm | Các bạn quây lại bên gò đất. Hộp và chiếc bánh chưa lộ diện; Ngọt xác nhận ở beat tiếp theo. |
| `dig` | Cutscene liên tục quanh chỗ vùi hộp; đất khô được phủi khỏi chiếc hộp thiếc kín trước | Chạm **Đào cùng nhau** đúng một lần để bắt đầu; có nút **Bỏ qua** nếu Ngọt muốn bỏ qua diễn hoạt | Chiikawa gạt đất, Hachiware lấy hộp, cả nhóm phủi sạch hộp rồi mở nắp. Bánh mới lộ ra sau khi hộp sạch và mở. Không cho đất dính lên bánh. Sau phản ứng, nút **Tới picnic** chuyển cảnh. |
| `picnic` | Khăn picnic mở ra cạnh nhà; bánh đặt ở giữa, các bạn nói lời chúc | Chạm **Thổi nến**, không dùng microphone; sau phản ứng chạm **Ở lại chơi** | Ba bạn dọn chỗ, đặt bánh và nến; ánh sáng hoàng hôn ấm dần. Lời chúc sinh nhật hiện để Ngọt đọc trước khi vào freeplay. |
| `freeplay` | Không gian picnic vẫn sống động; nhóm bạn còn ở cùng Ngọt | Chạm/kéo những món nghịch được, xem phản ứng, hoặc **Chơi lại chuyến đi** | Không tự động đưa Ngọt về trang đầu. Giữ lời chúc có thể đọc lại trong cảnh này; chơi lại bắt đầu từ `forest` hoặc cho tuỳ chọn xem lại hành tinh. |

## Nhịp chơi trong mỗi cảnh

1. Camera đến vị trí mới, dừng và cho cảnh thở trong khoảng 0.5–1 giây.
2. Nhân vật gần Ngọt nhất nhìn về phía em. Một câu ngắn hiện trong bong bóng thoại ở vùng không che mặt và vật cần chạm.
3. Câu thoại hiện nguyên câu, không typewriter. Một lần chạm **Tiếp** đi đúng một dòng; nhận một sự kiện cho mỗi cử chỉ và chặn chạm đúp ngoài ý muốn trong khoảng đích ban đầu 250 ms sau khi đổi dòng.
4. Sau câu trả lời/chỉ dẫn cuối, điểm tương tác sáng nhẹ, không nhấp nháy liên tục. Nhãn thao tác kèm biểu tượng tay/chạm luôn hiện cho mục tiêu chính.
5. Một lần chạm xác nhận tương tác; trạng thái đổi ngay, hiệu ứng chạy rồi mới nhận thao tác của cảnh sau. Các chạm lặp trong lúc đổi cảnh không được xếp hàng.

Ngọt có thể bỏ hết chữ trong một cảnh bằng nút **Xem nhanh** trong menu; nút đó đi tới điểm tương tác của cảnh. **Bỏ qua** là lựa chọn riêng để hoàn tất cutscene đào tới trạng thái reveal ổn định, không làm biến mất chiếc bánh hay lời chúc. Không có chạm tồn đọng được phát lại ở cảnh tiếp theo.

## Chuyển động dự kiến

Đây là đích cảm giác để dựng sau khi duyệt, không phải số đo runtime:

| Chuyển động | Dự kiến | Cảm xúc |
| --- | --- | --- |
| Quả cầu tự quay | Một vòng chậm khoảng 50–70 giây; khi hệ điều hành bật giảm chuyển động, mặc định dừng hoàn toàn. Menu có công tắc **Bật chuyển động nhẹ** theo lựa chọn | Êm, tò mò; điểm vào cố định dù mặt cầu quay hay đứng yên. |
| Hạ cánh/zoom vào rừng | 1.0–1.4 giây; tán cây che khung ở giữa nhịp | Cảm giác đi vào một thế giới riêng, không phải phóng qua bản đồ nhiệm vụ. |
| Theo đường rừng và tới thác | 0.6–0.9 giây sau khi xác nhận | Tán lá tạo wipe tự nhiên, giữ hướng tiến về phía trước. |
| Đặt lá và qua hồ | 0.5–0.8 giây đặt cầu; bước qua chậm 1.5–2.0 giây | An toàn, đáng yêu; bóng và gợn nước giúp lá đọc rõ trên nền. |
| Nhận ra dấu quanh nhà | 0.3 giây lóe ánh sáng; nhân vật cúi ngó | Nhỏ và bí mật, có một khoảng ngạc nhiên trước cutscene. |
| Đào và mở hộp | 3–5 giây, 3 hành động rõ; điểm mở hộp giữ khoảng ngừng 0.6 giây | Hồi hộp nhẹ rồi vui; ưu tiên khuôn mặt/động tác và hé bánh ở nhịp cuối. |
| Picnic và lời chúc | 0.8 giây đặt bánh; nến sáng trước chữ 0.4 giây; chữ hiện 0.5–0.8 giây sau | Khoảnh khắc sinh nhật là điểm dừng để Ngọt đọc, không cắt ngay sang menu. |

Chuyển động chính dùng easing vào nhẹ, dừng êm; nhân vật đi theo nhịp của riêng mình. Chuyển cảnh không rung camera hoặc xoay màn hình. Khi giảm chuyển động bật, camera dissolve/cross-fade thay zoom nhanh, quả cầu đứng yên mặc định, hiệu ứng môi trường vẫn tinh tế; Ngọt có thể chủ động bật lại quả cầu quay nhẹ trong menu. Âm thanh không cần thiết để hiểu hành động.

## Giao diện, xoay máy và gián đoạn

- Game chiếm gần hết khung hình ngang; không có các thẻ cảnh cuộn dọc. Chỉ giữ một vùng thoại, một nút hành động chính và nút menu nhỏ.
- Điện thoại dọc hiện màn nhắc xoay máy, giữ nguyên scene và tiến trình; không khóa hướng bằng quyền hệ thống. PC giữ cửa sổ bình thường và dùng chuột tương ứng với chạm.
- Nút menu có âm lượng, giảm chuyển động, xem lại lời chúc và tiếp tục. Tắt âm thanh không chặn câu chuyện.
- Rời tab, cuộc gọi hoặc xoay máy giữa cảnh chỉ dừng animation và giữ đúng scene, dòng thoại và beat có nghĩa; trở về không tự đọc thêm dòng thoại hay kích hoạt vật thể.
- Checkpoint lưu scene và mốc có nghĩa đã hoàn tất, không lưu khung hình animation. Khi tải lại, mở mốc ổn định gần nhất, giữ lựa chọn âm thanh và giảm chuyển động. Đặt lá chưa hoàn tất trở lại trạng thái đã chọn lá; đặt lá hoặc qua cầu đã commit vẫn được giữ.
- **Điều chỉnh acceptance STATE-03:** cutscene đào hiện là một nhịp atomic khoảng 5 giây, không có checkpoint riêng cho đào/phủi/mở. Reload trước reveal trở lại dig chưa mở hộp; Ngọt chạm **Đào cùng nhau** để phát lại toàn bộ nhịp chưa commit từ đầu. Reveal đã commit giữ nguyên bánh và dòng thoại hiện tại, không đào lại. Đây là thay đổi rõ so với yêu cầu lưu từng beat con trước đó, không phải khả năng đã có trong mã. Pause do đổi hướng/rời tab trong cùng phiên vẫn giữ tiến độ animation; reload không giữ frame hoặc các beat con đào.
- Từ mọi scene, kể cả màn nhắc xoay máy và khi bỏ qua diễn hoạt, mục **Đọc lời chúc** luôn mở được thư sinh nhật. Khi chơi lại, bắt đầu lại ở rừng; có lựa chọn riêng để xem lại quả cầu trước đó.
- Không có trạng thái thua. Chạm nhầm dấu hoặc vùng gần lá chỉ tạo phản hồi nhẹ; vật cần thiết vẫn ở vị trí dễ thấy. Có thể quay lại thử, và luôn có cách chạm thay cho drag.

## Chủ sở hữu trạng thái

Một luồng truyện quyết định scene, dòng thoại, điểm tương tác đang mở và animation token đang chạy. Cảnh 3D vẽ trạng thái ấy và gửi lại các sự kiện đơn giản (tap, select, animation-complete, pause/resume); camera không tự đánh dấu tiến trình. Timeline trong nhịp đào thuộc renderer, chưa có persistence riêng cho từng đoạn đào/phủi/mở. Mục tiêu là không để thoại, camera và nhiệm vụ mỗi nơi có một trạng thái cảnh riêng.

Các cổng đi tiếp: `orbit → forest → trail → waterfall → cottage → dig → picnic → freeplay`. Checkpoint giữ scene hiện tại và semantic beat, không giữ đúng frame. `freeplay` là điểm dừng an toàn: chơi lại chuyến đi từ `forest`, xem lại `orbit` tùy chọn, hoặc đọc thư sinh nhật. Thư cũng có lối mở trực tiếp ở mọi cảnh, kể cả portrait/fallback UI; không khóa sau mini-game, không đưa quà riêng khác vào để mở khóa.

## Thứ tự dựng được đề xuất

1. Dựng một khung rừng đứng yên với nhân vật và lớp thoại để duyệt chất hình/cỡ chữ ngang.
2. Dựng orbit bằng khối cầu và vật liệu đất/mây trừu tượng; camera vào scene rừng riêng bằng một transition che kín.
3. Nối rừng, lối mòn và thác; kiểm tra thao tác lá bằng tap trước, thêm drag khi tương tác đã rõ.
4. Dựng mặt tiền nhà, clue, cutscene hộp bánh và picnic; kiểm tra reveal không hở bánh trước nhịp mở.
5. Chỉ sau khi nhịp cảnh/nhân vật được chốt, tinh chỉnh nền, lá, bụi, gợn nước và âm thanh tùy chọn; kiểm tra lần lượt trên màn hình landscape nhỏ và PC.

Các cảnh có thể dùng cùng cỏ, đá, cây, lớp sương, vài hiệu ứng sprite/code và nhân vật sprite hiện có. Cần tư thế riêng cho đi cùng, cúi chỉ dấu, giữ lá, đào, nâng nắp hộp và vui quanh bánh; ảnh reference tĩnh không tự thành animation. Các nhân vật đã được người dùng chấp nhận trong lần góp ý gần nhất; bảng màu và tỉ lệ cần giữ xuyên suốt.

## Điểm nghiệm thu thiết kế

- Bắt đầu ngoài không gian với một hành tinh cầu quay, không có điểm nhiệm vụ nào gắn lên bề mặt. Chạm nút **Ghé thăm** hoặc phần cầu đang thấy đều hạ cánh vào cùng scene rừng. Quay đủ một vòng không lộ rừng, nhà, thác, đường nhiệm vụ, bánh hay picnic.
- Chạm để vào rừng, nghe lời mời của cả nhóm và được các bạn nói trực tiếp với Ngọt.
- Đi qua rừng, tới thác và dùng lá vượt mặt nước nông; không leo/lội vào dòng thác nguy hiểm.
- Tới nhà, lần dấu vụn và khởi động cutscene đào bằng một lần chạm; hộp được phủi sạch trước khi mở ra và bánh lộ nguyên vẹn. **Bỏ qua** kết thúc diễn hoạt an toàn tới beat reveal.
- Tới picnic, có lời chúc riêng và chơi tiếp; toàn bộ đường chính chơi bằng tap, kéo là tùy chọn.
- Chạm nhanh không nuốt cả hội thoại, nhấp nhầm không kích hoạt chuỗi hành động khác; đổi hướng/tab khi làm lá/đào không mất checkpoint hay lặp cue/phần thưởng đã commit.
- Storyboard `docs/STORYBOARD.md` dùng chung tám ID cảnh với tài liệu này trước khi vào implementation.

Chưa kiểm chứng chuyển động, Three.js, trình duyệt iOS/Safari, tốc độ khung hình, thiết bị thật hay deployment Netlify. Các thời lượng trên là hướng diễn hoạt để review, không phải benchmark.
