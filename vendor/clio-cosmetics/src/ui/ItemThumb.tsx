// A small picture of one item for the wardrobe: the art itself, a silhouette when
// locked, or a "?" while the art isn't on the phone yet.
import LottieView, { type AnimationObject } from 'lottie-react-native';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { getLottie, getSvg, useArtVersion } from '../assets/art';
import type { CatalogItem } from '../catalog/types';
import { display, usePalette } from '../theme';
import { silhouette } from './silhouette';

interface Props {
  item: CatalogItem;
  locked: boolean;
  size: number;
}

export const ItemThumb = memo(function ItemThumb({ item, locked, size }: Props) {
  useArtVersion();
  const p = usePalette();

  if (item.format === 'lottie') {
    const anim = getLottie(item.file);
    return (
      <View style={[styles.bg, { width: size, height: size, backgroundColor: p.locked }]}>
        {anim ? (
          <LottieView source={anim as AnimationObject} autoPlay={false} progress={0} resizeMode="cover" style={StyleSheet.absoluteFill} />
        ) : null}
        {locked ? <View style={[StyleSheet.absoluteFill, { backgroundColor: p.locked, opacity: 0.82 }]} /> : null}
        {!anim ? <Unknown size={size} color={p.muted} /> : null}
      </View>
    );
  }

  const xml = getSvg(item.file);
  if (!xml) return <Unknown size={size} color={p.muted} />;
  return (
    <View style={{ width: size, height: size, padding: size * 0.08 }}>
      <SvgXml xml={locked ? silhouette(xml, p.locked) : xml} width="100%" height="100%" onError={() => {}} />
    </View>
  );
});

function Unknown({ size, color }: { size: number; color: string }) {
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <Text style={[display, { fontSize: size * 0.4, color }]}>?</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { borderRadius: 14, overflow: 'hidden' },
  center: { alignItems: 'center', justifyContent: 'center' },
});
