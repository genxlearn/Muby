import React from 'react';
import { Illustration } from '../mascot/Illustration';
import { StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse } from 'react-native-svg';
import { useTheme } from '../theme/ThemeContext';

export type FlowerKind = 'gold' | 'mint' | 'rose' | 'lilac';

/** TinyNest-DNA flower motif. `kind` draws the 3D flower at any size; a bare
 *  colour falls back to the flat one. */
export function Flower({
  kind,
  size = 40,
  color,
  center,
  style,
}: {
  kind?: FlowerKind;
  size?: number;
  color?: string;
  center?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const petal = color || colors.warning;
  const mid = center || colors.bgCanvas;
  const svg = (
      <Svg width={size} height={size} viewBox="0 0 40 40">
        {[0, 72, 144, 216, 288].map((a) => (
          <Ellipse key={a} cx={20} cy={9} rx={6.4} ry={8.4} fill={petal} transform={`rotate(${a} 20 20)`} />
        ))}
        <Circle cx={20} cy={20} r={4.6} fill={mid} />
      </Svg>
  );
  const name = kind ?? (petal === colors.warning ? 'gold' : petal === colors.success ? 'mint'
    : petal === colors.accentSoftBg ? 'rose' : petal === colors.onesieLavender ? 'lilac' : null);
  return (
    <View style={[{ width: size, height: size }, style]}>
      {(kind || size >= 30) && name && !center ? (
        <Illustration name={`flower-${name}`} width={size} height={size} stillOnly={size < 30}>{svg}</Illustration>
      ) : svg}
    </View>
  );
}
