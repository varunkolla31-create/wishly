-- 011: optional unlock ritual.
--
-- Nullable and additive: existing wishes keep the standard letter, and a null
-- value simply means no ritual. Constrained to the four shipped rituals.

ALTER TABLE wishes ADD COLUMN IF NOT EXISTS unlock_ritual TEXT;

ALTER TABLE wishes DROP CONSTRAINT IF EXISTS wishes_unlock_ritual_check;
ALTER TABLE wishes ADD CONSTRAINT wishes_unlock_ritual_check
  CHECK (
    unlock_ritual IS NULL
    OR unlock_ritual IN ('wax-seal', 'blow-candles', 'light-diyas', 'scratch-foil')
  );
