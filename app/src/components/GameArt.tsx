import React from 'react';
import { Image, View } from 'react-native';

/* One picture per game: Leap by Leap, in the order of `sunnyPlay`. */
const GAMES = [
  [require('../../assets/wonder/games/1-1.jpg'), require('../../assets/wonder/games/1-2.jpg'), require('../../assets/wonder/games/1-3.jpg')],
  [require('../../assets/wonder/games/2-1.jpg'), require('../../assets/wonder/games/2-2.jpg'), require('../../assets/wonder/games/2-3.jpg')],
  [require('../../assets/wonder/games/3-1.jpg'), require('../../assets/wonder/games/3-2.jpg'), require('../../assets/wonder/games/3-3.jpg')],
  [require('../../assets/wonder/games/4-1.jpg'), require('../../assets/wonder/games/4-2.jpg'), require('../../assets/wonder/games/4-3.jpg')],
  [require('../../assets/wonder/games/5-1.jpg'), require('../../assets/wonder/games/5-2.jpg'), require('../../assets/wonder/games/5-3.jpg')],
  [require('../../assets/wonder/games/6-1.jpg'), require('../../assets/wonder/games/6-2.jpg'), require('../../assets/wonder/games/6-3.jpg')],
  [require('../../assets/wonder/games/7-1.jpg'), require('../../assets/wonder/games/7-2.jpg'), require('../../assets/wonder/games/7-3.jpg')],
  [require('../../assets/wonder/games/8-1.jpg'), require('../../assets/wonder/games/8-2.jpg'), require('../../assets/wonder/games/8-3.jpg')],
  [require('../../assets/wonder/games/9-1.jpg'), require('../../assets/wonder/games/9-2.jpg'), require('../../assets/wonder/games/9-3.jpg')],
  [require('../../assets/wonder/games/10-1.jpg'), require('../../assets/wonder/games/10-2.jpg'), require('../../assets/wonder/games/10-3.jpg')],
];

/** The picture of a game. */
export function GameArt({
  leap,
  index,
  width,
  height,
  radius = 14,
}: {
  leap: number;
  index: number;
  width: number | `${number}%`;
  height: number;
  radius?: number;
}) {
  return (
    <View pointerEvents="none" style={{ width, height, borderRadius: radius, overflow: 'hidden', backgroundColor: '#FFEBD0' }}>
      <Image
        accessible={false}
        source={GAMES[leap - 1][index]}
        resizeMode="cover"
        fadeDuration={0}
        style={{ width: '100%', height: '100%' }}
      />
    </View>
  );
}
