
-- Normalize category values to the 7 official categories
UPDATE public.places SET category = 'cultural' WHERE category IN ('cultura', 'turistico');
UPDATE public.places SET category = 'entretenimiento' WHERE category = 'noche';
UPDATE public.places SET category = 'desayuno' WHERE category = 'cafe';
UPDATE public.places SET category = 'comida' WHERE category = 'naturaleza';
UPDATE public.places SET category = 'comida' WHERE category = 'otro';
UPDATE public.places SET category = 'comida' WHERE category NOT IN (
  'desayuno','comida','cena','hospedaje','cultural','entretenimiento','transporte'
);

-- Add budget and safety columns
ALTER TABLE public.places
  ADD COLUMN IF NOT EXISTS budget text NOT NULL DEFAULT 'bajo',
  ADD COLUMN IF NOT EXISTS safety text[] NOT NULL DEFAULT '{}'::text[];

-- Add CHECK constraints
ALTER TABLE public.places
  DROP CONSTRAINT IF EXISTS places_category_check,
  ADD CONSTRAINT places_category_check
    CHECK (category IN ('desayuno','comida','cena','hospedaje','cultural','entretenimiento','transporte'));

ALTER TABLE public.places
  DROP CONSTRAINT IF EXISTS places_budget_check,
  ADD CONSTRAINT places_budget_check
    CHECK (budget IN ('bajo','alto'));

ALTER TABLE public.places
  DROP CONSTRAINT IF EXISTS places_safety_check,
  ADD CONSTRAINT places_safety_check
    CHECK (safety <@ ARRAY['segura','variacion_precios','baja_afluencia']::text[]);
