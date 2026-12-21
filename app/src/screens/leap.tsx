import React from 'react';
import { Animated, Linking, Pressable, View } from 'react-native';
import {
  Action,
  Heading,
  Copy,
  Row,
  Link,
  Picture,
  WonderPage,
  sceneFor,
  useWonder,
} from '../components/Wonder';
import { Ic, FlowerField } from '../components';
import { LeapSigns } from './shared';
import { GameTip } from './WonderWeek';
import { LeapCalendar } from './LeapCalendar';
import { leapGuide } from '../data/leapGuide';
import * as D from '../data/sampleData';
import { Bong } from '../mascot/Bong';
import { LeapView, useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTimers } from '../state/TimerContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { usePopIn, usePressScale } from '../theme/motion';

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
      sky="#DDD7FC"
      inset={section === 'today' ? 0 : 9}
      gap={section === 'guide' ? 4 : 8}
      hero={
        <View
          style={{
            backgroundColor: c.lilac,
            marginTop: 6,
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
        <Txt style={{ color: c.accent, fontSize: 13, fontWeight: '700' }}>
          {prefix}LEAP {l.n} · {D.weekRange(l.range).toUpperCase()}
        </Txt>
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
      <Copy small>Chọn một Leap để đọc về giai đoạn đó.</Copy>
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
              backgroundColor: current ? '#634999' : c.card,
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
            <Ic name="chevron" size={17} color={color} />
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
  const i = (n - 1) % 3;
  const source = 'https://thewonderweeks.com/leaps/leap-' + n + '/';
  return (
    <WonderPage
      title={'Leap ' + n}
      sky={['#FFDBCF', '#DDD7FC', '#CDECE2'][i]}
      gap={12}
      inset={18}
      hero={
        <View style={{ alignItems: 'center' }}>
          <FlowerField
            items={[
              { x: 77, y: 28, s: 31, c: '#EDAD4D' },
              { x: 246, y: 68, s: 30, c: '#68CDB6' },
            ]}
          />
          <Bong
            size={98}
            emotion={i === 0 ? 'happy' : i === 1 ? 'curious' : 'excited'}
            onesie={i === 1 ? 'sage' : 'orange'}
          />
        </View>
      }
    >
      <Txt style={{ fontWeight: '700', fontSize: 13, color: c.accent }}>
        {D.weekRange(l.range).toUpperCase()} · MỐC THAM KHẢO
      </Txt>
      <Heading>{article.title}</Heading>
      <Copy>{article.story}</Copy>
      <Txt style={{ fontSize: 18, fontWeight: '700', color: c.brown }}>Bé đang học gì?</Txt>
      <Copy>{article.learning}</Copy>
      <View style={{ padding: 15, gap: 8, backgroundColor: c.mint, borderRadius: 19 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
          <Ic name="sparkle" size={18} color={c.teal} />
          <Txt style={{ fontSize: 16, fontWeight: '700', color: c.teal }}>Mẹ thử hôm nay</Txt>
        </View>
        <Copy>{article.action}</Copy>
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

export function LeapDetailScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const { milestones, toggleMilestone } = useTimers();
  const leap = ctx.route.leapNo ? D.LEAPS[ctx.route.leapNo - 1] : state.leap;
  const n = leap.n;
  const skills = ctx.route.stack === 'skills';
  return (
    <WonderPage title={skills ? 'Kỹ năng ở Leap ' + n : 'Leap ' + n} sky="#D9F1E7" scene={sceneFor(n)}>
      {skills ? (
        <>
          <Heading center>Bé đã thử cách nào?</Heading>
          <Copy center>Mỗi bé có nhịp riêng. Chạm để lưu ngày mẹ thấy bé làm được, chạm lại để bỏ dấu.</Copy>
          {leap.milestones.map((text, i) => {
            const key = 'leap' + n + '-' + i;
            return (
              <View key={key} style={{ backgroundColor: c.card, borderRadius: 18, paddingHorizontal: 15 }}>
                <MilestoneRow
                  text={text}
                  at={milestones[key] ?? null}
                  onToggle={() => void toggleMilestone(key)}
                />
              </View>
            );
          })}
        </>
      ) : (
        <>
          <Copy small color={c.accent}>
            {D.weekRange(leap.range)} · Mốc dự kiến
          </Copy>
          <Heading size={26}>{leap.fullName}</Heading>
          <Copy>{leap.desc}</Copy>
          <LeapSigns leap={leap} />
          <Row
            title="Bé đang học gì?"
            icon="sparkle"
            sub={leap.skill}
            tint={c.mint}
            onPress={() => ctx.go('skills', n)}
          />
        </>
      )}
      {skills && (D.isSample(n, 0, state.sunny.refLeap.n) || ctx.premium) ? (
        <Action onPress={() => ctx.go('game', n, 0)}>
          {'Chơi trò ' + leap.sunnyPlay[0].title.toLowerCase()}
        </Action>
      ) : (
        <Action onPress={() => ctx.go('games', n)}>Xem trò chơi ở Leap {n}</Action>
      )}
      <Link onPress={() => ctx.setTab('leap', 'calendar')}>Về lịch Leap</Link>
    </WonderPage>
  );
}

/** One checklist line: a 26pt tick that springs in when it is earned. */
function MilestoneRow({ text, at, onToggle }: { text: string; at: number | null; onToggle: () => void }) {
  const { colors } = useTheme();
  const done = at != null;
  const pop = usePopIn(done);
  const press = usePressScale();
  return (
    <Pressable
      onPress={onToggle}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={text}
    >
      <Animated.View
        style={[{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }, press.style]}
      >
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: done ? colors.success : 'transparent',
            borderWidth: done ? 0 : 1.5,
            borderColor: colors.borderStrong,
          }}
        >
          {done ? (
            <Animated.View style={pop}>
              <Ic name="check" size={16} sw={2.6} color={colors.textOnAccent} />
            </Animated.View>
          ) : null}
        </View>
        <Txt style={{ flex: 1, fontSize: 15, lineHeight: 21, color: colors.textPrimary }}>{text}</Txt>
        <Txt
          style={{ fontSize: 11, fontWeight: '500', color: done ? colors.textSuccess : colors.textSecondary }}
        >
          {done
            ? `${String(new Date(at!).getDate()).padStart(2, '0')}/${String(new Date(at!).getMonth() + 1).padStart(2, '0')}`
            : 'Chưa'}
        </Txt>
      </Animated.View>
    </Pressable>
  );
}
