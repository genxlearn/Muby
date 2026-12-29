// The ten articles in "Cẩm nang 10 Leap", in Leap order. The words are the ones
// in CAM-NANG-10-LEAP.md, written by Muby; the weeks count from the due date.
// `cdc` is the page on what a baby around that age may do; the Wonder Weeks link
// is built from the Leap number.
export interface LeapGuide {
  title: string;
  story: string;
  /** From which week, and for how long. */
  when: string;
  /** Three things she may notice. */
  signs: readonly [string, string, string];
  learning: string;
  action: string;
  /** A worry that often comes with this Leap: the question and the answer. */
  note?: readonly [string, string];
  cdc: readonly [string, string];
}

/** The box at the end of every article. */
export const seeDoctor = {
  title: 'Khi nào cần đi khám?',
  text: 'Bé dưới 3 tháng sốt từ 38°C, hoặc bé ở tuổi nào mà bỏ bú, lừ đừ, khó thở, khóc mãi không dỗ được: mẹ đưa bé đi khám ngay, đừng chờ hết Leap.',
  urgent: 'Nếu bé khó thở hoặc không thể đánh thức, mẹ gọi cấp cứu ngay.',
};

export const leapGuide: readonly LeapGuide[] = [
  {
    title: 'Bé cảm nhận mọi thứ rõ hơn',
    story:
      'Bé nghe, nhìn và cảm nhận cái chạm rõ hơn trước. Nhiều thứ mới đến cùng lúc nên bé dễ khó chịu.',
    when:
      'Dấu hiệu thường đến trong khoảng tuần 4 đến tuần 6. Có bé quấy một ngày, có bé gần một tuần.',
    signs: ['Khóc nhiều hơn mọi hôm', 'Được bế thì yên, đặt xuống lại khóc', 'Tìm ti liên tục, ngủ ngắn, hay tỉnh'],
    learning:
      'Bé nhìn được xa hơn một chút, nên thích ngắm mặt mẹ và những hình có màu tương phản. Bé cũng đáp lại mẹ nhiều hơn. Có bé cười với mẹ lần đầu trong giai đoạn này.',
    action:
      'Lúc bé tỉnh và yên, mẹ ghé mặt lại gần, gọi tên bé rồi chờ vài giây. Bé nhìn mẹ thì mẹ cười đáp. Bé quay đi là bé muốn nghỉ.',
    cdc: ['CDC · 2 tháng', 'https://www.cdc.gov/act-early/milestones/2-months.html'],
  },
  {
    title: 'Bé phát hiện ra đôi tay mình',
    story:
      'Trước đây mọi thứ với bé còn lẫn vào nhau. Giờ bé bắt đầu nhận ra những gì lặp lại, và thứ dễ thấy nhất là bàn tay của chính bé.',
    when:
      'Dấu hiệu thường đến trong khoảng tuần 7 đến tuần 10, hay gặp nhất quanh tuần 8. Có bé chỉ quấy một hai ngày.',
    signs: ['Khóc và bám mẹ nhiều hơn', 'Nằm yên một chỗ là mau chán', 'Đòi bế đi để nhìn chỗ khác'],
    learning:
      'Bé ngắm tay, xoay tay rồi cố đưa tay lên miệng. Cử động còn giật cục vì bé mới tập điều khiển tay. Nghe giọng quen, bé có thể quay đầu tìm.',
    action:
      'Khi bé nằm ngửa và đang tỉnh, mẹ giơ một món đồ chơi nhẹ trong tầm tay bé rồi giữ yên. Bé có thể mất cả phút mới chạm tới, mẹ cứ chờ. Bé quay đi thì cất đồ chơi.',
    cdc: ['CDC · 2 tháng', 'https://www.cdc.gov/act-early/milestones/2-months.html'],
  },
  {
    title: 'Bé cử động mềm mại hơn',
    story:
      'Bé bắt đầu nhận ra một thứ đang đổi từ từ, như giọng mẹ cao dần hay món đồ chơi đi từ trái sang phải.',
    when:
      'Dấu hiệu có thể bắt đầu từ khoảng tuần 11. Từ tuần 12, mẹ có thể thấy bé làm được điều mới.',
    signs: ['Nhát hơn, muốn ở sát mẹ', 'Bú ít hơn, mút tay nhiều hơn', 'Ít ê a, ít khua tay chân hơn mọi hôm'],
    learning:
      'Tay chân bé bớt giật cục, đầu quay êm hơn. Bé nhìn theo người đang đi, đưa đồ chơi lên miệng và thử giọng lúc cao lúc thấp.',
    action:
      'Mẹ bế bé chắc tay, đỡ đầu và cổ, rồi đưa bé lên xuống thật chậm. Vừa đưa vừa ngân “u” từ thấp lên cao. Bé nhăn mặt thì dừng. Không lắc hay tung bé.',
    note: [
      'Bé bỗng im hơn?',
      'Có bé ít ê a hơn vài hôm trước khi làm được điều mới. Nếu bé vẫn bú và tỉnh táo, mẹ cứ theo dõi thêm. Bé khó gọi dậy hoặc bỏ bú thì cần đi khám ngay.',
    ],
    cdc: ['CDC · 4 tháng', 'https://www.cdc.gov/act-early/milestones/4-months.html'],
  },
  {
    title: 'Bé nối nhiều cử chỉ thành một chuyện',
    story:
      'Mẹ giơ tay, cúi xuống rồi bế bé lên. Trước đây bé thấy từng cử chỉ riêng lẻ, giờ bé hiểu đó là “sắp được bế”.',
    when:
      'Dấu hiệu thường đến trong khoảng tuần 14 đến tuần 20. Phần lớn kéo dài chừng 5 tuần, có bé chỉ 1 tuần, có bé tới 6 tuần.',
    signs: ['Đang cười lại khóc', 'Chơi vài phút đã chán', 'Khóc khi không thấy mẹ, đêm hay tỉnh'],
    learning:
      'Bé với và nắm đồ chủ động hơn, thích nghịch tay chân mình. Bé ê a dài hơn, rồi dừng lại nhìn mẹ như chờ mẹ trả lời.',
    action:
      'Bé ê a xong, mẹ đáp một câu ngắn rồi im lặng chờ. Bé “nói” tiếp thì mẹ lại đáp. Hai mẹ con thay phiên nhau đến khi bé quay đi.',
    note: [
      'Sao lần này lâu thế?',
      'Leap này thường dài hơn ba Leap trước, vì điều bé học cũng khó hơn. Bé cần thêm thời gian, không phải bé đang chậm lại.',
    ],
    cdc: ['CDC · 4 tháng', 'https://www.cdc.gov/act-early/milestones/4-months.html'],
  },
  {
    title: 'Bé biết mẹ có thể đi xa',
    story:
      'Bé bắt đầu hiểu gần và xa, trong và ngoài, trên và dưới. Vì thế bé cũng nhận ra mẹ có thể rời khỏi mình.',
    when:
      'Dấu hiệu có thể bắt đầu từ tuần 22 và thường dịu quanh tuần 26. Phần lớn kéo dài chừng 4 tuần, có bé 1 tuần, có bé 5 tuần.',
    signs: ['Khóc khi mẹ đặt xuống hoặc bước đi', 'Chỉ đòi mẹ, không chịu người khác', 'Dễ cáu hơn mọi hôm'],
    learning:
      'Bé thích lấy đồ ra khỏi rổ, lật rổ lên xem bên dưới có gì. Bỏ đồ vào lại thì khó hơn, bé sẽ làm được sau.',
    action:
      'Khi mẹ cần sang góc khác trong phòng, mẹ báo trước “Mẹ lấy khăn nhé” rồi nói chuyện tiếp để bé nghe tiếng. Quay lại, mẹ nói “Mẹ đây rồi”.',
    note: [
      'Tuần 29–30 bé lại bám mẹ?',
      'Đây không phải Leap mới. Một số bé đã hiểu mẹ có thể đi xa, nhưng chưa quen với việc mẹ sẽ quay lại.',
    ],
    cdc: ['CDC · 6 tháng', 'https://www.cdc.gov/act-early/milestones/6-months.html'],
  },
  {
    title: 'Bé biết những gì cùng một loại',
    story:
      'Bé bắt đầu nhận ra những thứ trông khác nhau vẫn có thể cùng loại. Quả bóng đỏ và quả bóng xanh đều là bóng, chiếc cốc thì không.',
    when:
      'Dấu hiệu thường đến trong khoảng tuần 33 đến tuần 38. Phần lớn kéo dài chừng 4 tuần, có bé 3 tuần, có bé 6 tuần.',
    signs: ['Lăn lật, không chịu nằm yên khi thay tã', 'Ăn uống thất thường', 'Đêm ngủ chập chờn, đặt xuống là khóc'],
    learning:
      'Bé nhìn kỹ, sờ và gõ để xem món nào giống món nào. Bé cũng để ý mặt mẹ lúc vui khác với lúc buồn hay lúc giận.',
    action:
      'Mẹ đưa bé một chiếc thìa gỗ và một quả bóng mềm, cho bé cầm từng món. Bé cầm món nào, mẹ nói món đó: “Cứng”, “Mềm”. Bé chỉ thích một món cũng được.',
    note: [
      'Thay tã khó quá?',
      'Mẹ để sẵn tã và khăn trước khi đặt bé xuống, rồi đưa bé một món để cầm. Luôn giữ một tay trên người bé.',
    ],
    cdc: ['CDC · 9 tháng', 'https://www.cdc.gov/act-early/milestones/9-months.html'],
  },
  {
    title: 'Bé biết việc nào trước, việc nào sau',
    story:
      'Muốn cất bóng, phải mở hộp trước rồi mới thả bóng vào. Bé bắt đầu hiểu nhiều việc cần làm theo thứ tự.',
    when:
      'Dấu hiệu có thể bắt đầu từ khoảng tuần 41 và thường dịu quanh tuần 46.',
    signs: ['Vừa cười đã khóc, rồi lại cười', 'Ngủ ít hơn, nửa đêm khóc', 'Nhút nhát, không muốn rời tay mẹ'],
    learning:
      'Trước đây bé thích tháo tung mọi thứ. Giờ bé thử xếp chồng, nhét món này vào món kia. Bé cũng chỉ vào đồ vật rồi chờ mẹ gọi tên.',
    action:
      'Đến bữa, mẹ cầm một chiếc thìa và đưa bé một chiếc. Mẹ xúc thật chậm cho bé nhìn rồi để bé tự thử. Bé sẽ làm đổ nhiều, mẹ trải sẵn tấm lót dưới ghế.',
    cdc: ['CDC · 1 tuổi', 'https://www.cdc.gov/act-early/milestones/1-year.html'],
  },
  {
    title: 'Bé hiểu trọn một việc trong nhà',
    story:
      'Lấy khăn, lau bàn, cất khăn: với bé, đó giờ là một việc có đầu có cuối. Bé cũng nhận ra có nhiều cách để làm xong một việc.',
    when:
      'Dấu hiệu có thể bắt đầu từ khoảng tuần 51, gần sinh nhật đầu tiên. Phần lớn kéo dài 4 đến 5 tuần, có bé 3 tuần, có bé 6 tuần.',
    signs: ['Thức giấc giữa đêm nhiều hơn', 'Vui buồn thất thường, hay ghen', 'Đòi mẹ chơi cùng, không muốn rời mẹ'],
    learning:
      'Bé muốn làm cùng mẹ, như lau bàn hay bỏ quần áo vào giỏ. Cách này không được, bé thử cách khác hoặc nhờ mẹ giúp.',
    action:
      'Mẹ đưa bé chiếc khăn, chỉ vào bàn và nói “Mình lau bàn nhé”. Bé lau lung tung cũng được. Lau xong, mẹ nói “Sạch rồi” và cùng bé cất khăn.',
    note: [
      'Hết Leap mà bé vẫn quấy?',
      'Lịch Leap là ước tính, có thể lệch 1 đến 2 tuần. Bé quấy thêm vài hôm sau ngày cuối trên lịch là chuyện hay gặp.',
    ],
    cdc: ['CDC · 1 tuổi', 'https://www.cdc.gov/act-early/milestones/1-year.html'],
  },
  {
    title: 'Bé biết tính trước một bước',
    story:
      'Bé bắt đầu nghĩ trước khi làm: làm thế này thì mẹ sẽ nói gì, xin ai thì dễ được hơn.',
    when:
      'Dấu hiệu thường đến trong khoảng tuần 59 đến tuần 65. Phần lớn kéo dài chừng 5 tuần, có bé 1 tuần, có bé 6 tuần.',
    signs: ['Nổi cáu khi bị ngăn hoặc bị lấy đồ', 'Không chờ được khi mẹ đang bận', 'Bám chặt một người'],
    learning:
      'Bé bắt chước người lớn rất giống, rồi đổi lại theo ý mình. Khi bé làm lại việc mẹ vừa ngăn, có thể bé đang xem lần này mẹ có trả lời như lần trước không.',
    action:
      'Mẹ chọn một quy tắc và luôn nói cùng một câu. Bé ném thìa, mẹ đặt thìa lại và nói “Thìa để trên bàn”. Bé làm theo thì mẹ nói “Con để thìa đúng chỗ rồi”.',
    note: [
      'Bé bỗng chỉ đòi bố?',
      'Có bé đổi sang bám bố hoặc bà trong giai đoạn này. Bé vẫn thương mẹ, và mẹ có thêm lúc để nghỉ.',
    ],
    cdc: ['CDC · 15 tháng', 'https://www.cdc.gov/act-early/milestones/15-months.html'],
  },
  {
    title: 'Bé biết mình là một người riêng',
    story:
      'Bé bắt đầu hiểu bé, mẹ và bố là những người khác nhau. Mỗi người có đồ của mình và thích những thứ khác nhau.',
    when:
      'Dấu hiệu có thể bắt đầu từ khoảng tuần 70 và hay rõ nhất quanh tuần 75. Phần lớn kéo dài chừng 5 tuần, có bé 1 tuần, có bé 6 tuần.',
    signs: ['Ăn vạ khi không được theo ý', 'Bám mẹ, nhút nhát với người khác', 'Khó ngủ, đêm hay tỉnh'],
    learning:
      'Bé muốn tự làm mọi việc và bắt đầu phân biệt đồ của con, đồ của mẹ. Bé cũng thích âm nhạc hơn và hiểu dần việc nào trước, việc nào sau.',
    action:
      'Mẹ đưa ra hai thứ mẹ đều đồng ý: “Con mặc áo xanh hay áo vàng?”. Bé lắc đầu thì mẹ chờ một lát rồi hỏi lại. Bé vẫn chưa chọn, mẹ chọn giúp.',
    note: [
      'Khi bé ăn vạ',
      'Mẹ ngồi xuống cạnh bé, dẹp đồ dễ va vào người và nói ngắn “Con đang giận”. Bé dịu lại rồi mẹ mới giải thích.',
    ],
    cdc: ['CDC · 18 tháng', 'https://www.cdc.gov/act-early/milestones/18-months.html'],
  },
];
