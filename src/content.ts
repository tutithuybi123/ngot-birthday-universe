import type { AnimationKind, CharacterId, SceneId, ToyId } from './contracts';

export interface DialogueLine { speaker: CharacterId; text: string }
export interface CharacterLine { text: string; speaker?: CharacterId }

interface SceneCopy { name: string; dialogue: DialogueLine[] }

export const gameCopy = {
  characterNames: { chiikawa: 'Chiikawa', hachiware: 'Hachiware', usagi: 'Usagi' } satisfies Record<CharacterId, string>,
  scenes: {
    orbit: { name: 'Một chuyến đi nhỏ', dialogue: [] },
    forest: { name: 'Dưới tán rừng', dialogue: [
      { speaker: 'hachiware', text: 'Ngọt tới rồi! Đi cùng tụi mình nha?' },
      { speaker: 'chiikawa', text: 'Ngọt tới rồi… tớ vui quá.' },
      { speaker: 'hachiware', text: 'Tụi mình tới căn nhà bên kia rừng. Đi lối này nè.' },
      { speaker: 'usagi', text: 'Ura!' },
    ] },
    trail: { name: 'Những dấu lạ', dialogue: [
      { speaker: 'chiikawa', text: 'Ngọt ơi, trên đường có mấy vụn nè.' },
      { speaker: 'hachiware', text: 'Không biết phía trước có gì nhỉ? Mình theo thử nha!' },
      { speaker: 'usagi', text: 'Yaha!' },
      { speaker: 'hachiware', text: 'À, quả sồi thôi! Nhìn xa tớ tưởng vụn bánh.' },
      { speaker: 'chiikawa', text: 'Mấy vụn nhỏ vẫn ở phía trước…' },
      { speaker: 'hachiware', text: 'Đường tới nhà cũng hướng đó. Mình đi tiếp nhé?' },
    ] },
    waterfall: { name: 'Chiếc cầu bằng lá', dialogue: [
      { speaker: 'chiikawa', text: 'Nước chắn lối rồi… mình qua được không?' },
      { speaker: 'hachiware', text: 'Chỗ này nông thôi. Hai hòn đá đỡ được chiếc lá.' },
      { speaker: 'chiikawa', text: 'Lá to ghê… Ngọt thấy không?' },
      { speaker: 'hachiware', text: 'Ngọt chạm lá nhé. Tụi mình đặt hai đầu lên đá.' },
      { speaker: 'usagi', text: 'Ura!' },
    ] },
    meadow: { name: 'Qua đồng cỏ', dialogue: [
      { speaker: 'chiikawa', text: 'Ra khỏi rừng rồi… rộng quá, Ngọt nhỉ.' },
      { speaker: 'hachiware', text: 'Lối này tới nhà đó. Mình đi thêm chút nha.' },
      { speaker: 'usagi', text: 'Yaha!' },
    ] },
    cottage: { name: 'Căn nhà bên rừng', dialogue: [
      { speaker: 'hachiware', text: 'Tới nhà rồi! Tờ giấy vẽ khăn picnic nè.' },
      { speaker: 'chiikawa', text: 'Vụn nhỏ… dừng cạnh chiếc xẻng rồi.' },
      { speaker: 'hachiware', text: 'Gò đất mới trước sân này có gì nhỉ?' },
      { speaker: 'usagi', text: 'Ura!' },
      { speaker: 'chiikawa', text: 'Usagi… cậu biết gì à?' },
      { speaker: 'hachiware', text: 'Ngọt cầm xẻng nha. Mình đào nhẹ thôi.' },
    ] },
    dig: { name: 'Một bí mật nho nhỏ', dialogue: [
      { speaker: 'usagi', text: 'Yaha!' },
      { speaker: 'chiikawa', text: 'Quà của Ngọt…' },
      { speaker: 'hachiware', text: 'Bọn tớ chuẩn bị cho cậu đó.' },
      { speaker: 'hachiware', text: 'Tụi mình giấu hộp ở đây để làm Ngọt bất ngờ.' },
      { speaker: 'chiikawa', text: 'Bánh không dính đất nè.' },
      { speaker: 'hachiware', text: 'Vụn trên đường là bánh quy Usagi mang theo đó!' },
      { speaker: 'usagi', text: 'Yaha!' },
      { speaker: 'hachiware', text: 'Khăn ở ngay đây. Ngọt chạm vào khăn nha!' },
    ] },
    picnic: { name: 'Sinh nhật của Ngọt', dialogue: [
      { speaker: 'hachiware', text: 'Chúc mừng sinh nhật Ngọt!' },
      { speaker: 'chiikawa', text: 'Ngọt… sinh nhật vui vẻ nha.' },
      { speaker: 'usagi', text: 'Yaha!!' },
      { speaker: 'hachiware', text: 'Ước một điều đi Ngọt. Rồi chạm ngọn nến nhé!' },
    ] },
    freeplay: { name: 'Ở đây cùng nhau', dialogue: [] },
  } satisfies Record<SceneId, SceneCopy>,
  guidance: {
    orbit: 'Một hành tinh nhỏ đang chờ Ngọt. Chạm để ghé chơi nhé.',
    forest: 'Theo ba người bạn, mình cùng tới căn nhà bên kia rừng nhé.',
    trail: 'Theo những vụn nhỏ về phía tiếng nước, cũng là lối tới căn nhà.',
    waterfall: 'Ngọt chạm vào chiếc lá bên bờ để chọn nhé.',
    meadow: 'Men theo lối nhỏ qua đồng cỏ để tới căn nhà nhé.',
    cottage: 'Chiếc xẻng cạnh gò đất đã sẵn sàng. Ngọt chạm vào xẻng để cùng đào nhé.',
    dig: 'Ngọt chạm vào chiếc xẻng để cùng xem bên dưới có gì nhé.',
    picnic: 'Ngọt ước một điều rồi chạm vào ngọn nến trên bánh nhé.',
    freeplay: 'Trong hộp còn gì kìa… Ngọt thử chạm vào hộp nhé?',
  } satisfies Record<SceneId, string>,
  actions: {
    nextDialogue: 'Đọc tiếp',
    visit: 'Ghé thăm',
    travel: 'Đi tiếp cùng các bạn',
    selectLeaf: 'Chọn chiếc lá',
    placeLeaf: 'Đặt lá lên đá',
    crossLeaf: 'Bước qua cầu lá',
    dig: 'Đào cùng nhau',
    picnic: 'Trải chiếc khăn picnic',
    candle: 'Thổi nến',
    stayAndPlay: 'Ở lại chơi',
    openTin: 'Mở chiếc hộp bánh',
    readLetter: 'Đọc bức thư trong hộp',
    busy: 'Các bạn đang chuẩn bị',
  },
  ui: {
    mainLabel: 'Chuyến đi của Ngọt',
    canvasLabel: 'Thế giới của Ngọt và ba người bạn',
    worldLabel: 'Thế giới phiêu lưu của ba người bạn',
    menuOpen: 'Mở menu',
    dialogueLabel: 'Hội thoại',
    interactionLabel: 'Tương tác trong cảnh',
    toyButtons: { chiikawa: 'Chiikawa', hachiware: 'Hachiware', usagi: 'Usagi', stars: 'Sao giấy', leaf: 'Lá nhỏ' },
    loading: 'Đang mở một thế giới nho nhỏ…',
    fallbackTitle: 'Thế giới đang nghỉ một chút',
    fallbackCopy: 'Chưa mở được khung cảnh. Ngọt thử mở lại nhé.',
    retry: 'Thử mở lại',
    portraitTitle: 'Xoay ngang để cùng đi nhé',
    portraitCopy: 'Chuyến đi vẫn chờ Ngọt ở đúng chỗ vừa dừng.',
    resumeTitle: 'Mình đi tiếp nhé?',
    resumeCopy: 'Ba người bạn vẫn đang đợi Ngọt.',
    resume: 'Tiếp tục',
    menuTitle: 'Một chút nghỉ chân',
    menuContinue: 'Tiếp tục',
    menuOrbit: 'Quay lại từ hành tinh',
    letterCloseLabel: 'Đóng thư',
    letterClose: 'Đóng',
    freeplaySpeaker: 'Thật vui vì có Ngọt',
    interruption: 'Khung cảnh vừa bị gián đoạn. Ngọt thử mở lại nhé, chuyến đi vẫn được giữ nguyên.',
    letterReady: 'Có một bức thư trong hộp! Ngọt chạm vào phong thư để mở nhé.',
    letterRead: 'Lời nhắn vẫn ở trong phong thư. Ngọt có thể đọc lại, hoặc ở đây chơi cùng tụi mình.',
    leafSelected: 'Chạm lại chiếc lá nhé. Tụi mình sẽ đặt hai đầu lá lên đá.',
    leafPlaced: 'Cầu lá đã vững rồi. Ngọt chạm vào lá để cùng bước qua nhé!',
    digComplete: 'Chiếc khăn gấp ở bên cạnh. Ngọt chạm vào khăn để cùng dọn tiệc nhé.',
    picnicReady: 'Ngọt chạm vào chiếc khăn gấp để mở nó ra nhé.',
    birthdayComplete: 'Điều ước đã được gửi đi. Chúc mừng sinh nhật Ngọt!',
    speakerFallback: 'Thật vui vì có Ngọt',
  },
  animationText: {
    enter: 'Mây mở lối vào khu rừng…',
    travel: 'Cả nhóm đang đi cùng nhau…',
    placeLeaf: 'Các bạn đưa chiếc lá tới hai hòn đá. Chờ lá tựa vững nhé.',
    cross: 'Các bạn lần lượt bước lên cầu lá.',
    dig: 'Cả nhóm nhẹ nhàng gạt từng lớp đất.',
    preparePicnic: 'Các bạn mở khăn trên bãi cỏ, rồi nhẹ nhàng đặt bánh xuống.',
    celebrate: 'Một điều ước nhỏ dành riêng cho Ngọt…',
    openTin: 'Hachiware mở hộp… bên trong còn một phong thư nhỏ.',
  } satisfies Record<AnimationKind, string>,
  cutsceneCues: {
    enter: {
      depart: { text: 'Mây mở lối vào khu rừng…', speaker: undefined },
      arrive: { text: 'Mình cùng đi nhé.', speaker: undefined },
    },
    placeLeaf: { text: 'Đang đặt lá…', speaker: undefined },
    cross: { text: 'Từng bạn một, mình qua cầu nhé.', speaker: 'hachiware' },
    dig: {
      digging: { text: 'Nhẹ tay thôi, Usagi.', speaker: 'hachiware' },
      cleaning: { text: 'Để tớ phủi sạch…', speaker: 'chiikawa' },
      surprise: { text: 'Bất ngờ chưa… bánh dành cho Ngọt đây!', speaker: 'hachiware', music: 'birthday' },
    },
    preparePicnic: { text: 'Trải khăn ra, đặt bánh ngay ngắn nhé.', speaker: 'chiikawa' },
    celebrate: {
      wish: { text: 'Ngọt ước một điều nha…', speaker: 'hachiware' },
      birthday: { text: 'Chúc mừng sinh nhật Ngọt!', speaker: 'hachiware' },
    },
    openTin: {
      opening: { text: 'Trong hộp còn gì kìa…', speaker: 'hachiware' },
      letter: { text: 'Có thư nè, Ngọt mở ra xem nhé.', speaker: 'hachiware' },
    },
  } satisfies {
    enter: Record<'depart' | 'arrive', CharacterLine>;
    placeLeaf: CharacterLine;
    cross: CharacterLine;
    dig: Record<'digging' | 'cleaning' | 'surprise', CharacterLine & { music?: 'birthday' }>;
    preparePicnic: CharacterLine;
    celebrate: Record<'wish' | 'birthday', CharacterLine>;
    openTin: Record<'opening' | 'letter', CharacterLine>;
  },
  toyReactions: {
    chiikawa: { text: 'Ngọt gọi tớ hả?', speaker: 'chiikawa' },
    hachiware: { text: 'Lần sau mình lại đi chơi nha!', speaker: 'hachiware' },
    usagi: { text: 'Ura!', speaker: 'usagi' },
    stars: { text: 'Mấy ngôi sao ghép thành chiếc bánh kìa!', speaker: 'hachiware' },
    leaf: { text: 'Lá bay cao quá…', speaker: 'chiikawa' },
    tin: { text: 'Cảm ơn Ngọt đã tới chơi nha!', speaker: 'hachiware' },
  } satisfies Record<ToyId, CharacterLine>,
  worldText: {
    leafWish: 'Ngọt luôn vui nhé!',
  },
};

export const birthdayContent = {
  recipient: 'Ngọt',
  musicUrl: '/assets/audio/birthday-music.json' as string | null,
  title: 'Gửi Ngọt,',
  paragraphs: [
    'Ba bạn đã đưa em tới chiếc bánh rồi. Còn bức thư này là của anh.',
    'Chúc mừng sinh nhật Ngọt của anh. Anh mong chuyến đi nhỏ này đã làm em vui một chút. Cảm ơn em vì đã ở bên anh và cho anh được chia sẻ những chuyện nhỏ mỗi ngày.',
    'Tối nay, nếu em rảnh, mình gặp nhau nhé? Anh muốn ngồi cạnh em, nghe em kể hôm nay thế nào rồi chúc mừng sinh nhật em ngoài đời nữa. Em xem có tiện không rồi nhắn lại cho anh nha, để hai đứa cùng hẹn giờ.',
    'Thương Ngọt nhiều.',
  ],
};

