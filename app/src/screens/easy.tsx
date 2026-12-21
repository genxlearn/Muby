/* ============================================================
   EASY: the method explainer.
   Lifted out of Today.tsx when that screen was rebuilt to B1 v2: it
   is a stack screen reached from Lớn khôn › Thư viện, not part of
   Hôm nay, and keeping it there made the rebuild harder to read.
   ============================================================ */
import React from 'react';
import { ScrollView, View } from 'react-native';
import { AppBar, Card, Icon3D } from '../components';
import { Bong } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';

const EASY_STEPS = [
  { k: 'E', name: 'Ăn', icon: '🍼', desc: 'Cho bé bú khi thấy dấu hiệu đói. Nếu bé ngậm miệng hoặc quay đi, cho bé nghỉ.' },
  { k: 'A', name: 'Chơi', icon: '✨', desc: 'Khi bé tỉnh, mẹ gọi tên bé rồi đợi bé nhìn lại.' },
  { k: 'S', name: 'Ngủ', icon: '🌙', desc: 'Với bé dưới một tuổi, đặt bé nằm ngửa trên mặt phẳng chắc, riêng cho bé. Để gối, chăn rời và thú bông ở ngoài.' },
  { k: 'Y', name: 'Mẹ nghỉ', icon: '☕', desc: 'Tranh thủ ăn hoặc nghỉ khi bé ngủ.' },
];

export function EasyScreen() {
  const { colors } = useTheme();
  const ctx = useApp();
  return (
    <View style={{ flex: 1 }}>
      <AppBar title="Ăn, chơi và ngủ (EASY)" onBack={ctx.back} />
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 44 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 }}>
          <Bong emotion="snug" onesie="sage" size={92} />
          <Txt style={{ flex: 1, fontSize: 14, color: colors.textSecondary, lineHeight: 22 }}>
            EASY gợi ý một thứ tự sinh hoạt. Bé đói hay buồn ngủ sớm, mẹ có thể đổi thứ tự.
          </Txt>
        </View>

        <Card pad={16} style={{ backgroundColor: colors.bgAccentSoft, marginBottom: 24 }}>
          <Txt style={{ fontSize: 12, fontWeight: '700', letterSpacing: 0.6, color: colors.accentPrimary, marginBottom: 12 }}>
            MẸ NHÌN VÀO DẤU HIỆU NÀO?
          </Txt>
          <View style={{ gap: 10 }}>
            {([
              ['🍼', 'Bé chép môi, quay đầu tìm ti. Mẹ có thể mời bé bú.'],
              ['🌙', 'Bé ngáp, dụi mắt. Mẹ thử dừng chơi và dỗ bé ngủ.'],
              ['✨', 'Bé quay đi khi đang chơi. Mẹ dừng lại và chờ bé nhìn lại.'],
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
            KHI LỊCH THAY ĐỔI
          </Txt>
          <Txt style={{ fontSize: 14, color: colors.textPrimary, lineHeight: 22 }}>Hôm nay bé ngủ ngắn, mẹ có thể rút ngắn lúc chơi nếu con ngáp sớm.</Txt>
        </Card>
            </ScrollView>
    </View>
  );
}
