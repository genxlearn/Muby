import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import {
  Action,
  Art,
  Heading,
  Copy,
  Decor,
  Eyebrow,
  HeroScene,
  Row,
  Link,
  SoftButton,
  WonderPage,
  useWonder,
} from '../components/Wonder';
import { Ic } from '../components';
import { GameArt } from '../components/GameArt';
import { GameTip } from './WonderWeek';
import { Open, PageSheets, Sources } from './sheets';
import { LeapCalendar } from './LeapCalendar';
import { leapArt, restArt } from '../data/leapArt';
import { leapGuide, seeDoctor } from '../data/leapGuide';
import { SKILLS } from '../data/skills';
import { leapToday } from '../data/today';
import * as D from '../data/sampleData';
import { LeapView, useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';

/** Peach, violet, mint, in turn. */
const SKIES = [
  ['#FFDCCF', '#FFEAD3'],
  ['#DED8FC', '#F4E5FE'],
  ['#CFECE1', '#EDF0D7'],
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
  const [sheet, setSheet] = useState<Open>(null);
  return (
    <WonderPage
      key={section}
      title="Leap"
      tab
      flat
      header={
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 }}>
          <View style={{ paddingHorizontal: 6 }}>
            <Heading size={27}>Leap</Heading>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSheet({ kind: 'about' })}
            style={({ pressed }) => ({
              minHeight: 44,
              borderRadius: 22,
              paddingHorizontal: 23,
              justifyContent: 'center',
              backgroundColor: c.lilac,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Txt style={{ fontSize: 15, fontWeight: '600', color: c.violet }}>Leap là gì?</Txt>
          </Pressable>
        </View>
      }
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
      <PageSheets open={sheet} onClose={() => setSheet(null)} />
    </WonderPage>
  );
}

function Today() {
  const { state: s } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const w = leapToday(s);
  const scene = s.status === 'in-leap' ? leapArt[s.leap.n].today : restArt[s.status];
  return (
    <>
      <View style={{ paddingBottom: 2 }}>
        <Art name={scene} size={160} />
      </View>
      <View style={{ gap: 8, borderRadius: 24, backgroundColor: c.card, padding: 16 }}>
        <Eyebrow>{w.eyebrow}</Eyebrow>
        <Heading size={23} color={c.brown}>
          {w.title}
        </Heading>
        <View style={{ paddingBottom: 6 }}>
          <Txt style={{ fontSize: 16.5, lineHeight: 23, color: c.text }}>{w.body}</Txt>
        </View>
        <Action onPress={() => (w.article ? ctx.go('article', w.article) : ctx.setTab('leap', 'guide'))}>{w.button}</Action>
      </View>
      <Row
        tint={c.mint}
        titleColor={c.teal}
        subColor={c.teal}
        chevron={c.accent}
        title={w.row[0]}
        sub={w.row[1]}
        onPress={() => ctx.go('skills', w.skills)}
      />
      <GameTip />
    </>
  );
}

function Guide() {
  const { state } = useBaby();
  const c = useWonder();
  const ctx = useApp();
  return (
    <>
      <View style={{ paddingHorizontal: 2, paddingBottom: 4 }}>
        <Txt style={{ fontSize: 15, lineHeight: 21, color: c.muted }}>
          Chạm vào một Leap để xem khi nào bé dễ quấy, vì sao, và mẹ có thể làm gì.
        </Txt>
      </View>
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
      <View style={{ marginTop: 8, padding: 14, borderRadius: 20, backgroundColor: c.lilac }}>
        <Txt style={{ fontSize: 14, lineHeight: 20, fontWeight: '600', color: c.violet }}>
          Số tuần tính từ ngày dự sinh. Bé có thể sớm hoặc muộn hơn 1 đến 2 tuần.
        </Txt>
      </View>
    </>
  );
}

/** A heading inside an article or one of its boxes. */
function Subhead({ children, size = 17, color }: { children: string; size?: 17 | 18; color: string }) {
  return (
    <Txt accessibilityRole="header" style={{ fontSize: size, lineHeight: size + 7, fontWeight: '700', color }}>
      {children}
    </Txt>
  );
}

export function LeapArticle() {
  const ctx = useApp(),
    c = useWonder();
  const n = ctx.route.leapNo ?? 1;
  const l = D.LEAPS[n - 1];
  const article = leapGuide[n - 1];
  const [sheet, setSheet] = useState<Open>(null);
  return (
    <WonderPage
      title={'Leap ' + n}
      sky={SKIES[(n - 1) % 3]}
      gap={20}
      inset={22}
      hero={<HeroScene name={leapArt[n].read} size={108} />}
    >
      <View style={{ gap: 12 }}>
        <View style={{ gap: 6 }}>
          <Eyebrow>{D.weekRange(l.range).toUpperCase()}  ·  MỐC THAM KHẢO</Eyebrow>
          <Heading>{article.title}</Heading>
        </View>
        <Copy>{article.story}</Copy>
      </View>
      <View style={{ gap: 6 }}>
        <Subhead size={18} color={c.brown}>Khi nào</Subhead>
        <Copy>{article.when}</Copy>
      </View>
      <View style={{ padding: 16, gap: 8, borderRadius: 20, backgroundColor: c.lilac }}>
        <Subhead color={c.violet}>Mẹ có thể thấy</Subhead>
        {article.signs.map(sign => (
          <View key={sign} style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, marginTop: 8, backgroundColor: c.violet }} />
            <Txt style={{ flex: 1, fontSize: 16, lineHeight: 22, color: c.brown }}>{sign}</Txt>
          </View>
        ))}
      </View>
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', marginTop: -10, marginBottom: -2 }}>
          <Subhead size={18} color={c.brown}>Bé đang học gì?</Subhead>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={'Xem 3 kỹ năng ở Leap ' + n}
            onPress={() => ctx.go('skills', n)}
            style={({ pressed }) => ({ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5, opacity: pressed ? 0.6 : 1 })}
          >
            <Txt style={{ fontSize: 15, fontWeight: '600', color: c.accent }}>Xem 3 kỹ năng</Txt>
            <Ic name="chevron" size={16} color={c.accent} />
          </Pressable>
        </View>
        <Copy>{article.learning}</Copy>
      </View>
      <View style={{ padding: 16, paddingTop: 14, gap: 8, backgroundColor: c.mint, borderRadius: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ic name="spark" size={19} color={c.violet} />
          <Txt style={{ fontSize: 16, fontWeight: '700', color: c.teal }}>Mẹ thử hôm nay</Txt>
        </View>
        <Txt style={{ fontSize: 15, lineHeight: 21.5, color: c.brown }}>{article.action}</Txt>
      </View>
      {article.note && (
        <View style={{ gap: 6 }}>
          <Subhead color={c.violet}>{article.note[0]}</Subhead>
          <Copy>{article.note[1]}</Copy>
        </View>
      )}
      <View style={{ gap: 4 }}>
        <Action onPress={() => ctx.go('games', n)}>Chọn trò ở Leap {n}</Action>
        <SoftButton wide tone="violet" onPress={() => setSheet({ kind: 'easy', stage: n })}>
          {'Áp dụng EASY ở Leap ' + n}
        </SoftButton>
        <Link onPress={() => ctx.go('leapdetail', n)}>{'Xem thêm ví dụ ở Leap ' + n}</Link>
      </View>
      <View style={{ padding: 16, gap: 8, borderRadius: 20, backgroundColor: c.pink }}>
        <Subhead color={c.accent}>{seeDoctor.title}</Subhead>
        <Txt style={{ fontSize: 15, lineHeight: 21, color: c.brown }}>{seeDoctor.text}</Txt>
        <Txt style={{ fontSize: 15, lineHeight: 21, fontWeight: '600', color: c.accent }}>{seeDoctor.urgent}</Txt>
      </View>
      <Sources links={[['Nguồn về Leap ' + n, 'https://thewonderweeks.com/leaps/leap-' + n + '/'], article.cdc]} />
      <PageSheets open={sheet} onClose={() => setSheet(null)} />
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
  const ink = [c.dark ? c.brown : '#7A4419', c.violet, c.teal][i];
  const current = n === 8 || (state.status === 'in-leap' && state.leap.n === n);
  return (
    <WonderPage
      title={'Ví dụ ở Leap ' + n}
      sky={SKIES[i]}
      hero={<HeroScene name={leapArt[n].detail} size={156} />}
      inset={24}
      gap={14}
    >
      <Txt style={{ fontSize: 14, fontWeight: '600', textAlign: 'center', color: c.violet }}>
        {D.weekRange(leap.range)}  ·  Dự kiến
      </Txt>
      <Heading center>{leap.fullName}</Heading>
      <View style={{ paddingTop: 2, paddingHorizontal: 4 }}>
        <Copy>
          {n === 8
            ? 'Bé có thể thử nhiều cách để đạt cùng một mục đích. Muốn lấy bóng, bé nhấc nắp hộp, lật hộp hoặc nhờ mẹ mở.'
            : leap.desc}
        </Copy>
      </View>
      <View style={{ marginTop: 10, padding: 16, gap: 10, borderRadius: 22, backgroundColor: [c.peach, c.lilac, c.mint][i] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ic name="spark" size={19} color={ink} />
          <Txt style={{ fontSize: 16, fontWeight: '700', color: ink }}>Mẹ có thể thử</Txt>
        </View>
        <Txt style={{ fontSize: 15, lineHeight: 21.5, color: c.brown }}>{leap.play}</Txt>
      </View>
      <View style={{ marginTop: 10, gap: 4 }}>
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
            <View style={{ paddingBottom: 4 }}>
              <SoftButton wide tone="teal" onPress={() => ctx.go('skills', n)}>
                {'Xem 3 kỹ năng ở Leap ' + n}
              </SoftButton>
            </View>
            <Action tone="violet" icon="cal" onPress={() => ctx.setTab('leap', 'guide')}>
              Xem cả 10 Leap
            </Action>
            <Link icon="home" onPress={() => ctx.setTab('today')}>
              Về tuần này
            </Link>
          </>
        )}
      </View>
    </WonderPage>
  );
}

/** The three things a baby is learning in a Leap. Each opens what it looks
 *  like, why, and what to try. */
export function SkillsScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const leap = ctx.route.leapNo ? D.LEAPS[ctx.route.leapNo - 1] : state.leap;
  const n = leap.n;
  const { intro, list } = SKILLS[n - 1];
  const [sheet, setSheet] = useState<Open>(null);
  return (
    <WonderPage
      title="Kỹ năng của bé"
      sky={['#CEE9DE', '#FBF0D3']}
      hero={
        <View style={{ alignItems: 'center', height: 208, paddingTop: 6 }}>
          <Decor items={[['gold', '5%', 38, 37], ['mint', '85%', 118, 35]]} />
          <GameArt leap={n} index={leapArt[n].skillsTop} width={264} height={176} />
        </View>
      }
      inset={24}
      gap={12}
      footer={
        <Action icon="play" onPress={() => ctx.go('games', n)}>
          Chọn trò ở Leap {n}
        </Action>
      }
    >
      <Heading center>{'Bé đang học gì ở Leap ' + n + '?'}</Heading>
      <View style={{ paddingBottom: 6 }}>
        <Copy center color={c.muted}>
          {intro}
        </Copy>
      </View>
      {list.map((skill, i) => (
        <Pressable
          key={skill.name}
          accessibilityRole="button"
          onPress={() => setSheet({ kind: 'skill', leap, i })}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            minHeight: 80,
            borderRadius: 22,
            paddingHorizontal: 12,
            paddingVertical: 10,
            backgroundColor: [c.dark ? c.pink : '#FFE9E0', c.mint, c.lilac][i],
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <GameArt leap={n} index={D.skillGame(n, i)} width={84} height={56} />
          <Txt style={{ flex: 1, fontSize: 16, lineHeight: 21, fontWeight: '600', color: c.text }}>{skill.name}</Txt>
          <Ic name="chevron" size={18} color={c.teal} />
        </Pressable>
      ))}
      <PageSheets open={sheet} onClose={() => setSheet(null)} />
    </WonderPage>
  );
}
