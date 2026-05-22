-- Create cars table if not exists
CREATE TABLE IF NOT EXISTS public.cars (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  price DECIMAL(15,2) NOT NULL,
  image TEXT,
  images TEXT[], -- Array of strings for multiple images
  description TEXT,
  year INTEGER,
  make TEXT,
  model TEXT,
  engine TEXT,
  mileage INTEGER,
  location TEXT,
  vin TEXT,
  lot_number TEXT,
  transmission TEXT,
  drive TEXT,
  fuel_type TEXT,
  primary_damage TEXT,
  secondary_damage TEXT,
  keys TEXT,
  status TEXT DEFAULT 'available',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ... existing code ...

-- Enable Row Level Security
ALTER TABLE public.cars ENABLE ROW LEVEL SECURITY;

-- Policies for cars
CREATE POLICY "Allow public read access" ON public.cars
  FOR SELECT USING (true);

CREATE POLICY "Allow authenticated service access" ON public.cars
  FOR ALL USING (true);

-- STORAGE SETUP
-- Create a bucket for car images if it doesn't exist
INSERT INTO storage.buckets (id, name, public) 
VALUES ('car-images', 'car-images', true)
ON CONFLICT (id) DO NOTHING;

-- Policy to allow anyone to view images
CREATE POLICY "Public Access" ON storage.objects 
  FOR SELECT USING (bucket_id = 'car-images');

-- Policy to allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload images" ON storage.objects 
  FOR INSERT WITH CHECK (bucket_id = 'car-images');

-- If the table already exists, add missing columns
-- ... rest of existing DO block ...

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='vin') THEN
    ALTER TABLE public.cars ADD COLUMN vin TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='lot_number') THEN
    ALTER TABLE public.cars ADD COLUMN lot_number TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='transmission') THEN
    ALTER TABLE public.cars ADD COLUMN transmission TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='drive') THEN
    ALTER TABLE public.cars ADD COLUMN drive TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='fuel_type') THEN
    ALTER TABLE public.cars ADD COLUMN fuel_type TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='primary_damage') THEN
    ALTER TABLE public.cars ADD COLUMN primary_damage TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='secondary_damage') THEN
    ALTER TABLE public.cars ADD COLUMN secondary_damage TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='cars' AND column_name='keys') THEN
    ALTER TABLE public.cars ADD COLUMN keys TEXT;
  END IF;
END $$;
