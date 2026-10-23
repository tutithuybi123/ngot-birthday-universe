import type { CharacterId, SceneId } from '../contracts';

export interface Dialogue { speaker: CharacterId; text: string }
export const characterNames: Record<CharacterId, string> = { chiikawa: 'Chiikawa', hachiware: 'Hachiware', usagi: 'Usagi' };
export const scripts: Record<SceneId, Dialogue[]> = {
  orbit: [],
  forest: [
    { speaker: 'hachiware', text: 'Ngọt đến rồi! Cậu đi cùng tụi mình nhé?' },
    { speaker: 'chiikawa', text: 'Ngọt… tớ vui vì cậu tới.' },
    { speaker: 'hachiware', text: 'Tụi mình đang tới căn nhà bên kia rừng. Đi theo lối này nhé.' },
    { speaker: 'usagi', text: 'Ura!' },
  ],
  trail: [
    { speaker: 'chiikawa', text: 'Ngọt nhìn này… có mấy vụn nhỏ trên đường.' },
    { speaker: 'hachiware', text: 'Chúng dẫn về phía tiếng nước. Mình nhìn kỹ một chút nhé.' },
    { speaker: 'usagi', text: 'Yaha!' },
    { speaker: 'hachiware', text: 'Cục to cạnh Usagi là quả sồi thôi! Nhìn xa giống một mẩu vụn thật.' },
    { speaker: 'chiikawa', text: 'Còn mấy vụn nhỏ… vẫn ở phía trước.' },
    { speaker: 'hachiware', text: 'Lối tới căn nhà cũng đi hướng đó. Ngọt cùng theo dấu nhé?' },
  ],
  waterfall: [
    { speaker: 'chiikawa', text: 'Nước chặn lối rồi… mình qua được không?' },
    { speaker: 'hachiware', text: 'Chỗ này nông, có hai hòn đá ở hai bờ. Mình làm cầu nhé.' },
    { speaker: 'chiikawa', text: 'Chiếc lá bên bờ… to vừa đủ kìa, Ngọt.' },
    { speaker: 'hachiware', text: 'Ngọt chọn lá, rồi đặt hai đầu lên hai hòn đá giúp tụi mình nhé.' },
    { speaker: 'usagi', text: 'Ura!' },
  ],
  meadow: [
    { speaker: 'chiikawa', text: 'Ra khỏi rừng rồi… trời rộng quá, Ngọt nhỉ.' },
    { speaker: 'hachiware', text: 'Con đường uốn qua đồng cỏ này sẽ đưa mình tới nhà. Đi thêm một đoạn nhé.' },
    { speaker: 'usagi', text: 'Yaha!' },
  ],
  cottage: [
    { speaker: 'hachiware', text: 'Tới nhà rồi! Trên tờ giấy kia có vẽ một chiếc khăn picnic.' },
    { speaker: 'chiikawa', text: 'Mấy vụn nhỏ… dừng ngay cạnh chiếc xẻng.' },
    { speaker: 'hachiware', text: 'Có cả một gò đất mới trước sân. Hình như ở đó có gì đấy.' },
    { speaker: 'usagi', text: 'Ura!' },
    { speaker: 'chiikawa', text: 'Usagi… cậu biết gì về chỗ này phải không?' },
    { speaker: 'hachiware', text: 'Ngọt muốn cùng đào thử không? Mình gạt đất nhẹ tay thôi nhé.' },
  ],
  dig: [
    { speaker: 'usagi', text: 'Yaha!' },
    { speaker: 'chiikawa', text: 'Quà của Ngọt…' },
    { speaker: 'hachiware', text: 'Bọn tớ chuẩn bị cho cậu đó.' },
    { speaker: 'hachiware', text: 'Tụi mình vừa giấu hộp ở đây để làm Ngọt bất ngờ.' },
    { speaker: 'chiikawa', text: 'Hộp đóng kín… bánh bên trong vẫn được bọc sạch sẽ.' },
    { speaker: 'hachiware', text: 'Còn những vụn trên đường là bánh quy Usagi mang theo đấy!' },
    { speaker: 'usagi', text: 'Yaha!' },
    { speaker: 'hachiware', text: 'Bãi cỏ ngay đây đẹp quá. Mình trải khăn, đặt bánh xuống rồi cùng mừng sinh nhật nhé.' },
  ],
  picnic: [
    { speaker: 'hachiware', text: 'Chúc mừng sinh nhật Ngọt!' },
    { speaker: 'chiikawa', text: 'Chúc Ngọt… hôm nay thật vui.' },
    { speaker: 'usagi', text: 'Yaha!!' },
    { speaker: 'hachiware', text: 'Ngọt nghĩ một điều ước nhé. Khi sẵn sàng, chạm Thổi nến là được.' },
  ],
  freeplay: [],
};

export const sceneNames: Record<SceneId, string> = {
  orbit: 'Một chuyến đi nhỏ', forest: 'Dưới tán rừng', trail: 'Những dấu lạ', waterfall: 'Chiếc cầu bằng lá',
  meadow: 'Qua đồng cỏ',
  cottage: 'Căn nhà bên rừng', dig: 'Một bí mật nho nhỏ', picnic: 'Sinh nhật của Ngọt', freeplay: 'Ở đây cùng nhau',
};
