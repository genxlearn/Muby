import React from 'react';
import { Pressable, View } from 'react-native';
import {
  Action,
  Copy,
  Decor,
  Eyebrow,
  Heading,
  Link,
  Picture,
  Row,
  sceneFor,
  SoftButton,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { Ic } from '../components';
import { SELLING } from '../data/pricing';
import { LEAPS, isSample } from '../data/sampleData';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';

/** Peach, mint, violet, in turn. */
const LIST_SKY = [
  ['#FFE0D0', '#FFF5E7'],
  ['#D1F0E0', '#F7F8EA'],
  ['#E6E1FE', '#FBF5EF'],
] as const;

export function SunnyPlayScreen() {
  const { state } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const current = state.sunny.refLeap;
  const l = ctx.route.leapNo ? LEAPS[ctx.route.leapNo - 1] : current;
  const tab = !ctx.route.stack;
  const index = ctx.route.item ?? 0;
  const free = isSample(l.n, index, current.n);
  const game = l.sunnyPlay[index];
  const play = (i: number) => {
    const show = () => ctx.go('game', l.n, i);
    if (ctx.premium || isSample(l.n, i, current.n)) show();
    else ctx.openPaywall('Chơi “' + l.sunnyPlay[i].title + '”', show);
  };

  if (ctx.route.stack === 'catalog')
    return (
      <WonderPage
        title="Chơi theo Leap"
        sky={['#D1EFE3', '#F9F8EB']}
        inset={16}
        gap={5}
        hero={
          <View style={{ paddingTop: 14, paddingBottom: 10 }}>
            <Heading size={21} center color={c.teal}>
              Mỗi Leap có 3 trò chơi
            </Heading>
          </View>
        }
      >
        {LEAPS.map(lp => (
          <Pressable
            key={lp.n}
            accessibilityRole="button"
            onPress={() => ctx.go('games', lp.n)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
              minHeight: 50,
              borderRadius: 16,
              paddingLeft: 12,
              paddingRight: 14,
              paddingVertical: 5,
              backgroundColor: lp === current ? c.mint : c.dark ? c.tile : '#FFF8F3',
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Txt
              style={{ width: 66, fontSize: 15, fontWeight: '700', color: lp === current ? c.teal : c.accent }}
            >
              Leap {lp.n}
            </Txt>
            <Txt style={{ flex: 1, fontSize: 14.5, lineHeight: 20, color: c.text }}>{lp.fullName}</Txt>
            <Ic name="chevron" size={17} color={c.muted} />
          </Pressable>
        ))}
      </WonderPage>
    );

  if (ctx.route.stack === 'game')
    return (
      <WonderPage title="Chơi cùng bé" scene={free ? sceneFor(l.n) : 5} sky={free ? ['#FFE5C7', '#FFF5E5'] : ['#D9F3DE', '#F8F8E9']}
        inset={26}
        gap={10}
        footer={
          <>
            <Action onPress={() => ctx.setTab('play')}>Chọn trò khác</Action>
            {free ? (
              <Link onPress={() => ctx.go('catalog')}>Xem 30 trò theo Leap</Link>
            ) : (
              <Link onPress={() => ctx.setTab('today')}>Về Tuần này</Link>
            )}
          </>
        }
      >
        <Eyebrow center color={c.teal}>
          {'LEAP ' + l.n + (SELLING ? (free ? '  ·  MIỄN PHÍ' : '  ·  PREMIUM') : '')}
        </Eyebrow>
        <View style={{ paddingBottom: 16 }}>
          <Heading center size={26}>
            {game.title}
          </Heading>
        </View>
        {free || ctx.premium ? (
          game.steps.map((s, j) => (
            <View key={s} style={{ flexDirection: 'row', gap: 13, minHeight: 64, marginTop: 8 }}>
              <View
                style={{
                  height: 35,
                  width: 35,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: free ? c.pink : c.mint,
                }}
              >
                <Txt style={{ fontWeight: '700', color: free ? c.accent : c.teal }}>{j + 1}</Txt>
              </View>
              <View style={{ flex: 1 }}>
                <Copy>{s}</Copy>
              </View>
            </View>
          ))
        ) : (
          <Link onPress={() => ctx.openPaywall(game.title)}>Xem Premium</Link>
        )}
      </WonderPage>
    );

  return (
    <WonderPage
      tab={tab}
      title={'Leap ' + l.n}
      sky={tab ? ['#CCECE3', '#F1F5EA'] : LIST_SKY[(l.n - 1) % 3]}
      inset={tab ? 22 : 30}
      gap={10}
      footer={tab ? undefined : <Link onPress={ctx.back}>Chọn Leap khác</Link>}
      header={
        tab ? (
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 }}
          >
            <Heading size={28}>Chơi cùng bé</Heading>
            <Pressable
              accessibilityRole="button"
              onPress={() => ctx.go('leapdetail', l.n)}
              style={{
                flexDirection: 'row',
                gap: 7,
                alignItems: 'center',
                minHeight: 44,
                paddingHorizontal: 21,
                borderRadius: 22,
                backgroundColor: c.dark ? c.card : 'rgba(245,245,245,0.85)',
              }}
            >
              <Ic name="leap" size={18} color={c.teal} />
              <Txt style={{ fontSize: 15, color: c.teal, fontWeight: '600' }}>Leap {l.n}</Txt>
            </Pressable>
          </View>
        ) : undefined
      }
      hero={
        <View>
          {!tab && <Decor items={[['mint', '13%', 56, 30], ['gold', '77%', 130, 30]]} />}
          <Picture size={tab ? 252 : 206} index={tab ? 5 : sceneFor(l.n)} />
        </View>
      }
    >
      <View style={{ paddingBottom: tab ? 4 : 10 }}>
        <Heading center={!tab} size={tab ? 22 : 24}>
          {tab ? 'Chơi trò nào hôm nay?' : 'Chọn một trò chơi'}
        </Heading>
      </View>
      {l.sunnyPlay.map((g, i) => {
        const sample = isSample(l.n, i, current.n);
        const unlocked = sample || ctx.premium;
        if (tab)
          return (
            <Row
              key={g.title}
              title={g.title}
              sub={
                SELLING && sample
                  ? 'Miễn phí · Xem 3 bước chơi'
                  : unlocked
                    ? 'Xem 3 bước chơi cùng bé'
                    : 'Premium · Xem cách chơi'
              }
              art={
                <Picture index={l.n === 8 ? [4, 3, 2][i] : sceneFor(l.n)} toy={l.n === 8 && i === 0} size={52} />
              }
              onPress={() => play(i)}
            />
          );
        const ink = i === 1 ? c.teal : c.accent;
        return (
          <Pressable
            key={g.title}
            accessibilityRole="button"
            onPress={() => play(i)}
            style={({ pressed }) => ({
              flexDirection: 'row',
              gap: 14,
              minHeight: 92,
              borderRadius: 22,
              paddingHorizontal: 14,
              paddingVertical: 14,
              backgroundColor: c.dark ? (i === 1 ? c.mint : c.tile) : i === 1 ? '#EDF8F2' : '#FFF0E6',
              opacity: pressed ? 0.75 : 1,
            })}
          >
            <Txt style={{ fontSize: 16, lineHeight: 22, fontWeight: '700', color: ink }}>0{i + 1}</Txt>
            <View style={{ flex: 1, gap: 4 }}>
              <Txt style={{ fontSize: 16, lineHeight: 22, fontWeight: '700', color: c.text }}>{g.title}</Txt>
              {/* The Premium / Miễn phí label is not in the frame. Kept until
                  Đức decides (BUG-20). */}
              <Txt style={{ fontSize: 14, lineHeight: 20, color: c.muted }}>
                {(!unlocked ? 'Premium · ' : SELLING && sample ? 'Miễn phí · ' : '') + g.desc}
              </Txt>
            </View>
            <View style={{ justifyContent: 'center' }}>
              <Ic name="chevron" size={18} color={c.text} />
            </View>
          </Pressable>
        );
      })}
      {tab ? (
        <View style={{ paddingTop: 6 }}>
          <SoftButton wide tone="violet" icon="play" onPress={() => ctx.go('catalog')}>
            Xem trò chơi của cả 10 Leap
          </SoftButton>
        </View>
      ) : SELLING ? (
        <Copy center small color={c.muted}>
          {l.n === 8
            ? l.sunnyPlay[0].title + ' miễn phí cho mọi gia đình.'
            : l.n === current.n
              ? l.sunnyPlay[0].title + ' miễn phí khi bé ở Leap ' + l.n + '.'
              : 'Các trò này nằm trong Muby Premium.'}
        </Copy>
      ) : null}
    </WonderPage>
  );
}
