import React from 'react';
import { Animated, Linking, Pressable, View } from 'react-native';
import {
  Action,
  Heading,
  Copy,
  Decor,
  Eyebrow,
  HeroBong,
  Row,
  Link,
  Picture,
  WonderPage,
  sceneFor,
  useWonder,
} from '../components/Wonder';
import { Ic } from '../components';
import { GameTip } from './WonderWeek';
import { LeapCalendar } from './LeapCalendar';
import { leapGuide } from '../data/leapGuide';
import * as D from '../data/sampleData';
import { Bong } from '../mascot/Bong';
import { LeapView, useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTimers } from '../state/TimerContext';
import { Txt } from '../theme/Txt';
import { usePopIn, usePressScale } from '../theme/motion';

/** Peach, violet, mint, in turn, with Bống to match. */
const LOOKS = [
  { sky: ['#FFDCCF', '#FFEAD3'], emotion: 'happy', onesie: 'orange' },
  { sky: ['#DED8FC', '#F4E5FE'], emotion: 'curious', onesie: 'sage' },
  { sky: ['#CFECE1', '#EDF0D7'], emotion: 'excited', onesie: 'orange' },
] as const;

const tabs: [LeapView, string][] = [
  ['today', 'Hôm nay'],
  ['calendar', 'Lịch'],
  ['guide', '10 Leap'],
];

export function LeapScreen() {
  const ctx = useApp();
  const c = useWonder();
  const selected = ctx.route.leapView ?? 'today';
  const section = selected === 'days' ? 'calendar' : selected;
  return (
    <WonderPage
      key={section}
      title="Leap"
      tab
      flat
      sky={section === 'guide' ? ['#EBE0FE', '#FFFDF9'] : ['#DBD4FD', '#F0E5F9']}
      inset={section === 'today' ? 0 : 9}
      gap={section === 'guide' ? 4 : 8}
      hero={
        <View
          style={{
            backgroundColor: c.lilac,
            marginTop: 6,
            marginBottom: 4,
            padding: 4,
            flexDirection: 'row',
            borderRadius: 25,
            gap: 3,
          }}
        >
          {tabs.map(([key, label]) => {
            const on = key === section;
            return (
              <Pressable
                key={key}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                onPress={() => ctx.setTab('leap', key)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: on ? c.card : 'transparent',
                  borderRadius: 22,
                  minHeight: 44,
                }}
              >
                <Txt style={{ color: on ? c.accent : c.muted, fontWeight: on ? '700' : '500', fontSize: 15 }}>
                  {label}
                </Txt>
              </Pressable>
            );
          })}
        </View>
      }
    >
      {section === 'today' ? <Today /> : section === 'guide' ? <Guide /> : <LeapCalendar />}
    </WonderPage>
  );
}

function Today() {
  const { state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const l = s.leap;
  const inLeap = s.status === 'in-leap';
  const prefix = inLeap ? '' : s.status === 'after-all' ? 'Đã qua · ' : 'Sắp tới · ';
  return (
    <>
      <Picture size={172} index={sceneFor(l.n)} />
      <View style={{ gap: 10, borderRadius: 24, backgroundColor: c.card, padding: 16 }}>
        <Eyebrow>
          {prefix}LEAP {l.n}  ·  {D.weekRange(l.range).toUpperCase()}
        </Eyebrow>
        <Heading size={23}>{l.n === 8 ? 'Vì sao bé muốn tự làm?' : leapGuide[l.n - 1].title}</Heading>
        <Copy>
          {l.n === 8
            ? 'Bé đang thử nhiều cách để lấy bóng. Bé có thể nhấc nắp, lật hộp hoặc đưa hộp nhờ mẹ mở.'
            : l.desc}
        </Copy>
        <Action onPress={() => ctx.go('article', l.n)}>Đọc về Leap {l.n}</Action>
      </View>
      <Row
        tint={c.mint}
        titleColor={c.teal}
        subColor={c.teal}
        chevron={c.accent}
        title="Bé đang học gì?"
        sub={l.milestones.length + ' kỹ năng mẹ có thể để ý khi chơi'}
        onPress={() => ctx.go('skills', l.n)}
      />
      <GameTip leap={s.sunny.refLeap} />
    </>
  );
}

function Guide() {
  const { state } = useBaby();
  const c = useWonder();
  const ctx = useApp();
  return (
    <>
      <Copy small color={c.muted}>Chọn một Leap để đọc về giai đoạn đó.</Copy>
      {D.LEAPS.map(l => {
        const current = state.status === 'in-leap' && state.leap.n === l.n;
        const color = current ? '#FFFFFF' : c.violet;
        return (
          <Pressable
            key={l.n}
            accessibilityRole="button"
            accessibilityLabel={
              'Leap ' + l.n + ', ' + D.weekRange(l.range) + ', ' + l.world + (current ? ', hiện tại' : '')
            }
            onPress={() => ctx.go('article', l.n)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: current ? '#634999' : c.dark ? c.tile : 'transparent',
              borderRadius: 18,
              paddingHorizontal: 8,
              paddingVertical: 4,
              gap: 11,
              minHeight: 50,
            }}
          >
            <View
              style={{
                height: 40,
                width: 40,
                borderRadius: 20,
                backgroundColor: c.lilac,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Txt style={{ fontSize: 16, fontWeight: '700', color: c.violet }}>{l.n}</Txt>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Txt style={{ fontSize: 12, fontWeight: '600', color }}>{D.weekRange(l.range)}</Txt>
              <Txt style={{ fontSize: 15, fontWeight: '600', color: current ? '#FFFFFF' : c.text }}>
                {l.world}
              </Txt>
            </View>
            {current && <Txt style={{ fontSize: 12, color, fontWeight: '600' }}>Hiện tại</Txt>}
            <Ic name="chevron" size={17} color={current ? '#FFFFFF' : c.text} />
          </Pressable>
        );
      })}
    </>
  );
}

export function LeapArticle() {
  const ctx = useApp(),
    c = useWonder();
  const n = ctx.route.leapNo ?? 1;
  const l = D.LEAPS[n - 1];
  const article = leapGuide[n - 1];
  const look = LOOKS[(n - 1) % 3];
  const source = 'https://thewonderweeks.com/leaps/leap-' + n + '/';
  return (
    <WonderPage
      title={'Leap ' + n}
      sky={look.sky}
      gap={12}
      inset={18}
      hero={
        <View style={{ alignItems: 'center' }}>
          <Decor items={[['gold', '16%', 30, 30], ['mint', '74%', 66, 24]]} />
          <Bong size={98} emotion={look.emotion} onesie={look.onesie} />
        </View>
      }
    >
      <Eyebrow>{D.weekRange(l.range).toUpperCase()}  ·  MỐC THAM KHẢO</Eyebrow>
      <Heading>{article.title}</Heading>
      <Copy>{article.story}</Copy>
      <Txt style={{ fontSize: 18, fontWeight: '700', color: c.brown }}>Bé đang học gì?</Txt>
      <Copy>{article.learning}</Copy>
      <View style={{ padding: 15, gap: 8, backgroundColor: c.mint, borderRadius: 19 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Ic name="spark" size={19} color={c.violet} />
          <Txt style={{ fontSize: 16, fontWeight: '700', color: c.teal }}>Mẹ thử hôm nay</Txt>
        </View>
        <Txt style={{ fontSize: 15, lineHeight: 21.5, color: c.brown }}>{article.action}</Txt>
      </View>
      <Action onPress={() => ctx.go('games', n)}>Chọn trò ở Leap {n}</Action>
      <Link onPress={() => ctx.go('leapdetail', n)}>{'Xem thêm ví dụ ở Leap ' + n}</Link>
      <Pressable
        accessibilityRole="link"
        onPress={() => void Linking.openURL(source).catch(() => ctx.toast('Không mở được trang tham khảo.'))}
        style={{ alignItems: 'center', minHeight: 44 }}
      >
        <Copy center color={c.muted} small>
          Tham khảo The Wonder Weeks ↗
        </Copy>
      </Pressable>
    </WonderPage>
  );
}

/** What a leap is about, and what she can try. The one her baby is in leads on
 *  to its skills and games; the others lead back to the list. */
export function LeapDetailScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const leap = ctx.route.leapNo ? D.LEAPS[ctx.route.leapNo - 1] : state.leap;
  const n = leap.n;
  const i = (n - 1) % 3;
  const look = LOOKS[i];
  const ink = [c.dark ? c.brown : '#7A4419', c.violet, c.teal][i];
  const current = n === 8 || (state.status === 'in-leap' && state.leap.n === n);
  return (
    <WonderPage
      title={'Leap ' + n}
      sky={look.sky}
      hero={<HeroBong size={118} emotion={look.emotion} onesie={look.onesie} />}
      inset={24}
      gap={14}
      footer={
        <>
          <View style={{ padding: 18, paddingBottom: 26, gap: 10, borderRadius: 22, backgroundColor: [c.peach, c.lilac, c.mint][i] }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ic name="spark" size={19} color={ink} />
              <Txt style={{ fontSize: 16, fontWeight: '700', color: ink }}>Mẹ có thể thử</Txt>
            </View>
            <Txt style={{ fontSize: 15, lineHeight: 21.5, color: c.brown }}>{leap.play}</Txt>
          </View>
          <View style={{ height: 14 }} />
          {current ? (
            <>
              <Action icon="leap" onPress={() => ctx.go('skills', n)}>
                {'Xem kỹ năng của Leap ' + n}
              </Action>
              <Link icon="play" onPress={() => ctx.setTab('play')}>
                Chơi cùng bé
              </Link>
            </>
          ) : (
            <>
              <Action tone="violet" icon="cal" onPress={() => ctx.setTab('leap', 'guide')}>
                Xem cả 10 Leap
              </Action>
              <Link icon="home" onPress={() => ctx.setTab('today')}>
                Về tuần này
              </Link>
            </>
          )}
        </>
      }
    >
      <Txt style={{ fontSize: 14, fontWeight: '600', textAlign: 'center', color: c.violet }}>
        {D.weekRange(leap.range)}  ·  Dự kiến
      </Txt>
      <Heading center>{leap.fullName}</Heading>
      <View style={{ paddingTop: 14, paddingHorizontal: 4 }}>
        <Copy>
          {n === 8
            ? 'Bé có thể thử nhiều cách để đạt cùng một mục đích. Muốn lấy bóng, bé nhấc nắp hộp, lật hộp hoặc nhờ mẹ mở.'
            : leap.desc}
        </Copy>
      </View>
    </WonderPage>
  );
}

const dayMonth = (at: number) => {
  const d = new Date(at);
  return [d.getDate(), d.getMonth() + 1].map(v => String(v).padStart(2, '0')).join('/');
};

const SKILL_ART = [4, 8, 5];

export function SkillsScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const { milestones, toggleMilestone } = useTimers();
  const leap = ctx.route.leapNo ? D.LEAPS[ctx.route.leapNo - 1] : state.leap;
  const n = leap.n;
  const open = ctx.premium || D.isSample(n, 0, state.sunny.refLeap.n);
  return (
    <WonderPage
      title={'Kỹ năng ở Leap ' + n}
      sky={['#CEE9DE', '#FBF0D3']}
      hero={<HeroBong emotion="excited" />}
      inset={32}
      gap={10}
      footer={
        <Action icon="play" onPress={() => (open ? ctx.go('game', n, 0) : ctx.go('games', n))}>
          {open ? 'Chơi trò ' + leap.sunnyPlay[0].title.toLowerCase() : 'Xem trò chơi ở Leap ' + n}
        </Action>
      }
    >
      <Heading center>Bé đã thử cách nào?</Heading>
      <View style={{ paddingTop: 8, paddingBottom: 22, paddingHorizontal: 12 }}>
        <Copy center color={c.muted}>
          Mỗi bé có nhịp riêng. Mẹ thử để ý lúc hai mẹ con chơi cùng nhau.
        </Copy>
      </View>
      {leap.milestones.map((text, i) => {
        const key = 'leap' + n + '-' + i;
        return (
          <SkillRow
            key={key}
            text={text}
            toy={SKILL_ART[i]}
            tint={i === 1 ? c.mint : c.dark ? c.tile : '#FFF2E5'}
            at={milestones[key] ?? null}
            onToggle={() => void toggleMilestone(key)}
          />
        );
      })}
    </WonderPage>
  );
}

/** One skill: a tick on the right, and under the name the day she ticked it. */
function SkillRow({
  text,
  toy,
  tint,
  at,
  onToggle,
}: {
  text: string;
  toy: number;
  tint: string;
  at: number | null;
  onToggle: () => void;
}) {
  const c = useWonder();
  const done = at != null;
  const pop = usePopIn(done);
  const press = usePressScale();
  const day = done ? dayMonth(at) : '';
  return (
    <Pressable
      onPress={onToggle}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={text + (done ? ', đã thấy ngày ' + day : '')}
    >
      <Animated.View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            minHeight: 68,
            borderRadius: 22,
            paddingLeft: 14,
            paddingRight: 20,
            paddingVertical: 8,
            backgroundColor: tint,
          },
          press.style,
        ]}
      >
        <Picture toy index={toy} size={48} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt style={{ fontSize: 15, lineHeight: 21, fontWeight: '600', color: c.text }}>{text}</Txt>
          {done && <Txt style={{ fontSize: 13, color: c.muted }}>Mẹ thấy ngày {day}</Txt>}
        </View>
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 8,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: done ? '#B63746' : 'transparent',
            borderWidth: 2,
            borderColor: done ? '#B63746' : c.accent,
          }}
        >
          {done && (
            <Animated.View style={pop}>
              <Ic name="check" size={16} sw={2.6} color="#FFFFFF" />
            </Animated.View>
          )}
        </View>
      </Animated.View>
    </Pressable>
  );
}
