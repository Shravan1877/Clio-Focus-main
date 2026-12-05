// <CosmeticsProvider> wraps the app once. It loads the display font and hosts the
// unlock reveal, which plays over the app whenever a new grant is waiting.
import type { ReactNode } from 'react';
import { useBrandFonts } from '../theme';
import { UnlockReveal } from './UnlockReveal';

export function CosmeticsProvider({ children }: { children: ReactNode }) {
  useBrandFonts();
  return (
    <>
      {children}
      <UnlockReveal />
    </>
  );
}
