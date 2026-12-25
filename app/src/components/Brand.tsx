import React from 'react';
import { Image, View } from 'react-native';
import { Txt } from '../theme/Txt';
import { useWonder } from '../theme/useWonder';

/* Muby 05D "Đào sữa", Figma page "App Icon · Logo 3D 05D".
   app-tile    = component "Muby 05D / Biểu tượng ứng dụng" (309:101), the
                 icon in small: peach tile with the clay M. Used next to the
                 word Muby in headers.
   m-mark      = component "Muby 05D / Dấu M trên giao diện" (309:107), the
                 M alone, for the Tuần này header.
   m-mark-dark = the same component with its "Dấu M · Nền tối" layer on, the
                 cream M the dark frames use. */
const TILE = require('../../assets/brand/app-tile.png');
const MARK = require('../../assets/brand/m-mark.png');
const MARK_DARK = require('../../assets/brand/m-mark-dark.png');

/** Rounded peach tile with the M. Figma rounds it at 22.7% of its side. */
export function AppTile({ size = 36 }: { size?: number }) {
  return (
    <Image
      source={TILE}
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size, borderRadius: size * 0.227 }}
    />
  );
}

/** The bare M, cream on dark backgrounds. */
export function MubyMark({ size = 49 }: { size?: number }) {
  const c = useWonder();
  return (
    <Image
      source={c.dark ? MARK_DARK : MARK}
      accessibilityLabel="Muby"
      accessibilityIgnoresInvertColors
      style={{ width: size, height: size }}
    />
  );
}

/** Tile + name, as in the 05D headers ("05D · Muby", "05D · Muby Premium"):
 *  8pt gap, Fraunces 600. */
export function BrandTitle({
  label = 'Muby',
  tile = 36,
  size = 26,
  color,
}: {
  label?: string;
  tile?: number;
  size?: number;
  color?: string;
}) {
  const c = useWonder();
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <AppTile size={tile} />
      <Txt
        serif
        numberOfLines={1}
        style={{ fontSize: size, lineHeight: Math.ceil(size * 1.24), fontWeight: '600', color: color ?? c.brown, flexShrink: 1 }}
      >
        {label}
      </Txt>
    </View>
  );
}
