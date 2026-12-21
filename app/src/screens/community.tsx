/* ============================================================
   F1 · CỘNG ĐỒNG (sắp ra mắt)

   Figma node 42:2723. The fourth tab in Bottom Nav v2, shipping in
   MVP v2.1 as a coming-soon screen: it says what the space will be,
   takes an interest signal, and offers the Zalo group that already
   exists for this baby's leap.
   ============================================================ */
import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { IconTile, useNavClearance, PillButton, RowV2, Tag } from '../components';
import { Bong } from '../mascot/Bong';
import { useApp } from '../navigation/AppContext';
import { useBaby } from '../state/BabyContext';
import { useTheme } from '../theme/ThemeContext';
import { Txt } from '../theme/Txt';
import { MamaAvatarButton } from './shared';

export function CommunityScreen() {
  const navClearance = useNavClearance();
  const { colors, radii, shadows } = useTheme();
  const ctx = useApp();
  const { state } = useBaby();
  const [notified, setNotified] = useState(false);

  const rows = [
    {
      icon: 'users' as const,
      tint: colors.activity.sleep,
      title: 'Nhóm của bé',
      sub: 'Tự xếp theo leap và tháng sinh',
    },
    {
      icon: 'shield' as const,
      tint: colors.activity.diaper,
      title: 'Hỏi đáp có chuyên gia',
      sub: 'Câu hỏi sức khoẻ được kiểm tra',
    },
    {
      icon: 'heart' as const,
      tint: colors.activity.feed,
      title: 'Mẹ tin dùng',
      sub: 'Đồ chơi, sách hợp kỹ năng bé đang học',
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: 12, paddingBottom: 4, paddingHorizontal: 20 }}>
        <Txt serif style={{ flex: 1, fontSize: 40, letterSpacing: -0.4, color: colors.textPrimary }}>Cộng đồng</Txt>
        <MamaAvatarButton size={40} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 4, paddingHorizontal: 20, paddingBottom: navClearance, gap: 10 }}
      >
        <View style={{ alignSelf: 'center' }}>
          <Bong emotion="excited" onesie="orange" size={108} />
        </View>

        {/* F1 centres all three under Bống: nothing has arrived yet, so
            the column reads as an announcement, not as a list. */}
        <View style={{ alignSelf: 'center' }}>
          <Tag label="Sắp ra mắt" bg={colors.aiTonal} fg={colors.textAi} />
        </View>

        <Txt serif style={{ fontSize: 28, color: colors.textPrimary, textAlign: 'center' }}>Nơi các mẹ cùng leap gặp nhau</Txt>
        <Txt style={{ fontSize: 15, lineHeight: 22, color: colors.textSecondary, textAlign: 'center' }}>
          Muby đang chuẩn bị một góc nhỏ để mẹ hỏi, kể và học từ những mẹ có bé cùng tuổi, cùng leap.
        </Txt>

        <View
          style={[
            { backgroundColor: colors.bgElevated, borderRadius: radii.md, paddingVertical: 4, paddingHorizontal: 16, marginTop: 6 },
            shadows.card,
          ]}
        >
          {rows.map(r => (
            <RowV2
              key={r.title}
              leading={<IconTile name={r.icon} bg={r.tint.bg} fg={r.tint.fg} size={40} icon={20} />}
              title={r.title}
              sub={r.sub}
            />
          ))}
        </View>

        <View style={{ gap: 8, marginTop: 8 }}>
          <PillButton
            label={notified ? 'Mình sẽ báo mama ngay khi mở 💛' : 'Báo cho mình khi mở'}
            variant={notified ? 'muted' : 'primary'}
            disabled={notified}
            onPress={() => {
              setNotified(true);
              ctx.toast('Đã ghi nhận. Mình sẽ báo mama ngay khi Cộng đồng mở 💛');
            }}
          />
          <PillButton
            label={`Tham gia nhóm Zalo Leap ${state.leap.n}`}
            variant="ghost"
            onPress={() => ctx.toast('Nhóm Zalo sẽ mở cùng Cộng đồng. Mình đang xếp nhóm theo leap.')}
          />
        </View>
      </ScrollView>
    </View>
  );
}
