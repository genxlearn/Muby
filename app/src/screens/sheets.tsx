/* The short pages of 3.4. They open over the page she is on and give it back
   untouched. */
import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Ic } from '../components';
import { CloseSheet, Sheet } from '../components/Sheet';
import { GameArt } from '../components/GameArt';
import { Action, Art, Eyebrow, Heading, Link, SkillArt, useWonder } from '../components/Wonder';
import { leapArt } from '../data/leapArt';
import { calendar, dateAt, dateRange, firstDay, leapDays } from '../data/leapCalendar';
import { SELLING } from '../data/pricing';
import { Leap, isSample } from '../data/sampleData';
import { daysTo, skillSheet, weekCards } from '../data/today';
import { tipFor } from '../data/weekTips';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';

/** Which sheet is up over Tuần này or the calendar. */
export type Open =
  | { kind: 'sign'; leap: Leap; i: number }
  | { kind: 'skill'; leap: Leap; i: number }
  | { kind: 'week' }
  | { kind: 'oneWeek'; week: number }
  | null;

function SheetHead({ art, eyebrow, color, title }: { art: React.ReactNode; eyebrow: string; color: string; title: string }) {
  const c = useWonder();
  return (
    <View style={{ flexDirection: 'row', gap: 18, alignItems: 'center', minHeight: 82 }}>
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

function Skill({ leap, i, close }: { leap: Leap; i: number; close: CloseSheet }) {
  const ctx = useApp();
  const c = useWonder();
  const { intro, title, text } = skillSheet(leap, i);
  return (
    <>
      <SheetHead
        art={<SkillArt name={leapArt[leap.n].skills[i]} size={80} />}
        eyebrow={'Kỹ năng ở Leap ' + leap.n}
        color={c.teal}
        title={leap.learned[i]}
      />
      <Intro>{intro}</Intro>
      <Tip title={title} text={text} bg={c.lilac} color={c.violet} />
      <Action onPress={() => close(() => ctx.go('skills', leap.n))}>{'Xem 3 kỹ năng ở Leap ' + leap.n}</Action>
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
      <Link onPress={() => close(() => ctx.setTab('leap', 'calendar'))}>Xem lịch 10 Leap của bé</Link>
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
            <GameArt leap={leap.n} index={i} width={k.art[0]} height={k.art[1]} radius={place === 'sheet' ? 14 : 18} />
            <View style={{ flex: 1, gap: 4 }}>
              <Txt style={{ fontSize: k.title, lineHeight: 22, fontWeight: '700', color: c.text }}>{g.title}</Txt>
              <Txt style={{ fontSize: k.desc, lineHeight: 20, color: c.muted }}>{tag + g.desc}</Txt>
            </View>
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
