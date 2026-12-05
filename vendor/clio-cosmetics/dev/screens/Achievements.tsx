// Fire any achievement key and watch what the kit grants. Also: the items you own
// (tap to wear / take off) and the reveals waiting to be shown.
import { deleteDatabaseAsync } from 'expo-sqlite';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Clio, initCosmetics, useCosmetics } from 'clio-cosmetics';
import { cosmetics, useCosmeticsState } from '../../src/runtime/phone';
import { DB_NAME } from '../../src/store/expoDb';
import { STORAGE } from '../config';

/** Keys with no item, to check they're kept without granting anything. */
const EXTRA_KEYS = ['cliocus_test_unknown_key'];

export default function Achievements() {
  const { owned, loadout, equip, catalog } = useCosmetics();
  const state = useCosmeticsState();
  const [log, setLog] = useState<string[]>([]);
  const keys = [...catalog.filter((i) => i.unlock).map((i) => i.unlock!), ...EXTRA_KEYS];
  const say = (line: string) => setLog((l) => [line, ...l].slice(0, 6));

  const fire = async (key: string) => {
    try {
      const r = await cosmetics.reportAchievement(key, { title: `Test: ${key}`, description: 'Fired from the preview app' });
      const name = 'item' in r ? r.item.name : '';
      const words = { granted: `granted ${name}`, already_owned: `nothing (already own ${name})`, tier_locked: `nothing (${name} needs a higher plan)`, no_item: 'nothing (no item for this key yet; achievement kept)' };
      say(`${key} → ${words[r.status]}`);
    } catch (e) {
      say(`${key} → error: ${(e as Error).message}`);
    }
  };

  const [source, setSource] = useState<keyof typeof STORAGE>('live');

  const reset = async () => {
    await cosmetics.close();
    await deleteDatabaseAsync(DB_NAME);
    await initCosmetics({ app: 'cliocus', storageBaseUrl: STORAGE[source] });
    setLog(['Local data wiped: first run again']);
  };

  // Restart the kit against the live or the test folder (keeps local data).
  const switchSource = async (next: keyof typeof STORAGE) => {
    setSource(next);
    await cosmetics.close();
    await initCosmetics({ app: 'cliocus', storageBaseUrl: STORAGE[next] });
    say(`Using the ${next} catalog`);
  };

  const syncNow = async () => {
    const r = await cosmetics.syncOnline();
    say(
      `Online: ${r.adoptedCatalog ? `adopted catalog v${r.adoptedCatalog}, ` : ''}${r.downloaded.length} downloaded, ${r.failed.length} failed${r.failed.length ? ' (offline?)' : ''}`,
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.top}>
        <Clio size={150} />
        <View style={styles.topText}>
          <Text style={styles.h}>{state.ready ? 'Kit ready' : 'Starting…'}</Text>
          <Text style={styles.small}>
            Own {owned.length} of {catalog.length} · {state.reveals.length} reveal(s) waiting
          </Text>
          <Pressable onPress={reset} style={[styles.btn, styles.btnGrey]}>
            <Text style={styles.btnText}>Wipe local data</Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.section}>
        Online · catalog v{state.catalog.catalog.catalog_version} · {source} folder
      </Text>
      <View style={styles.rowWrap}>
        {(Object.keys(STORAGE) as (keyof typeof STORAGE)[]).map((name) => (
          <Pressable key={name} onPress={() => switchSource(name)} style={[styles.btn, source !== name && styles.btnGrey]}>
            <Text style={styles.btnText}>{name === 'live' ? 'Live catalog' : 'Test catalog'}</Text>
          </Pressable>
        ))}
        <Pressable onPress={syncNow} style={styles.btn}>
          <Text style={styles.btnText}>Sync now</Text>
        </Pressable>
      </View>

      {log.map((line, i) => (
        <Text key={i} style={[styles.log, i === 0 && styles.logNew]}>
          {line}
        </Text>
      ))}

      <Text style={styles.section}>Reveals waiting ({state.reveals.length})</Text>
      {state.reveals.map((r) => (
        <View key={r.grantId} style={styles.row}>
          <Text style={styles.rowText}>
            {state.catalog.byId.get(r.cosmeticId)?.name ?? r.cosmeticId} · “{r.title}”
          </Text>
          <Pressable onPress={() => cosmetics.markRevealShown(r.grantId)} style={styles.btn}>
            <Text style={styles.btnText}>Mark shown</Text>
          </Pressable>
        </View>
      ))}

      <Text style={styles.section}>My items ({owned.length}) · tap to wear or take off</Text>
      {owned.map((item) => {
        const on = loadout[item.slot] === item.id;
        return (
          <Pressable key={item.id} onPress={() => equip(item.slot, on ? null : item.id)} style={[styles.row, on && styles.rowOn]}>
            <Text style={styles.rowText}>
              {on ? '✓ ' : ''}
              {item.name} <Text style={styles.small}>({item.slot})</Text>
            </Text>
          </Pressable>
        );
      })}

      <Text style={styles.section}>Achievement keys ({keys.length})</Text>
      {keys.map((key) => {
        const item = state.catalog.byUnlock.get(key);
        const has = item ? state.ownedIds.has(item.id) : false;
        return (
          <View key={key} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowText}>{key}</Text>
              <Text style={styles.small}>
                {item ? `${item.name}${has ? ' · owned' : ''}` : 'no item'}
              </Text>
            </View>
            <Pressable onPress={() => fire(key)} style={styles.btn}>
              <Text style={styles.btnText}>Fire</Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 6 },
  top: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  topText: { flex: 1, gap: 6 },
  h: { fontSize: 18, fontWeight: '700', color: '#222' },
  small: { fontSize: 12, color: '#777' },
  section: { marginTop: 14, fontWeight: '700', color: '#444' },
  log: { fontSize: 13, color: '#777' },
  logNew: { color: '#222', fontWeight: '600' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FFFDF8', borderRadius: 12, padding: 10 },
  rowOn: { backgroundColor: '#D7F0F0' },
  rowText: { flex: 1, color: '#222' },
  btn: { backgroundColor: '#F5821F', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12, alignSelf: 'flex-start' },
  btnGrey: { backgroundColor: '#999' },
  btnText: { color: '#fff', fontWeight: '700' },
});
