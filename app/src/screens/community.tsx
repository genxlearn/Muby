/* ============================================================
   CỘNG ĐỒNG — tab added by Bottom Nav v2 (MVP v2.1).
   Placeholder until F1 "Cộng đồng (sắp ra mắt)" is built
   (REDESIGN-v2.1.md §6, step 6): sign-up and Zalo groups per leap
   land there.
   ============================================================ */
import React from 'react';
import { ScrollView, View } from 'react-native';
import { EmptyState, NAV_CLEARANCE } from '../components';
import { TabHeader } from './shared';

export function CommunityScreen() {
  return (
    <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: NAV_CLEARANCE }}>
      <View style={{ paddingTop: 6, paddingHorizontal: 20 }}>
        <TabHeader title="Cộng đồng" />
        <EmptyState
          emotion="curious"
          onesie="lavender"
          heading="Cộng đồng sắp ra mắt"
          helper="Nơi các mama có bé cùng leap chia sẻ với nhau. Muby đang chuẩn bị, mama chờ chút nhé."
        />
      </View>
    </ScrollView>
  );
}
