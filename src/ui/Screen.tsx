import { ReactNode } from 'react';
import { View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dark, usePalette } from '../theme';

export function Screen({ children }: { children: ReactNode }) {
  const palette = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, flexDirection: 'column', backgroundColor: palette.bg, paddingTop: insets.top }}>
      <StatusBar style={palette === dark ? 'light' : 'dark'} />
      {children}
    </View>
  );
}
