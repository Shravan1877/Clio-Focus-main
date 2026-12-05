// Draws Clio with every item at every playground size, the way the playground does,
// and checks nothing breaks and every item lands where the catalog says.
import { render } from '@testing-library/react-native';
import { parse } from 'react-native-svg';
import { Clio } from 'clio-cosmetics';
import { addArt } from '../../src/assets/art';
import { getBundledCatalog } from '../../src/catalog';
import { BASE_SVG, LOTTIE_ART, SVG_ART } from '../generated/devArt';

addArt({ svg: SVG_ART, lottie: LOTTIE_ART, base: BASE_SVG });
const { catalog } = getBundledCatalog();
const SIZES = [120, 220, 400];

let errors: unknown[][] = [];
beforeEach(() => {
  errors = [];
  jest.spyOn(console, 'error').mockImplementation((...args) => void errors.push(args));
});
afterEach(() => jest.restoreAllMocks());

test.each(Object.keys(SVG_ART))('%s is valid SVG the renderer can read', (file) => {
  expect(parse(SVG_ART[file])).not.toBeNull();
});

/** Every absolutely-positioned box with a set size (the layers), leaving out the motion container. */
function boxes(tree: unknown) {
  const out: { left: number; top: number; width: number; height: number }[] = [];
  const walk = (node: any) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    const style = Array.isArray(node.props?.style) ? Object.assign({}, ...node.props.style.flat()) : node.props?.style;
    if (style?.position === 'absolute' && typeof style.left === 'number' && typeof style.width === 'number') out.push(style);
    (node.children ?? []).forEach(walk);
  };
  walk(tree);
  return out;
}

const close = (a: number, b: number) => Math.abs(a - b) < 0.01;

for (const size of SIZES) {
  const k = size / 700;
  test.each(catalog.items.map((i) => [i.id, i] as const))(`size ${size}: %s`, async (_id, item) => {
    const loadout = { ...catalog.default_loadout, [item.slot]: item.id };
    const { toJSON, getAllByTestId } = await render(<Clio size={size} loadout={loadout} still />);
    expect(errors).toEqual([]);

    if (item.slot === 'background') {
      expect(getAllByTestId('lottie')).toHaveLength(1);
      return;
    }
    const placed = boxes(toJSON()).filter((b) => b.width !== size); // leave out the full-size background
    if (item.w == null || item.h == null) {
      // Art not made yet: only Clio's base is drawn.
      expect(placed).toHaveLength(1);
      return;
    }
    const found = placed.some(
      (b) => close(b.left, item.x * k) && close(b.top, item.y * k) && close(b.width, item.w! * k) && close(b.height, item.h! * k),
    );
    expect(found).toBe(true);
  });
}

test('a full outfit at once, all slots filled', async () => {
  await render(
    <Clio
      size={300}
      still
      loadout={{
        background: 'background_night_sky',
        pet: 'pet_banana_sidekick',
        outfit: 'outfit_ascended_form',
        headwear: 'headwear_cone_of_shame',
        prop: 'prop_orbiting_moons',
      }}
    />,
  );
  expect(errors).toEqual([]);
});

test('unknown ids and missing art draw nothing and never crash', async () => {
  const { toJSON } = await render(<Clio size={200} still loadout={{ headwear: 'headwear_from_the_future', outfit: 'outfit_tiny_tie' }} />);
  expect(boxes(toJSON())).toHaveLength(1); // only Clio's base
  expect(errors).toEqual([]);
});

describe('motion', () => {
  /** The idle container: the one node with a transformOrigin. Returns its subtree. */
  function idleContainer(tree: any): any {
    if (!tree || typeof tree !== 'object') return null;
    if (Array.isArray(tree)) return tree.map(idleContainer).find(Boolean) ?? null;
    const style = Array.isArray(tree.props?.style) ? Object.assign({}, ...tree.props.style.flat()) : tree.props?.style;
    if (style?.transformOrigin) return tree;
    return (tree.children ?? []).map(idleContainer).find(Boolean) ?? null;
  }
  const loadout = {
    background: 'background_seabed',
    pet: 'pet_pet_rock',
    headwear: 'headwear_ice_block',
    outfit: 'outfit_inside_out_hoodie',
  };

  test('Clio and worn items move together; background and pet stay outside', async () => {
    const { toJSON } = await render(<Clio size={350} loadout={loadout} />);
    const k = 0.5;
    const pet = getBundledCatalog().byId.get('pet_pet_rock')!;
    const hat = getBundledCatalog().byId.get('headwear_ice_block')!;
    const inside = boxes(idleContainer(toJSON()));
    const all = boxes(toJSON());
    const isAt = (it: typeof pet) => (b: { left: number; top: number }) => close(b.left, it.x * k) && close(b.top, it.y * k);
    expect(all.some(isAt(pet))).toBe(true);
    expect(inside.some(isAt(pet))).toBe(false); // pet outside
    expect(inside.some(isAt(hat))).toBe(true); // headwear inside
    expect(inside.length).toBe(3); // base, outfit, headwear
    expect(errors).toEqual([]);
  });

  test('code_loop items carry their own motion; still items do not', async () => {
    const { toJSON } = await render(<Clio size={350} loadout={loadout} />);
    const withTransform = boxes(toJSON()).filter((b: any) => Array.isArray(b.transform));
    // pet_pet_rock (shift) and headwear_ice_block (wobble) move; base and hoodie don't.
    expect(withTransform).toHaveLength(2);
  });

  test('still turns the background off and keeps everything at rest', async () => {
    const moving = await render(<Clio size={200} loadout={loadout} />);
    expect(moving.getByTestId('lottie').props.autoPlay).toBe(true);
    const still = await render(<Clio size={200} loadout={loadout} still />);
    expect(still.getByTestId('lottie').props.autoPlay).toBe(false);
  });
});

test('without a loadout prop, Clio wears the saved look (Sea Bed before the kit starts)', async () => {
  const { getAllByTestId, toJSON } = await render(<Clio size={200} still />);
  expect(getAllByTestId('lottie')).toHaveLength(1);
  expect(boxes(toJSON()).filter((b) => b.width !== 200)).toHaveLength(1); // only Clio's base
  expect(errors).toEqual([]);
});
