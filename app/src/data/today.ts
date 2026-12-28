/* What Muby says today: the words on Tuần này, on Leap → Hôm nay, and in the
   sheets they open. Pure, so scripts/test-content.cjs can walk every day.

   The design draws Leap 2, Leap 8, the pause after Leap 8, the days before
   Leap 1 and after Leap 10. Those words are used as drawn. Every other Leap
   takes its words from its own lines in sampleData, leapGuide and weekTips,
   which come from the same design file. */
import type { BabyState } from './leapEngine';
import { dateAt, leapDays, phaseAt, plainRange, thisWeek } from './leapCalendar';
import { leapGuide } from './leapGuide';
import { LEAPS, Leap } from './sampleData';
import { tipFor, weekTips } from './weekTips';

const lower = (s: string) => s[0].toLowerCase() + s.slice(1);
const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

/** "T7, 19/12" */
export const todayLabel = (today = new Date()) => WEEKDAYS[today.getDay()] + ', ' + dateAt(0, today);

/** The first day of a Leap, counted from today. */
export const daysTo = (l: Leap, s: BabyState) => Math.ceil(l.range[0] * 7) - leapDays(s);

/** The game to suggest: the first of the Leap she is in, the third while she
 *  is between two or outside them. */
export function suggestedGame(s: BabyState) {
  const leap = s.status === 'before-first' ? LEAPS[0] : s.status === 'after-all' ? LEAPS[9] : s.sunny.refLeap;
  const index = s.status === 'in-leap' ? 0 : 2;
  return { leap, index, title: leap.sunnyPlay[index].title };
}

/** Title, one line and the pill at the top of Tuần này. */
export function weekHeading(s: BabyState, today = new Date()) {
  const n = s.leap.n;
  if (s.status === 'in-leap') {
    const left = s.leapTotal - s.leapDay;
    return {
      title: 'Bé đang ở Leap ' + n,
      sub:
        n === 8
          ? 'Bé có thể bám mẹ và dễ cáu hơn.'
          : n === 2
            ? 'Bé có thể quấy hơn và muốn mẹ bế.'
            : s.leap.fullName + '.',
      pill: left > 0 ? 'Dự kiến còn ' + left + ' ngày · Đến ' + dateAt(left, today) : 'Dự kiến kết thúc hôm nay',
    };
  }
  if (s.status === 'after-all')
    return {
      title: 'Bé đã qua 10 Leap',
      sub: 'Khi dọn đồ chơi, đưa bé một khối lớn rồi chỉ vào giỏ. Nếu con chưa thả, mẹ cất một khối làm mẫu.',
      pill: null,
    };
  const pill = 'Còn ' + s.daysUntilLeap + ' ngày · Leap ' + n + ' dự kiến từ ' + dateAt(s.daysUntilLeap, today);
  return s.status === 'before-first'
    ? { title: 'Bé chưa vào Leap 1', sub: 'Lúc thay áo, mẹ nói “Mẹ đây” rồi chờ bé nhìn.', pill }
    : { title: 'Bé đang giữa hai Leap', sub: 'Bé có thể dễ chịu hơn và thích chơi lại trò cũ.', pill };
}

/** The card and the skills row on Leap → Hôm nay. */
export function leapToday(s: BabyState, today = new Date()) {
  const date = 'HÔM NAY, ' + dateAt(0, today);
  const n = s.leap.n;
  const ref = s.sunny.refLeap;
  if (s.status === 'after-all')
    return {
      eyebrow: 'SAU TUẦN 79',
      title: 'Bé đã qua 10 Leap',
      body: 'Đưa con khăn sạch và chỉ vào chỗ ướt trên bàn. Nếu con chỉ chấm khăn, mẹ làm mẫu một đường lau ngắn.',
      button: 'Xem lại 10 Leap',
      article: null,
      skills: 10,
      row: ['Bé có thể chọn cách chơi riêng', 'Đưa hai món, để con chọn món cho mẹ.'],
    };
  if (s.status === 'before-first')
    return {
      eyebrow: 'TRƯỚC LEAP 1  ·  ' + date,
      title: 'Bé đang làm quen với giọng mẹ',
      body: 'Lúc thay áo, mẹ nói “Tay con đây” rồi dừng. Nếu bé nhìn mẹ, nói tiếp “Mình mặc áo nhé”.',
      button: 'Tìm hiểu Leap 1',
      article: 1,
      skills: 1,
      row: ['Bé chú ý đến âm thanh nào?', 'Nói khẽ “Mẹ đây” rồi chờ con nhìn.'],
    };
  if (s.status === 'between')
    return {
      eyebrow: 'GIỮA LEAP ' + ref.n + ' VÀ ' + n + '  ·  ' + date,
      title: 'Bé có thể dễ chịu hơn',
      body:
        ref.n === 8
          ? 'Đặt bóng vào hộp, để nắp lệch. Nếu bé đưa hộp cho mẹ, giữ đáy hộp để con tự nhấc nắp.'
          : tipFor(phaseAt(leapDays(s)).week)[1],
      button: 'Tìm hiểu Leap ' + n + ' sắp tới',
      article: n,
      skills: ref.n,
      row: [
        'Bé đang tập lại kỹ năng nào?',
        ref.n === 8 ? 'Đưa bóng và sách, chờ con chỉ một món.' : 'Xem 3 kỹ năng ở Leap ' + ref.n + '.',
      ],
    };
  const drawn: Record<number, { title: string; body: string; row: string[] }> = {
    2: {
      title: 'Bé có thể mau chán hơn',
      body: 'Bé quay đi khi mẹ lắc đồ chơi? Hạ tay và ngừng lắc. Khi con nhìn lại, mẹ cười thay vì lắc tiếp.',
      row: ['Bé nhận ra điều gì quen thuộc?', 'Cười một lần rồi chờ con cười đáp.'],
    },
    8: {
      title: 'Bé có thể muốn mẹ ở gần',
      body: 'Trước khi rời phòng, mẹ nói “Mẹ đi lấy khăn”. Nhờ người bé quen ngồi cùng con. Khi về, cho bé xem khăn.',
      row: ['Bé muốn tự mở hộp', 'Mẹ giữ đáy hộp để con tự nhấc nắp.'],
    },
  };
  const words = drawn[n] ?? {
    title: s.leap.fullName,
    body: s.leap.play,
    row: [leapGuide[n - 1].title, 'Xem 3 kỹ năng ở Leap ' + n + '.'],
  };
  return {
    eyebrow: 'LEAP ' + n + '  ·  ' + date,
    ...words,
    button: 'Đọc về Leap ' + n,
    article: n,
    skills: n,
  };
}

/** The two cards in the "Tuần này" sheet. A week holds at most one change:
 *  the shortest Leap lasts seven days. */
export function weekCards(s: BabyState, today = new Date()) {
  const days = thisWeek(s, today);
  const [first, last] = [days[0], days[6]];
  const range = plainRange(first.offset, last.offset, today);
  const name = (d: typeof first, whole: boolean) =>
    d.leap
      ? 'Trong Leap ' + d.leap.n
      : d.before
        ? 'Trước Leap 1'
        : !d.next
          ? 'Sau Leap 10'
          : whole
            ? 'Giữa Leap ' + (d.next.n - 1) + ' và Leap ' + d.next.n
            : 'Giữa hai Leap';
  const own = (d: typeof first) => leapGuide[(d.leap?.n ?? Math.max(1, (d.next?.n ?? 11) - 1)) - 1].action;
  const a = tipFor(first.week)[1];
  let b = tipFor(last.week)[1];
  if (a === b) b = own(last);
  const expected = last.next && !last.leap ? 'Leap ' + last.next.n + ' dự kiến từ ' + dateAt(daysTo(last.next, s), today) : '';

  const change = days.find(d => d.label !== first.label);
  if (change) {
    const after2 = first.leap?.n === 2;
    return {
      range,
      cards: [
        {
          title: plainRange(first.offset, change.offset - 1, today) + '  ·  ' + name(first, false),
          text: after2 ? 'Khi bé quay mặt đi, mẹ hạ đồ chơi xuống. Nếu con nhìn lại, cười và chờ bé cười đáp.' : a,
        },
        {
          title: 'Từ ' + dateAt(change.offset, today) + '  ·  ' + name(last, false),
          text:
            (after2 ? 'Mẹ ngân “la, la” rồi dừng. Bé ê a thì ngân lại âm của con.' : b) +
            (expected ? ' ' + expected + '.' : ''),
        },
      ],
    };
  }
  const drawn =
    first.leap?.n === 8
      ? [
          'Trước khi rời phòng, mẹ nói “Mẹ đi lấy khăn”. Nhờ người bé quen ngồi chơi cùng con.',
          'Đặt bóng lớn vào hộp, đậy lệch nắp. Nếu bé đưa hộp cho mẹ, giữ đáy để con nhấc nắp.',
        ]
      : first.before
        ? [
            'Khi thay áo, mẹ gọi tên con một lần. Nếu bé ngừng khua tay, mẹ cười và nói “Mẹ đây”.',
            'Mẹ đưa tay ra trước khi bế. Nếu bé quay mặt đi, tạm dừng trò chuyện để con nghỉ.',
          ]
        : !first.leap && first.next?.n === 9
          ? [
              'Đưa bé hộp có bóng bên trong. Nếu con chưa nhấc được nắp, mẹ hé một góc rồi trả lại.',
              'Khi dọn đồ, mẹ thả một khối lớn vào giỏ. Đưa con khối tiếp theo và chỉ vào giỏ.',
            ]
          : [a, b];
  return {
    range,
    cards: [
      { title: 'Cả tuần  ·  ' + name(first, true), text: drawn[0] },
      { title: expected || 'Mẹ thử cùng bé', text: drawn[1] },
    ],
  };
}

/** The week tip that practises each skill, by Leap and milestone order.
 *  Leap 8 has its own words below. */
const PRACTICE: Record<number, [number, number, number]> = {
  1: [1, 2, 3],
  2: [13, 11, 8],
  3: [20, 21, 14],
  4: [27, 15, 14],
  5: [24, 30, 16],
  6: [37, 42, 50],
  7: [71, 50, 78],
  9: [60, 63, 66],
  10: [74, 73, 71],
};
const LEAP8_SKILLS = [
  [
    'Bé nhấc nắp hoặc lật hộp để lấy quả bóng vừa được mẹ cất đi.',
    'Để con tự mở nắp',
    'Đặt bóng lớn vào hộp nhẹ, để nắp lệch một chút. Nếu bé đưa hộp cho mẹ, mẹ giữ đáy hộp. Đợi bé tự nhấc nắp rồi mới giúp thêm.',
  ],
  [
    'Bé chỉ vào quả bóng rồi nhìn mẹ. Có thể con đang nhờ mẹ lấy bóng.',
    'Đáp lại cái chỉ tay của con',
    'Đưa bóng và sách ra trước mặt bé. Nếu bé chỉ quả bóng, mẹ nói “Bóng đây” rồi đưa con. Nếu con quay đi, mẹ cất cả hai và thử lại sau.',
  ],
  [
    'Thấy mẹ bỏ đồ chơi vào giỏ, bé cũng nhặt một món bỏ vào theo.',
    'Cất từng món sau khi chơi',
    'Để giỏ thấp sát chân bé. Mẹ thả một khối lớn vào giỏ, đưa con khối thứ hai rồi chỉ vào giỏ. Nếu bé lấy ra chơi tiếp, mẹ cất mẫu lại một lần.',
  ],
];
export function skillSheet(leap: Leap, i: number) {
  if (leap.n === 8) {
    const [intro, title, text] = LEAP8_SKILLS[i];
    return { intro, title, text };
  }
  const [title, text] = weekTips[PRACTICE[leap.n][i] - 1];
  return { intro: 'Bé có thể ' + lower(leap.milestones[i]) + '.', title, text };
}

/** The line under "Bé đã thử cách nào?". */
export const skillsIntro = (n: number) =>
  n === 8
    ? 'Khi cất đồ, mẹ thả một món vào giỏ. Con có nhặt món thứ hai bỏ vào theo không?'
    : n === 2
      ? 'Lúc thay áo, mẹ cười với bé rồi chờ. Đánh dấu nếu con cười đáp, dù chỉ một lần.'
      : 'Mẹ để ý lúc hai mẹ con chơi cùng nhau. Đánh dấu khi thấy con thử, dù chỉ một lần.';
