// Where the preview app gets the live catalog and art. Public URLs only: no keys here.
const BUCKET = 'https://lxaxazeobyszbrsfssrl.supabase.co/storage/v1/object/public/cosmetics';

export const STORAGE = {
  /** What real apps use. */
  live: `${BUCKET}/v1`,
  /** Same catalog plus an online-only test item (`npm run upload-assets -- --test`). */
  test: `${BUCKET}/test`,
};
