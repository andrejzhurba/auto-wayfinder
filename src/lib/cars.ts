import { supabase } from "./supabase";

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

const MOCK_CARS: Car[] = [
  {
    id: "mock-nissan-1",
    title: "Nissan Rogue SV 2021",
    price: 18500,
    year: 2021,
    image: "https://images.unsplash.com/photo-1594502184342-2e12f877aa73?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1594502184342-2e12f877aa73?q=80&w=800",
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=800",
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=800"
    ],
    location: "USA - New Jersey",
    mileage: 42000,
    engine: "2.5L",
    vin: "5N1AT2MV8LC******",
    lot_number: "12345678",
    transmission: "Варіатор",
    drive: "FWD",
    fuel_type: "Бензин",
    primary_damage: "Rear End",
    secondary_damage: "Minor Dent/Scratches",
    keys: "Так",
    created_at: new Date().toISOString()
  },
  {
    id: "mock-nissan-2",
    title: "Nissan Altima SL 2022",
    price: 16900,
    year: 2022,
    image: "https://images.unsplash.com/photo-1632245889029-e406fbee3902?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1632245889029-e406fbee3902?q=80&w=800",
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=800"
    ],
    location: "USA - Texas",
    mileage: 28000,
    engine: "2.5L",
    vin: "1N4AL3AP4NC******",
    lot_number: "87654321",
    transmission: "Варіатор",
    drive: "FWD",
    fuel_type: "Бензин",
    primary_damage: "Side",
    secondary_damage: "None",
    keys: "Так",
    created_at: new Date().toISOString()
  },
  {
    id: "mock-bmw-1",
    title: "BMW X5 xDrive40i 2021",
    price: 32500,
    year: 2021,
    image: "https://images.unsplash.com/photo-1555353540-64580b51c258?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1555353540-64580b51c258?q=80&w=800",
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=800"
    ],
    location: "USA - Florida",
    mileage: 45000,
    engine: "3.0L",
    vin: "5UXCR6C00ML******",
    lot_number: "55667788",
    transmission: "Автомат",
    drive: "AWD",
    fuel_type: "Бензин",
    primary_damage: "Front End",
    secondary_damage: "Minor Dent/Scratches",
    keys: "Так",
    created_at: new Date().toISOString()
  }
];

export const getCars = async (limit: number = 20): Promise<Car[]> => {
  try {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) return MOCK_CARS.slice(0, limit);
    return data;
  } catch (error) {
    return MOCK_CARS.slice(0, limit);
  }
};

export const getCarById = async (id: string): Promise<Car | null> => {
  if (id.startsWith('mock-')) {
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
  // Clean up updates object - remove id and created_at to avoid Supabase errors
  const { id: _, created_at: __, ...cleanUpdates } = updates as any;

  if (id.startsWith('mock-')) {
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CARS[index] = { ...MOCK_CARS[index], ...cleanUpdates };
      console.log('Updated mock car:', MOCK_CARS[index]);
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

    if (error) {
      console.error('Supabase update error:', error);
      throw error;
    }
    return data;
  } catch (error) {
    console.error('Error updating car:', error);
    return null;
  }
};

export const deleteCar = async (id: string): Promise<boolean> => {
  if (id.startsWith('mock-')) {
    const index = MOCK_CARS.findIndex(c => c.id === id);
    if (index !== -1) {
      MOCK_CARS.splice(index, 1);
      return true;
    }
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
    console.error('Error deleting car:', error);
    return false;
  }
};

export const addCar = async (car: Omit<Car, 'id' | 'created_at'>): Promise<Car | null> => {
  try {
    const { data, error } = await supabase
      .from('cars')
      .insert([car])
      .select()
      .single();

    if (error) {
      console.error('Supabase add error:', error);
      throw error;
    }
    return data;
  } catch (error) {
    console.error('Error adding car:', error);
    // Add to mock for UI demonstration if supabase fails
    const newCar = { 
      ...car, 
      id: `mock-${Date.now()}`, 
      created_at: new Date().toISOString() 
    } as Car;
    MOCK_CARS.unshift(newCar);
    return newCar;
  }
};

export const uploadCarImage = async (file: File): Promise<string | null> => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `cars/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('car-images')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('car-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
};

export const searchCars = async (query: string): Promise<Car[]> => {
  const lowerQuery = query.toLowerCase();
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
