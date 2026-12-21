import React, { useEffect } from 'react';
import { BackHandler, View } from 'react-native';
import { WeekHome, AfterLeaps, SignScreen, UpcomingWeek, LeapDates } from './screens/WonderWeek';
import { AppBar, BottomNav } from './components';
import { Tab, useApp } from './navigation/AppContext';
import { OnboardFlow } from './screens/onboarding';
import {
  MeasuresOverview,
  GrowthScreen,
  HistoryScreen,
  LibraryScreen,
  MeasureScreen,
} from './screens/growth';
import { LeapDetailScreen, LeapScreen, LeapArticle } from './screens/leap';
import { LeapCalendar, WeekDetail } from './screens/LeapCalendar';
import { MeScreen, NotificationsScreen, ToolsScreen, BenefitsScreen } from './screens/me';
import { EasyScreen } from './screens/easy';
import { DesignSystemScreen } from './screens/DesignSystem';
import { SunnyPlayScreen } from './screens/SunnyPlay';
import { FeedTimerScreen, SleepTimerScreen } from './screens/timers';

export function AppFlow() {
  const ctx = useApp();
  const { route } = ctx;

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (ctx.paywall) ctx.closePaywall();
      else if (ctx.sheet) ctx.closeSheet();
      else if (route.stack) ctx.back();
      else if (route.tab !== 'today') ctx.setTab('today');
      else return false;
      return true;
    });
    return () => sub.remove();
  }, [ctx, route]);

  if (route.flow === 'onboard') return <OnboardFlow />;

  if (route.stack) {
    const stacks: Record<string, React.ReactNode> = {
      leapdetail: <LeapDetailScreen />,
      measure: <MeasureScreen />,
      history: <HistoryScreen />,
      library: <LibraryScreen />,
      notifications: <NotificationsScreen />,
      easy: <EasyScreen />,
      sunnyplay: <SunnyPlayScreen />,
      me: <MeScreen />,
      settings: <MeScreen settings />,
      article: <LeapArticle />,
      weekDetail: <WeekDetail />,
      benefits: <BenefitsScreen />,
      growth: <MeasuresOverview />,
      chart: (
        <View style={{ flex: 1 }}>
          <AppBar onBack={ctx.back} title="Các lần đo" />
          <GrowthScreen initialMetric={route.item === 1 ? 'height' : 'weight'} />
        </View>
      ),
      sign: <SignScreen />,
      skills: <LeapDetailScreen />,
      week: <UpcomingWeek />,
      weeks: <LeapCalendar large />,
      afterLeaps: <AfterLeaps />,
      dates: (
        <>
          <LeapDates />
          <BottomNav active="leap" onNav={t => ctx.setTab(t)} />
        </>
      ),
      catalog: <SunnyPlayScreen />,
      games: <SunnyPlayScreen />,
      game: <SunnyPlayScreen />,
      /* Dev only, see the version label in me.tsx. */
      designsystem: __DEV__ ? <DesignSystemScreen /> : null,
      feedtimer: <FeedTimerScreen />,
      sleeptimer: <SleepTimerScreen />,
    };
    return (
      <View key={route.stack} style={{ flex: 1 }}>
        {stacks[route.stack] ?? <WeekHome />}
      </View>
    );
  }

  const tabs: Record<Tab, React.ReactNode> = {
    today: <WeekHome />,
    leap: <LeapScreen />,
    tools: <ToolsScreen />,
    play: <SunnyPlayScreen />,
  };
  return (
    <View style={{ flex: 1 }}>
      {tabs[route.tab] ?? <WeekHome />}
      <BottomNav active={route.tab} onNav={t => ctx.setTab(t)} />
    </View>
  );
}
