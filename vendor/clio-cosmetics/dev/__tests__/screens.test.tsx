// Phase 7: the wardrobe and the unlock reveal, running against the real kit.
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import { CosmeticsProvider, initCosmetics, Wardrobe } from 'clio-cosmetics';
import { addArt } from '../../src/assets/art';
import { cosmetics } from '../../src/runtime/phone';
import { BASE_SVG, LOTTIE_ART, SVG_ART } from '../generated/devArt';

addArt({ svg: SVG_ART, lottie: LOTTIE_ART, base: BASE_SVG });
const state = () => cosmetics.getState();
const fire = (key: string, title = `Title ${key}`) => act(() => cosmetics.reportAchievement(key, { title, description: `About ${key}` }));

beforeEach(async () => {
  await initCosmetics({ app: 'cliocus', storageBaseUrl: 'https://example.invalid/v1' });
});
afterEach(async () => {
  await act(() => cosmetics.close());
});

describe('Wardrobe', () => {
  test('a tab per slot; owned items first, locked items with their goal', async () => {
    await render(<Wardrobe onClose={() => {}} goals={{ cliocus_streak_7: { text: 'Focus 7 days in a row', current: 4, target: 7 } }} />);
    for (const tab of ['Headwear', 'Outfit', 'Prop', 'Pet', 'Background']) expect(screen.getByText(tab)).toBeTruthy();
    expect(screen.getByText('1/10')).toBeTruthy(); // headwear: the traffic cone is owned

    await act(() => fireEvent.press(screen.getByText('Outfit')));
    expect(screen.getByLabelText(/Cardboard Knight Armor, locked\. Focus 7 days in a row/)).toBeTruthy();
    expect(screen.getByText('4 of 7')).toBeTruthy();
    // No goal given: says where to earn it.
    expect(screen.getByLabelText(/Mildly Annoyed Monk Robe, locked\. Earn it in Cliocus/)).toBeTruthy();
    expect(screen.getByLabelText(/"FRIENDS \(FINE\)" Hoodie, locked\. Earn it in Clio chat/)).toBeTruthy();
  });

  test('tap to wear, tap again to take off; background always keeps one', async () => {
    await render(<Wardrobe onClose={() => {}} />);
    await act(() => fireEvent.press(screen.getByTestId('tile-headwear_traffic_cone')));
    expect(state().loadout.headwear).toBe('headwear_traffic_cone');
    await act(() => fireEvent.press(screen.getByTestId('tile-headwear_traffic_cone')));
    expect(state().loadout.headwear).toBeUndefined();

    await act(() => fireEvent.press(screen.getByText('Background')));
    await act(() => fireEvent.press(screen.getByTestId('tile-background_parking_lot_dusk')));
    expect(state().loadout.background).toBe('background_parking_lot_dusk');
    await act(() => fireEvent.press(screen.getByTestId('tile-background_parking_lot_dusk')));
    expect(state().loadout.background).toBe('background_parking_lot_dusk');
  });

  test('locked items can\'t be worn', async () => {
    await render(<Wardrobe onClose={() => {}} />);
    await act(() => fireEvent.press(screen.getByTestId('tile-headwear_ice_block')));
    expect(state().loadout.headwear).toBeUndefined();
  });

  test('done-when: every owned item can be equipped from the wardrobe', async () => {
    for (const item of state().catalog.catalog.items) if (item.unlock) await fire(item.unlock);
    for (const r of state().reveals) await act(() => cosmetics.markRevealShown(r.grantId));
    await render(<Wardrobe onClose={() => {}} />);
    const owned = state().owned;
    expect(owned).toHaveLength(46);
    for (const slot of ['Headwear', 'Outfit', 'Prop', 'Pet', 'Background']) {
      await act(() => fireEvent.press(screen.getByText(slot)));
      for (const item of owned.filter((i) => i.slot === slot.toLowerCase())) {
        await act(() => fireEvent.press(screen.getByTestId(`tile-${item.id}`)));
        expect(state().loadout[item.slot]).toBe(item.id);
      }
    }
  });

  test('the close button calls onClose', async () => {
    const onClose = jest.fn();
    await render(<Wardrobe onClose={onClose} />);
    await act(() => fireEvent.press(screen.getByLabelText('Close wardrobe')));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Unlock reveal', () => {
  const app = (
    <CosmeticsProvider>
      <Text>The app</Text>
    </CosmeticsProvider>
  );

  test('done-when: reveals play one at a time, in order, with Equip and Later', async () => {
    await render(app);
    expect(screen.queryByTestId('unlock-reveal')).toBeNull();

    await fire('cliocus_streak_7', 'A whole week');
    await fire('cliocus_first_daily_goal', 'You did the thing');
    expect(screen.getAllByTestId('unlock-reveal')).toHaveLength(1); // never stacked
    expect(screen.getByText('A whole week')).toBeTruthy();
    expect(screen.getByText('Cardboard Knight Armor')).toBeTruthy();

    await act(() => fireEvent.press(screen.getByTestId('reveal-later')));
    expect(state().loadout.outfit).toBeUndefined(); // Later doesn't equip
    expect(screen.getByText('You did the thing')).toBeTruthy();

    await act(() => fireEvent.press(screen.getByTestId('reveal-equip')));
    expect(state().loadout.prop).toBe('prop_participation_trophy');
    expect(screen.queryByTestId('unlock-reveal')).toBeNull();
    expect(state().reveals).toEqual([]);
  });

  test('a repeat achievement plays no second reveal', async () => {
    await render(app);
    await fire('cliocus_hours_1');
    await act(() => fireEvent.press(screen.getByTestId('reveal-later')));
    await fire('cliocus_hours_1');
    expect(screen.queryByTestId('unlock-reveal')).toBeNull();
  });
});
