/* EASY for each stage, word for word from Figma 3.4, section 23. */

/** A Leap by its number, or the time around them. */
export type EasyStage = number | 'before' | 'between' | 'after';

interface Easy {
  stage: EasyStage;
  /** As written on the picker. */
  name: string;
  /** The line under the name of a Leap on the picker. */
  sub?: string;
  title: string;
  eat: string;
  /** Too young for solid food, so E is only milk. */
  milk?: boolean;
  play: string;
  sleep: string;
  you: string;
}

export const EASY: readonly Easy[] = [
  {
    stage: 'before',
    name: 'Trước Leap 1',
    title: 'Khi bé vừa thức',
    milk: true,
    eat: 'Bé quay đầu tìm ti, đưa tay lên miệng? Mẹ mời bé bú ngay, kể cả khi vừa bú xong.',
    play: 'Nếu bé còn tỉnh, mẹ chạm nhẹ ngón tay vào lòng bàn tay con. Bé có thể nắm lấy tay mẹ.',
    sleep: 'Bé ngủ ngay sau bú thì bỏ qua bước chơi. Đặt bé nằm ngửa trên nệm phẳng, chắc, trong cũi trống.',
    you: 'Khi bé ngủ, mẹ uống nước và nghỉ lưng.',
  },
  {
    stage: 1,
    name: 'Leap 1',
    sub: 'Nghe mẹ gọi',
    title: 'Làm quen giọng mẹ',
    milk: true,
    eat: 'Khi bé tìm ti, mẹ bế con sát người và cho bú. Nếu bé tự nhả, mẹ dừng một lát.',
    play: 'Lúc con tỉnh táo, ghé mặt gần con, gọi tên bé một lần rồi chờ. Bé có thể chỉ khẽ nhìn mẹ.',
    sleep: 'Nếu bé quay mặt đi và ngáp, ngừng gọi tên. Giảm ánh sáng và dỗ bé ngủ.',
    you: 'Để chai nước cạnh ghế cho bú để mẹ có thể uống ngay khi ngồi xuống.',
  },
  {
    stage: 2,
    name: 'Leap 2',
    sub: 'Nghe câu hát',
    title: 'Nghe một câu hát',
    milk: true,
    eat: 'Bé đang bú mà quay sang phía có tiếng động? Mẹ tắt tiếng tivi rồi mời con bú tiếp nếu con còn tìm ti.',
    play: 'Hát một câu ngắn, nghỉ vài giây rồi hát lại. Nếu bé nhìn đi chỗ khác, mẹ chờ con.',
    sleep: 'Khi bé lim dim, ngừng chơi. Mẹ có thể ngân nhỏ câu hát quen để dỗ con.',
    you: 'Khi đặt con xuống ngủ an toàn, mẹ tựa lưng và thả lỏng hai vai.',
  },
  {
    stage: 3,
    name: 'Leap 3',
    sub: 'Nhìn theo mẹ',
    title: 'Nhìn theo mẹ',
    milk: true,
    eat: 'Nếu bé đưa tay lên miệng và quay tìm ti, mẹ ngừng trò chơi để cho bú.',
    play: 'Khi bé thức, để con nhìn mặt mẹ. Từ từ nghiêng đầu sang một bên rồi trở lại giữa. Chờ xem mắt con có nhìn theo.',
    sleep: 'Bé ngáp và mất hứng nhìn theo? Bế con vào chỗ yên tĩnh và dỗ ngủ.',
    you: 'Mẹ tranh thủ ăn nhẹ khi bé đã ngủ, có thể để việc gấp quần áo đến sau.',
  },
  {
    stage: 4,
    name: 'Leap 4',
    sub: 'Ú òa cùng mẹ',
    title: 'Chơi ú òa thật chậm',
    milk: true,
    eat: 'Bé mải nhìn người qua lại khi bú? Mẹ chọn góc ít người rồi mời bú lại nếu con còn đói.',
    play: 'Mẹ che mặt mình bằng hai tay, mở ra và nói “Ú òa!”. Chờ bé nhìn lại rồi mới lặp lại.',
    sleep: 'Nếu con giật mình hoặc dụi mắt, dừng ú òa. Ôm con và nói nhỏ như khi chuẩn bị đi ngủ.',
    you: 'Nhờ người nhà dọn góc chơi để mẹ có vài phút ngồi nghỉ.',
  },
  {
    stage: 5,
    name: 'Leap 5',
    sub: 'Tìm mẹ sau ghế',
    title: 'Mẹ ở ngay đây',
    eat: 'Bé muốn được ôm chưa chắc đã đói. Nếu con cũng tìm ti, mẹ cho bú ngay.',
    play: 'Ngồi cạnh ghế, ló mặt qua bên kia tay vịn và gọi con. Nếu bé lo, trở lại trước mặt con ngay.',
    sleep: 'Khi bé mệt, ngồi gần và lặp lại một câu quen như “Mẹ đây, đến giờ ngủ rồi”.',
    you: 'Sau khi con ngủ, nhờ người thân trông bé để mẹ đi tắm.',
  },
  {
    stage: 6,
    name: 'Leap 6',
    sub: 'Lật trang sách',
    title: 'Cùng lật trang sách',
    eat: 'Nếu con đã ăn dặm, cho con ngồi thẳng và ở cạnh suốt bữa. Con khép miệng, quay đi thì mẹ dừng.',
    play: 'Mở sách bìa cứng. Chỉ vào một hình và gọi tên. Lật trang chậm để con nhìn rồi đưa tay chạm.',
    sleep: 'Bé ngáp khi đang xem sách? Gấp sách lại, kéo rèm và chuyển sang dỗ ngủ.',
    you: 'Để sách sang bên và dành vài phút đọc thứ mẹ thích khi con ngủ.',
  },
  {
    stage: 7,
    name: 'Leap 7',
    sub: 'Chào gấu bông',
    title: 'Vẫy tay chào',
    eat: 'Bé đang ăn mà quay đi? Mẹ hạ thìa, chờ xem bé có há miệng đón thêm rồi mới mời tiếp.',
    play: 'Cuối giờ chơi, mẹ vẫy tay chào gấu bông rồi cất gấu lên kệ. Bé chỉ nhìn mẹ làm cũng được.',
    sleep: 'Trước giấc ngủ, chào gấu như lúc chơi. Để gấu ngoài chỗ ngủ của con.',
    you: 'Khi con yên giấc, mẹ tắt thông báo và nằm nghỉ một lát.',
  },
  {
    stage: 8,
    name: 'Leap 8',
    sub: 'Mở hộp tìm bóng',
    title: 'Mở hộp tìm bóng',
    eat: 'Trong bữa ăn, đưa thìa cho con thử cầm. Nếu con quay mặt đi và không muốn ăn thêm, mẹ kết thúc bữa.',
    play: 'Cho quả bóng lớn vào hộp, đậy hờ nắp. Chờ bé thử mở. Nếu bé đưa hộp cho mẹ, nhấc hé một góc.',
    sleep: 'Khi bé dụi mắt, cất bóng vào hộp và nói “Bóng nghỉ, mình cũng đi ngủ nhé”.',
    you: 'Cất cả hộp lên kệ, để việc xếp lại đồ chơi đến sau khi mẹ nghỉ.',
  },
  {
    stage: 9,
    name: 'Leap 9',
    sub: 'Lăn bóng',
    title: 'Đến lượt mẹ, rồi con',
    eat: 'Nếu con đẩy bát ra, mẹ hỏi “Con no rồi à?” rồi chờ. Dừng bữa nếu con tiếp tục từ chối.',
    play: 'Ngồi trên sàn đối diện bé. Lăn bóng mềm lớn về phía con, xòe tay chờ. Nếu con giữ bóng, mẹ chờ con thả.',
    sleep: 'Khi con buồn ngủ, báo trước “Thêm một lượt rồi cất bóng”. Lăn lần cuối và cất bóng cùng con.',
    you: 'Khi con ngủ, nhờ người nhà dọn bát để mẹ có thể ăn nốt bữa.',
  },
  {
    stage: 10,
    name: 'Leap 10',
    sub: 'Xem ảnh gia đình',
    title: 'Xem ảnh gia đình',
    eat: 'Cho bé chọn giữa hai món phù hợp đã có trên bàn. Mẹ có thể chỉ từng món để con chọn bằng cách nhìn hoặc chỉ tay.',
    play: 'Xem ảnh gia đình. Hỏi “Bà đâu nhỉ?” rồi chờ. Nếu bé chưa chỉ, mẹ chỉ cho con và gọi “Bà”.',
    sleep: 'Đến giờ nghỉ, cho bé chọn một tấm ảnh để chào ngủ ngon rồi cất album.',
    you: 'Nếu có người chăm cùng, hai người thay phiên dỗ ngủ để mẹ được nghỉ.',
  },
  {
    stage: 'between',
    name: 'Giữa hai Leap',
    title: 'Lặp lại trò bé thích',
    eat: 'Bé đang chơi mà tìm ti hoặc chỉ vào bát đòi ăn? Mẹ dừng trò chơi, cho bú hoặc ăn theo tuổi.',
    play: 'Bé nhỏ có thể nghe mẹ hát một câu quen. Nếu con đã biết chọn, đưa sách và bóng để bé tự chọn trò.',
    sleep: 'Bé quay đi, ngáp hoặc dụi mắt thì cất đồ chơi. Giữ cách dỗ ngủ quen thuộc của con.',
    you: 'Khi bé ngủ, mẹ nghỉ cùng nhịp của bé nếu thấy mệt.',
  },
  {
    stage: 'after',
    name: 'Sau tuần 79',
    title: 'Cùng mẹ dọn đồ',
    eat: 'Để bé tự xúc món quen khi ngồi ăn cùng nhà. Nếu bé cần, mẹ giúp lấy thức ăn vào thìa rồi đưa lại.',
    play: 'Đặt giỏ cạnh bé. Mẹ thả một khối đồ chơi lớn vào trước, rồi đưa con một khối để thử làm theo.',
    sleep: 'Báo trước “Cất khối này rồi mình đi ngủ”. Cất xong, mẹ cùng con vào phòng và đọc một trang sách.',
    you: 'Khi con đã ngủ, mẹ để phần đồ chơi còn lại trong giỏ và nghỉ chân.',
  },
];
