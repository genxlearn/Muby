/* Ăn, chơi và ngủ: one round of EASY, reached from Tiện ích. */
import React from 'react';
import { View } from 'react-native';
import { Action, Copy, Heading, Picture, useWonder, WonderPage } from '../components/Wonder';
import { Bong } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';

const STEPS: [number, string, string][] = [
  [0, 'Ăn', 'Bé mím môi, quay đi thì cho nghỉ.'],
  [8, 'Chơi', 'Cười với con rồi chờ bé nhìn lại.'],
  [1, 'Ngủ', 'Bé ngáp, cất đồ chơi và hạ đèn.'],
  [5, 'Mẹ nghỉ', 'Nhờ người nhà trông bé để mẹ nghỉ.'],
];

export function EasyScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const n = state.sunny.refLeap.n;
  return (
    <WonderPage
      title="Ăn, chơi và ngủ"
      sky={['#D5ECE4', '#F4F0D2']}
      hero={
        <View style={{ alignItems: 'center' }}>
          <Bong emotion="curious" onesie="sage" size={118} />
        </View>
      }
      inset={36}
      gap={10}
      footer={
        <Action icon="play" onPress={() => ctx.go('games', n)}>
          {'Xem trò của Leap ' + n}
        </Action>
      }
    >
      <Heading center>Một vòng EASY</Heading>
      <View style={{ paddingBottom: 10 }}>
        <Copy center>Bé chép môi, tìm ti khi đang chơi? Mẹ dừng trò chơi và mời con bú.</Copy>
      </View>
      {STEPS.map(([toy, name, text]) => (
        <View
          key={name}
          accessible
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            minHeight: 72,
            borderRadius: 21,
            paddingHorizontal: 14,
            paddingVertical: 8,
            backgroundColor: c.tile,
          }}
        >
          <Picture toy index={toy} size={48} />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt style={{ fontSize: 16, fontWeight: '600', color: c.text }}>{name}</Txt>
            <Copy small color={c.muted}>
              {text}
            </Copy>
          </View>
        </View>
      ))}
    </WonderPage>
  );
}
