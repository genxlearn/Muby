// See CONTENT.md for sources. Keep the order of milestones stable:
// TimerContext persists a date against each leap number and row index.
import type { Emotion } from '../mascot/Bong';

export interface LeapAction {
  /** The name on the tile, then the title of the sheet it opens. */
  sign: string; title: string; why: string; what: string;
  /** Heading over `what`. Left out where the design has not drawn one. */
  tip?: string;
  /** Offers the soothing sounds. */
  crying?: boolean;
  /** When to call a doctor, shown under the advice. */
  medical?: string;
  sources?: [label: string, url: string][];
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
    play: 'Lúc thay áo, mẹ ghé mặt gần con, nói khẽ “Mẹ đây” rồi chờ. Nếu con nhìn mẹ, cười đáp. Con quay đi thì để con nghỉ.',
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
      { title: 'Nhìn theo đồ chơi', desc: 'Ngắm thú vải cùng mẹ.',
        steps: ['Khi bé tỉnh và yên, mẹ giữ thú vải lớn trước mặt con.', 'Bé nhìn thú thì mẹ dịch sang bên một chút. Nếu chưa, giữ yên.', 'Bé mất dấu thì đưa thú về giữa. Nếu bé quay đi, cất thú và để con nghỉ.'] },
      { title: 'Chào bàn tay', desc: 'Chạm nhẹ vào lòng bàn tay đang mở.',
        steps: ['Lúc thay áo, mẹ rửa sạch tay rồi chờ bé mở bàn tay.', 'Chạm đầu ngón tay mẹ vào lòng bàn tay bé, không kéo tay con.', 'Nếu con nắm lại, giữ yên đến khi bé tự buông. Đừng cố gỡ các ngón tay.'] },
      { title: 'Gọi tên bé', desc: 'Cho con nghe giọng mẹ.',
        steps: ['Khi bé tỉnh và yên, mẹ ghé mặt lại gần để con thấy mẹ.', 'Mẹ gọi tên con khẽ một lần rồi nghỉ một nhịp.', 'Nếu bé nhìn mẹ, mẹ cười. Con không cần quay đầu hay đáp lại.'] },
    ],
    milestones: ['Nhìn theo mặt mẹ', 'Quay về phía giọng quen', 'Thả lỏng khi được ôm'],
    learned: ['Nhìn mặt mẹ', 'Tìm giọng quen', 'Dịu đi khi ôm'],
  },
  {
    n: 2, world: 'Nhận ra nhịp quen', fullName: 'Bé nhận ra những gì lặp lại', wk: 8, range: [7.5, 9.5],
    skill: 'Nhìn tay mẹ xòe rồi nắm',
    desc: 'Bé có thể nhìn mãi bàn tay mình khi các ngón tay cứ xòe ra rồi nắm lại.',
    play: 'Khi bé nhìn tay mẹ, mẹ xòe rồi nắm tay hai lần. Dừng lại. Nếu bé vẫn nhìn, lặp lại chậm hơn. Bé quay đi thì dừng.',
    actions: [
      { sign: 'Mau chán', title: 'Bé nhìn một lúc rồi quay đi',
        why: 'Bé vừa nhìn đồ chơi rồi quay mặt đi. Có thể con muốn nghỉ.',
        tip: 'Cất món đồ đang lắc',
        what: 'Mẹ hạ đồ chơi xuống và ngừng lắc. Khi bé nhìn lại, mẹ xòe rồi nắm bàn tay thật chậm. Nếu con quay đi lần nữa, kết thúc trò chơi và để con nghỉ.' },
      { sign: 'Muốn được bế', crying: true, title: 'Bé khóc khi mẹ đặt xuống',
        why: 'Bé chép môi, quay đầu tìm ti? Mẹ mời con bú. Kiểm tra tã và thay nếu ướt.',
        tip: 'Thử ôm yên trước khi đung đưa',
        what: 'Mẹ ngồi tựa lưng, đỡ đầu và cổ con, ôm sát ngực để mũi miệng bé thoáng. Nếu tiếng khóc thưa dần, cứ ôm yên. Nếu bé vẫn khóc, mẹ thử đung đưa nhẹ, chậm rãi.',
        medical: 'Nếu bé khóc liên tục không dỗ được hoặc tiếng khóc khác thường, mẹ liên hệ bác sĩ ngay. Bé khó thở hoặc tím tái, gọi cấp cứu ngay.',
        sources: [
          ['AAP · Cách dỗ', 'https://www.healthychildren.org/English/ages-stages/baby/crying-colic/Pages/Self-Soothing-Helping-Your-Baby-Learn-This-Life-Skill.aspx'],
          ['NHS · Khi bé khóc', 'https://www.nhs.uk/baby/caring-for-a-newborn/soothing-a-crying-baby/'],
        ] },
      { sign: 'Quấy chỗ đông', title: 'Bé quấy khi nhiều người cùng chơi',
        why: 'Bé đang yên rồi nhăn mặt khi nhiều người cùng gọi. Mẹ thử giảm tiếng ồn.',
        tip: 'Cho bé nghỉ ở chỗ yên hơn',
        what: 'Mẹ bế bé ra xa tiếng loa, đỡ đầu và cổ con. Nhờ mọi người tạm ngừng chuyền tay bé. Khi con nhìn quanh trở lại, để một người nói khẽ với con. Nếu bé quay đi, dừng lại.' },
    ],
    sunnyPlay: [
      { title: 'Nhìn mặt mẹ trong gương', desc: 'Mỉm cười rồi chờ ánh mắt của bé.',
        steps: ['Mẹ đỡ đầu và cổ bé, nhờ người thân giữ gương đồ chơi không vỡ.', 'Để con thấy hai khuôn mặt. Mẹ cười và nói “Mẹ đây”.', 'Nếu con nhìn hình mẹ, cười lần nữa. Nếu con nheo mắt, đổi góc gương.'] },
      { title: 'Tìm sọc đen trắng', desc: 'Cùng nhìn sọc đen trắng.',
        steps: ['Chọn trang sách có sọc đen trắng to, rõ. Mẹ cầm sách cho con.', 'Để trang sách trước mặt bé. Nếu con nhìn, mẹ giữ yên một lát.', 'Bé nhìn sang chỗ khác thì khép sách. Nếu con còn nhìn, thử hình tròn.'] },
      { title: 'Nhạc có nhịp', desc: 'Ngân hai tiếng rồi nghỉ một nhịp.',
        steps: ['Tắt tivi. Ngồi đối diện khi bé đang thức và nhìn mẹ.', 'Mẹ ngân khẽ “la, la” rồi dừng, nhìn miệng bé.', 'Nếu con ê a, mẹ nhắc lại âm con vừa phát ra. Nếu bé nhăn mặt, ngừng hát.'] },
    ],
    milestones: ['Nhìn chăm chú khuôn mặt quen', 'Cười đáp lại khi mẹ cười', 'Ngắm bàn tay mình'],
    learned: ['Ngắm mặt quen', 'Cười đáp lại', 'Ngắm bàn tay'],
  },
  {
    n: 3, world: 'Dõi theo chuyển động', fullName: 'Bé nhìn theo vật đang di chuyển', wk: 12, range: [11.5, 12.5],
    skill: 'Nhìn theo đồ chơi',
    desc: 'Khi mẹ đưa món đồ chơi từ trái sang phải, bé có thể từ từ quay đầu nhìn theo.',
    play: 'Đưa thú vải ra trước mặt bé. Khi con nhìn, dịch thú chậm sang trái. Nếu bé mất dấu, đưa thú về giữa và chờ con nhìn lại.',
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
      { title: 'Cùng nhìn phía trước', desc: 'Nằm đối diện bé trên thảm khi bé thức.',
        steps: ['Chỉ khi bé thức, đặt con nằm sấp trên thảm phẳng và ở sát bên.', 'Mẹ nằm đối diện, hạ mặt ngang tầm mắt bé rồi mỉm cười.', 'Bé mỏi hoặc úp mặt xuống thảm? Đỡ bé lên ngay. Khi ngủ, đặt bé nằm ngửa.'] },
      { title: 'Nghiêng nhìn mẹ', desc: 'Đổi bên khi bé đã nhìn thấy mẹ.',
        steps: ['Đặt bé nằm ngửa trên thảm khi con tỉnh. Mẹ cúi xuống giữa tầm nhìn.', 'Khi con nhìn mẹ, từ từ nghiêng đầu sang một bên rồi dừng.', 'Nếu mắt bé dõi theo, trở về giữa và thử bên kia. Không xoay đầu bé.'] },
      { title: 'Tìm tiếng lục lạc', desc: 'Nghe một tiếng lục lạc nhẹ.',
        steps: ['Chọn lục lạc nguyên khối, không có chi tiết rời. Mẹ cầm trước mặt bé.', 'Dịch nhẹ sang một bên, giữ xa tai con. Lắc khẽ một lần rồi dừng.', 'Nếu con nhìn về phía tiếng lắc, đưa lục lạc vào tầm mắt. Bé giật mình thì dừng.'] },
    ],
    milestones: ['Vươn tay về phía đồ chơi', 'Ê a đáp lại khi mẹ nói', 'Quay đầu theo tiếng động'],
    learned: ['Với đồ chơi', 'Ê a đáp lại', 'Tìm tiếng động'],
  },
  {
    n: 4, world: 'Đoán bước tiếp theo', fullName: 'Bé đoán được việc sắp xảy ra', wk: 19, range: [14.5, 19.5],
    skill: 'Chờ mẹ mở tay khi chơi ú òa',
    desc: 'Mẹ vừa che mặt, bé đã nhìn chằm chằm vào tay mẹ. Có thể bé đang chờ mẹ mở tay và nói “òa”.',
    play: 'Mẹ che mắt mình, mở tay và nói khẽ “Òa!”. Nếu bé cười, thử lại chậm hơn. Nếu con giật mình, để con nhìn rõ mặt mẹ.',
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
      { title: 'Ú òa với mẹ', desc: 'Che mắt mẹ rồi hé tay nhìn bé.',
        steps: ['Ngồi đối diện, chờ bé nhìn mặt mẹ. Dùng hai tay che mắt mẹ.', 'Hé tay, mỉm cười và nói khẽ “Òa!”. Giữ nguyên để bé nhìn.', 'Bé cười hoặc chờ mẹ hé tay? Lặp lại chậm hơn. Bé giật mình thì thôi.'] },
      { title: 'Thả đồ, nhặt đồ', desc: 'Mẹ thả khối mềm cho bé nhìn.',
        steps: ['Cho bé nằm ngửa trên thảm khi tỉnh. Mẹ ngồi bên cạnh con.', 'Khi con nhìn, mẹ thả khối vải lớn xuống thảm cạnh mình rồi nhặt lên.', 'Bé còn nhìn thì làm lại. Nếu bé giật mình, mẹ đặt khối xuống nhẹ hơn.'] },
      { title: 'Hát và vỗ tay', desc: 'Mẹ vỗ tay khẽ sau câu hát.',
        steps: ['Khi con nhìn mẹ, hát một câu ngắn bằng giọng nhẹ.', 'Cuối câu, mẹ vỗ tay khẽ một lần, cách xa tai bé. Hát lại rồi dừng trước lúc vỗ.', 'Nếu bé nhìn tay mẹ, vỗ khẽ để kết thúc câu. Đừng ép hai tay con vào nhau.'] },
    ],
    milestones: ['Với tay đúng món đồ bé đang nhìn', 'Chờ mẹ mở tay khi chơi ú òa', 'Cầm và lắc đồ chơi để nghe tiếng'],
    learned: ['Với đúng món', 'Chờ mẹ ú òa', 'Lắc đồ chơi'],
  },
  {
    n: 5, world: 'Nhận ra khoảng cách', fullName: 'Bé nhận ra đồ ở gần hay xa', wk: 26, range: [22.5, 26.5],
    skill: 'Với lấy quả bóng vừa lăn xa',
    desc: 'Bé với được quả bóng cạnh tay. Khi bóng lăn xa, bé có thể nhìn theo rồi quay sang mẹ.',
    play: 'Khi con nằm chơi trên thảm, đặt bóng mềm lớn sát tay con. Lăn bóng xa một chút. Nếu bé với hụt, lăn bóng về phía con.',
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
      { title: 'Ú òa bên ghế', desc: 'Hé mặt từ cùng một phía của ghế.',
        steps: ['Ngồi cạnh ghế chắc chắn, giữ bé trên thảm trong tầm tay mẹ.', 'Mẹ nép một phần mặt sau lưng ghế rồi ló ra, gọi tên con.', 'Nếu con nhìn về mép ghế, ló ra ở đó lần nữa. Nếu con lo, quay lại ngồi sát bé.'] },
      { title: 'Đặt tên mọi thứ', desc: 'Gọi tên món bé đang nhìn.',
        steps: ['Khi thay áo, để ý xem bé nhìn chiếc áo hay bàn tay mẹ.', 'Nếu bé nhìn áo, giơ áo lên và nói “Áo của con”. Chờ con với tay.', 'Cho bé chạm vào vải rồi nhắc lại “Áo”. Khi bé rút tay, tiếp tục mặc áo.'] },
      { title: 'Tìm gấu sau hộp', desc: 'Mẹ cho gấu ló ra từ sau hộp.',
        steps: ['Chọn gấu vải lớn có mắt thêu và hộp nhẹ không nắp. Mẹ ngồi cạnh bé.', 'Cho bé thấy gấu. Mẹ đưa gấu ra sau hộp, vẫn để lộ nửa mặt gấu.', 'Mẹ cho gấu ló ra và chào bé. Nếu bé lo, giữ gấu ở chỗ con dễ thấy.'] },
    ],
    milestones: ['Tìm mẹ khi mẹ khuất sau ghế', 'Với tay khi bóng lăn lại gần', 'Giơ hai tay đòi bế'],
    learned: ['Tìm mẹ', 'Với bóng lăn', 'Đòi mẹ bế'],
  },
  {
    n: 6, world: 'Tìm đồ giống nhau', fullName: 'Bé nhận ra những món giống nhau', wk: 37, range: [33.5, 37.5],
    skill: 'Đẩy bóng và khối vuông',
    desc: 'Hai quả bóng khác màu vẫn lăn được. Bé có thể thử đẩy cả hai rồi đẩy cả khối gỗ để xem có lăn không.',
    play: 'Mẹ lăn một quả bóng lớn, rồi đặt quả khác màu cạnh tay bé. Nếu con chỉ cầm, mẹ đẩy nhẹ quả thứ hai cho con thấy nó cũng lăn.',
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
      { title: 'Phân loại đồ chơi', desc: 'Mẹ thử lăn bóng và đẩy khối.',
        steps: ['Mẹ đặt hai quả bóng lớn và khối vuông lớn cạnh mình trên thảm.', 'Lăn từng quả một, nói “Bóng lăn”. Đẩy nhẹ khối vuông để bé xem.', 'Con nhìn món nào, mẹ đưa món đó lại gần. Mẹ tự xếp hai quả bóng cạnh nhau.'] },
      { title: 'Sách có nắp lật', desc: 'Mẹ mở nắp để lộ hình con vật.',
        steps: ['Chọn sách bìa cứng có nắp lật còn nguyên. Đặt trên đùi mẹ, cho bé nhìn cùng.', 'Mẹ hé nắp để bé thấy tai mèo. Nếu bé với tay, mẹ giữ trang sách.', 'Nếu bé chưa tự lật được, mẹ mở nốt rồi kêu “Meo!” cho con nghe.'] },
      { title: 'Tìm đôi tất', desc: 'Mẹ ghép hai chiếc tất cho bé xem.',
        steps: ['Mẹ đặt chiếc tất của mình cạnh một cuốn sách. Cầm chiếc còn lại.', 'Cho con nhìn chiếc tất trên tay. Mẹ đặt hai chiếc cạnh nhau.', 'Mẹ chạm vào từng chiếc, nói “Hai chiếc tất”. Bé thích sách thì đọc cùng con.'] },
    ],
    milestones: ['Chỉ vào đồ vật rồi nhìn mẹ', 'Bỏ từng món đồ vào hộp', 'Tìm người quen giữa đám đông'],
    learned: ['Chỉ đồ vật', 'Bỏ đồ vào hộp', 'Tìm người quen'],
  },
  {
    n: 7, world: 'Làm theo từng bước', fullName: 'Bé làm hai việc theo thứ tự', wk: 46, range: [41.5, 46.5],
    skill: 'Mở hộp rồi lấy bóng',
    desc: 'Bé có thể mở hộp, lấy bóng ra rồi bỏ lại vào hộp. Lần sau, bé thử làm lại theo đúng thứ tự đó.',
    play: 'Mẹ mở nắp hộp, lấy khối gỗ lớn ra rồi cất lại. Đưa hộp cho bé. Nếu con chỉ mở nắp, mẹ nghiêng hộp để con lấy khối gỗ.',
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
      { title: 'Xếp rồi đổ', desc: 'Mẹ xếp tháp, bé chạm cho đổ.',
        steps: ['Đặt hai khối mềm lớn trên sàn. Mẹ đặt khối thứ nhất trước mặt bé.', 'Chồng khối còn lại lên trên rồi để bé đẩy đổ.', 'Nếu bé chỉ nhìn, mẹ đẩy tháp đổ. Bé thích thì mẹ xếp lại cho con xem.'] },
      { title: 'Vẫy tay cuối bài hát', desc: 'Mẹ vẫy tay khi hát hết câu.',
        steps: ['Hát một câu ngắn mà bé hay nghe. Đến cuối câu, mẹ vẫy tay.', 'Hát lại, dừng ngay trước tiếng cuối rồi nhìn bàn tay con.', 'Nếu con giơ tay, mẹ vẫy đáp. Nếu con nhìn chờ, hát nốt câu và làm mẫu lại.'] },
      { title: 'Cùng dọn đồ chơi', desc: 'Mẹ làm mẫu cách cất đồ.',
        steps: ['Mẹ để giỏ thấp và hai món đồ chơi lớn bên cạnh bé trên sàn.', 'Thả một món vào giỏ, nói “Cất vào đây”. Để món còn lại cạnh bé.', 'Nếu con cầm món thứ hai, kê giỏ gần tay con. Bé chỉ nhìn thì mẹ cất nốt.'] },
    ],
    milestones: ['Lấy bóng rồi đưa cho mẹ', 'Nhìn ra cửa khi mẹ cầm túi', 'Cầm khăn lau bàn theo mẹ'],
    learned: ['Đưa mẹ bóng', 'Nhìn ra cửa', 'Lau theo mẹ'],
  },
  {
    n: 8, world: 'Tìm cách lấy đồ', fullName: 'Bé thử nhiều cách để lấy đồ chơi', wk: 55, range: [50.5, 55.5],
    skill: 'Tự mở hộp hoặc nhờ mẹ mở',
    desc: 'Bóng nằm trong hộp. Bé có thể tự nhấc nắp, lật hộp hoặc đưa hộp cho mẹ nhờ mở.',
    play: 'Để bóng lớn trong hộp nhựa, đặt lệch nắp. Nếu bé kéo cả hộp mà nắp vẫn kẹt, mẹ giữ đáy hộp cho con nhấc nắp lên.',
    actions: [
      { sign: 'Bám mẹ hơn', crying: true, title: 'Bé khóc khi mẹ rời phòng',
        why: 'Nếu cần ra khỏi phòng, mẹ nhờ một người bé quen ở lại chơi cùng con.',
        tip: 'Nói cho con biết mẹ đi đâu',
        what: 'Mẹ nói “Mẹ đi lấy khăn rồi quay lại”, vẫy tay và đi lấy khăn. Khi về, cho bé thấy chiếc khăn và nói “Mẹ về rồi”. Nếu con vẫn khóc, ngồi xuống ôm bé trước khi chơi tiếp.' },
      { sign: 'Dễ cáu', title: 'Bé đòi lấy đồ trên cao',
        why: 'Bé đang trèo để lấy đồ? Mẹ đỡ con xuống sàn trước rồi mới hỏi con muốn gì.',
        tip: 'Cho con một cách để nhờ mẹ',
        what: 'Chỉ vào món đồ và hỏi “Con muốn cái cốc à?”. Nếu bé với tay, mẹ đưa cốc nhựa cho con. Nếu đó là cốc nóng, cất xa tầm với và đưa con cốc rỗng để chơi.' },
      { sign: 'Muốn tự làm', title: 'Bé gạt tay mẹ khi mặc áo',
        why: 'Bé rụt tay khi mẹ mặc áo? Kiểm tra xem ngón tay con có vướng vào vải không.',
        tip: 'Để bé tự luồn tay vào áo',
        what: 'Mẹ gom ống tay áo đến sát cổ tay áo, giữ rộng lỗ và nói “Tay con đây”. Khi thấy các ngón tay bé ló ra, mẹ kéo vải lên cánh tay. Nếu con rụt tay, dừng lại rồi thử bên kia.' },
    ],
    sunnyPlay: [
      { title: 'Mở hộp lấy bóng', desc: 'Hé nắp để bé tự lấy bóng.',
        steps: ['Mẹ đặt một quả bóng lớn vào hộp nhựa nhẹ có nắp rời, không có chốt.', 'Cho bé nhìn mẹ đặt nắp lệch, để một mép nhô ra cho con dễ cầm.', 'Nếu bé đưa hộp cho mẹ, giữ đáy hộp để con nhấc nắp. Nếu vẫn khó, hé thêm.'] },
      { title: 'Đường vòng', desc: 'Mẹ lăn bóng vòng qua hộp thấp.',
        steps: ['Dọn sàn trống, mẹ ngồi cạnh con. Đặt hộp thấp sao cho bé vẫn thấy bóng.', 'Nếu con đã tự di chuyển, chừa lối hai bên để con thử vòng qua.', 'Nếu bé ngồi yên, mẹ lăn bóng vòng qua hộp đến sát tay con.'] },
      { title: 'Hai lựa chọn', desc: 'Để bé chọn sách hoặc bóng bằng ánh mắt.',
        steps: ['Đặt sách và bóng lớn cách nhau một khoảng, cả hai trong tầm với của bé.', 'Hỏi “Con muốn sách hay bóng?” rồi chờ con nhìn, chỉ hoặc chạm vào một món.', 'Đưa món con chọn trước. Nếu bé đẩy ra, mẹ đưa món còn lại và chờ con đáp.'] },
    ],
    milestones: ['Tự tìm cách lấy đồ trong hộp', 'Chỉ tay để nhờ mẹ lấy đồ', 'Làm theo khi mẹ cất đồ'],
    learned: ['Tự mở hộp', 'Chỉ tay nhờ mẹ', 'Cất đồ theo mẹ'],
  },
  {
    n: 9, world: 'Thử phản ứng của mẹ', fullName: 'Bé thử xem mẹ phản ứng ra sao', wk: 64, range: [59.5, 64.5],
    skill: 'Thử ném bóng thay cho sách',
    desc: 'Mẹ nhắc bé để cốc trên bàn. Bé đẩy cốc ra mép bàn rồi nhìn mẹ xem mẹ có nhắc lại không.',
    play: 'Bé đẩy cốc ra mép bàn? Mẹ chặn cốc, chỉ vào giữa bàn và nói “Cốc để ở đây”. Khi bé đặt lại, mẹ nói “Đúng chỗ rồi”.',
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
      { title: 'Đến lượt ai?', desc: 'Lăn bóng qua lại trên sàn.',
        steps: ['Ngồi đối diện bé, hai chân mẹ tạo lối cho quả bóng lớn lăn về phía con.', 'Nói “Lượt mẹ” rồi lăn bóng. Khi bóng tới chân bé, mở tay và nói “Lượt con”.', 'Nếu con giữ bóng, mẹ chờ. Khi con đẩy bóng, đón lấy rồi lăn lại thật chậm.'] },
      { title: 'Chơi giả vờ', desc: 'Mẹ làm mẫu cho gấu uống nước.',
        steps: ['Đặt gấu bông và một cốc nhựa rỗng trước mặt bé.', 'Mẹ đưa cốc lên miệng gấu, giả tiếng uống nước rồi đưa cốc cho bé.', 'Nếu bé đưa cốc cho mẹ, mẹ giả vờ uống một ngụm rồi trả cốc cho con.'] },
      { title: 'Dọn cùng mẹ', desc: 'Mẹ làm mẫu cách lau bàn.',
        steps: ['Dùng hai khăn sạch chỉ thấm nước. Mẹ lau một góc bàn thấp để bé nhìn.', 'Đưa bé khăn còn lại, chỉ vào vệt nước và nói “Con lau chỗ này nhé”.', 'Nếu bé chỉ cầm khăn, mẹ lau chậm cho con xem. Mẹ cất khăn sau khi lau.'] },
    ],
    milestones: ['Dừng tay khi mẹ nói “không”', 'Chờ mẹ lăn bóng rồi mới lăn lại', 'Đến gần khi thấy bạn buồn'],
    learned: ['Biết dừng tay', 'Chờ tới lượt', 'Lại gần bạn'],
  },
  {
    n: 10, world: 'Nhận ra sở thích riêng', fullName: 'Bé nhận ra mỗi người thích một món', wk: 75, range: [70.5, 79.5],
    skill: 'Chọn đồ cho mình và cho mẹ',
    desc: 'Bé chọn bóng cho mình nhưng mang sách cho bố vì bố thường đọc sách với bé.',
    play: 'Đặt sách và bóng trước mặt con. Mẹ nói “Mẹ thích sách. Con thích gì?”. Nếu bé chạm vào bóng, lăn bóng về phía bé.',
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
      { title: 'Soi gương gọi tên', desc: 'Mẹ chỉ mũi mình trong gương.',
        steps: ['Ngồi cạnh bé trước gương không vỡ đã cố định chắc.', 'Mẹ chạm mũi mình và nói “Mũi mẹ đây” rồi chỉ mũi mẹ trong gương.', 'Nếu bé chạm gương, mẹ gọi tên phần con chạm. Bé chỉ nhìn cũng được.'] },
      { title: 'Album gia đình', desc: 'Tìm khuôn mặt quen trong ảnh gia đình.',
        steps: ['Chọn ảnh có hai người bé thường gặp. Đặt ảnh trong album chắc, không có góc sắc.', 'Chỉ một người và gọi tên. Hỏi “Bố đâu?” rồi để bé nhìn hoặc chỉ.', 'Nếu con nhìn đúng người, mẹ kể “Bố hay đọc sách cho con”. Nếu chưa, mẹ chỉ lại.'] },
      { title: 'Việc nhỏ của con', desc: 'Chìa tay khi xin khăn của bé.',
        steps: ['Đặt khăn sạch và sách trước mặt bé. Mẹ chìa tay, nói “Mẹ cần khăn lau tay”.', 'Nếu bé đưa sách, mẹ gọi tên sách. Mẹ chỉ vào khăn rồi chìa tay xin.', 'Nếu con chưa đưa, mẹ lấy khăn lau tay để bé thấy khăn dùng làm gì.'] },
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
