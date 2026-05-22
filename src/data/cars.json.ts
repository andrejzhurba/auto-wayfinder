import { Car } from '../lib/cars';

const INITIAL_CARS: Car[] = [
  {
    id: "local-nissan-1",
    title: "Nissan Rogue SV 2021",
    price: 18500,
    year: 2021,
    image: "https://images.unsplash.com/photo-1594502184342-2e12f877aa73?q=80&w=800",
    images: [
      "https://images.unsplash.com/photo-1594502184342-2e12f877aa73?q=80&w=800",
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=800"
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
    created_at: "2024-05-22T11:00:00Z"
  }
];

export default INITIAL_CARS;
