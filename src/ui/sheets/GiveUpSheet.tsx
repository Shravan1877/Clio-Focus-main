// Give-up confirm (DESIGN §18): title, body, primary "keep going" (closes), quiet "give up".
import { View } from 'react-native';
import { copy } from '../../copy';
import { Button } from '../Button';
import { QuietLink } from '../QuietLink';
import { Sheet } from '../Sheet';
import { T } from '../T';

export function GiveUpSheet({ visible, onClose, onConfirm }: { visible: boolean; onClose: () => void; onConfirm: () => void }) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ gap: 6, marginTop: 4 }}>
        <T v="sheetTitle">{copy.giveUp.title}</T>
        <T v="body" color="inkSoft">{copy.giveUp.body}</T>
      </View>
      <View style={{ marginTop: 8, gap: 16, alignItems: 'stretch' }}>
        <Button label={copy.giveUp.keep} onPress={onClose} />
        <QuietLink label={copy.giveUp.confirm} onPress={onConfirm} />
      </View>
    </Sheet>
  );
}
