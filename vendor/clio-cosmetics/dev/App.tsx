import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CosmeticsProvider, initCosmetics } from 'clio-cosmetics';
import Playground from './Playground';
import Achievements from './screens/Achievements';
import CatalogList from './screens/CatalogList';
import WardrobeScreen from './screens/WardrobeScreen';

import { STORAGE } from './config';

// What a real app does once at start.
initCosmetics({ app: 'cliocus', storageBaseUrl: STORAGE.live }).catch((e) => console.warn('initCosmetics failed', e));

// The preview app: one tab per thing to check.
const TABS = {
  Playground,
  Achievements,
  Wardrobe: WardrobeScreen,
  Catalog: CatalogList,
} as const;
type TabName = keyof typeof TABS;

export default function App() {
  const [tab, setTab] = useState<TabName>('Playground');
  const Screen = TABS[tab];
  return (
    <CosmeticsProvider>
      <View style={styles.root}>
        <View style={styles.tabs}>
          {(Object.keys(TABS) as TabName[]).map((name) => (
            <Pressable key={name} onPress={() => setTab(name)} style={[styles.tab, tab === name && styles.tabOn]}>
              <Text style={[styles.tabText, tab === name && styles.tabTextOn]}>{name}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.body}>
          <Screen />
        </View>
        <StatusBar style="dark" />
      </View>
    </CosmeticsProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F1E8', paddingTop: 48 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8, gap: 8, paddingBottom: 8 },
  tab: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 18, backgroundColor: '#EDE6D6' },
  tabOn: { backgroundColor: '#F5821F' },
  tabText: { color: '#444', fontWeight: '600' },
  tabTextOn: { color: '#fff' },
  body: { flex: 1 },
});
