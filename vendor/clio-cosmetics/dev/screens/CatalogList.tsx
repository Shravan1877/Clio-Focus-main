// Every item in the bundled catalog, grouped by slot. For checking the catalog loads.
import { SectionList, StyleSheet, Text, View } from 'react-native';
import { getBundledCatalog, SLOTS } from '../../src/catalog';

export default function CatalogList() {
  const { catalog, bySlot } = getBundledCatalog();
  const sections = SLOTS.map((slot) => ({ title: slot, data: bySlot.get(slot) ?? [] }));

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <Text style={styles.header}>
          {catalog.items.length} items · catalog v{catalog.catalog_version} · {catalog.updated}
        </Text>
      }
      renderSectionHeader={({ section }) => (
        <Text style={styles.section}>
          {section.title} ({section.data.length})
        </Text>
      )}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.meta}>
            {item.id} · {item.w && item.h ? `${item.w}×${item.h} at ${item.x}, ${item.y}` : 'art missing'}
            {item.unlock ? ` · ${item.unlock}` : ' · starter'}
          </Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: { padding: 16, fontSize: 14, color: '#555' },
  section: { paddingHorizontal: 16, paddingVertical: 8, backgroundColor: '#EDE6D6', fontWeight: '700', textTransform: 'capitalize' },
  row: { paddingHorizontal: 16, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#DDD' },
  name: { fontSize: 16, color: '#222' },
  meta: { fontSize: 12, color: '#777', marginTop: 2 },
});
