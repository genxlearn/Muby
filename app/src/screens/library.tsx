/* Thư viện: the list, and one article to a page. */
import React from 'react';
import { View } from 'react-native';
import {
  Action,
  Art,
  Copy,
  Eyebrow,
  Heading,
  HeroArt,
  HeroScene,
  Link,
  Row,
  SoftButton,
  useWonder,
  WonderPage,
} from '../components/Wonder';
import { featured, library, readArticle } from '../data/library';
import { leapArt } from '../data/leapArt';
import { leapGuide } from '../data/leapGuide';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { Txt } from '../theme/Txt';
import { Sources } from './sheets';

const SKY = ['#E5DDFF', '#F3E9FF'] as const;

export function LibraryScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { state } = useBaby();
  const n = state.sunny.refLeap.n;
  const pick = featured[n];
  return (
    <WonderPage title="Thư viện" sky={SKY} hero={<HeroArt toy={5} />} inset={28} gap={10}>
      <Eyebrow center color={c.violet}>
        GỢI Ý CHO LEAP {n}
      </Eyebrow>
      <Heading center>{pick.short ?? pick.title}</Heading>
      <View style={{ alignSelf: 'center', marginTop: 14 }}>
        <Action tone="violet" icon="book" onPress={() => ctx.go('reader', n)}>
          Đọc trong 1 phút
        </Action>
      </View>
      <View style={{ paddingBottom: 14 }}>
        <SoftButton wide tone="violet" onPress={() => ctx.setTab('leap', 'guide')}>
          Đọc về cả 10 Leap
        </SoftButton>
      </View>
      {library.map((a, i) => (
        <Row
          key={a.title}
          art={<Art name={a.art} size={54} />}
          title={a.title}
          sub={[a.topic, a.minutes && `Đọc trong ${a.minutes} phút`, a.premium && !ctx.premium && 'Premium'].filter(Boolean).join('  ·  ')}
          onPress={() => ctx.go('reader', undefined, i)}
        />
      ))}
    </WonderPage>
  );
}

/** One article. `leapNo` opens the one written for that leap, `item` one of
 *  the list. */
export function ReaderScreen() {
  const ctx = useApp();
  const c = useWonder();
  const { route } = ctx;
  const article = route.leapNo ? featured[route.leapNo] : library[route.item ?? 0];
  const { locked, parts } = readArticle(article, ctx.premium);
  const art = article.art ?? leapArt[route.leapNo ?? 1].article;
  const toLibrary = () => (route.previous?.stack === 'library' ? ctx.back() : ctx.replace('library'));
  const sections = !!parts[0].heading;
  const measures = article.topic === 'Lớn khôn';
  /* An article written for a Leap rests on the milestones of that age. */
  const source = article.source ?? (route.leapNo ? leapGuide[route.leapNo - 1].cdc : undefined);

  if (locked)
    return (
      <WonderPage
        title="Thư viện"
        sky={['#E5DFFA', '#F3EAFF']}
        hero={<HeroArt art={art} />}
        inset={36}
        gap={34}
        footer={
          <View style={{ gap: 14 }}>
            <View style={{ alignItems: 'center', gap: 16, padding: 24, borderRadius: 24, backgroundColor: c.lilac }}>
              <Txt style={{ fontSize: 18, lineHeight: 25, fontWeight: '700', textAlign: 'center', color: c.violet }}>
                Đọc toàn bài với Premium
              </Txt>
              <Action
                tone="violet"
                icon="lock"
                onPress={() =>
                  ctx.openPaywall('Đọc trọn bài “' + article.title + '”')
                }
              >
                Xem cách mở toàn bài
              </Action>
            </View>
            <SoftButton tone="violet" onPress={toLibrary}>
              Để sau
            </SoftButton>
          </View>
        }
      >
        <Heading center>{article.title}</Heading>
        <Copy>{parts[0].text}</Copy>
      </WonderPage>
    );

  return (
    <WonderPage
      title="Thư viện"
      sky={article.premium ? ['#DDF4EA', '#FDE6D7'] : ['#EAE3FF', '#FFFAF6']}
      hero={
        article.premium ? (
          <HeroScene name={art} />
        ) : (
          <View style={{ alignItems: 'center', paddingTop: 12, paddingBottom: 6 }}>
            <View
              style={{
                width: 122,
                height: 122,
                borderRadius: 61,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: c.dark ? '#FFF1DE' : '#F5F2F6',
              }}
            >
              <Art name={art} size={100} />
            </View>
          </View>
        )
      }
      inset={30}
      gap={sections ? 26 : 15}
      footer={
        measures ? (
          <>
            <Action onPress={() => (route.previous?.stack === 'growth' ? ctx.back() : ctx.go('growth'))}>
              Xem số đo của bé
            </Action>
            <Link onPress={toLibrary}>Về Thư viện</Link>
          </>
        ) : (
          <Action tone="violet" icon="book" onPress={toLibrary}>
            Xem bài khác
          </Action>
        )
      }
    >
      <View style={{ paddingBottom: sections ? 0 : 18 }}>
        <Heading center={!sections}>{article.title}</Heading>
      </View>
      {parts.map(p => (
        <View key={p.text} style={{ gap: 8, paddingHorizontal: 6 }}>
          {p.heading && (
            <Txt accessibilityRole="header" style={{ fontSize: 17, lineHeight: 23, fontWeight: '700', color: c.teal }}>
              {p.heading}
            </Txt>
          )}
          <Copy>{p.text}</Copy>
        </View>
      ))}
      {source && <Sources links={[source]} />}
    </WonderPage>
  );
}
