// settings page stub (PHASES 3.4): Screen + BackHeader. The real page comes in a later phase.
import { copy } from '../src/copy';
import { BackHeader } from '../src/ui/BackHeader';
import { Screen } from '../src/ui/Screen';

export default function Settings() {
  return (
    <Screen>
      <BackHeader title={copy.settings.title} />
    </Screen>
  );
}
