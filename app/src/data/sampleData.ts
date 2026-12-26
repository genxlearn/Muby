// See CONTENT.md for sources. Keep the order of milestones stable:
// TimerContext persists a date against each leap number and row index.
import type { Emotion } from '../mascot/Bong';

export interface LeapAction {
  sign: string; title: string; why: string; what: string; crying?: boolean; hasSound?: boolean;
}
export interface SunnyPlay { title: string; desc: string; steps: [string, string, string] }
export interface Leap {
  n: number; world: string; fullName: string; wk: number; range: [number, number];
  skill: string; desc: string; play: string; actions: LeapAction[]; sunnyPlay: SunnyPlay[];
  milestones: string[];
  /** The three milestones, same order, short enough for one line in a tile on Tuần này. */
  learned: [string, string, string];
}

export const LEAPS: Leap[] = [
  {
    n: 1, world: 'Nghe giọng quen', fullName: 'Bé chú ý hơn đến giọng mẹ', wk: 5, range: [4.5, 5.5],
    skill: 'Nghe tiếng mẹ khi thay áo',
    desc: 'Khi mẹ gọi, bé có thể ngừng khua tay một lúc hoặc quay mặt về phía mẹ.',
    play: 'Bé đang tỉnh, mẹ gọi tên con rồi chờ. Bé nhìn mẹ hay cử động môi?',
    actions: [
      { sign: 'Dễ giật mình', crying: true, title: 'Bé giật mình khi có tiếng động',
        why: 'Tiếng tivi và tiếng người nói cùng lúc có thể làm bé khó chịu.',
        what: 'Tắt tivi rồi bế bé sát người, giữ mặt bé thoáng. Nói nhỏ để xem bé có dịu lại không.' },
      { sign: 'Tìm ti sau cữ bú', title: 'Bé vừa bú xong lại tìm ti',
        why: 'Bé có thể đói trở lại dù chưa đến giờ bú như mọi hôm.',
        what: 'Nếu bé chép môi hoặc quay đầu tìm ti, mẹ thử cho bú. Cho bé nghỉ khi bé quay đi.' },
      { sign: 'Khó vào giấc', crying: true, title: 'Bé cứ chợp mắt rồi tỉnh',
        why: 'Mẹ thử xem bé có đói hay tã đã ướt chưa.',
        what: 'Khi bé buồn ngủ, đặt bé nằm ngửa trên mặt phẳng chắc, riêng cho bé. Để gối và chăn rời ra ngoài.' },
    ],
    sunnyPlay: [
      { title: 'Nhìn theo đồ chơi', desc: 'Đưa đồ chơi sang bên để bé nhìn theo.',
        steps: ['Chọn một món đồ chơi lớn, màu rõ.', 'Giữ trước mặt con khi bé đang tỉnh. Đợi con nhìn.', 'Đưa chậm sang một bên rồi dừng. Con nhìn đi đâu, mẹ theo hướng đó.'] },
      { title: 'Chào bàn tay', desc: 'Đặt ngón tay vào lòng bàn tay bé để bé nắm.',
        steps: ['Đặt ngón tay mẹ vào lòng bàn tay con.', 'Khi con nắm, mẹ nói khẽ “Chào tay nhỏ”.', 'Đợi con thả tay rồi thử với tay bên kia. Đừng kéo tay con nhé.'] },
      { title: 'Gọi tên bé', desc: 'Mẹ gọi tên bé rồi chờ bé đáp lại.',
        steps: ['Chọn chỗ yên tĩnh, nhìn con và gọi tên bé.', 'Dừng một lát, nghe xem con có ê a không.', 'Nhắc lại âm con vừa tạo, hoặc ngân một tiếng thật khẽ.'] },
    ],
    milestones: ['Nhìn theo mặt mẹ', 'Quay về phía giọng quen', 'Thả lỏng khi được ôm'],
    learned: ['Nhìn mặt mẹ', 'Tìm giọng quen', 'Dịu đi khi ôm'],
  },
  {
    n: 2, world: 'Nhận ra nhịp quen', fullName: 'Bé nhận ra những gì lặp lại', wk: 8, range: [7.5, 9.5],
    skill: 'Nhìn tay mẹ xòe rồi nắm',
    desc: 'Bé có thể nhìn mãi bàn tay mình khi các ngón tay cứ xòe ra rồi nắm lại.',
    play: 'Mẹ xòe rồi nắm bàn tay hai lần. Chờ xem mắt bé có dõi theo các ngón tay không.',
    actions: [
      { sign: 'Mau chán', title: 'Bé nhìn một lúc rồi quay đi',
        why: 'Quay mặt đi có thể là cách bé báo muốn nghỉ.',
        what: 'Cất đồ chơi xuống. Khi bé nhìn lại, mẹ thử xòe rồi nắm bàn tay thật chậm.' },
      { sign: 'Muốn được bế', crying: true, title: 'Bé khóc lúc mẹ đặt xuống',
        why: 'Bé có thể dịu lại khi nghe giọng quen.',
        what: 'Gọi tên bé, đặt tay lên bụng con khi bé thức. Nếu con vẫn khó chịu, bế con lên.' },
      { sign: 'Khó chịu chỗ đông', title: 'Bé quấy khi nhiều người cùng chơi',
        why: 'Bé phải nghe nhiều giọng nói cùng lúc.',
        what: 'Đưa bé đến chỗ yên hơn. Để từng người chào bé một lúc rồi chờ bé đáp lại.' },
    ],
    sunnyPlay: [
      { title: 'Nhìn mặt mẹ trong gương', desc: 'Hai mẹ con cùng tìm khuôn mặt trong gương.',
        steps: ['Mẹ cầm gương đồ chơi không vỡ, để con thấy cả hai.', 'Mỉm cười và chỉ vào hình của bé.', 'Nghiêng gương chậm rồi đưa về vị trí cũ.'] },
      { title: 'Tìm sọc đen trắng', desc: 'Cho con nhìn những hình lặp lại.',
        steps: ['Mở trang sách có sọc đen trắng.', 'Giữ yên để bé ngắm. Chỉ vào một sọc.', 'Lật sang trang có hình tròn, chờ con nhìn rồi lật lại.'] },
      { title: 'Nhạc có nhịp', desc: 'Cùng nghe một đoạn nhạc ngắn lặp lại.',
        steps: ['Mẹ ngân hai nốt thật nhẹ.', 'Dừng vài giây rồi ngân đúng hai nốt ấy.', 'Thử kéo dài nốt cuối, để ý nét mặt con.'] },
    ],
    milestones: ['Nhìn chăm chú khuôn mặt quen', 'Cười đáp lại khi mẹ cười', 'Ngắm bàn tay mình'],
    learned: ['Ngắm mặt quen', 'Cười đáp lại', 'Ngắm bàn tay'],
  },
  {
    n: 3, world: 'Dõi theo chuyển động', fullName: 'Bé nhìn theo vật đang di chuyển', wk: 12, range: [11.5, 12.5],
    skill: 'Nhìn theo đồ chơi',
    desc: 'Khi mẹ đưa món đồ chơi từ trái sang phải, bé có thể từ từ quay đầu nhìn theo.',
    play: 'Đưa đồ chơi chậm sang một bên. Dừng lại khi bé mất dấu, chờ bé nhìn thấy rồi mới di chuyển tiếp.',
    actions: [
      { sign: 'Dễ mất dấu đồ chơi', title: 'Bé nhìn theo rồi dừng lại',
        why: 'Có thể mẹ đưa món đồ đi nhanh quá.',
        what: 'Đưa đồ chơi về giữa tầm mắt bé rồi di chuyển chậm hơn. Để bé tự quay đầu.' },
      { sign: 'Nhanh mệt khi chơi', title: 'Bé đang chơi thì nhăn mặt',
        why: 'Có thể bé muốn nghỉ dù trò chơi mới bắt đầu.',
        what: 'Dừng chơi, bế con lên và chờ. Nếu bé vẫn quay đi, để lúc khác chơi tiếp.' },
      { sign: 'Muốn nghe mẹ', title: 'Bé ê a khi mẹ ngừng nói',
        why: 'Khoảng ngừng cho bé cơ hội đáp lại.',
        what: 'Nhắc lại một âm bé vừa phát ra rồi đợi. Để bé bắt đầu lượt tiếp theo.' },
    ],
    sunnyPlay: [
      { title: 'Cùng nhìn phía trước', desc: 'Nằm ngang tầm mắt để bé ngẩng lên nhìn mẹ.',
        steps: ['Khi bé tỉnh và thoải mái, cho con nằm sấp trên thảm phẳng chắc. Luôn ở sát bên con.', 'Nằm xuống ngang tầm mắt con và mỉm cười.', 'Dừng khi con mệt. Khi ngủ, luôn đặt bé nằm ngửa trên mặt phẳng chắc, trống.'] },
      { title: 'Nghiêng nhìn mẹ', desc: 'Chờ con tự tìm khuôn mặt mẹ.',
        steps: ['Để con nằm ngửa trên thảm khi tỉnh, mẹ ngồi cạnh.', 'Gọi tên con từ một bên và chờ con quay đầu.', 'Đổi bên sau một khoảng nghỉ. Không cần kéo con lật người.'] },
      { title: 'Tìm tiếng lục lạc', desc: 'Cùng tìm nơi phát ra tiếng lục lạc.',
        steps: ['Mẹ cầm lục lạc nguyên khối, để xa tai bé.', 'Lắc thật nhẹ trong tầm nhìn của con, rồi dừng.', 'Đổi hướng, chờ con tìm trước khi lắc tiếp.'] },
    ],
    milestones: ['Vươn tay về phía đồ chơi', 'Ê a đáp lại khi mẹ nói', 'Quay đầu theo tiếng động'],
    learned: ['Với đồ chơi', 'Ê a đáp lại', 'Tìm tiếng động'],
  },
  {
    n: 4, world: 'Đoán bước tiếp theo', fullName: 'Bé đoán được việc sắp xảy ra', wk: 19, range: [14.5, 19.5],
    skill: 'Chờ mẹ mở tay khi chơi ú òa',
    desc: 'Mẹ vừa che mặt, bé đã nhìn chằm chằm vào tay mẹ. Có thể bé đang chờ mẹ mở tay và nói “òa”.',
    play: 'Mẹ che mặt mình rồi nói “òa” khi mở tay. Lần sau, dừng một chút xem bé có chờ không.',
    actions: [
      { sign: 'Dễ xao nhãng khi bú', title: 'Bé đang bú thì quay ra nhìn',
        why: 'Tiếng người nói hoặc tiếng tivi có thể khiến bé dừng bú để nghe.',
        what: 'Thử cho bé bú ở chỗ yên hơn. Nếu bé vẫn quay đi, cho bé nghỉ rồi mời lại khi bé tìm ti.' },
      { sign: 'Khóc khi ngừng chơi', crying: true, title: 'Bé khóc khi mẹ dừng trò chơi',
        why: 'Bé có thể đang chờ mẹ lặp lại động tác quen.',
        what: 'Báo trước “Thêm một lần nữa rồi mình nghỉ”. Chơi một lượt ngắn, sau đó cất đồ chơi.' },
      { sign: 'Hay tỉnh giấc', crying: true, title: 'Bé tỉnh sớm hơn mọi hôm',
        why: 'Bé có thể thức vì đói, tã ướt hoặc khó chịu.',
        what: 'Kiểm tra tã và xem bé có tìm ti không. Khi cho bé ngủ lại, đặt bé nằm ngửa trên mặt phẳng chắc, riêng cho bé.' },
    ],
    sunnyPlay: [
      { title: 'Ú òa với mẹ', desc: 'Con thử đoán khi nào mẹ sẽ xuất hiện.',
        steps: ['Ngồi đối diện bé và mỉm cười.', 'Mẹ che mắt mình bằng tay, để mặt con luôn thoáng.', 'Mở tay và nói “Ú òa!”. Đợi con hưởng ứng rồi lặp lại.'] },
      { title: 'Thả đồ, nhặt đồ', desc: 'Một lần thả, một lần mẹ nhặt.',
        steps: ['Đưa con một món đồ chơi mềm, lớn khi ngồi cùng trên thảm.', 'Con buông tay, mẹ chỉ vào chỗ món đồ rơi.', 'Nhặt lên, đưa lại cho bé và chờ xem con có thả nữa không.'] },
      { title: 'Hát và vỗ tay', desc: 'Một cử chỉ quen ở cuối câu hát.',
        steps: ['Chọn một câu hát thật ngắn.', 'Hát xong, mẹ vỗ tay nhẹ hai lần.', 'Hát lại và chờ một nhịp trước lúc vỗ tay.'] },
    ],
    milestones: ['Với tay đúng món đồ bé đang nhìn', 'Chờ mẹ mở tay khi chơi ú òa', 'Cầm và lắc đồ chơi để nghe tiếng'],
    learned: ['Với đúng món', 'Chờ mẹ ú òa', 'Lắc đồ chơi'],
  },
  {
    n: 5, world: 'Nhận ra khoảng cách', fullName: 'Bé nhận ra đồ ở gần hay xa', wk: 26, range: [22.5, 26.5],
    skill: 'Với lấy quả bóng vừa lăn xa',
    desc: 'Bé với được quả bóng cạnh tay. Khi bóng lăn xa, bé có thể nhìn theo rồi quay sang mẹ.',
    play: 'Đặt bóng sát tay bé, rồi lăn xa thêm một chút. Chờ xem bé với tay hay nhìn mẹ để nhờ giúp.',
    actions: [
      { sign: 'Khóc khi mẹ đi xa', crying: true, title: 'Mẹ mới đi vài bước, bé đã khóc',
        why: 'Bé có thể nhận ra mẹ đã ra ngoài tầm với.',
        what: 'Nói cho bé biết mẹ đi đâu. Khi người khác trông bé, mẹ chào con trước khi rời phòng.' },
      { sign: 'Với đồ không tới', title: 'Bé bực vì không với tới đồ chơi',
        why: 'Bé có thể nhìn thấy món đồ nhưng chưa tự lấy được.',
        what: 'Đưa món đồ lại gần tay bé. Để con tự chạm vào rồi kéo về phía mình.' },
      { sign: 'Ngại người lạ', title: 'Bé quay mặt khi có người đến gần',
        why: 'Bé có thể cần thêm thời gian làm quen.',
        what: 'Bế bé và để người mới ngồi gần nói chuyện với mẹ trước. Đợi bé chủ động nhìn sang.' },
    ],
    sunnyPlay: [
      { title: 'Ú òa bên ghế', desc: 'Mẹ biến mất rồi lại ló ra.',
        steps: ['Hai mẹ con ngồi trên sàn cạnh một chiếc ghế vững.', 'Mẹ nghiêng đầu khuất sau lưng ghế, vẫn để mắt tới bé.', 'Gọi tên con rồi ló ra. Dừng nếu bé lo lắng.'] },
      { title: 'Đặt tên mọi thứ', desc: 'Con nghe tên của những vật quen thuộc.',
        steps: ['Chọn hai đồ vật lớn quen thuộc, chẳng hạn bóng và sách.', 'Chạm vào quả bóng và nói “Bóng đây”.', 'Đổi sang sách. Sau đó hỏi “Bóng đâu?” và cùng nhìn lại.'] },
      { title: 'Tìm gấu sau hộp', desc: 'Cùng tìm món đồ còn ló ra một chút.',
        steps: ['Đặt gấu bông lớn cạnh chiếc hộp nhẹ trên sàn.', 'Cho gấu núp sau hộp, để lộ một tai.', 'Chờ bé nhìn hoặc với tới, rồi cùng đưa gấu ra.'] },
    ],
    milestones: ['Tìm mẹ khi mẹ khuất sau ghế', 'Với tay khi bóng lăn lại gần', 'Giơ hai tay đòi bế'],
    learned: ['Tìm mẹ', 'Với bóng lăn', 'Đòi mẹ bế'],
  },
  {
    n: 6, world: 'Tìm đồ giống nhau', fullName: 'Bé nhận ra những món giống nhau', wk: 37, range: [33.5, 37.5],
    skill: 'Đẩy bóng và khối vuông',
    desc: 'Hai quả bóng khác màu vẫn lăn được. Bé có thể thử đẩy cả hai rồi đẩy cả khối gỗ để xem có lăn không.',
    play: 'Lăn hai quả bóng khác màu rồi đẩy một khối vuông. Chờ xem bé chọn món nào để thử lại.',
    actions: [
      { sign: 'Lật người khi thay tã', title: 'Bé cứ xoay người khi thay tã',
        why: 'Bé có thể muốn nhìn hoặc cầm món đồ bên cạnh.',
        what: 'Trải khăn thay tã trên sàn, chuẩn bị mọi thứ trong tầm tay. Đưa bé một món đồ chơi lớn để cầm.' },
      { sign: 'Nhè món lạ', title: 'Bé nhè món có vị mới',
        why: 'Vị hoặc độ mềm của món ăn có thể khác món bé quen.',
        what: 'Cho bé thử một ít. Nếu bé ngậm miệng hay quay đi, mẹ dừng và thử lại vào bữa khác.' },
      { sign: 'Bám người quen', title: 'Bé chỉ chịu để mẹ bế',
        why: 'Bé có thể nhận ra ai thường chăm mình.',
        what: 'Để người thân ngồi cạnh chơi cùng trước. Chờ bé quen giọng và chủ động đến gần.' },
    ],
    sunnyPlay: [
      { title: 'Phân loại đồ chơi', desc: 'Bóng về rổ, khối mềm về hộp.',
        steps: ['Đặt rổ và hộp trống cạnh nhau, chọn đồ chơi lớn, không có chi tiết rời.', 'Mẹ bỏ bóng vào rổ và khối mềm vào hộp.', 'Đưa từng món cho bé thử. Cùng xem con chọn chỗ nào.'] },
      { title: 'Sách có nắp lật', desc: 'Bé lật miếng bìa để tìm con vật đang trốn.',
        steps: ['Mở sách bìa cứng có nắp lật chắc chắn.', 'Mẹ hé nắp và hỏi “Ai ở đây nhỉ?”.', 'Để bé lật nốt, cùng gọi tên hình bên dưới.'] },
      { title: 'Tìm đôi tất', desc: 'Hai chiếc tất giống nhau nằm ở đâu?',
        steps: ['Chọn hai đôi tất sạch khác màu, không có đồ trang trí rời.', 'Mẹ giữ một chiếc và đặt hai chiếc khác màu trước mặt con.', 'So từng chiếc với chiếc mẹ cầm rồi ghép đôi cùng bé.'] },
    ],
    milestones: ['Chỉ vào đồ vật rồi nhìn mẹ', 'Bỏ từng món đồ vào hộp', 'Tìm người quen giữa đám đông'],
    learned: ['Chỉ đồ vật', 'Bỏ đồ vào hộp', 'Tìm người quen'],
  },
  {
    n: 7, world: 'Làm theo từng bước', fullName: 'Bé làm hai việc theo thứ tự', wk: 46, range: [41.5, 46.5],
    skill: 'Mở hộp rồi lấy bóng',
    desc: 'Bé có thể mở hộp, lấy bóng ra rồi bỏ lại vào hộp. Lần sau, bé thử làm lại theo đúng thứ tự đó.',
    play: 'Mẹ mở hộp rồi lấy bóng ra. Đặt bóng lại vào hộp, đậy hờ nắp và chờ bé thử.',
    actions: [
      { sign: 'Cáu khi bị ngắt quãng', title: 'Bé cáu khi chưa kịp làm xong',
        why: 'Bé có thể muốn đặt nốt món đồ vào hộp trước khi chuyển sang việc khác.',
        what: 'Đưa hộp lại gần và nói “Mình cất quả bóng này rồi đi tắm”. Chờ bé cất xong nếu có thể.' },
      { sign: 'Đòi chơi lại', title: 'Bé cứ lấy đồ ra rồi bỏ vào',
        why: 'Lặp lại giúp bé thử xem bước nào đến trước.',
        what: 'Cho bé một chiếc hộp nhẹ và vài khối lớn. Mẹ làm mẫu một lượt rồi để bé thử.' },
      { sign: 'Khó rời mẹ', crying: true, title: 'Bé khóc khi thấy mẹ cầm túi',
        why: 'Bé có thể đoán ra mẹ sắp đi.',
        what: 'Nói ngắn gọn ai sẽ ở cùng bé. Chào con rồi để người chăm bé tiếp tục trò chơi quen.' },
    ],
    sunnyPlay: [
      { title: 'Xếp rồi đổ', desc: 'Hai mẹ con cùng xây lại một tòa tháp.',
        steps: ['Ngồi trên thảm với vài khối xốp lớn.', 'Mẹ xếp hai khối chồng nhau rồi chờ con chạm vào.', 'Tháp đổ, mẹ đưa con một khối để cùng xây lại.'] },
      { title: 'Vẫy tay cuối bài hát', desc: 'Mẹ dừng trước cử chỉ cuối cùng.',
        steps: ['Hát câu quen và làm động tác vẫy tay ở cuối câu.', 'Lần sau mẹ hát chậm, dừng trước khi vẫy.', 'Chờ một chút để bé làm tiếp, hoặc cùng vẫy với mẹ.'] },
      { title: 'Cùng dọn đồ chơi', desc: 'Nhặt đồ chơi rồi bỏ vào rổ.',
        steps: ['Đặt chiếc rổ thấp bên cạnh hai mẹ con.', 'Mẹ nhặt một món, gọi tên rồi bỏ vào rổ.', 'Đưa món tiếp theo cho bé, chỉ vào rổ và chờ.'] },
    ],
    milestones: ['Lấy bóng rồi đưa cho mẹ', 'Nhìn ra cửa khi mẹ cầm túi', 'Cầm khăn lau bàn theo mẹ'],
    learned: ['Đưa mẹ bóng', 'Nhìn ra cửa', 'Lau theo mẹ'],
  },
  {
    n: 8, world: 'Tìm cách lấy đồ', fullName: 'Bé thử nhiều cách để lấy đồ chơi', wk: 55, range: [50.5, 55.5],
    skill: 'Tự mở hộp hoặc nhờ mẹ mở',
    desc: 'Bóng nằm trong hộp. Bé có thể tự nhấc nắp, lật hộp hoặc đưa hộp cho mẹ nhờ mở.',
    play: 'Cho bé nhìn mẹ cất bóng vào hộp rồi đậy hờ nắp. Chờ một chút xem bé làm gì để lấy bóng ra.',
    actions: [
      { sign: 'Muốn tự làm', title: 'Bé gạt tay mẹ khi mặc áo',
        why: 'Bé có thể muốn tự luồn tay vào tay áo.',
        what: 'Mẹ giữ rộng ống tay áo, chờ bé đưa tay vào. Nếu bé vướng, kéo nhẹ phần vải qua khuỷu tay.' },
      { sign: 'Cáu khi bị ngăn', title: 'Bé đòi lấy đồ trên cao',
        why: 'Bé biết mình muốn gì nhưng chưa nói được cách nhờ mẹ.',
        what: 'Ngăn bé trèo. Chỉ vào món đồ và hỏi “Con muốn lấy cái này à?”. Nếu món đó an toàn, đưa cho bé.' },
      { sign: 'Đòi mẹ giúp', title: 'Bé đưa hộp cho mẹ rồi lại lấy về',
        why: 'Có thể bé chỉ cần mẹ giúp mở nắp.',
        what: 'Nhấc hé nắp rồi trả hộp cho bé. Chờ xem bé có muốn tự lấy món đồ ra không.' },
    ],
    sunnyPlay: [
      { title: 'Mở hộp lấy bóng', desc: 'Bé tự nhấc nắp hoặc đưa hộp nhờ mẹ mở.',
        steps: ['Chuẩn bị một hộp nhẹ có nắp rời và một quả bóng lớn.', 'Cho bé thấy mẹ đặt bóng vào hộp rồi đậy hờ nắp.', 'Chờ bé mở. Nếu bé đưa hộp cho mẹ, nhấc hé nắp rồi để bé tự lấy bóng.'] },
      { title: 'Đường vòng', desc: 'Tìm lối tới món đồ chơi phía bên kia chiếc hộp.',
        steps: ['Dọn một khoảng sàn trống, đặt hộp nhẹ ở giữa.', 'Đặt bóng lớn phía bên kia, để con vẫn nhìn thấy.', 'Chờ con chọn hướng vòng qua. Mẹ có thể lăn bóng lại gần.'] },
      { title: 'Hai lựa chọn', desc: 'Để con chọn món mình muốn chơi trước.',
        steps: ['Đặt sách và bóng trước mặt con.', 'Hỏi “Mình đọc sách hay chơi bóng?” rồi chờ.', 'Nhìn theo tay hoặc mắt con và chơi cùng món con chọn.'] },
    ],
    milestones: ['Tự tìm cách lấy đồ trong hộp', 'Chỉ tay để nhờ mẹ lấy đồ', 'Làm theo khi mẹ cất đồ'],
    learned: ['Tự mở hộp', 'Chỉ tay nhờ mẹ', 'Cất đồ theo mẹ'],
  },
  {
    n: 9, world: 'Thử phản ứng của mẹ', fullName: 'Bé thử xem việc gì được phép làm', wk: 64, range: [59.5, 64.5],
    skill: 'Thử ném bóng thay cho sách',
    desc: 'Mẹ nhắc bé để cốc trên bàn. Bé đẩy cốc ra mép bàn rồi nhìn mẹ xem mẹ có nhắc lại không.',
    play: 'Khi bé định ném sách, mẹ nói “Sách để đọc. Con ném bóng vào rổ nhé” rồi đưa bé quả bóng mềm.',
    actions: [
      { sign: 'Lặp lại việc bị ngăn', title: 'Mẹ vừa nhắc, bé lại ném đồ',
        why: 'Bé có thể đang thử xem món nào được ném.',
        what: 'Cất món dễ vỡ. Nói “Con ném bóng vào rổ nhé” và đưa bé quả bóng mềm.' },
      { sign: 'Không chịu cất đồ', title: 'Bé lắc đầu khi đến giờ dọn',
        why: 'Bé có thể muốn chọn việc mình làm trước.',
        what: 'Hỏi “Con cất bóng hay cất sách trước?”. Nếu bé chưa chọn, mẹ làm mẫu với một món.' },
      { sign: 'Khó chờ đến lượt', title: 'Bé giành đồ chơi khi mẹ đang cầm',
        why: 'Bé có thể chưa biết phải chờ bao lâu.',
        what: 'Nói “Mẹ lăn một lần rồi đến con”. Lăn bóng ngay về phía bé và chờ con lăn lại.' },
    ],
    sunnyPlay: [
      { title: 'Đến lượt ai?', desc: 'Hai mẹ con thay phiên nhau lăn bóng.',
        steps: ['Ngồi đối diện con trên sàn với một quả bóng mềm lớn.', 'Nói “Lượt mẹ” và lăn bóng tới con.', 'Nói “Lượt con” rồi đợi. Đón bóng khi con đẩy lại.'] },
      { title: 'Chơi giả vờ', desc: 'Cùng chăm sóc một bạn gấu nhỏ.',
        steps: ['Chọn một bạn gấu không có chi tiết rời.', 'Mẹ giả vờ cho gấu ăn bằng thìa đồ chơi lớn.', 'Đưa thìa cho con rồi hỏi “Gấu muốn làm gì nữa nhỉ?”.'] },
      { title: 'Dọn cùng mẹ', desc: 'Dùng một bài hát để báo giờ cất đồ.',
        steps: ['Chọn một câu hát để báo giờ dọn đồ chơi.', 'Vừa hát, mẹ vừa đặt đồ chơi vào rổ.', 'Lần sau, hát câu ấy rồi chờ con nhặt món đầu tiên.'] },
    ],
    milestones: ['Dừng tay khi mẹ nói “không”', 'Chờ mẹ lăn bóng rồi mới lăn lại', 'Đến gần khi thấy bạn buồn'],
    learned: ['Biết dừng tay', 'Chờ tới lượt', 'Lại gần bạn'],
  },
  {
    n: 10, world: 'Nhận ra sở thích riêng', fullName: 'Bé hiểu mỗi người thích một món', wk: 75, range: [70.5, 79.5],
    skill: 'Chọn đồ cho mình và cho mẹ',
    desc: 'Bé chọn bóng cho mình nhưng mang sách cho bố vì bố thường đọc sách với bé.',
    play: 'Đưa ra hai món đồ. Mẹ chọn một món và nói vì sao mẹ thích, rồi hỏi bé muốn chọn món nào.',
    actions: [
      { sign: 'Muốn tự chọn', title: 'Bé không chịu mặc áo mẹ lấy',
        why: 'Bé có thể đã thích một chiếc áo khác.',
        what: 'Đưa ra hai chiếc áo phù hợp và hỏi “Con muốn mặc áo nào?”. Để bé chỉ hoặc cầm lấy.' },
      { sign: 'Giữ đồ chơi', title: 'Bé ôm chặt món đồ mình thích',
        why: 'Bé có thể chưa muốn chuyển món đang chơi cho người khác.',
        what: 'Đưa cho bạn một món khác. Khi bé chơi xong, hỏi xem con có muốn đổi đồ chơi với bạn không.' },
      { sign: 'Đòi đúng người', title: 'Bé chỉ muốn bố đọc sách',
        why: 'Bé có thể đã quen mỗi người trong nhà làm một việc khác nhau.',
        what: 'Nếu bố bận, nói rõ “Bố đang nấu cơm. Con chọn sách để mẹ đọc nhé”.' },
    ],
    sunnyPlay: [
      { title: 'Soi gương gọi tên', desc: 'Cùng tìm mẹ và bé trong gương.',
        steps: ['Ngồi cạnh con trước gương được gắn chắc chắn.', 'Chỉ vào hình mẹ và gọi “Mẹ đây”.', 'Gọi tên con rồi chờ bé chỉ vào hình mình.'] },
      { title: 'Album gia đình', desc: 'Con tìm gương mặt thân quen qua từng trang.',
        steps: ['Chọn vài tấm hình gia đình trong album.', 'Mở một trang và gọi tên một người con quen.', 'Lật trang khác, hỏi con người ấy ở đâu rồi cùng tìm.'] },
      { title: 'Việc nhỏ của con', desc: 'Cùng con chọn một việc quen trong nhà.',
        steps: ['Chọn một việc đơn giản như đặt sách lên kệ thấp.', 'Mẹ làm mẫu với một cuốn sách mỏng.', 'Đưa con cuốn tiếp theo, chờ con cất và cùng nhìn lại kệ.'] },
    ],
    milestones: ['Chỉ vào mình trong gương', 'Gọi tên mình', 'Nhặt sách rồi đặt lên kệ'],
    learned: ['Chỉ mình ở gương', 'Gọi tên mình', 'Xếp sách lên kệ'],
  },
];

export interface ForecastDay { day: string; n: number; today: boolean }
export interface CalendarWeek { w: number; n: number; current: boolean }
export function buildCalendar(currentWeek: number): CalendarWeek[] {
  const weeks: CalendarWeek[] = [];
  for (let w = 1; w <= Math.floor(LEAPS[LEAPS.length - 1].range[1]); w++) {
    let n = 1;
    for (const lp of LEAPS) {
      if (w >= lp.range[0] && w <= lp.range[1]) {
        const mid = lp.wk;
        n = Math.max(2, 5 - Math.round(Math.abs(w - mid) * 1.3));
      }
    }
    weeks.push({ w, n, current: w === currentWeek });
  }
  return weeks;
}

export interface Notif { icon: string; text: string; time: string; unread: boolean }
/* Empty on purpose. These four lines used to be hardcoded, so every
   mother was told "Bé đang trong Leap 4" and "Đã lưu số đo mới" whatever
   her baby's age and whether or not she had ever measured anything. There
   is no notification system behind the bell yet, so the honest state is
   nothing, and the screen's own "Hết rồi" covers it. Fill these from real
   events when reminders are built. */
export const NOTIFS: { today: Notif[]; earlier: Notif[] } = {
  today: [],
  earlier: [],
};

// Calendar estimates, never a diagnosis or an observation about this child.
export const INTENSITY_COPY: Record<number, { label: string; emoji: string; copy: string }> = {
  1: { label: 'Có thể ít quấy', emoji: '🌼', copy: 'Nếu bé tỉnh và nhìn mẹ, thử một trò trong mục Chơi cùng bé.' },
  2: { label: 'Có thể ít quấy', emoji: '💛', copy: 'Khi bé nhìn sang chỗ khác, mẹ dừng chơi và chờ bé nhìn lại.' },
  3: { label: 'Có thể đòi bế', emoji: '🤍', copy: 'Nếu bé khóc khi mẹ đi xa, thử nói chuyện với bé từ chỗ bé còn nhìn thấy mẹ.' },
  4: { label: 'Có thể dễ cáu', emoji: '☁️', copy: 'Nếu bé khó chịu lúc đang chơi, thử cất bớt đồ chơi và giảm tiếng ồn.' },
  5: { label: 'Có thể hay khóc', emoji: '🌧️', copy: 'Bé khóc có thể vì đói, tã ướt hoặc bị đau. Nếu tiếng khóc khác thường hay không dỗ được, hãy liên hệ bác sĩ ngay.' },
};

export function weekRange(range: [number, number]): string {
  const start = Math.ceil(range[0]);
  const end = Math.floor(range[1]);
  return start === end ? `Tuần ${start}` : `Tuần ${start}–${end}`;
}

export const FORECAST_EMO: Record<number, Emotion> = {
  1: 'blissful', 2: 'happy', 3: 'uncertain', 4: 'crying', 5: 'crying',
};

// Keep the introductory game available even when the baby's Leap changes.
export function isSample(leap: number, index: number, current: number) {
  return index === 0 && (leap === current || leap === 8);
}
