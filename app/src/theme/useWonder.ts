import { useTheme } from './ThemeContext';

/** Colours of the Wonder screens, in light and dark. */
export function useWonder() {
  const { mode } = useTheme();
  const dark = mode === 'dark';
  return {
    dark,
    paper: dark ? '#211C27' : '#FFFDF9',
    card: dark ? '#342B39' : '#FFFFFF',
    tile: dark ? '#48313C' : '#F5F5F5',
    text: dark ? '#FFF7F1' : '#38292B',
    brown: dark ? '#FFF7F1' : '#56302F',
    muted: dark ? '#E2CED2' : '#786262',
    accent: dark ? '#FF9A9D' : '#B63746',
    teal: dark ? '#96E2CF' : '#23665C',
    violet: dark ? '#D2C0FF' : '#634999',
    pink: dark ? '#48313C' : '#FFE6E2',
    mint: dark ? '#224540' : '#E4F5EF',
    lilac: dark ? '#403658' : '#EEE7FF',
    peach: dark ? '#48313C' : '#FFF0DF',
  };
}
