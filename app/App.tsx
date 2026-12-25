import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, UIManager, View, useColorScheme } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppFlow } from './src/AppFlow';
import { BrandTitle } from './src/components/Brand';
import { ButtonPrimary, Ic, Toast } from './src/components';
import { Txt } from './src/theme/Txt';
import { Bong } from './src/mascot/Bong';
import { AppProvider, Route, useApp } from './src/navigation/AppContext';
import { Paywall } from './src/screens/me';
import { QuickLogSheet, SoothingSheet } from './src/screens/sheets';
import { BabyProvider, useBaby } from './src/state/BabyContext';
import { LockProvider, useLock } from './src/state/LockContext';
import { migrateToLocal } from './src/state/migrateToLocal';
import { remindersEnabled, syncLeapReminders } from './src/data/notifications';
import { LogProvider } from './src/state/LogContext';
import { TimerProvider } from './src/state/TimerContext';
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
 *  Mama moves every pending reminder. Lay them down again. */
function ReminderSync() {
  const { baby } = useBaby();
  useEffect(() => {
    let alive = true;
    remindersEnabled().then((on) => {
      if (on && alive) syncLeapReminders(baby);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baby?.dob, baby?.dueDate]);
  return null;
}

/** The device is the phone — no fake bezel. Safe areas frame the content;
 *  sheets, paywall and toast overlay the full screen (outside the safe area). */
function Shell() {
  const { colors } = useTheme();
  const ctx = useApp();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <AppFlow />
      </SafeAreaView>
      <IntensitySync />
      <ReminderSync />
      <QuickLogSheet open={ctx.sheet === 'quicklog' || ctx.sheet === 'logsleep'} />
      <SoothingSheet open={ctx.sheet === 'soothing'} />
      <Paywall />
      <Toast toast={ctx.toastVal} topInset={insets.top} />
    </View>
  );
}

function Splash() {
  return (
    <View style={{ flex: 1, backgroundColor: '#FFF9F4', alignItems: 'center', justifyContent: 'center' }}>
      <Bong emotion="happy" onesie="orange" size={140} staticOnly />
    </View>
  );
}

/** Face ID gate, shown when she turned the lock on. iOS offers the device
 *  passcode after a failed scan, which is the only way back in now that
 *  there is no account to sign in to. */
function LockScreen() {
  const lock = useLock();
  const { colors, shadows } = useTheme();
  const { displayName } = useBaby();
  const tried = React.useRef(false);
  useEffect(() => {
    if (tried.current) return;
    tried.current = true;
    lock.unlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    /* A5. The colours used to be written in here as hex, so the lock
       screen stayed cream while the rest of the app went dark. */
    <View style={{ flex: 1, backgroundColor: colors.bgCanvas, alignItems: 'center', justifyContent: 'center', padding: 28 }}>
      <Bong emotion="snug" onesie="lavender" size={150} />
      <View style={{ marginTop: 18 }}>
        <BrandTitle tile={32} color={colors.textPrimary} />
      </View>
      {/* The frame says who is waiting. It is the one line on this screen
          that makes unlocking feel like coming home rather than a gate. */}
      <Txt style={{ fontSize: 14.5, color: colors.textSecondary, marginTop: 6 }}>
        Mở khóa để xem lịch Leap của {displayName}
      </Txt>
      <View
        style={[
          { width: 92, height: 92, borderRadius: 46, marginTop: 24, backgroundColor: colors.bgElevated, alignItems: 'center', justifyContent: 'center' },
          shadows.card,
        ]}
      >
        <Ic name="faceid" size={38} sw={1.8} color={colors.accentPrimary} />
      </View>
      <View style={{ width: '100%', marginTop: 30, gap: 10 }}>
        <ButtonPrimary onPress={() => lock.unlock()}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <Ic name="faceid" size={22} color="#FFFFFF" sw={2.2} />
            <Txt style={{ fontSize: 16, fontWeight: '700', color: '#FFFFFF' }}>Mở khóa bằng Face ID</Txt>
          </View>
        </ButtonPrimary>
      </View>
    </View>
  );
}

function ProfileReadError({ retry }: { retry: () => void }) {
  const { colors } = useTheme();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bgCanvas, padding: 24 }}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 18 }}>
        <Bong emotion="curious" onesie="sage" size={140} />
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
  if (lock.locked) return <LockScreen />;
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
