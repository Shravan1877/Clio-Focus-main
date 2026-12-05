// <Clio size loadout still /> — Clio wearing a set of items (CLAUDE.md section 5).
// The code never decides where an item goes: x, y, w, h come from the catalog and are
// only scaled by k = size / 700.

import LottieView, { type AnimationObject } from 'lottie-react-native';
import { Component, memo, useEffect, useRef, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Svg, { Path, SvgXml } from 'react-native-svg';
import { getBaseSvg, getLottie, getSvg, useArtVersion } from '../assets/art';
import type { CatalogItem, Loadout } from '../catalog/types';
import { BASE_BOX, buildLayers, equippedItems, type Layer } from './layers';
import { useCosmeticsState } from '../runtime/phone';
import { IdleMotion, PresetMotion, useMotionActive } from './motion';

export interface ClioProps {
  /** Width and height on screen. */
  size: number;
  /** What to wear, e.g. for a preview. Defaults to the user's equipped look. */
  loadout?: Loadout;
  /** Turns all motion off (profile cards, screenshots, screens that aren't visible). */
  still?: boolean;
}

/** Clio's idle squash is anchored at the bottom centre of her base. */
const IDLE_ORIGIN = { x: BASE_BOX.x + BASE_BOX.w / 2, y: BASE_BOX.y + BASE_BOX.h };

/** Background and pet stay still while Clio bobs (CLAUDE.md 5.5). */
const staysOutside = (l: Layer) => l.kind === 'background' || (l.kind === 'art' && l.item.slot === 'pet');

export function Clio({ size, loadout, still }: ClioProps) {
  useArtVersion(); // redraw when downloaded art arrives
  const active = useMotionActive(still);
  const state = useCosmeticsState();
  const { catalog, byId } = state.catalog;
  const k = size / catalog.canvas.width;
  const layers = buildLayers(catalog, equippedItems(loadout ?? state.loadout, byId));

  // Layers below Clio that don't move with her (background, pet), then everything that does.
  let split = layers.findIndex((l) => !staysOutside(l));
  if (split < 0) split = layers.length;
  const draw = (layer: Layer) => (
    <LayerBoundary key={layer.key}>
      <LayerView layer={layer} k={k} size={size} active={active} />
    </LayerBoundary>
  );

  return (
    <View style={{ width: size, height: size, overflow: 'hidden' }} pointerEvents="none">
      {layers.slice(0, split).map(draw)}
      <IdleMotion active={active} k={k} origin={IDLE_ORIGIN} style={StyleSheet.absoluteFill}>
        {layers.slice(split).map(draw)}
      </IdleMotion>
    </View>
  );
}

function LayerView({ layer, k, size, active }: { layer: Layer; k: number; size: number; active: boolean }) {
  if (layer.kind === 'background') return <Background item={layer.item} size={size} active={active} />;
  const box: ViewStyle = {
    position: 'absolute',
    left: layer.x * k,
    top: layer.y * k,
    width: layer.w * k,
    height: layer.h * k,
  };
  if (layer.kind === 'base') return <BaseArt style={box} />;

  const rotation = layer.part === 'front' ? layer.item.rotation ?? 0 : 0;
  const art = <SvgArt file={layer.file} rotation={rotation} />;
  if (layer.item.motion === 'code_loop') {
    return (
      <PresetMotion active={active} k={k} style={box} preset={layer.item.motion_preset ?? 'bob'}>
        {art}
      </PresetMotion>
    );
  }
  return <View style={box}>{art}</View>;
}

const SvgArt = memo(function SvgArt({ file, rotation }: { file: string; rotation: number }) {
  const xml = getSvg(file);
  if (!xml) return null; // not downloaded yet: draw nothing
  return (
    <View style={[styles.fill, rotation ? { transform: [{ rotate: `${rotation}deg` }] } : null]}>
      <SvgXml xml={xml} width="100%" height="100%" onError={() => {}} />
    </View>
  );
});

function Background({ item, size, active }: { item: CatalogItem; size: number; active: boolean }) {
  const ref = useRef<LottieView>(null);
  useEffect(() => {
    if (active) ref.current?.resume();
    else ref.current?.pause();
  }, [active]);
  const json = getLottie(item.file);
  if (!json) return null;
  return (
    <LottieView
      ref={ref}
      source={json as AnimationObject}
      autoPlay={active}
      loop
      resizeMode="cover"
      style={[StyleSheet.absoluteFill, { width: size, height: size }]}
    />
  );
}

function BaseArt({ style }: { style: ViewStyle }) {
  const xml = getBaseSvg();
  return (
    <View style={style}>
      {xml ? <SvgXml xml={xml} width="100%" height="100%" onError={() => {}} /> : <PlaceholderBase />}
    </View>
  );
}

// TODO(sravan): placeholder until art/base/clio_base.svg exists. An orange two-lobed blob
// filling Clio's 350 × 328 box, only so items can be lined up against something.
function PlaceholderBase() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 350 328">
      <Path
        d="M60 120 C60 40 140 10 175 60 C210 10 290 40 290 120 C340 160 345 300 260 320 C200 332 150 332 90 320 C5 300 10 160 60 120 Z"
        fill="#F5821F"
        opacity={0.85}
      />
    </Svg>
  );
}

/** A broken layer draws nothing instead of taking the screen down. */
class LayerBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
