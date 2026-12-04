// Temporary (Phase 2A): Clio check. Tap "next" to cycle the six moods (120 ms crossfade, ambient hover).
// Replaced in Phase 2.
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { ClioStage } from '../src/clio/ClioStage';
import { MOODS } from '../src/clio/registry';
import { copy } from '../src/copy';
import { clioSize, pad, space, type, TypeVariant } from '../src/theme';
import { Button } from '../src/ui/Button';
import { Screen } from '../src/ui/Screen';
import { T } from '../src/ui/T';

const variants = Object.keys(type) as TypeVariant[];

export default function Index() {
  const [i, setI] = useState(0);
  const mood = MOODS[i % MOODS.length];
  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: pad.screen, gap: space[12], paddingBottom: pad.ctaBottom }}>
        <View style={{ alignItems: 'center', paddingVertical: space[24] }}>
          <ClioStage mood={mood} width={clioSize.timer} tier="ambient" intro />
        </View>
        <Button label={copy.common.next} onPress={() => setI((n) => n + 1)} />
        {variants.map((v) => (
          <T key={v} v={v}>
            {copy.hello.title}
          </T>
        ))}
      </ScrollView>
    </Screen>
  );
}
