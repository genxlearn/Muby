/* ============================================================
   EASY: the method explainer.
   Lifted out of Today.tsx when that screen was rebuilt to B1 v2: it
   is a stack screen reached from Lớn khôn › Thư viện, not part of
   Hôm nay, and keeping it there made the rebuild harder to read.
   ============================================================ */
import React from 'react';
import { ScrollView, View } from 'react-native';
import { AppBar, Banner, Card, Icon3D } from '../components';
import * as D from '../data/sampleData';
import { Bong } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';

const EASY_STEPS = [
  { k: 'E', name: 'Ăn', icon: '🍼', desc: 'Bé thức dậy là được ăn ngay. Bú lúc tỉnh táo giúp bé ăn no hơn, không ngủ quên giữa cữ.' },
  { k: 'A', name: 'Chơi', icon: '✨', desc: 'Sau ăn là lúc bé tỉnh táo nhất: tummy time, nói chuyện, nhìn ngắm. Với bé 3-4 tháng, 60-90 phút thức là vừa đủ.' },
  { k: 'S', name: 'Ngủ', icon: '🌙', desc: 'Thấy bé dụi mắt, ngáp, quay mặt đi thì đó là tín hiệu buồn ngủ. Đặt bé xuống khi lim dim, bé sẽ học tự vào giấc.' },
  { k: 'Y', name: 'Của mama', icon: '☕', desc: 'Bé ngủ = giờ của bạn. Nghỉ ngơi, ăn uống, hay đơn giản là ngồi yên một chút. Chăm mình cũng là chăm con.' },
];

export function EasyScreen() {
  const { colors } = useTheme();
  const ctx = useApp();
  const { state: st } = useBaby();
  const info = D.EASY_INFO;
  return (
    <View style={{ flex: 1 }}>
      <AppBar title="Phương pháp EASY" onBack={ctx.back} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 44 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <Bong emotion="snug" onesie="sage" size={92} float />
          <Txt style={{ flex: 1, fontSize: 14, color: colors.textSecondary, lineHeight: 22 }}>
            Trong Leap {st.leap.n}, thế giới của bé đang thay đổi, nên cần một nhịp <Txt style={{ color: colors.textPrimary, fontWeight: '700' }}>quen thuộc</Txt> giúp con đoán được điều gì đến tiếp theo, nên bớt bất an hơn.
          </Txt>
        </View>

        <Card pad={16} style={{ backgroundColor: colors.bgAccentSoft, marginBottom: 24 }}>
          <Txt style={{ fontSize: 12, fontWeight: '700', letterSpacing: 0.6, color: colors.accentPrimary, marginBottom: 12 }}>
            EASY GIÚP GÌ TRONG LEAP {st.leap.n}?
          </Txt>
          <View style={{ gap: 10 }}>
            {([
              ['🍼', 'Bé có thể bú ít mỗi cữ nhưng đòi ăn nhiều lần. Cứ theo nhịp E, đừng ép đủ lượng.'],
              ['🌙', 'Trong leap bé dễ mệt sớm, mama đặt ngủ sớm hơn 30 phút so với lịch quen.'],
              ['✨', 'Giữ nguyên trình tự Ăn → Chơi → Ngủ. Sự quen thuộc là điểm tựa của con lúc này.'],
            ] as [string, string][]).map(([e, t], i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                <Txt style={{ fontSize: 13.5, lineHeight: 21 }}>{e}</Txt>
                <Txt style={{ flex: 1, fontSize: 13.5, color: colors.textPrimary, lineHeight: 21 }}>{t}</Txt>
              </View>
            ))}
          </View>
        </Card>

        <View style={{ gap: 10, marginBottom: 24 }}>
          {EASY_STEPS.map((s) => (
            <Card key={s.k} pad={14}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <Icon3D emo={s.icon} size={44} />
                <View style={{ flex: 1 }}>
                  <Txt style={{ fontSize: 14.5, fontWeight: '700' }}>
                    <Txt style={{ color: colors.accentPrimary, fontWeight: '700' }}>{s.k}</Txt> · {s.name}
                  </Txt>
                  <Txt style={{ fontSize: 13.5, color: colors.textSecondary, lineHeight: 21, marginTop: 4 }}>{s.desc}</Txt>
                </View>
              </View>
            </Card>
          ))}
        </View>

        <Card pad={16} style={{ backgroundColor: colors.bgAccentSoft, marginBottom: 24 }}>
          <Txt style={{ fontSize: 13, fontWeight: '700', color: colors.accentPrimary, marginBottom: 6 }}>
            {st.easyVariant} · DÀNH CHO BÉ {st.ageLabel.toUpperCase()}
          </Txt>
          <Txt style={{ fontSize: 14, color: colors.textPrimary, lineHeight: 22 }}>{st.easyDetail}</Txt>
        </Card>

        <Banner icon="☁️" tone="soft" style={{ marginBottom: 24 }}>{info.note}</Banner>

        <Txt style={{ fontSize: 13, color: colors.textMuted, lineHeight: 21, textAlign: 'center' }}>
          EASY là khung tham khảo, không phải lịch cứng.{'\n'}Bé của bạn luôn là người dẫn nhịp 💛
        </Txt>
      </ScrollView>
    </View>
  );
}
