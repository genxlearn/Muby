/* The three skills of each Leap, word for word from Figma 3.4, section 22. */

export interface Skill {
  name: string;
  /** Mẹ có thể thấy gì? */
  see: string;
  /** Vì sao bé làm vậy? */
  why: string;
  /** Mẹ thử cùng bé */
  try: string;
}

interface LeapSkills {
  /** The line under "Bé đang học gì ở Leap n?". */
  intro: string;
  list: readonly [Skill, Skill, Skill];
}

/** Leap 1 first. */
export const SKILLS: readonly LeapSkills[] = [
  {
    intro: 'Bé có thể khựng lại khi nghe mẹ gọi tên hoặc khi mẹ chạm nhẹ vào tay.',
    list: [
      {
        name: 'Nhìn một món đồ ở gần',
        see: 'Bé nhìn con thú vải vài giây rồi quay mặt đi. Khi mẹ đưa thú về giữa, mắt bé có thể dừng lại ở đó.',
        why: 'Một món đứng yên, gần mặt giúp bé dễ nhìn hơn khi có nhiều thứ xung quanh.',
        try: 'Lúc con thức và nằm yên, mẹ giữ thú vải ngang tầm mắt. Đợi bé nhìn rồi mới dịch thú sang bên một chút. Con quay đi thì nghỉ.',
      },
      {
        name: 'Nắm ngón tay mẹ',
        see: 'Lúc thay áo, ngón tay mẹ chạm vào lòng bàn tay bé. Các ngón tay nhỏ khép lại quanh tay mẹ.',
        why: 'Ở tuổi này, bé có thể nắm tay theo phản xạ khi lòng bàn tay được chạm nhẹ.',
        try: 'Mẹ rửa tay, đợi bàn tay bé mở rồi chạm nhẹ một ngón vào lòng bàn tay con. Giữ yên để bé tự buông, đừng kéo tay bé lên.',
      },
      {
        name: 'Lắng nghe giọng mẹ',
        see: 'Đang khua chân, bé bỗng nằm yên khi nghe mẹ gọi. Có khi bé chỉ chớp mắt hoặc nhìn về phía mẹ.',
        why: 'Bé có thể chú ý đến tiếng mẹ ngay cả khi chưa quay đầu về nơi phát ra tiếng.',
        try: 'Khi phòng yên, mẹ ghé mặt gần con, nói khẽ “Mẹ đây” rồi chờ. Nếu bé nhìn mẹ, mẹ cười đáp. Không cần gọi dồn dập.',
      },
    ],
  },
  {
    intro: 'Bé có thể nhìn lâu hơn khi gặp khuôn mặt quen hoặc nghe lại một nhịp hát.',
    list: [
      {
        name: 'Nhìn mặt mẹ khi mẹ cười',
        see: 'Khi mẹ mỉm cười, bé nhìn miệng mẹ lâu hơn. Có lúc khóe miệng con cũng nhích lên.',
        why: 'Khuôn mặt thay đổi khi mẹ nói hoặc cười. Bé có thể dừng mắt ở chỗ vừa cử động.',
        try: 'Mẹ đỡ đầu và cổ con, nhìn con qua gương đồ chơi không vỡ. Mỉm cười rồi chờ. Nếu bé nhìn mẹ thay vì nhìn gương, mẹ cứ cười với con.',
      },
      {
        name: 'Chú ý đến sọc đen trắng',
        see: 'Giữa hai trang sách, bé có thể dừng mắt lâu hơn ở trang có vài sọc đen to trên nền trắng.',
        why: 'Ranh giới giữa vùng sáng và tối giúp bé dễ nhận ra nét của hình.',
        try: 'Mẹ giữ trang sách có sọc lớn trước mặt con. Chờ một lát rồi nghiêng nhẹ trang sách. Nếu bé nhìn chỗ khác, mẹ hạ sách xuống.',
      },
      {
        name: 'Ê a khi mẹ ngừng hát',
        see: 'Mẹ ngân hai tiếng rồi dừng. Bé có thể mấp máy môi hoặc phát ra một tiếng nhỏ trong khoảng lặng.',
        why: 'Khoảng dừng giữa hai câu hát cho bé thời gian nghe và đáp lại theo cách của mình.',
        try: 'Mẹ tắt tivi, nhìn bé và ngân khẽ “la, la”. Nếu con ê một tiếng, mẹ nhắc lại đúng âm đó rồi chờ con đáp.',
      },
    ],
  },
  {
    intro: 'Bé có thể dõi theo mắt mẹ hoặc tìm nơi vừa phát ra tiếng lục lạc.',
    list: [
      {
        name: 'Ngẩng lên nhìn mẹ',
        see: 'Khi nằm sấp lúc thức, bé nhấc đầu lên nhìn mẹ một lát rồi hạ xuống nghỉ.',
        why: 'Bé đang tập giữ đầu để nhìn những gì ở phía trước. Nhấc lên được một chút cũng tốn sức.',
        try: 'Khi con tỉnh, đặt con nằm sấp trên thảm phẳng. Mẹ ở sát bên, hạ mặt ngang tầm mắt con. Nếu con mỏi hay úp mặt xuống, đỡ con nằm ngửa ngay.',
      },
      {
        name: 'Dõi theo khi mẹ nghiêng đầu',
        see: 'Bé đang nhìn thẳng vào mẹ. Khi mẹ nghiêng đầu sang bên, mắt con cũng dịch theo.',
        why: 'Bé đang tập giữ ánh nhìn trên một khuôn mặt đang di chuyển.',
        try: 'Cho con nằm ngửa khi thức. Mẹ cúi xuống trước mặt con, từ từ nghiêng đầu rồi dừng. Bé mất dấu thì mẹ trở về giữa.',
      },
      {
        name: 'Tìm nơi phát ra âm thanh',
        see: 'Nghe một tiếng lắc, bé ngừng đạp chân và liếc về phía bàn tay mẹ.',
        why: 'Bé có thể bắt đầu liên hệ âm thanh vừa nghe với vật đang chuyển động.',
        try: 'Mẹ cho bé nhìn lục lạc nguyên khối, dịch sang bên rồi lắc khẽ một lần, cách xa tai con. Chờ con nhìn trước khi lắc lại.',
      },
    ],
  },
  {
    intro: 'Sau vài lần chơi, bé có thể nhìn vào tay mẹ để chờ điều sắp xảy ra.',
    list: [
      {
        name: 'Chờ mẹ hé tay',
        see: 'Mẹ vừa che mắt mình, bé đã nhìn chăm chú vào hai bàn tay. Khi mẹ hé tay, bé có thể bật cười.',
        why: 'Sau vài lượt, bé có thể nhận ra cứ mỗi lần tay mẹ khép lại thì khuôn mặt quen sẽ hiện ra.',
        try: 'Mẹ che mắt mình bằng hai tay, chờ một nhịp rồi hé tay nói “Òa!”. Nếu con giật mình, lần sau chỉ che một bên mắt và mỉm cười.',
      },
      {
        name: 'Nhìn theo món đồ rơi',
        see: 'Khi mẹ buông khối vải, mắt con nhìn xuống thảm rồi quay lại bàn tay mẹ.',
        why: 'Bé có thể bắt đầu nối hai việc với nhau. Tay mẹ mở ra thì khối vải rơi xuống.',
        try: 'Mẹ ngồi cạnh bé, thả khối vải lớn xuống thảm bên cạnh mình. Chờ xem bé nhìn đâu rồi nhặt lên. Không thả đồ phía trên mặt con.',
      },
      {
        name: 'Đợi tiếng vỗ tay cuối câu',
        see: 'Câu hát chưa dứt mà con đã nhìn hai bàn tay mẹ. Mẹ dừng lại, bé vẫn chờ.',
        why: 'Nhịp hát lặp lại giúp bé đoán lúc mẹ sắp vỗ tay.',
        try: 'Hát một câu ngắn, vỗ tay khẽ một lần ở cuối câu, xa tai bé. Hát lại rồi dừng trước lúc vỗ. Nếu con nhìn tay mẹ, mẹ vỗ tiếp.',
      },
    ],
  },
  {
    intro: 'Bé có thể để ý mẹ vừa khuất ở đâu hoặc đưa tay về phía món đồ ở gần.',
    list: [
      {
        name: 'Tìm mẹ ở mép ghế',
        see: 'Mẹ vừa nép mặt sau ghế, mắt bé đã hướng về chỗ mẹ vừa ló ra.',
        why: 'Bé đang để ý vị trí của mẹ so với chiếc ghế, kể cả khi chỉ thấy một phần khuôn mặt.',
        try: 'Ngồi cạnh ghế chắc chắn, giữ bé trong tầm tay. Mẹ nép nửa mặt sau lưng ghế rồi ló ra cùng một bên. Nếu con lo, mẹ bước ra ngay.',
      },
      {
        name: 'Với tay chạm áo',
        see: 'Khi mẹ cầm chiếc áo lại gần, bé duỗi tay hoặc xòe các ngón về phía tay áo.',
        why: 'Bé đang tập ước lượng xem vật trước mắt có ở đủ gần để chạm vào hay chưa.',
        try: 'Lúc thay đồ, mẹ đưa tay áo đến gần bàn tay bé và nói “Áo của con”. Chờ con chạm vào vải rồi mới luồn tay áo.',
      },
      {
        name: 'Nhìn theo gấu sau hộp',
        see: 'Mẹ đưa gấu ra sau hộp. Bé có thể nhìn vào phần tai gấu còn nhô lên hoặc với tay đến đó.',
        why: 'Một phần gấu còn lộ ra giúp bé theo dõi món đồ khi nó bị che bớt.',
        try: 'Mẹ ngồi cạnh con, đưa gấu vải lớn ra sau hộp nhẹ không nắp. Để lộ nửa mặt gấu rồi cho gấu ló ra đúng chỗ con đang nhìn.',
      },
    ],
  },
  {
    intro: 'Khi hai món đồ ở cạnh nhau, bé có thể để ý xem chúng giống nhau ở đâu.',
    list: [
      {
        name: 'Nhìn bóng lăn, khối vuông trượt',
        see: 'Bé nhìn theo hai quả bóng lăn. Đến lượt khối vuông, bé có thể cúi xuống xem vì sao nó dừng sớm hơn.',
        why: 'Các món có hình khác nhau cũng chuyển động khác nhau. Bé đang có dịp so sánh chúng.',
        try: 'Mẹ lăn lần lượt hai quả bóng lớn trên thảm, rồi đẩy nhẹ một khối vuông lớn. Nói “Bóng lăn” khi bóng đi qua trước mặt con.',
      },
      {
        name: 'Tìm hình dưới nắp sách',
        see: 'Mẹ hé nắp sách để lộ đôi tai mèo. Bé nhìn vào khe hở hoặc đưa tay chạm mép nắp.',
        why: 'Một chi tiết quen như đôi tai có thể gợi cho bé nhớ đến cả khuôn mặt con mèo.',
        try: 'Mẹ giữ trang sách bìa cứng, hé nắp một chút rồi hỏi “Mèo đâu rồi?”. Nếu con chưa với tay, mẹ mở nốt và chỉ vào tai mèo.',
      },
      {
        name: 'Để ý hai chiếc tất giống nhau',
        see: 'Mẹ đặt chiếc tất thứ hai cạnh chiếc đầu tiên. Bé nhìn qua lại giữa hai chiếc hoặc cầm mỗi tay một chiếc.',
        why: 'Khi hai món ở sát nhau, bé dễ nhận ra chúng có cùng màu hay cùng hình dáng.',
        try: 'Mẹ để một chiếc tất lớn cạnh cuốn sách. Đưa chiếc cùng đôi vào sát chiếc đầu, chạm lần lượt vào từng chiếc và nói “Hai chiếc tất”.',
      },
    ],
  },
  {
    intro: 'Bé có thể chờ đúng lúc để đẩy tháp đổ, vẫy tay hoặc thả đồ vào giỏ.',
    list: [
      {
        name: 'Chờ mẹ xếp xong rồi đẩy',
        see: 'Bé nhìn mẹ đặt khối thứ hai lên khối đầu tiên rồi đưa tay đẩy cả hai đổ xuống.',
        why: 'Bé có thể đã nhớ thứ tự của trò chơi. Xếp lên trước, đẩy đổ sau.',
        try: 'Trên sàn, mẹ chồng hai khối mềm lớn rồi rút tay ra. Nếu con chỉ nhìn, mẹ chạm nhẹ cho tháp đổ và đưa con một khối để chơi tiếp.',
      },
      {
        name: 'Vẫy tay khi hết bài hát',
        see: 'Gần đến tiếng cuối, bé có thể giơ một tay hoặc nhúc nhích các ngón trước khi mẹ kịp vẫy.',
        why: 'Đoạn nhạc quen gợi cho bé nhớ động tác thường đi cùng nó.',
        try: 'Hát một câu bé hay nghe và vẫy tay ở cuối câu. Lượt sau, mẹ dừng trước tiếng cuối. Con giơ tay thì mẹ vẫy đáp rồi hát nốt.',
      },
      {
        name: 'Cầm đồ rồi thả vào giỏ',
        see: 'Khi mẹ cất một món, bé có thể nhặt món bên cạnh, đưa đến miệng giỏ rồi vẫn giữ trong tay.',
        why: 'Đưa tay đến đúng chỗ và mở các ngón tay là hai bước riêng. Bé có thể đang tập từng bước.',
        try: 'Mẹ dùng giỏ thấp và hai khối lớn. Thả một khối vào giỏ, đưa khối kia cho bé. Khi con đưa tay ra, kê giỏ ngay dưới tay con.',
      },
    ],
  },
  {
    intro: 'Muốn lấy một món đồ, bé có thể tự mở hộp hoặc chỉ tay nhờ mẹ lấy giúp.',
    list: [
      {
        name: 'Tự mở hộp lấy bóng',
        see: 'Bé thử nhấc nắp, xoay hộp, rồi đưa hộp cho mẹ khi chưa lấy được bóng.',
        why: 'Bé vẫn muốn lấy quả bóng, nhưng có thể đổi cách làm khi nắp hộp bị kẹt.',
        try: 'Mẹ cho bóng lớn vào hộp nhựa nhẹ, đặt hờ nắp rồi để một mép nhô ra. Nếu bé kéo cả hộp về phía mình, mẹ giữ đáy để con thử nhấc nắp.',
      },
      {
        name: 'Chỉ tay nhờ mẹ lấy đồ',
        see: 'Bé nhìn quả bóng, quay sang mẹ rồi chỉ tay. Có khi con chỉ nhìn qua lại giữa mẹ và bóng.',
        why: 'Bé có thể dùng ánh mắt hoặc cử chỉ để mẹ biết con muốn món nào, ngay cả khi chưa nói được tên món đó.',
        try: 'Mẹ đặt sách và bóng trong tầm với, hỏi “Con muốn món nào?”. Chờ con nhìn, chỉ hoặc chạm vào một món. Gọi tên món đó rồi đưa cho con.',
      },
      {
        name: 'Làm theo khi mẹ cất đồ',
        see: 'Thấy mẹ gom đồ chơi, bé nhặt khối gỗ ở chân mình rồi đem đến giỏ hoặc đưa cho mẹ.',
        why: 'Bé có thể nhận ra mẹ đang dọn đồ. Đưa đồ cho mẹ và tự bỏ vào giỏ đều giúp làm xong việc đó.',
        try: 'Để một giỏ thấp cạnh hai mẹ con. Mẹ cất một khối lớn rồi nói “Còn khối này nữa”. Nếu con đưa mẹ, mẹ cảm ơn và cùng con bỏ vào giỏ.',
      },
    ],
  },
  {
    intro: 'Bé có thể thử một việc rồi nhìn mẹ, chờ xem mẹ sẽ làm gì tiếp theo.',
    list: [
      {
        name: 'Đẩy bóng về phía mẹ',
        see: 'Khi bóng lăn đến chân, bé chặn bóng, nhìn mẹ rồi đẩy lại. Có lúc con giữ bóng để chờ mẹ chìa tay.',
        why: 'Bé đang thử cách rủ mẹ chơi tiếp và nhận ra hai người có thể thay phiên nhau.',
        try: 'Mẹ ngồi đối diện, nói “Lượt mẹ” rồi lăn bóng lớn về phía bé. Chìa tay và chờ. Nếu bóng đi lệch, mẹ đón lấy rồi lăn lại cho con.',
      },
      {
        name: 'Giả vờ cho gấu uống nước',
        see: 'Bé đưa cốc rỗng sát miệng gấu rồi nhìn mẹ. Có khi con đổi ý và đưa cốc cho mẹ uống.',
        why: 'Bé đang đem một việc quen trong bữa ăn vào trò chơi và thử đổi người được mời uống.',
        try: 'Mẹ dùng cốc nhựa rỗng, giả vờ cho gấu uống rồi đưa cốc cho con. Nếu bé mời mẹ, mẹ làm tiếng uống nước và nói “Cảm ơn con”.',
      },
      {
        name: 'Bắt chước mẹ lau bàn',
        see: 'Mẹ lau một vệt nước. Bé cầm khăn, chấm vào mặt bàn rồi nhìn xem mẹ có lau tiếp không.',
        why: 'Bé đang thử dùng khăn giống mẹ và quan sát xem chỗ vừa lau thay đổi thế nào.',
        try: 'Mẹ dùng hai khăn sạch chỉ thấm nước. Lau một góc bàn thấp rồi đưa con khăn còn lại. Nếu con chỉ chấm khăn, mẹ lau chậm một đường bên cạnh.',
      },
    ],
  },
  {
    intro: 'Bé có thể phân biệt người thân, đồ của mình và món mẹ đang cần.',
    list: [
      {
        name: 'Chỉ mũi mẹ hoặc mũi mình',
        see: 'Đứng trước gương cùng mẹ, bé chạm vào hình mũi mẹ hoặc đưa tay lên mũi mình khi nghe từ “mũi”.',
        why: 'Bé đang làm quen với việc cùng một tên gọi có thể chỉ bộ phận trên người mẹ và trên người con.',
        try: 'Dùng gương không vỡ đã cố định chắc. Mẹ chạm vào mũi mình, nói “Mũi mẹ đây”. Chờ bé chỉ rồi gọi tên đúng chỗ con vừa chạm.',
      },
      {
        name: 'Nhận ra người thân trong ảnh',
        see: 'Khi mẹ hỏi “Bố đâu?”, bé dừng mắt ở ảnh bố, chạm vào mặt bố hoặc gọi tên quen ở nhà.',
        why: 'Bé có thể nối khuôn mặt trong ảnh với người con vẫn gặp hằng ngày.',
        try: 'Mở trang album có hai người bé quen. Mẹ gọi tên một người rồi chờ. Nếu con nhìn người kia, mẹ gọi tên người con đang nhìn trước.',
      },
      {
        name: 'Chọn món mẹ đang cần',
        see: 'Mẹ chìa tay xin khăn. Bé nhìn qua sách và khăn, rồi có thể đưa mẹ chiếc khăn dù đang thích cuốn sách.',
        why: 'Bé đang tập để ý xem người khác cần gì. Thứ mẹ muốn có thể khác với thứ con muốn chơi.',
        try: 'Đặt khăn sạch và sách cạnh nhau. Mẹ nói “Cho mẹ khăn lau tay nhé”. Nếu con đưa sách, mẹ gọi tên sách, chỉ vào khăn và chìa tay lần nữa.',
      },
    ],
  },
];
