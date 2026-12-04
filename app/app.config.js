/* Extends app.json with the AdMob plugin. App IDs come from .env.local / EAS
   environment variables (pushed by "Dong goi Muby.command"); without them the
   build uses Google's sample IDs, which only ever serve test ads. */
const GOOGLE_SAMPLE_ANDROID = 'ca-app-pub-3940256099942544~3347511713';
const GOOGLE_SAMPLE_IOS = 'ca-app-pub-3940256099942544~1458002511';

const real = (v) => (v && v.startsWith('ca-app-pub-') && !v.includes('0000000000000000') ? v : null);

module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins || []),
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: real(process.env.EXPO_PUBLIC_ADMOB_APP_ID_ANDROID) || GOOGLE_SAMPLE_ANDROID,
        iosAppId: real(process.env.EXPO_PUBLIC_ADMOB_APP_ID_IOS) || GOOGLE_SAMPLE_IOS,
        // Wait for the consent step before the SDK measures anything.
        delayAppMeasurementInit: true,
        skAdNetworkItems: ['cstr6suwn9.skadnetwork'],
      },
    ],
  ],
});
