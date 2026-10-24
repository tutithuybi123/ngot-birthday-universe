# Sửa lời thoại và chữ trong game

Phần chữ hiển thị trong lúc chơi được quản lý trong `src/content.ts`, trong `gameCopy`. Tiêu đề và mô tả trang HTML vẫn nằm trong `index.html`; `birthdayContent` là nội dung thư riêng, được xuất riêng:

- `scenes`: tên cảnh và lời thoại theo đúng thứ tự hiện tại.
- `guidance`, `actions`: gợi ý và nhãn nút.
- `ui`: menu, màn hình dọc, thông báo, trợ năng, trạng thái và lời nhắc.
- `animationText`, `cutsceneCues`: câu hiện khi nhân vật đi, đào, mở hộp hoặc chúc mừng.
- `toyReactions`, `worldText`: phản ứng khi chạm nhân vật/đồ chơi và câu viết trên lá.
- `birthdayContent` (ngoài `gameCopy`): nội dung bức thư, tên người nhận và đường dẫn nhạc.

Chạy `npm run copy:export` để tạo `docs/COPY-ALL.md`, bản chép đầy đủ theo từng đường dẫn nguồn và nhóm lời thoại. Sửa catalog trong `src/content.ts` rồi xuất lại; không sửa bản chép xuất tự động.

`birthdayContent.paragraphs` là thư mời gặp tối nay trong game, không giới hạn 40 từ. `docs/LETTER.txt` là bản xuất của thư này. Lời chúc 40 từ để viết trên thiệp giấy nằm riêng ở `docs/CARD.txt`; sửa trực tiếp file đó, không ảnh hưởng game và không bị lệnh xuất ghi đè.

Ba giọng cần giữ khác nhau: Chiikawa nói ngắn, hiền và hơi rụt rè; Hachiware thân thiện, dễ hiểu và gợi ý bước kế tiếp; Usagi chủ yếu dùng tiếng kêu ngắn như “Ura!” hoặc “Yaha!” rồi thể hiện bằng hành động. Lời thoại là tiếng Việt nói tự nhiên, không cần biến câu nào cũng thành thơ hay thêm dấu ba chấm.

Khi sửa chữ, giữ nguyên các ID, số dòng và thứ tự hội thoại trong từng cảnh. Lưu trò chơi cất `scene` và `dialogueIndex`; đổi số dòng có thể khiến lượt chơi đang dở nhảy dòng hoặc bị bỏ checkpoint. Nếu cần thêm, xóa hoặc chuyển dòng, hãy cập nhật riêng cấu trúc checkpoint trước. Các cụm “có gì nhỉ?”, “Ura!” và “Yaha!!” hiện còn được dùng để chọn biến thể âm thanh, nên giữ chúng nguyên vị trí hoặc bổ sung khóa giọng tách biệt trước khi viết lại.

Đừng sửa nhãn menu nếu không chủ ý đổi điều khiển. Chữ trên chiếc lá được vẽ vào canvas texture lúc dựng cảnh, nên phần đó cũng phải còn vừa khung sau khi đổi.

