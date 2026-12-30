/* The short pages of 3.4. They open over the page she is on and give it back
   untouched. */
import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Ic } from '../components';
import { CloseSheet, Sheet } from '../components/Sheet';
import { GameArt } from '../components/GameArt';
import { Action, Art, Eyebrow, Heading, Link, useWonder } from '../components/Wonder';
import { EASY, EasyStage } from '../data/easy';
import { leapArt } from '../data/leapArt';
import { calendar, dateAt, dateRange, firstDay, leapDays } from '../data/leapCalendar';
import { SELLING } from '../data/pricing';
import { gameAt, isSample, Leap, skillGame } from '../data/sampleData';
import { SKILLS } from '../data/skills';
import { daysTo, weekCards } from '../data/today';
import { tipFor } from '../data/weekTips';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTried } from '../state/tried';
import { Txt } from '../theme/Txt';

/** Which sheet is up over the page. */
export type Open =
  | { kind: 'sign'; leap: Leap; i: number }
  | { kind: 'skill'; leap: Leap; i: number }
  | { kind: 'week' }
  | { kind: 'about' }
  | { kind: 'easy'; stage: EasyStage }
  | { kind: 'oneWeek'; week: number }
  | null;

function SheetHead({ art, eyebrow, color, title }: { art: React.ReactNode; eyebrow: string; color?: string; title: string }) {
  const c = useWonder();
  return (
    <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center', minHeight: 82 }}>
      {art}
      <View style={{ flex: 1, gap: 3 }}>
        <Eyebrow color={color}>{eyebrow.toUpperCase()}</Eyebrow>
        <Heading size={24} color={c.brown}>
          {title}
        </Heading>
      </View>
    </View>
  );
}

function Intro({ children }: { children: string }) {
  const c = useWonder();
  return <Txt style={{ fontSize: 16.5, lineHeight: 24, color: c.brown }}>{children}</Txt>;
}

/** A tinted card with a coloured line on top. */
function Tip({ title, text, bg, color, small }: { title: string; text: string; bg: string; color: string; small?: boolean }) {
  const c = useWonder();
  return (
    <View style={{ borderRadius: 24, padding: 16, gap: 5, backgroundColor: bg }}>
      <Txt style={{ fontSize: small ? 16 : 15.5, lineHeight: 22, fontWeight: '700', color }}>{title}</Txt>
      <Txt style={{ fontSize: small ? 15 : 16, lineHeight: small ? 21 : 23, color: c.brown }}>{text}</Txt>
    </View>
  );
}

/** Links to the pages the words lean on. They leave the app. */
export function Sources({ links, lead }: { links: readonly (readonly string[])[]; lead?: boolean }) {
  const ctx = useApp();
  const c = useWonder();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 22 }}>
      {links.map(([label, url], i) => (
        <Pressable
          key={url}
          accessibilityRole="link"
          onPress={() => void Linking.openURL(url).catch(() => ctx.toast('Không mở được trang tham khảo.'))}
          style={({ pressed }) => ({ minHeight: 44, justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}
        >
          <Txt
            style={
              lead && !i
                ? { fontSize: 15.5, fontWeight: '600', color: c.accent }
                : { fontSize: 14, color: c.muted }
            }
          >
            {label + ' ↗'}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}

export function PageSheets({ open, onClose }: { open: Open; onClose: () => void }) {
  return (
    <Sheet
      open={!!open}
      onClose={onClose}
      {...(open?.kind === 'week' ? { title: 'Tuần này', sub: <WeekRange /> } : null)}
    >
      {close =>
        !open ? null : open.kind === 'sign' ? (
          <Sign leap={open.leap} i={open.i} close={close} />
        ) : open.kind === 'skill' ? (
          <Skill leap={open.leap} i={open.i} close={close} />
        ) : open.kind === 'week' ? (
          <Week close={close} />
        ) : open.kind === 'about' ? (
          <AboutLeap close={close} />
        ) : open.kind === 'easy' ? (
          <Easy stage={open.stage} close={close} />
        ) : open.kind === 'oneWeek' ? (
          <OneWeek week={open.week} close={close} />
        ) : null
      }
    </Sheet>
  );
}

/** "Mẹ làm gì khi bé…": what it may mean, and one thing to try. */
function Sign({ leap, i, close }: { leap: Leap; i: number; close: CloseSheet }) {
  const ctx = useApp();
  const c = useWonder();
  const a = leap.actions[i];
  const { signs, sheets = signs } = leapArt[leap.n];
  return (
    <>
      <SheetHead art={<Art name={sheets[i]} size={80} />} eyebrow={a.sign} color={c.accent} title={a.title} />
      <Intro>{a.why}</Intro>
      <Tip title={a.tip ?? 'Mẹ thử cách này'} text={a.what} bg={c.mint} color={c.teal} />
      {a.medical && <Txt style={{ fontSize: 15, lineHeight: 21, color: c.brown }}>{a.medical}</Txt>}
      {a.crying && <Action onPress={() => close(() => ctx.go('sounds'))}>Chọn âm thanh dỗ bé</Action>}
      <View>
        <Link onPress={() => close(() => ctx.go('article', leap.n))}>{'Đọc thêm về Leap ' + leap.n}</Link>
        {a.sources && <Sources lead links={a.sources} />}
      </View>
    </>
  );
}

/** A question and its answer, on the sheet itself. */
function Part({ title, text, color, small }: { title: string; text: string; color?: string; small?: boolean }) {
  const c = useWonder();
  return (
    <View style={{ gap: small ? 3 : 5 }}>
      <Txt accessibilityRole="header" style={{ fontSize: small ? 16 : 17, lineHeight: 23, fontWeight: '700', color: color ?? c.text }}>
        {title}
      </Txt>
      <Txt style={{ fontSize: small ? 15 : 16, lineHeight: small ? 21 : 23, color: c.text }}>{text}</Txt>
    </View>
  );
}

/** One of the three skills of a Leap, and the game that practises it. */
function Skill({ leap, i, close }: { leap: Leap; i: number; close: CloseSheet }) {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const skill = SKILLS[leap.n - 1].list[i];
  const index = skillGame(leap.n, i);
  const open = () => ctx.go('game', leap.n, index);
  return (
    <>
      <SheetHead
        art={<GameArt leap={leap.n} index={index} width={120} height={80} />}
        eyebrow={'Leap ' + leap.n}
        title={skill.name}
      />
      <Part title="Mẹ có thể thấy gì?" text={skill.see} />
      <Part title="Vì sao bé làm vậy?" text={skill.why} />
      <Tip title="Mẹ thử cùng bé" text={skill.try} bg={c.mint} color={c.teal} />
      <Action
        icon="play"
        onPress={() =>
          close(() =>
            ctx.premium || isSample(leap.n, index, state.sunny.refLeap.n)
              ? open()
              : ctx.openPaywall('Chơi “' + gameAt(leap, index).title + '”', open),
          )
        }
      >
        Chơi cùng bé
      </Action>
    </>
  );
}

/** What a Leap is, and how to read the calendar. */
function AboutLeap({ close }: { close: CloseSheet }) {
  const c = useWonder();
  return (
    <>
      <SheetHead
        art={<GameArt leap={8} index={0} width={118} height={79} />}
        eyebrow="Cách đọc lịch"
        title="Leap là gì?"
      />
      <Txt style={{ fontSize: 17, lineHeight: 24, color: c.text }}>
        Muby dùng từ “Leap” để gọi một giai đoạn bé có thể bắt đầu nhận ra hoặc làm được điều mới.
      </Txt>
      <Tip
        title="Ví dụ ở Leap 8"
        text="Trước đây, bé đưa hộp cho mẹ mở. Giờ bé có thể tự nhấc nắp hoặc lật hộp để lấy bóng."
        bg={c.mint}
        color={c.teal}
      />
      <Part
        title="Các tuần trên lịch có ý nghĩa gì?"
        text="Muby ước tính 10 giai đoạn theo ngày dự sinh. Bé có thể thử một kỹ năng sớm hoặc muộn hơn. Có bé quấy hơn, có bé vẫn như thường ngày."
      />
      <Part
        title="Mẹ xem gì hôm nay?"
        text="Xem gợi ý ở Hôm nay. Muốn xem mốc sắp tới, mở Lịch. Để đọc từng giai đoạn, chọn 10 Leap."
      />
      <Action onPress={() => close()}>Đã hiểu</Action>
    </>
  );
}

/** The picture over the EASY of a stage that is not a Leap. */
export const EASY_ART = { before: [1, 1], between: [8, 2], after: [10, 2] } as const;

/** One round of EASY for one stage. */
function Easy({ stage, close }: { stage: EasyStage; close: CloseSheet }) {
  const c = useWonder();
  const e = EASY.find(x => x.stage === stage) ?? EASY[0];
  const [leap, index] = typeof stage === 'number' ? [stage, leapArt[stage].easyTop] : EASY_ART[stage];
  return (
    <>
      <SheetHead
        art={<GameArt leap={leap} index={index} width={118} height={79} />}
        eyebrow={'EASY · ' + e.name}
        title={e.title}
      />
      <View style={{ gap: 12 }}>
        <Part small title={e.milk ? 'E · Bú' : 'E · Ăn hoặc bú'} text={e.eat} />
        <Part small title="A · Chơi khi bé còn tỉnh" text={e.play} color={c.teal} />
        <Part small title="S · Ngủ khi bé buồn ngủ" text={e.sleep} />
        <Part small title="Y · Thời gian cho mẹ" text={e.you} />
      </View>
      <View style={{ borderRadius: 20, paddingHorizontal: 12, paddingVertical: 12, backgroundColor: c.lilac }}>
        <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: c.violet }}>
          Đây là ví dụ cho ban ngày. Bé đói thì cho ăn, buồn ngủ thì bỏ qua phần chơi.
        </Txt>
      </View>
      <Action onPress={() => close()}>Đã hiểu</Action>
    </>
  );
}

function WeekRange() {
  const { state } = useBaby();
  return <>{weekCards(state).range}</>;
}

/** Monday to Sunday: where the baby is, and something to try. */
function Week({ close }: { close: CloseSheet }) {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const [a, b] = weekCards(state).cards;
  return (
    <>
      <View style={{ gap: 12 }}>
        <Tip {...a} bg={c.mint} color={c.teal} />
        <Tip {...b} bg={c.dark ? c.peach : '#FFF0E6'} color={c.dark ? '#FFC9A8' : '#9A4320'} />
      </View>
      <Link onPress={() => close(() => ctx.setTab('leap', 'today'))}>Xem chi tiết ngày đó</Link>
    </>
  );
}

/** One of the 79 weeks, from the calendar. */
function OneWeek({ week, close }: { week: number; close: CloseSheet }) {
  const ctx = useApp();
  const c = useWonder();
  const { state: s } = useBaby();
  const d = calendar[week - 1];
  const [title, text] = tipFor(week);
  const to = d.leap ?? d.next;
  return (
    <>
      <View style={{ gap: 6, paddingRight: 48, paddingTop: 6 }}>
        <Txt style={{ fontSize: 16, lineHeight: 22, fontWeight: '600', color: c.brown }}>
          {'Tuần ' + week + ' · ' + d.label}
        </Txt>
        <Heading size={23} color={c.brown}>
          {dateRange(firstDay(week) - leapDays(s), undefined, true, true)}
        </Heading>
      </View>
      <Tip small title={title} text={text} bg={c.mint} color={c.text} />
      {to && (
        <Action onPress={() => close(() => ctx.go('article', to.n))}>
          {d.leap ? 'Đọc về Leap ' + to.n : 'Xem trước Leap ' + to.n + ' · Dự kiến ' + dateAt(daysTo(to, s))}
        </Action>
      )}
    </>
  );
}

/* The same three cards on the Chơi cùng bé tab, on a Leap's own page and in
   the "Chọn trò khác" sheet. */
const CARD = {
  tab: { height: 128, art: [134, 88], radius: 24, gap: 12, title: 17, desc: 15 },
  page: { height: 152, art: [134, 88], radius: 24, gap: 12, title: 17, desc: 14.5 },
  sheet: { height: 93, art: [92, 60], radius: 22, gap: 8, title: 16, desc: 14 },
} as const;

/** The three games of a Leap, as cards. `play` opens one. */
export function GameCards({ leap, place, play }: { leap: Leap; place: keyof typeof CARD; play: (i: number) => void }) {
  const c = useWonder();
  const ctx = useApp();
  const { state } = useBaby();
  const k = CARD[place];
  const tried = useTried();
  return (
    <View style={{ gap: k.gap }}>
      {leap.sunnyPlay.map((g, i) => {
        const sample = isSample(leap.n, i, state.sunny.refLeap.n);
        const tag = !ctx.premium && !sample ? 'Premium · ' : SELLING && sample ? 'Miễn phí · ' : '';
        const tint = c.dark ? (i === 1 ? c.mint : c.tile) : i === 1 ? '#EDF8F2' : '#FFF0E6';
        return (
          <Pressable
            key={g.title}
            accessibilityRole="button"
            accessibilityLabel={`${g.title}. ${tag + g.desc}${tried.has(leap.n, i) ? '. Đã thử' : ''}`}
            onPress={() => play(i)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              minHeight: k.height,
              borderRadius: k.radius,
              paddingLeft: 12,
              paddingRight: 10,
              paddingVertical: 12,
              backgroundColor: place === 'tab' ? c.tile : tint,
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <GameArt leap={leap.n} index={i} width={k.art[0]} height={k.art[1]} />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt style={{ fontSize: k.title, lineHeight: 22, fontWeight: '700', color: c.text }}>{g.title}</Txt>
              <Txt style={{ fontSize: k.desc, lineHeight: 20, color: c.muted }}>{tag + g.desc}</Txt>
            </View>
            {tried.has(leap.n, i) && (
              <View style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: c.card }}>
                <Ic name="check" size={16} color={c.teal} />
              </View>
            )}
            <Ic name="chevron" size={17} color={c.text} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** "Chọn trò khác", over the steps of one game. */
export function OtherGames({
  open,
  leap,
  onClose,
  play,
}: {
  open: boolean;
  leap: Leap;
  onClose: () => void;
  play: (i: number) => void;
}) {
  const ctx = useApp();
  return (
    <Sheet open={open} onClose={onClose} title="Chọn trò khác">
      {close => (
        <>
          <GameCards place="sheet" leap={leap} play={i => close(() => play(i))} />
          <Link onPress={() => close(() => ctx.go('catalog'))}>Xem trò của cả 10 Leap</Link>
        </>
      )}
    </Sheet>
  );
}
