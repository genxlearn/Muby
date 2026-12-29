import React from 'react';
import { Image, View } from 'react-native';

/* One picture per game: Leap by Leap, in the order of `sunnyPlay`. Cut out, so
   they stand on whatever is behind them. */
const GAMES: number[][] = [
  [require('../../assets/wonder/games/1-1.png'), require('../../assets/wonder/games/1-2.png'), require('../../assets/wonder/games/1-3.png')],
  [require('../../assets/wonder/games/2-1.png'), require('../../assets/wonder/games/2-2.png'), require('../../assets/wonder/games/2-3.png')],
  [require('../../assets/wonder/games/3-1.png'), require('../../assets/wonder/games/3-2.png'), require('../../assets/wonder/games/3-3.png')],
  [require('../../assets/wonder/games/4-1.png'), require('../../assets/wonder/games/4-2.png'), require('../../assets/wonder/games/4-3.png')],
  [require('../../assets/wonder/games/5-1.png'), require('../../assets/wonder/games/5-2.png'), require('../../assets/wonder/games/5-3.png')],
  [require('../../assets/wonder/games/6-1.png'), require('../../assets/wonder/games/6-2.png'), require('../../assets/wonder/games/6-3.png')],
  [require('../../assets/wonder/games/7-1.png'), require('../../assets/wonder/games/7-2.png'), require('../../assets/wonder/games/7-3.png')],
  [require('../../assets/wonder/games/8-1.png'), require('../../assets/wonder/games/8-2.png'), require('../../assets/wonder/games/8-3.png')],
  [require('../../assets/wonder/games/9-1.png'), require('../../assets/wonder/games/9-2.png'), require('../../assets/wonder/games/9-3.png')],
  [require('../../assets/wonder/games/10-1.png'), require('../../assets/wonder/games/10-2.png'), require('../../assets/wonder/games/10-3.png')],
];

/* "Cất đồ cùng mẹ" is drawn with the picture of "Cùng dọn đồ chơi". */
GAMES[7].push(GAMES[6][2]);

/** The picture of a game. */
export function GameArt({
  leap,
  index,
  width,
  height,
}: {
  leap: number;
  index: number;
  width: number | `${number}%`;
  height: number;
}) {
  return (
    <View pointerEvents="none" style={{ width, height }}>
      <Image
        accessible={false}
        source={GAMES[leap - 1][index]}
        resizeMode="contain"
        fadeDuration={0}
        style={{ width: '100%', height: '100%' }}
      />
    </View>
  );
}
