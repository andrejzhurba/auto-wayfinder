import { supabase } from "./supabase";
import INITIAL_CARS from "../data/cars.json.ts";

export interface Car {
  id: string;
  title: string;
  price: number;
  image: string;
  images?: string[];
  description?: string;
  year?: number;
  make?: string;
  model?: string;
  engine?: string;
  mileage?: number;
  location?: string;
  vin?: string;
  lot_number?: string;
  transmission?: string;
  drive?: string;
  fuel_type?: string;
  primary_damage?: string;
  secondary_damage?: string;
  keys?: string;
  status?: "available" | "in_stock" | "in_transit";
  created_at: string;
}

// Internal state for mock cars with localStorage persistence
const STORAGE_KEY = 'autonex_mock_cars';

// Helper to get mock cars from storage or use initial
const getStoredMockCars = (): Car[] => {
  if (typeof window === 'undefined') return INITIAL_CARS;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      // Merge stored cars with initial cars from JSON file
      const initialMap = new Map(INITIAL_CARS.map(c => [c.id, c]));
      const storedMap = new Map(parsed.map((c: Car) => [c.id, c]));
      
      const merged = Array.from(new Set([...INITIAL_CARS.map(c => c.id), ...parsed.map((c: Car) => c.id)]))
        .map(id => storedMap.get(id) || initialMap.get(id))
        .filter((c): c is Car => !!c);
        
      return merged;
    } catch (e) {
      return INITIAL_CARS;
    }
  }
  return INITIAL_CARS;
};

// Helper to save mock cars to storage and project file
const saveStoredMockCars = async (cars: Car[]) => {
  if (typeof window !== 'undefined') {
    // 1. Save to localStorage for immediate UI persistence
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cars));
    
    // 2. Save permanently to src/data/cars.json.ts via our custom Vite API
    try {
      const response = await fetch('/api/save-cars', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(cars),
      });
      
      if (response.ok) {
        console.log("Changes saved permanently to src/data/cars.json.ts");
      } else {
        console.warn("Failed to save permanently to project file, but saved to browser.");
      }
    } catch (error) {
      console.error("Error calling save-cars API:", error);
    }
  }
};

let MOCK_CARS: Car[] = getStoredMockCars();

// Check if we should use local-only mode (if Supabase is unreachable or we're in a dev environment)
const IS_LOCAL_MODE = true; // Force local mode since user wants to save to project files

export const getCars = async (limit: number = 20): Promise<Car[]> => {
  if (IS_LOCAL_MODE) {
    return [...MOCK_CARS]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit);
  }
  
  try {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) {
      return [...MOCK_CARS]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, limit);
    }
    return data;
  } catch (error) {
    return [...MOCK_CARS]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, limit);
  }
};

export const getCarById = async (id: string): Promise<Car | null> => {
  if (IS_LOCAL_MODE || id.startsWith('mock-') || id.startsWith('local-') || id.startsWith('subaru-')) {
    return MOCK_CARS.find(c => c.id === id) || null;
  }
  try {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    return MOCK_CARS.find(c => c.id === id) || null;
  }
};

export const updateCar = async (id: string, updates: Partial<Car>): Promise<Car | null> => {
  const { id: _, created_at: __, ...cleanUpdates } = updates as any;

  if (IS_LOCAL_MODE || id.startsWith('mock-') || id.startsWith('local-') || id.startsWith('subaru-')) {
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CARS[index] = { ...MOCK_CARS[index], ...cleanUpdates };
      saveStoredMockCars(MOCK_CARS);
      return MOCK_CARS[index];
    }
    return null;
  }
  
  try {
    const { data, error } = await supabase
      .from('cars')
      .update(cleanUpdates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    // Fallback to local if remote fails
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CARS[index] = { ...MOCK_CARS[index], ...cleanUpdates };
      saveStoredMockCars(MOCK_CARS);
      return MOCK_CARS[index];
    }
    return null;
  }
};

export const deleteCar = async (id: string): Promise<boolean> => {
  if (IS_LOCAL_MODE || id.startsWith('mock-') || id.startsWith('local-') || id.startsWith('subaru-') || id.startsWith('local-new-')) {
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CARS.splice(index, 1);
      saveStoredMockCars([...MOCK_CARS]); // Pass a new array reference to ensure persistence logic triggers
      return true;
    }
    // If not found in MOCK_CARS but we are in local mode, it might be in INITIAL_CARS
    // The getStoredMockCars already merges them, so if it's not in MOCK_CARS, it doesn't exist
    return false;
  }
  
  try {
    const { error } = await supabase
      .from('cars')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return true;
  } catch (error) {
    // Fallback to local if remote fails
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CARS.splice(index, 1);
      saveStoredMockCars([...MOCK_CARS]);
      return true;
    }
    return false;
  }
};

export const addCar = async (car: Omit<Car, 'id' | 'created_at'>): Promise<Car | null> => {
  if (IS_LOCAL_MODE) {
    const newCar = { 
      ...car, 
      id: `local-${Date.now()}`, 
      created_at: new Date().toISOString() 
    } as Car;
    MOCK_CARS.unshift(newCar);
    saveStoredMockCars(MOCK_CARS);
    return newCar;
  }

  try {
    const { data, error } = await supabase
      .from('cars')
      .insert([car])
      .select()
      .single();

    if (error) throw error;
    return data;
  } catch (error) {
    const newCar = { 
      ...car, 
      id: `local-${Date.now()}`, 
      created_at: new Date().toISOString() 
    } as Car;
    MOCK_CARS.unshift(newCar);
    saveStoredMockCars(MOCK_CARS);
    return newCar;
  }
};

// Helper to optimize image (resize to 1200px max and convert to WebP)
export const optimizeImage = async (fileOrUrl: File | string): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    // Allow cross-origin for migration fetches if needed
    img.crossOrigin = "anonymous";
    
    if (typeof fileOrUrl === 'string') {
      img.src = fileOrUrl;
    } else {
      img.src = URL.createObjectURL(fileOrUrl);
    }

    img.onload = () => {
      if (typeof fileOrUrl !== 'string') {
        URL.revokeObjectURL(img.src);
      }
      
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      // Resize logic: max 1200px on the longest side
      const MAX_SIZE = 1200;
      if (width > height) {
        if (width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        }
      } else {
        if (height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Failed to get canvas context'));
      
      ctx.drawImage(img, 0, 0, width, height);
      
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas toBlob failed'));
        },
        'image/webp',
        0.8 // Quality 80%
      );
    };
    img.onerror = () => reject(new Error('Failed to load image for optimization'));
  });
};

export const uploadCarImage = async (file: File): Promise<string | null> => {
  // 0. Optimize image first (WebP, 1200px max)
  let optimizedBlob: Blob;
  try {
    optimizedBlob = await optimizeImage(file);
    console.log(`Image optimized: ${(file.size / 1024).toFixed(1)}KB -> ${(optimizedBlob.size / 1024).toFixed(1)}KB`);
  } catch (e) {
    console.warn("Image optimization failed, using original file", e);
    optimizedBlob = file;
  }

  // 1. First, try saving locally to project folder if in development
  try {
    // Change extension to .webp in filename
    const originalName = file.name.replace(/\.[^/.]+$/, "");
    const fileName = `${Date.now()}-${originalName.replace(/\s+/g, '-')}.webp`;
    
    const response = await fetch('/api/save-local-image', {
      method: 'POST',
      body: optimizedBlob,
      headers: {
        'x-filename': fileName
      }
    });

    if (response.ok) {
      const data = await response.json();
      console.log('Image saved locally as WebP:', data.url);
      return data.url;
    }
  } catch (error) {
    console.log('Local save not available or failed, trying Supabase or fallback...');
  }

  // Second, try Supabase (original behavior)
  try {
    const fileExt = "webp";
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `cars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('car-images')
      .upload(filePath, optimizedBlob, {
        contentType: 'image/webp'
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('car-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading to Supabase, using Base64 fallback:', error);
    
    // Final Fallback: Base64
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(optimizedBlob);
    });
  }
};

export const searchCars = async (query: string): Promise<Car[]> => {
  const lowerQuery = query.toLowerCase();
  const keywords = lowerQuery.split(/\s+/).filter(k => k.length > 0);
  
  if (IS_LOCAL_MODE) {
    if (keywords.length === 0) return [];
    
    return MOCK_CARS.filter(c => {
      const title = c.title.toLowerCase();
      const vin = c.vin?.toLowerCase() || "";
      const loc = c.location?.toLowerCase() || "";
      
      // Check if ALL keywords are present in either title, vin, or location
      return keywords.every(kw => 
        title.includes(kw) || vin.includes(kw) || loc.includes(kw)
      );
    });
  }

  try {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .ilike('title', `%${query}%`)
      .order('created_at', { ascending: false })
      .limit(10);

    if (error || !data || data.length === 0) {
      return MOCK_CARS.filter(c => c.title.toLowerCase().includes(lowerQuery));
    }
    return data;
  } catch (error) {
    return MOCK_CARS.filter(c => c.title.toLowerCase().includes(lowerQuery));
  }
};

export const filterCarsByPrice = async (
  minPrice: number,
  maxPrice: number
): Promise<Car[]> => {
  if (IS_LOCAL_MODE) {
    return MOCK_CARS.filter(c => c.price >= minPrice && c.price <= maxPrice);
  }

  try {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .gte('price', minPrice)
      .lte('price', maxPrice)
      .order('price', { ascending: true })
      .limit(20);

    if (error || !data || data.length === 0) {
      return MOCK_CARS.filter(c => c.price >= minPrice && c.price <= maxPrice);
    }
    return data;
  } catch (error) {
    return MOCK_CARS.filter(c => c.price >= minPrice && c.price <= maxPrice);
  }
};

export const getFeaturedCars = async (limit: number = 5): Promise<Car[]> => {
  return getCars(limit);
};

export const formatCarPrice = (price: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};
