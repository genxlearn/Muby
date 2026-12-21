export const topics = ['Tất cả', 'Giấc ngủ', 'Ăn uống', 'Leap', 'Gắn kết', 'Lớn khôn'] as const;
type Topic = Exclude<typeof topics[number], 'Tất cả'>;
export interface Article {
  topic: Topic;
  title: string;
  premium: boolean;
  paragraphs: [string, string, string];
}

export const topicStyle = {
  'Giấc ngủ': {icon: 'moon', tint: 'sleep'},
  'Ăn uống': {icon: 'bottle', tint: 'feed'},
  'Gắn kết': {icon: 'heart', tint: 'feed'},
  'Leap': {icon: 'sparkle', tint: 'ai'},
  'Lớn khôn': {icon: 'growth', tint: 'growth'},
} as const;

function feature(title: string, ...paragraphs: Article['paragraphs']): Article {
  return { title, paragraphs, topic: 'Leap', premium: false };
}

// Use the leap identifier, never the display order of the article list.
export const featured: Record<number, Article> = {
  1: feature('Bé nằm im khi nghe mẹ nói',
    'Lúc thay áo, mẹ gọi tên bé. Nếu bé bỗng ngừng khua tay, mẹ thử dừng lại vài giây xem bé có quay sang không.',
    'Mẹ có thể nói tiếp “Mẹ luồn tay áo cho con nhé” rồi nhẹ nhàng kéo tay áo lên.',
    'Nếu bé quay đi, mẹ cứ thay áo tiếp. Lần sau chọn lúc phòng yên hơn để bé dễ nghe tiếng mẹ.'),
  2: feature('Bé có nhận ra câu hát quen?',
    'Mẹ thường hát câu gì khi thay tã cho bé? Hôm nay, thử hát đúng câu ấy hai lần, cùng một nhịp.',
    'Lần thứ ba, mẹ dừng trước tiếng cuối. Bé có thể nhìn miệng mẹ hoặc ê a trong lúc chờ.',
    'Nếu bé ê a, mẹ nhắc lại âm vừa nghe. Đợi bé đáp rồi mới hát tiếp.'),
  3: feature('Đồ chơi đi đến đâu, bé nhìn đến đó',
    'Bé đang nhìn theo thì quay đi. Có thể món đồ di chuyển nhanh quá, bé chưa kịp nhìn.',
    'Mẹ cầm món đồ ở giữa tầm mắt bé. Khi bé nhìn, đưa chậm sang một bên. Dừng ở chỗ mắt bé vừa dừng.',
    'Không có đồ chơi bên cạnh, mẹ thử nghiêng mặt từ bên này sang bên kia. Để bé tự quay đầu theo.'),
  4: feature('Bé cười trước khi mẹ nói “òa”',
    'Chơi vài lượt ú òa, mẹ có thể thấy bé cười ngay khi mẹ vừa giơ tay. Bé đã bắt đầu đoán đoạn tiếp theo.',
    'Lần này mẹ che mặt mình lâu hơn một chút. Nếu bé nhìn chăm chú vào tay mẹ, mẹ mở tay và nói “òa”.',
    'Bé có vẻ lo khi không thấy mẹ? Mẹ chỉ che một mắt, để bé vẫn nhìn thấy mặt mẹ.'),
  5: feature('Mẹ vừa đứng lên, bé đã khóc',
    'Có lúc mẹ vẫn ở trong phòng nhưng chỉ cần đi ra ngoài tầm với là bé đã giơ tay đòi bế.',
    'Khi bé đang chơi, mẹ thử dịch ra xa một chút, vẫn để bé nhìn thấy mẹ. Gọi “Mẹ đây” và chờ bé quay lại.',
    'Nếu bé lo, mẹ lại gần. Khi cần ra ngoài, mẹ chào bé và để bé ở cùng người chăm sóc quen thuộc.'),
  6: feature('Hai quả bóng khác màu có gì giống nhau?',
    'Một quả đỏ, một quả xanh. Bé đẩy thử và thấy cả hai cùng lăn. Mẹ thử đặt thêm một khối vuông bên cạnh.',
    'Đưa từng món cho bé. Bé có thể đẩy khối vuông vài lần, rồi quay lại với quả bóng.',
    'Nói điều hai mẹ con vừa thấy. “Bóng lăn đến chân mẹ rồi. Khối vuông vẫn ở đây.”'),
  7: feature('Bé chìa chân khi thấy mẹ cầm giày',
    'Mỗi lần đi ra ngoài, mẹ lấy giày, xỏ vào chân bé rồi cài quai. Sau nhiều lần, bé có thể đoán việc tiếp theo.',
    'Lần tới, mẹ đưa giày ra rồi chờ. Nếu bé chìa chân, mẹ xỏ giày và nói “Giờ mình cài quai”.',
    'Khi về nhà, mẹ tháo giày và đưa bé một chiếc. Chỉ vào chỗ cất để bé thử đặt giày xuống.'),
  8: feature('Bé đưa hộp cho mẹ rồi đòi lại',
    'Bé đưa mẹ hộp đựng bóng. Mẹ lấy bóng ra đưa, bé lại cáu. Có khi bé chỉ muốn mẹ mở nắp.',
    'Lần sau, mẹ thử hỏi “Con muốn mẹ mở giúp à?”. Hé nắp rồi trả cả hộp cho bé.',
    'Bé có thể nhấc nắp, nghiêng hộp cho bóng lăn ra hoặc nhờ mẹ làm tiếp. Cả ba cách đều giúp bé lấy được bóng.'),
  9: feature('Sao mẹ vừa nhắc, bé đã làm lại?',
    'Mẹ vừa nhặt cuốn sách lên, bé lại giơ tay định ném. Lần này bé còn nhìn sang xem mẹ phản ứng ra sao.',
    'Mẹ giữ cuốn sách lại và nói ngắn gọn “Sách để đọc”. Đưa bé quả bóng mềm, chỉ vào rổ và nói “Con ném bóng vào đây”.',
    'Nếu bé lại cầm sách lên ném, mẹ nhắc đúng câu vừa rồi và cất sách. Lần sau, thử để sẵn bóng cạnh rổ.'),
  10: feature('Bé chọn đồ cho mình và cho mẹ',
    'Mỗi tối mẹ hay đọc sách, còn bé thích lăn bóng. Nếu được chọn cho cả hai, bé sẽ đưa mẹ món nào?',
    'Đặt sách và bóng cạnh nhau. Hỏi “Con muốn chơi gì?” rồi “Còn mẹ thì sao?”. Đợi bé chọn xong cả hai món.',
    'Nếu bé đưa mẹ bóng, mẹ có thể nói “Hôm nay mẹ thích đọc sách”. Bé dần nhận ra hai người có thể thích hai thứ khác nhau.'),
};

export const library: Article[] = [
  {
    topic: 'Giấc ngủ', title: 'Khi bé ngáp lúc đang chơi', premium: false,
    paragraphs: [
      'Bé vừa ngáp, dụi mắt và quay đi khi mẹ đưa đồ chơi. Mẹ thử cất đồ chơi, giảm ánh sáng và tiếng ồn.',
      'Mẹ có thể hạ ánh sáng, thay đồ cho bé rồi hát một câu ngắn. Hôm nào bé đã mệt, bỏ qua vài bước cũng được.',
      'Với bé dưới một tuổi, luôn đặt con nằm ngửa khi ngủ, trên bề mặt riêng, phẳng và chắc. Để gối, chăn rời và thú bông ngoài chỗ ngủ của con.',
    ],
  },
  {
    topic: 'Ăn uống', title: 'Khi bé muốn bú thêm', premium: false,
    paragraphs: [
      'Có buổi tối bé vừa bú xong lại quay đầu tìm ti. Khoảng cách giữa hai cữ có thể thay đổi trong ngày.',
      'Với bé còn nhỏ, mẹ để ý xem con có đưa tay lên miệng, quay về phía ngực mẹ hoặc chép môi không. Nếu thấy những dấu hiệu đó, mẹ có thể mời con bú.',
      'Khi con ngậm miệng hoặc quay đi, mẹ cho con nghỉ. Nếu lo bé bú không đủ hoặc tăng cân chậm, mẹ hãy trao đổi với bác sĩ nhi.',
    ],
  },
  {
    topic: 'Gắn kết', title: 'Ôm con khi bé khóc', premium: false,
    paragraphs: [
      'Bé đã bú, tã vẫn khô mà bé còn khóc. Mẹ thử tắt tivi, ngồi xuống ôm bé và gọi tên con.',
      'Khi ôm con, giữ mặt bé luôn thoáng và nhìn xem con có dịu lại không. Nếu con muốn đổi tư thế, mẹ thử ngồi gần, đặt tay nhẹ lên tay con.',
      'Nếu bé khóc khác thường hoặc khóc mãi không dỗ được, hãy liên hệ bác sĩ ngay. Nếu bé khó thở, tím tái hoặc khó đánh thức, hãy gọi cấp cứu.',
    ],
  },
  {
    topic: 'Leap', title: 'Hát rồi vỗ tay ở Leap 4', premium: true,
    paragraphs: [
      'Con nhìn bàn tay mẹ trước cả khi mẹ vỗ tay. Có thể con đã đoán ra đoạn tiếp theo của bài hát quen.',
      'Mẹ thử hát một câu ngắn, rồi vỗ tay hai lần. Lặp lại với cùng nhịp điệu. Khi con bắt đầu chăm chú, dừng ngay trước hai tiếng vỗ tay và chờ.',
      'Nếu bé cười hay khua tay, mẹ đáp lại bằng hai tiếng vỗ nhẹ. Nếu con quay đi, mình kết thúc ở đó. Lần sau, thử thay tiếng vỗ bằng một cái vẫy tay.',
    ],
  },
  {
    topic: 'Lớn khôn', title: 'Cách đọc biểu đồ cân nặng', premium: true,
    paragraphs: [
      'Một chấm trên biểu đồ ghi lại một lần đo. Đường nối nhiều lần đo mới cho mẹ thấy sức lớn của con thay đổi ra sao theo thời gian.',
      'Ở tab Lớn khôn, chọn Cân nặng rồi xem ngày đo và đơn vị. Nếu một điểm khác xa các điểm trước, mẹ hãy kiểm tra lại ngày nhập, số lẻ và đơn vị trên cân.',
      'Ví dụ, ở mức 50, khoảng một nửa số bé cùng tuổi và giới trong nhóm tham khảo nhẹ hơn bé. Mẹ không cần cố đưa bé về mức 50. Nếu băn khoăn về xu hướng của con, mẹ nên mang các lần đo tới bác sĩ nhi.',
    ],
  },
];

export function readArticle(article: Article, premium: boolean) {
  const locked = article.premium && !premium;
  const [opening, next] = article.paragraphs;
  const preview = next.split(/[.!?]/)[0] + '…';
  return { locked, paragraphs: locked ? [opening, preview] : article.paragraphs };
}
