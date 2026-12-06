// T1's timer sheet (not in the mockup; Sravan, 6 Dec 2026). Built like the options sheet (SelectRow's pull-down):
// sheetTitle "timer", then P1's four timer rows on the sheet (2 line dividers). A row opens its own options sheet.
import { View } from 'react-native';
import { copy } from '../../copy';
import { Sheet } from '../Sheet';
import { T } from '../T';
import { TimerRows } from '../TimerRows';

export function TimerSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  return (
    <Sheet visible={visible} onClose={onClose}>
      <View style={{ gap: 6, marginTop: 4 }}>
        <T v="sheetTitle">{copy.timer.sheetTitle}</T>
        <View>
          <TimerRows />
        </View>
      </View>
    </Sheet>
  );
}
