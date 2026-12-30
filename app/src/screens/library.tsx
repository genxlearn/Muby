/* Bài đọc cho mẹ: the list, and one article to a page. */
import React from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Ic } from '../components';
import { MainButton, PlainPage, usePlain } from '../components/Plain';
import { Art, Heading, Link, Picture } from '../components/Wonder';
import { Article, featured, library } from '../data/library';
import { leapArt } from '../data/leapArt';
import { leapGuide } from '../data/leapGuide';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';

export function LibraryScreen() {
  const ctx = useApp();
  const c = usePlain();
  const { state } = useBaby();
  /* First the one written for the Leap she is in or has just passed. */
  const n = state.sunny.refLeap.n;
  const rows = [
    { article: featured[n], art: leapArt[n].article, open: () => ctx.go('reader', n) },
    ...library.map((a, i) => ({ article: a as Article, art: a.art, open: () => ctx.go('reader', undefined, i) })),
  ];
  return (
    <PlainPage title="Bài đọc cho mẹ" gap={12}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 147, borderRadius: 26, paddingLeft: 6, paddingRight: 18, marginBottom: 8, backgroundColor: c.lilac }}>
        <Picture toy index={5} size={133} />
        <View style={{ flex: 1, gap: 6 }}>
          <Heading size={20}>{rows.length} bài đọc ngắn</Heading>
          <Txt style={{ fontSize: 15, lineHeight: 21, color: c.violet }}>Mẹ chọn tình huống gần với bé hôm nay nhé.</Txt>
        </View>
      </View>
      {rows.map(({ article, art, open }) => (
        <Pressable
          key={article.title}
          accessibilityRole="button"
          onPress={open}
          style={({ pressed }) => ({
            flexDirection: 'row',
            alignItems: 'center',
            gap: 13,
            minHeight: 102,
            borderRadius: 23,
            paddingLeft: 10,
            paddingRight: 15,
            paddingVertical: 10,
            backgroundColor: c.tile,
            opacity: pressed ? 0.75 : 1,
          })}
        >
          <Art name={art} size={80} />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt style={{ fontSize: 13, lineHeight: 18, fontWeight: '600', color: c.violet }}>
              {article.topic}
              {article.premium && !ctx.premium ? ' · Premium' : ''}
            </Txt>
            <Txt style={{ fontSize: 16, lineHeight: 23, fontWeight: '600', color: c.text }}>{article.title}</Txt>
          </View>
          <Ic name="chevron" size={18} color={c.muted} />
        </Pressable>
      ))}
    </PlainPage>
  );
}

/** One article. `leapNo` opens the one written for that leap, `item` one of
 *  the list. */
export function ReaderScreen() {
  const ctx = useApp();
  const c = usePlain();
  const { route } = ctx;
  const article: Article = route.leapNo ? featured[route.leapNo] : library[route.item ?? 0];
  const art = article.art ?? leapArt[route.leapNo ?? 1].article;
  const locked = article.premium && !ctx.premium;
  const toLibrary = () => (route.previous?.stack === 'library' ? ctx.back() : ctx.replace('library'));
  const measures = article.topic === 'Số đo';
  /* An article written for a Leap rests on the milestones of that age. */
  const source = article.source ?? (route.leapNo ? leapGuide[route.leapNo - 1].cdc : undefined);
  const tint = { 'Chơi cùng bé': c.peach, 'Gắn kết': c.peach, 'Giấc ngủ': c.lilac, 'Cữ bú': c.pink, 'Số đo': c.mint }[article.topic];
  const toMeasures = () => (route.previous?.stack === 'growth' ? ctx.back() : ctx.go('growth'));
  const others = <Link onPress={toLibrary}>Xem bài khác</Link>;
  const footer = locked ? (
    <>
      <MainButton tone="violet" onPress={() => ctx.openPaywall('Đọc trọn bài “' + article.title + '”')}>
        Đọc toàn bài với Premium
      </MainButton>
      {others}
    </>
  ) : (
    <>
      {measures && (
        <MainButton tone="mint" onPress={toMeasures}>
          Xem số đo của bé
        </MainButton>
      )}
      {others}
    </>
  );
  return (
    <PlainPage title="Bài đọc cho mẹ" gap={14} footer={footer}>
      {article.headings ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 92, borderRadius: 24, paddingHorizontal: 8, backgroundColor: tint }}>
          <Art name={art} size={86} />
          <View style={{ flex: 1 }}>
            <Heading size={21}>{article.title}</Heading>
          </View>
        </View>
      ) : (
        <>
          <View style={{ height: 139, borderRadius: 26, justifyContent: 'center', marginBottom: 4, backgroundColor: tint }}>
            <Art name={art} size={135} />
          </View>
          <View style={{ paddingHorizontal: 4 }}>
            <Heading size={24}>{article.title}</Heading>
          </View>
        </>
      )}
      {(locked ? article.paragraphs.slice(0, 1) : article.paragraphs).map((text, i) => (
        <View key={text} style={{ gap: 5, paddingHorizontal: 4 }}>
          {article.headings && <Heading size={19}>{article.headings[i]}</Heading>}
          <Txt style={{ fontSize: article.headings ? 15 : 16, lineHeight: article.headings ? 22 : 24, color: c.text }}>{text}</Txt>
        </View>
      ))}
      {source && !locked && (
        <Link color={c.violet} onPress={() => void Linking.openURL(source[1]).catch(() => ctx.toast('Không mở được trang tham khảo.'))}>
          {source[0] + ' ↗'}
        </Link>
      )}
    </PlainPage>
  );
}
