import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, UIManager, View, useColorScheme } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { AppFlow } from './src/AppFlow';
import { Action, Art, Copy, Heading, HeroScene, Link, WonderPage } from './src/components/Wonder';
import { ButtonPrimary, Toast } from './src/components';
import { SwitchNudge } from './src/components/SwitchNudge';
import { Txt } from './src/theme/Txt';
import { AppProvider, Route, useApp } from './src/navigation/AppContext';
import { Paywall } from './src/screens/premium';
import { SoundProvider } from './src/state/SoundContext';
import { BabyProvider, useBaby } from './src/state/BabyContext';
import { LockProvider, useLock } from './src/state/LockContext';
import { useAskReview } from './src/state/askReview';
import { migrateToLocal } from './src/state/migrateToLocal';
import { syncReminders } from './src/data/notifications';
import { LogProvider } from './src/state/LogContext';
import { TimerProvider, useTimers } from './src/state/TimerContext';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { ThemeMode, ThemePref } from './src/theme/tokens';
import { useAppFonts } from './src/theme/useAppFonts';

// LayoutAnimation (disclosure panels, the date picker) needs opting in on the
// old Android architecture; the flag is absent on Fabric, where it just works.
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/** Keeps ctx.intensity in sync with the intensity derived from the baby's DOB. */
function IntensitySync() {
  const ctx = useApp();
  const { state } = useBaby();
  useEffect(() => {
    ctx.setIntensity(state.todayIntensity);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.todayIntensity]);
  return null;
}

/** Leap dates are counted from the due date, so correcting that date in
 *  Mama moves every pending reminder, and the weekly ones only reach some
 *  weeks ahead. Lay them down again, on every launch too. */
function ReminderSync() {
  const { baby } = useBaby();
  useEffect(() => {
    void syncReminders(baby);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baby?.dob, baby?.dueDate, baby?.name]);
  return null;
}

/** A tap on a reminder opens what it was about. The tap that started the app
 *  waits here too, behind the splash and the lock screen. */
function ReminderTap() {
  const ctx = useApp();
  const { baby } = useBaby();
  const { ready, timer } = useTimers();
  const response = Notifications.useLastNotificationResponse();
  useEffect(() => {
    if (!response || !baby || !ready) return;
    Notifications.clearLastNotificationResponse();
    const go = response.notification.request.content.data as Partial<{ to: string; leap: number; game: number }> | undefined;
    const known = (n: unknown, count: number, from: number) => Number.isInteger(n) && (n as number) >= from && (n as number) < from + count;
    /* The feed clock opens over the page she left. */
    if (go?.to === 'feed') return timer?.kind === 'feed' ? ctx.openLog('feed') : undefined;
    ctx.closeLog();
    ctx.setTab('today');
    if (go?.to === 'leap' && known(go.leap, 10, 1)) ctx.go('article', go.leap);
    if (go?.to === 'game' && known(go.leap, 10, 1) && known(go.game, 3, 0) && ctx.premium) ctx.go('game', go.leap, go.game);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [response, baby, ready]);
  return null;
}

/** The device is the phone — no fake bezel. Safe areas frame the content;
 *  sheets, paywall and toast overlay the full screen (outside the safe area). */
function Shell() {
  const { colors } = useTheme();
  const ctx = useApp();
  useAskReview();
  return (
    <SoundProvider>
      <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
          <AppFlow />
        </SafeAreaView>
        <IntensitySync />
        <ReminderSync />
        <ReminderTap />
        <SwitchNudge />
        <Paywall />
        <Toast toast={ctx.toastVal} onDone={ctx.clearToast} />
      </View>
    </SoundProvider>
  );
}

function Splash() {
  return (
    <View style={{ flex: 1, backgroundColor: '#FFF9F4', alignItems: 'center', justifyContent: 'center' }}>
      <Art name="smile" size={140} />
    </View>
  );
}

/** Face ID gate, shown when she turned the lock on. There is no account to
 *  sign in to, so the phone's own passcode is the only other way in: iOS
 *  offers it inside the same prompt once a scan has failed. */
function LockScreen() {
  const lock = useLock();
  const { inlineName } = useBaby();
  const tried = React.useRef(false);
  useEffect(() => {
    if (tried.current || !lock.askOnOpen) return;
    tried.current = true;
    void lock.unlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const open = () => void lock.unlock();
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
      <WonderPage
        noBack
        brand
        title="Muby"
        sky={['#E2DBFA', '#FDEFE1']}
        hero={<HeroScene name="face-unlock" />}
        inset={42}
        gap={42}
        footer={
          <>
            <Action icon="faceid" onPress={open}>
              {Platform.OS === 'android' ? 'Mở khóa Muby' : 'Mở bằng Face ID'}
            </Action>
            <Link onPress={open}>Dùng mật mã máy</Link>
          </>
        }
      >
        <Heading center>Mở hồ sơ của {inlineName}</Heading>
        <Copy center>{Platform.OS === 'android' ? 'Xác nhận bằng vân tay, khuôn mặt hoặc mật mã máy.' : 'Xác nhận bằng Face ID hoặc mật mã máy.'}</Copy>
      </WonderPage>
    </SafeAreaView>
  );
}

function ProfileReadError({ retry }: { retry: () => void }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgCanvas, padding: 24 }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <Art name="frown" size={140} />
        <Txt serif style={{ fontSize: 26, color: colors.textPrimary }}>Chưa mở được hồ sơ</Txt>
        <Txt style={{ fontSize: 16, lineHeight: 24, textAlign: 'center', color: colors.textSecondary }}>
          Mẹ thử tải lại để xem lịch của bé. Không cần nhập lại thông tin.
        </Txt>
      </View>
      <ButtonPrimary onPress={retry}>Thử lại</ButtonPrimary>
    </SafeAreaView>
  );
}

/** Waits for the lock preference and the stored baby, then routes:
 *  baby on file → app · nothing yet → onboarding. */
function Gate({ mode, pref, setThemePref }: { mode: ThemeMode; pref: ThemePref; setThemePref: (p: ThemePref) => void }) {
  const lock = useLock();
  const babyApi = useBaby();
  if (!lock.ready || !babyApi.ready) return <Splash />;
  if (lock.locked)
    return (
      <>
        <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
        <LockScreen />
      </>
    );
  // A failed read must never invite a new profile to overwrite the stored one.
  if (babyApi.error && !babyApi.baby) return <ProfileReadError retry={babyApi.reload} />;

  const initialRoute: Route = babyApi.baby
    ? { flow: 'app', tab: 'today', stack: null }
    : { flow: 'onboard', tab: 'today', stack: null, obStep: 'ob1' };

  return (
    <AppProvider themeMode={mode} themePref={pref} setThemePref={setThemePref} initialRoute={initialRoute}>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Shell />
    </AppProvider>
  );
}

const THEME_PREF_KEY = 'muby.themePref';

function Root() {
  /* E1 says "Tự động theo máy", so the phone decides until she says
     otherwise. Her choice is remembered - an override that forgot
     itself on every launch would not be a choice. */
  const [pref, setPref] = useState<ThemePref>('auto');
  const system = useColorScheme();
  const mode: ThemeMode = pref === 'auto' ? (system === 'dark' ? 'dark' : 'light') : pref;

  useEffect(() => {
    AsyncStorage.getItem(THEME_PREF_KEY).then((v) => {
      if (v === 'auto' || v === 'light' || v === 'dark') setPref(v);
    });
  }, []);
  const choose = React.useCallback((p: ThemePref) => {
    setPref(p);
    AsyncStorage.setItem(THEME_PREF_KEY, p);
  }, []);

  /* The account namespaces are gone, so anything filed under an old phone
     number is copied across before a provider reads from storage. Mounting
     them first would show her an empty diary and then save over it. */
  const [migrated, setMigrated] = useState(false);
  useEffect(() => {
    migrateToLocal().then(
      () => setMigrated(true),
      () => setMigrated(true)
    );
  }, []);

  return (
    <ThemeProvider mode={mode}>
      {migrated ? (
        <LockProvider>
          <BabyProvider>
            <LogProvider>
              <TimerProvider>
                <Gate mode={mode} pref={pref} setThemePref={choose} />
              </TimerProvider>
            </LogProvider>
          </BabyProvider>
        </LockProvider>
      ) : (
        <Splash />
      )}
    </ThemeProvider>
  );
}

export default function App() {
  const fontsLoaded = useAppFonts();
  if (!fontsLoaded) {
    // Keep the canvas color while fonts load to avoid a white flash.
    return <View style={{ flex: 1, backgroundColor: '#FFF9F4' }} />;
  }
  return (
    <SafeAreaProvider>
      <Root />
    </SafeAreaProvider>
  );
}
