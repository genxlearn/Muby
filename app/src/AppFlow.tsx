import React, { useEffect } from 'react';
import { BackHandler, View } from 'react-native';
import { WeekHome, LeapDates } from './screens/WonderWeek';
import { BottomNav } from './components';
import { MiniPlayer } from './components/MiniPlayer';
import { Route, RouteScope, Tab, useApp } from './navigation/AppContext';
import { Layer, SwipeStack } from './navigation/SwipeBack';
import { OnboardFlow } from './screens/onboarding';
import { MeasuresOverview, GrowthScreen } from './screens/growth';
import { HistoryScreen } from './screens/diary';
import { LibraryScreen, ReaderScreen } from './screens/library';
import { LeapDetailScreen, LeapScreen, LeapArticle, SkillsScreen } from './screens/leap';
import { NotificationsScreen, ReminderScreen } from './screens/notifications';
import { ProfileScreen } from './screens/profile';
import { AboutScreen, PrivacyScreen, SettingsScreen, TermsScreen } from './screens/settings';
import { ToolsScreen } from './screens/tools';
import { BenefitsScreen } from './screens/premium';
import { LogSheets } from './screens/logging';
import { SoundScreen } from './screens/soothing';
import { EasyIntroScreen, EasyScreen, EasyStagesScreen } from './screens/easy';
import { DesignSystemScreen } from './screens/DesignSystem';
import { SunnyPlayScreen } from './screens/SunnyPlay';

export function AppFlow() {
  const ctx = useApp();
  const { route } = ctx;

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (ctx.paywall) ctx.closePaywall();
      else if (route.stack) ctx.back();
      else if (route.tab !== 'today') ctx.setTab('today');
      else return false;
      return true;
    });
    return () => sub.remove();
  }, [ctx, route]);

  if (route.flow === 'onboard')
    return <SwipeStack current={{ key: 'onboard', view: <OnboardFlow /> }} previous={null} onBack={null} />;

  const previous: Route = route.previous ?? { flow: 'app', tab: route.tab, stack: null };
  return (
    <>
      <SwipeStack
        current={layerFor(route)}
        previous={route.stack ? layerFor(previous) : null}
        onBack={route.stack ? ctx.back : null}
      />
      <LogSheets />
    </>
  );
}

function layerFor(route: Route): Layer {
  let depth = 0;
  for (let r = route.previous; r; r = r.previous) depth++;
  return {
    key: [depth, route.stack ?? 'tab'].join(':'),
    view: (
      <RouteScope route={route}>
        <Screen />
      </RouteScope>
    ),
  };
}

/** The screen for the route in scope. */
function Screen() {
  const ctx = useApp();
  const { route } = ctx;

  if (route.stack) {
    const stacks: Record<string, React.ReactNode> = {
      leapdetail: <LeapDetailScreen />,
      history: <HistoryScreen />,
      library: <LibraryScreen />,
      notifications: <NotificationsScreen />,
      easy: <EasyScreen />,
      easyintro: <EasyIntroScreen />,
      easystages: <EasyStagesScreen />,
      sunnyplay: <SunnyPlayScreen />,
      settings: <SettingsScreen />,
      profile: <ProfileScreen />,
      reminder: <ReminderScreen />,
      privacy: <PrivacyScreen />,
      terms: <TermsScreen />,
      about: <AboutScreen />,
      sounds: <SoundScreen />,
      reader: <ReaderScreen />,
      article: <LeapArticle />,
      benefits: <BenefitsScreen />,
      growth: <MeasuresOverview />,
      chart: <GrowthScreen />,
      skills: <SkillsScreen />,
      dates: (
        <>
          <LeapDates />
          <MiniPlayer nav />
          <BottomNav active="leap" onNav={t => ctx.setTab(t)} />
        </>
      ),
      catalog: <SunnyPlayScreen />,
      games: <SunnyPlayScreen />,
      game: <SunnyPlayScreen />,
      /* Dev only, see the version label in settings.tsx. */
      designsystem: __DEV__ ? <DesignSystemScreen /> : null,
    };
    return (
      <View style={{ flex: 1 }}>
        {stacks[route.stack] ?? <WeekHome />}
        {route.stack !== 'dates' && <MiniPlayer nav={false} />}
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
      <MiniPlayer nav />
      <BottomNav active={route.tab} onNav={t => ctx.setTab(t)} />
    </View>
  );
}
