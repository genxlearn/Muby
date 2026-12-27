import React, { useEffect } from 'react';
import { BackHandler, View } from 'react-native';
import { WeekHome, AfterLeaps, SignScreen, UpcomingWeek, LeapDates } from './screens/WonderWeek';
import { BottomNav } from './components';
import { Route, RouteScope, Tab, useApp } from './navigation/AppContext';
import { Layer, SwipeStack } from './navigation/SwipeBack';
import { OnboardFlow } from './screens/onboarding';
import {
  MeasuresOverview,
  GrowthScreen,
  MeasureScreen,
} from './screens/growth';
import { HistoryScreen } from './screens/diary';
import { LibraryScreen, ReaderScreen } from './screens/library';
import { LeapDetailScreen, LeapScreen, LeapArticle, SkillsScreen } from './screens/leap';
import { LeapCalendar, WeekDetail } from './screens/LeapCalendar';
import {
  AboutScreen,
  AppearanceScreen,
  DeleteDataScreen,
  FaceIdScreen,
  MeScreen,
  NotificationsScreen,
  OptionsScreen,
  ProfileScreen,
  ReminderScreen,
  TermsScreen,
  ToolsScreen,
} from './screens/me';
import { BenefitsScreen } from './screens/premium';
import {
  FeedReviewScreen,
  LogDiaperScreen,
  LogFeedScreen,
  LogMoodScreen,
  LogSavedScreen,
  LogSleepScreen,
  QuickLogScreen,
} from './screens/logging';
import { SoundListScreen, SoundPlayerScreen } from './screens/soothing';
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
    <SwipeStack
      current={layerFor(route)}
      /* A saved entry leaves by itself when it has been deleted, which it
         can only do as the screen on top. */
      previous={route.stack && previous.stack !== 'logsaved' ? layerFor(previous) : null}
      onBack={route.stack ? ctx.back : null}
    />
  );
}

function layerFor(route: Route): Layer {
  let depth = 0;
  for (let r = route.previous; r; r = r.previous) depth++;
  return {
    key: [depth, route.stack ?? 'tab', route.logId ?? ''].join(':'),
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
      measure: <MeasureScreen />,
      history: <HistoryScreen />,
      library: <LibraryScreen />,
      notifications: <NotificationsScreen />,
      easy: <EasyScreen />,
      sunnyplay: <SunnyPlayScreen />,
      me: <MeScreen />,
      settings: <OptionsScreen />,
      profile: <ProfileScreen />,
      faceid: <FaceIdScreen />,
      reminder: <ReminderScreen />,
      appearance: <AppearanceScreen />,
      terms: <TermsScreen />,
      about: <AboutScreen />,
      deletedata: <DeleteDataScreen />,
      quicklog: <QuickLogScreen />,
      logfeed: <LogFeedScreen />,
      logdiaper: <LogDiaperScreen />,
      logmood: <LogMoodScreen />,
      logsleep: <LogSleepScreen />,
      feedreview: <FeedReviewScreen />,
      logsaved: <LogSavedScreen />,
      sounds: <SoundListScreen />,
      sound: <SoundPlayerScreen />,
      reader: <ReaderScreen />,
      article: <LeapArticle />,
      weekDetail: <WeekDetail />,
      benefits: <BenefitsScreen />,
      growth: <MeasuresOverview />,
      chart: <GrowthScreen />,
      sign: <SignScreen />,
      skills: <SkillsScreen />,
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
    return <View style={{ flex: 1 }}>{stacks[route.stack] ?? <WeekHome />}</View>;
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
