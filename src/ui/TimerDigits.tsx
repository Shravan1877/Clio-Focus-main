// mm:ss in the timer type. Every digit sits in a fixed cell the width of "0", the colon in its own cell,
// so the digits never shift. The cells are measured once per app run. Digits never animate.
import { useState } from 'react';
import { View } from 'react-native';
import { T } from './T';

let measured = { digit: 0, colon: 0 };

export function TimerDigits({ text }: { text: string }) {
  const [cell, setCell] = useState(measured);
  const ready = cell.digit > 0 && cell.colon > 0;
  const measure = (k: 'digit' | 'colon') => (w: number) => {
    measured = { ...measured, [k]: w };
    setCell(measured);
  };
  if (!ready) {
    return (
      <View style={{ flexDirection: 'row', opacity: 0 }}>
        <View onLayout={(e) => measure('digit')(e.nativeEvent.layout.width)}><T v="timer">0</T></View>
        <View onLayout={(e) => measure('colon')(e.nativeEvent.layout.width)}><T v="timer">:</T></View>
      </View>
    );
  }
  return (
    <View style={{ flexDirection: 'row' }}>
      {[...text].map((ch, i) => (
        <View key={i} style={{ width: ch === ':' ? cell.colon : cell.digit, alignItems: 'center' }}>
          <T v="timer">{ch}</T>
        </View>
      ))}
    </View>
  );
}
