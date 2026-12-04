// Temporary (Phase 0): font, Clio and button check. Replaced in Phase 2.
import { ScrollView, View } from 'react-native';
import { ClioAnim } from '../src/clio/ClioAnim';
import { copy } from '../src/copy';
import { pad, space, type, TypeVariant } from '../src/theme';
import { Button } from '../src/ui/Button';
import { Screen } from '../src/ui/Screen';
import { T } from '../src/ui/T';

const variants = Object.keys(type) as TypeVariant[];

export default function Index() {
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: pad.screen, gap: space.l, paddingBottom: pad.ctaBottom }}>
        <View style={{ alignItems: 'center' }}>
          <ClioAnim mood="neutral" width={170} />
        </View>
        {variants.map((v) => (
          <T key={v} v={v}>
            {copy.hello.title}
          </T>
        ))}
        <Button kind="primary" label={copy.timer.start} onPress={() => {}} />
      </ScrollView>
    </Screen>
  );
}
