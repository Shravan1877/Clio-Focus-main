// Import confirm (CLAUDE.md 14): title "replace everything?", body, primary "replace", quiet link "cancel".
// Laid out as the give-up sheet.
import { View } from 'react-native';
import { copy } from '../../copy';
import { Button } from '../Button';
import { QuietLink } from '../QuietLink';
import { Sheet } from '../Sheet';
import { T } from '../T';

export function ReplaceSheet({ visible, onClose, onConfirm, busy }: {
  visible: boolean; onClose: () => void; onConfirm: () => void; busy?: boolean;
}) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ gap: 6, marginTop: 4 }}>
        <T v="sheetTitle">{copy.settings.replaceTitle}</T>
        <T v="body" color="inkSoft">{copy.settings.replaceBody}</T>
      </View>
      <View style={{ marginTop: 8, gap: 16, alignItems: 'stretch' }}>
        <Button label={copy.settings.replace} onPress={onConfirm} disabled={busy} />
        <QuietLink label={copy.settings.cancel} onPress={onClose} />
      </View>
    </Sheet>
  );
}
