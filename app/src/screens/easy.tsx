/* EASY: one round of eating, playing and sleeping for the stage the baby is
   in, what the four letters mean, and every other stage. */
import React from 'react';
import { View } from 'react-native';
import { GameArt } from '../components/GameArt';
import { MainButton, Note, Pill, PlainPage, usePlain } from '../components/Plain';
import { Heading, Link } from '../components/Wonder';
import { EASY, EasyStage } from '../data/easy';
import { leapArt } from '../data/leapArt';
import { easyStage } from '../data/today';
import { AppCtx, useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';
import { EASY_ART } from './sheets';

/** Back to the round of a stage, or of the baby's own without one. */
const showStage = (ctx: AppCtx, item?: number) =>
  ctx.setRoute(r =>
    r.previous?.stack === 'easy'
      ? { ...r.previous, item }
      : { flow: 'app', tab: r.tab, stack: 'easy', item, previous: r.previous },
  );

function StageCard({ stage, eyebrow, title, tint, color }: { stage: EasyStage; eyebrow: string; title: string; tint: string; color: string }) {
  const [leap, index] = typeof stage === 'number' ? [stage, leapArt[stage].easyTop] : EASY_ART[stage];
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 104, borderRadius: 24, paddingLeft: 5, paddingRight: 12, paddingVertical: 8, marginBottom: 8, backgroundColor: tint }}>
      <GameArt leap={leap} index={index} width={129} height={86} />
      <View style={{ flex: 1, gap: 3 }}>
        <Txt style={{ fontSize: 14, lineHeight: 21, fontWeight: '600', color }}>{eyebrow}</Txt>
        <Heading size={19}>{title}</Heading>
      </View>
    </View>
  );
}

function Letters({ parts }: { parts: [title: string, text: string][] }) {
  const c = usePlain();
  const tints = [c.peach, c.mint, c.lilac, c.pink];
  return (
    <>
      {parts.map(([title, text], i) => (
        <View key={title} style={{ flexDirection: 'row', gap: 13, marginBottom: 8 }}>
          <View accessible={false} style={{ width: 36, height: 36, marginTop: 3, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: tints[i] }}>
            <Txt maxFontSizeMultiplier={1.2} style={{ fontSize: 17, fontWeight: '700', color: c.text }}>
              {'EASY'[i]}
            </Txt>
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Heading size={19}>{title}</Heading>
            <Txt style={{ fontSize: 15, lineHeight: 21, color: c.text }}>{text}</Txt>
          </View>
        </View>
      ))}
    </>
  );
}

export function EasyScreen() {
  const ctx = useApp();
  const c = usePlain();
  const { state } = useBaby();
  const own = easyStage(state);
  const e = (ctx.route.item != null ? EASY[ctx.route.item] : EASY.find(x => x.stage === own)) ?? EASY[0];
  return (
    <PlainPage
      title="EASY"
      gap={8}
      footer={
        <>
          <Link onPress={() => ctx.go('easyintro')}>EASY là gì?</Link>
          <MainButton tone="lilac" onPress={() => ctx.go('easystages')}>
            Xem giai đoạn khác
          </MainButton>
        </>
      }
    >
      <StageCard stage={e.stage} eyebrow={e.name} title={e.title} tint={c.mint} color={c.teal} />
      <Letters
        parts={[
          ['Ăn hoặc bú', e.eat],
          ['Chơi', e.play],
          ['Ngủ', e.sleep],
          ['Mẹ nghỉ', e.you],
        ]}
      />
    </PlainPage>
  );
}

export function EasyIntroScreen() {
  const ctx = useApp();
  const c = usePlain();
  return (
    <PlainPage title="EASY là gì?" gap={8} footer={<Link onPress={() => showStage(ctx)}>Xem ví dụ của bé</Link>}>
      <StageCard stage={8} eyebrow="EASY" title="Một nhịp sinh hoạt" tint={c.lilac} color={c.violet} />
      <Letters
        parts={[
          ['Eat · Ăn hoặc bú', 'Bé tìm ti thì mẹ cho bú. Nếu bé quay mặt đi và mím môi, mẹ cho bé nghỉ.'],
          ['Activity · Chơi', 'Khi bé tỉnh táo, mẹ hát một câu ngắn rồi chờ bé đáp lại.'],
          ['Sleep · Ngủ', 'Bé ngáp hoặc dụi mắt, mẹ dừng chơi và dỗ bé ngủ.'],
          ['You · Mẹ nghỉ', 'Khi bé ngủ, mẹ uống nước và nghỉ lưng.'],
        ]}
      />
      <View style={{ marginTop: 'auto' }}>
        <Note>
          <Txt style={{ fontSize: 14, lineHeight: 20, color: c.teal }}>
            Mẹ không cần theo giờ cố định. Nếu bé đói hay buồn ngủ sớm hơn, mẹ cứ cho bé bú hoặc ngủ ngay.
          </Txt>
        </Note>
      </View>
    </PlainPage>
  );
}

export function EasyStagesScreen() {
  const ctx = useApp();
  const { baby, state } = useBaby();
  const own = easyStage(state);
  const name = baby?.name || 'Bé';
  const where = {
    before: 'chưa đến Leap 1',
    between: 'đang ở giữa hai Leap',
    after: 'đã qua tuần 79',
  } as const;
  return (
    <PlainPage title="Chọn giai đoạn" gap={14} footer={<Link onPress={() => showStage(ctx)}>Về giai đoạn của bé</Link>}>
      <Heading size={21}>{name + ' ' + (typeof own === 'number' ? 'đang ở Leap ' + own : where[own])}</Heading>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
        {EASY.map((e, i) => (
          <View key={e.name} style={{ flexDirection: 'row', flexGrow: 1, flexBasis: typeof e.stage === 'number' ? '46%' : '100%' }}>
            <Pill
              flex
              height={51}
              label={e.name}
              accessibilityLabel={e.name + ', ' + e.title}
              on={e.stage === own}
              onPress={() => showStage(ctx, e.stage === own ? undefined : i)}
            />
          </View>
        ))}
      </View>
    </PlainPage>
  );
}
