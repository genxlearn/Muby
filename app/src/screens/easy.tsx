/* EASY: what the four letters mean, then an example for every stage. Reached
   from Tiện ích. */
import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Action, Art, Copy, Heading, Row, Picture, SoftButton, useWonder, WonderPage } from '../components/Wonder';
import { EASY } from '../data/easy';
import { easyStage } from '../data/today';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';
import { Open, PageSheets } from './sheets';

const SKY = ['#D5ECE4', '#F4F0D2'] as const;

const STEPS: [toy: number, name: string, text: string][] = [
  [0, 'E · Eat – Ăn hoặc bú', 'Bé tìm ti thì mẹ cho bú ngay.'],
  [8, 'A · Activity – Chơi', 'Bé còn tỉnh, mẹ hát một câu ngắn.'],
  [1, 'S · Sleep – Ngủ', 'Bé ngáp, mẹ dừng chơi và dỗ ngủ.'],
  [5, 'Y · You – Mẹ nghỉ', 'Bé ngủ, mẹ uống nước và nghỉ lưng.'],
];

export function EasyScreen() {
  const ctx = useApp();
  return (
    <WonderPage
      title="Ăn, chơi và ngủ"
      sky={SKY}
      hero={<Art name="routine" size={144} disc />}
      inset={24}
      gap={8}
      footer={<Action onPress={() => ctx.go('easystages')}>Xem EASY theo giai đoạn</Action>}
    >
      <Heading center size={25}>
        EASY là gì?
      </Heading>
      <View style={{ paddingBottom: 12 }}>
        <Copy center>{'Ăn, chơi, ngủ rồi đến lúc mẹ nghỉ.\nBé đói thì cho bú, buồn ngủ thì dỗ ngủ.'}</Copy>
      </View>
      {STEPS.map(([toy, name, text]) => (
        <Row key={name} art={<Picture toy index={toy} size={56} />} title={name} sub={text} />
      ))}
    </WonderPage>
  );
}

/** Every stage, with the one her baby is in a tap away. */
export function EasyStagesScreen() {
  const c = useWonder();
  const { state } = useBaby();
  const [sheet, setSheet] = useState<Open>(null);
  const leaps = EASY.filter(e => typeof e.stage === 'number');
  const rest = EASY.filter(e => typeof e.stage !== 'number');
  return (
    <WonderPage title="EASY theo giai đoạn" sky={SKY} inset={20} gap={12}>
      <Copy center color={c.muted}>
        Chọn giai đoạn của bé để xem một ví dụ về ăn, chơi, ngủ và lúc mẹ nghỉ.
      </Copy>
      <Action onPress={() => setSheet({ kind: 'easy', stage: easyStage(state) })}>Xem ví dụ cho bé hôm nay</Action>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 }}>
        {leaps.map(e => (
          <Pressable
            key={e.name}
            accessibilityRole="button"
            onPress={() => setSheet({ kind: 'easy', stage: e.stage })}
            style={({ pressed }) => ({
              width: '48.8%',
              minHeight: 64,
              borderRadius: 18,
              paddingHorizontal: 14,
              paddingVertical: 10,
              gap: 2,
              backgroundColor: c.tile,
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Txt style={{ fontSize: 16, lineHeight: 22, fontWeight: '700', color: c.text }}>{e.name}</Txt>
            <Txt style={{ fontSize: 14, lineHeight: 20, color: c.muted }}>{e.sub}</Txt>
          </Pressable>
        ))}
      </View>
      <Txt accessibilityRole="header" style={{ fontSize: 17, lineHeight: 24, fontWeight: '700', color: c.text }}>
        Trước, giữa và sau các Leap
      </Txt>
      <View style={{ gap: 8 }}>
        {rest.map(e => (
          <SoftButton key={e.name} wide tone="violet" onPress={() => setSheet({ kind: 'easy', stage: e.stage })}>
            {e.name}
          </SoftButton>
        ))}
      </View>
      <PageSheets open={sheet} onClose={() => setSheet(null)} />
    </WonderPage>
  );
}
