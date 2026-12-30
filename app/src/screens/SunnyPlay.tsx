import React, { useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';
import {
  Action,
  Eyebrow,
  Heading,
  Link,
  SoftButton,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { Ic } from '../components';
import { SELLING } from '../data/pricing';
import { gameAt, isSample, LEAPS } from '../data/sampleData';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTried } from '../state/tried';
import { Txt } from '../theme/Txt';
import { GameArt } from '../components/GameArt';
import { GameCards, OtherGames } from './sheets';

/** Peach, mint, violet, in turn. */
const LIST_SKY = [
  ['#FFE0D0', '#FFF5E7'],
  ['#D1F0E0', '#F7F8EA'],
  ['#E6E1FE', '#FBF5EF'],
] as const;

export function SunnyPlayScreen() {
  const { state, displayName } = useBaby();
  const ctx = useApp();
  const c = useWonder();
  const tried = useTried();
  const current = state.sunny.refLeap;
  const l = ctx.route.leapNo ? LEAPS[ctx.route.leapNo - 1] : current;
  const tab = !ctx.route.stack;
  const index = ctx.route.item ?? 0;
  const free = isSample(l.n, index, current.n);
  const game = gameAt(l, index);
  const done = tried.has(l.n, index);
  const count = l.sunnyPlay.filter((_, i) => tried.has(l.n, i)).length;
  const { width } = useWindowDimensions();
  const [other, setOther] = useState(false);
  /* Figma draws this one game in peach, the other 29 in mint. */
  const peach = l.n === 8 && index === 0;
  const play = (i: number, swap = false) => {
    const show = () => (swap ? ctx.replace : ctx.go)('game', l.n, i);
    if (ctx.premium || isSample(l.n, i, current.n)) show();
    else ctx.openPaywall('Chơi “' + l.sunnyPlay[i].title + '”', show);
  };

  if (ctx.route.stack === 'catalog')
    return (
      <WonderPage
        title="Chơi theo Leap"
        sky={['#D1EFE3', '#F9F8EB']}
        inset={16}
        gap={7}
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
              minHeight: 54,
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
      <WonderPage
        title="Chơi cùng bé"
        sky={peach ? ['#FFE4C6', '#FFF9EC'] : ['#D8F3DE', '#FFF9EC']}
        inset={22}
        gap={10}
        hero={
          <View style={{ paddingTop: 6, paddingBottom: 8 }}>
            <GameArt leap={l.n} index={index} width="100%" height={Math.min(300, (width - 36) * 0.657)} />
          </View>
        }
        footer={
          <>
            {/* Two Leap 8 skills open a fourth game that no card shows. */}
            {(free || ctx.premium) && index < l.sunnyPlay.length && (
              <SoftButton
                wide
                tone="teal"
                icon={done ? 'check' : undefined}
                selected={done}
                onPress={() => void tried.toggle(l.n, index).catch(() => ctx.toast('Chưa lưu được. Mẹ thử lại nhé.'))}
              >
                {(done ? displayName + ' đã thử trò này' : 'Đánh dấu đã thử trò này')}
              </SoftButton>
            )}
            <Action onPress={() => setOther(true)}>Chọn trò khác</Action>
            {peach ? (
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
        <View style={{ paddingBottom: 6 }}>
          <Heading center size={26} color={c.brown}>
            {game.title}
          </Heading>
        </View>
        {free || ctx.premium ? (
          game.steps.map((s, j) => (
            <View key={s} style={{ flexDirection: 'row', gap: 12, marginTop: 6 }}>
              <View
                style={{
                  height: 35,
                  width: 35,
                  borderRadius: 18,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: peach ? c.pink : c.mint,
                }}
              >
                <Txt style={{ fontWeight: '700', color: peach ? c.accent : c.teal }}>{j + 1}</Txt>
              </View>
              <View style={{ flex: 1, paddingTop: 1 }}>
                <Txt style={{ fontSize: 16.5, lineHeight: 23, color: c.text }}>{s}</Txt>
              </View>
            </View>
          ))
        ) : (
          <Link onPress={() => ctx.openPaywall(game.title)}>Xem Premium</Link>
        )}
        {/* One game takes the place of the other, so the way back is still
            the page she came from. */}
        <OtherGames
          open={other}
          leap={l}
          onClose={() => setOther(false)}
          play={i => (i === index ? undefined : play(i, true))}
        />
      </WonderPage>
    );

  return (
    <WonderPage
      tab={tab}
      title={'Leap ' + l.n}
      sky={tab ? ['#CCECE3', '#F1F5EA'] : LIST_SKY[(l.n - 1) % 3]}
      inset={20}
      gap={10}
      footer={tab ? undefined : <Link onPress={() => (ctx.route.previous?.stack === 'catalog' ? ctx.back() : ctx.go('catalog'))}>Chọn Leap khác</Link>}
      header={
        tab ? (
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 }}
          >
            <Heading size={28} color={c.brown}>Chơi cùng bé</Heading>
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
        <View style={{ paddingTop: tab ? 8 : 12, paddingBottom: 4 }}>
          <Heading center={!tab} size={tab ? 22 : 24} color={c.brown}>
            {tab ? 'Chơi trò nào hôm nay?' : 'Chọn một trò chơi'}
          </Heading>
        </View>
      }
    >
      {count > 0 && (
        <Txt style={{ fontSize: 15, lineHeight: 21, fontWeight: '600', textAlign: 'center', color: c.teal }}>
          {`${displayName} đã thử ${count}/${l.sunnyPlay.length} trò của Leap ${l.n}`}
        </Txt>
      )}
      <GameCards place={tab ? 'tab' : 'page'} leap={l} play={i => play(i)} />
      {tab && (
        <View style={{ paddingTop: 14 }}>
          <SoftButton wide tone="violet" icon="play" onPress={() => ctx.go('catalog')}>
            Xem trò chơi của cả 10 Leap
          </SoftButton>
        </View>
      )}
    </WonderPage>
  );
}
