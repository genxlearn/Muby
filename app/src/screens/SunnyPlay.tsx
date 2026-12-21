import React from 'react';
import { Pressable, View } from 'react-native';
import { Action, Copy, Heading, Link, Picture, Row, sceneFor, useWonder, WonderPage } from '../components/Wonder';
import { LEAPS, isSample } from '../data/sampleData';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';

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
    else ctx.openPaywall('Chơi “' + l.sunnyPlay[i].title + '”', show, 'Xem hướng dẫn');
  };

  if (ctx.route.stack === 'catalog')
    return (
      <WonderPage
        title="Chơi theo Leap"
        sky="#CFEEE2"
        gap={6}
        hero={
          <View style={{ paddingVertical: 12 }}>
            <Heading size={21} center>
              Mỗi Leap có 3 trò chơi
            </Heading>
          </View>
        }
      >
        {LEAPS.map(lp => (
          <Row
            key={lp.n}
            title={lp.fullName}
            tint={lp === current ? c.mint : c.card}
            art={
              <Txt style={{ width: 65, fontWeight: '700', color: lp === current ? c.teal : c.accent }}>
                Leap {lp.n}
              </Txt>
            }
            onPress={() => ctx.go('games', lp.n)}
          />
        ))}
      </WonderPage>
    );

  if (ctx.route.stack === 'game')
    return (
      <WonderPage title="Chơi cùng bé" scene={free ? sceneFor(l.n) : 5} sky={free ? '#FFE4C6' : '#D8F3DE'}>
        <Txt style={{ textAlign: 'center', color: c.teal, fontSize: 13, fontWeight: '700' }}>
          LEAP {l.n} · {free ? 'MIỄN PHÍ' : 'PREMIUM'}
        </Txt>
        <Heading center size={27}>
          {game.title}
        </Heading>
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
        <Action onPress={() => ctx.setTab('play')}>Chọn trò khác</Action>
        <Link onPress={() => ctx.go('catalog')}>Xem 30 trò theo Leap</Link>
      </WonderPage>
    );

  return (
    <WonderPage
      tab={tab}
      title={'Leap ' + l.n}
      sky="#CBECE3"
      gap={10}
      header={
        tab ? (
          <View
            style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 }}
          >
            <Heading size={28}>Chơi cùng bé</Heading>
            <Pressable
              accessibilityRole="button"
              onPress={() => ctx.go('leapdetail', l.n)}
              style={{ paddingVertical: 12, paddingHorizontal: 20, borderRadius: 22, backgroundColor: c.card }}
            >
              <Txt style={{ fontSize: 15, color: c.teal, fontWeight: '600' }}>Leap {l.n}</Txt>
            </Pressable>
          </View>
        ) : undefined
      }
      hero={<Picture size={tab ? 252 : 218} index={tab ? 5 : sceneFor(l.n)} />}
    >
      <Heading size={23}>{tab ? 'Chơi trò nào hôm nay?' : 'Chọn một trò chơi'}</Heading>
      {l.sunnyPlay.map((g, i) => {
        const sample = isSample(l.n, i, current.n);
        const unlocked = sample || ctx.premium;
        return (
          <Row
            key={g.title}
            title={g.title}
            sub={
              tab
                ? sample
                  ? 'Miễn phí · Xem 3 bước chơi'
                  : unlocked
                    ? 'Xem 3 bước chơi cùng bé'
                    : 'Premium · Xem cách chơi'
                : (!unlocked ? 'Premium · ' : sample ? 'Miễn phí · ' : '') + g.desc
            }
            art={
              tab ? (
                <Picture index={l.n === 8 ? [4, 3, 2][i] : sceneFor(l.n)} toy={l.n === 8 && i === 0} size={54} />
              ) : (
                <Txt style={{ color: c.teal, fontWeight: '700' }}>0{i + 1}</Txt>
              )
            }
            tint={tab ? c.card : i === 1 ? c.mint : c.peach}
            onPress={() => play(i)}
          />
        );
      })}
      {tab ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => ctx.go('catalog')}
          style={{ backgroundColor: c.lilac, padding: 17, borderRadius: 27, marginTop: 7 }}
        >
          <Txt style={{ fontSize: 15, textAlign: 'center', fontWeight: '600', color: c.violet }}>
            Xem trò chơi của cả 10 Leap
          </Txt>
        </Pressable>
      ) : (
        <Link onPress={ctx.back}>Chọn Leap khác</Link>
      )}
    </WonderPage>
  );
}
