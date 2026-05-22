import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getFeaturedCars, Car, formatCarPrice } from "@/lib/cars";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Calendar, Gauge, MapPin, ArrowRight } from "lucide-react";

const FeaturedCars = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCars = async () => {
      const data = await getFeaturedCars(9);
      if (data && data.length > 0) {
        setCars(data);
      } else {
        // Fallback mock data if DB is empty
        setCars([
          {
            id: "mock-1",
            title: "BMW X5 xDrive40i",
            price: 32500,
            year: 2021,
            mileage: 45000,
            location: "USA - New York",
            image: "https://images.unsplash.com/photo-1555353540-64580b51c258?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-2",
            title: "Toyota Camry SE",
            price: 21500,
            year: 2022,
            mileage: 15600,
            location: "USA - Georgia",
            image: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-3",
            title: "Ford Mustang GT",
            price: 28900,
            year: 2020,
            mileage: 34000,
            location: "USA - California",
            image: "https://images.unsplash.com/photo-1584345604482-81358320964d?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-4",
            title: "Tesla Model 3 LR",
            price: 31000,
            year: 2021,
            mileage: 22000,
            location: "USA - Nevada",
            image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-5",
            title: "Audi Q7 Premium",
            price: 38500,
            year: 2022,
            mileage: 32000,
            location: "USA - Florida",
            image: "https://images.unsplash.com/photo-1517524008436-bbdb53c573c0?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-6",
            title: "Mercedes GLE 350",
            price: 35200,
            year: 2021,
            mileage: 51000,
            location: "USA - California",
            image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-7",
            title: "Lexus RX 350",
            price: 39900,
            year: 2022,
            mileage: 18000,
            location: "USA - Texas",
            image: "https://images.unsplash.com/photo-1590333746438-d81ff137a5c3?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-8",
            title: "Subaru Outback",
            price: 27800,
            year: 2023,
            mileage: 12000,
            location: "USA - Oregon",
            image: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-9",
            title: "Porsche Cayenne",
            price: 45000,
            year: 2020,
            mileage: 39000,
            location: "USA - Ohio",
            image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=800",
            created_at: new Date().toISOString()
          }
        ]);
      }
      setLoading(false);
    };
    fetchCars();
  }, []);

  if (loading) return null;
  if (cars.length === 0) return null;

  return (
    <section id="featured-cars" className="py-20 bg-secondary/30">
      <div className="container">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-black mb-3 text-gradient">Актуальні пропозиції</h2>
            <p className="text-muted-foreground">Добірка автомобілів, готових до замовлення прямо зараз</p>
          </div>
          <Button variant="ghost" asChild className="hidden md:flex">
            <Link to="/catalog">Показати всі <ArrowRight className="ml-2 w-4 h-4" /></Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <Card key={car.id} className="overflow-hidden border-border hover:border-primary/50 transition-all duration-300 group hover:shadow-xl hover:shadow-primary/5">
              <div className="aspect-[16/10] relative overflow-hidden">
                <img 
                  src={car.image ? `${car.image}${car.image.includes('unsplash') ? '&auto=format&fit=crop&w=600&q=80' : ''}` : "https://images.unsplash.com/photo-1555353540-64580b51c258?q=80&w=600&auto=format&fit=crop"} 
                  alt={car.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 opacity-0"
                  onLoad={(e) => e.currentTarget.classList.remove('opacity-0')}
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-primary px-3 py-1 rounded-full text-xs font-bold text-white shadow-lg">
                    HOT
                  </span>
                </div>
              </div>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-3 truncate">{car.title}</h3>
                <div className="grid grid-cols-2 gap-y-3 mb-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>{car.year || 2021}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-primary" />
                    <span>{car.mileage ? `${car.mileage.toLocaleString()} км` : "65к км"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-primary" />
                    <span className="truncate">{car.location || "USA - New York"}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-border">
                  <div className="flex flex-col">
                    <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Під ключ</span>
                    <span className="text-xl font-black text-primary">{formatCarPrice(car.price)}</span>
                  </div>
                  <Button size="sm" asChild>
                    <Link to={`/car/${car.id}`}>Детальніше</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-10 flex justify-center md:hidden">
          <Button variant="outline" className="w-full" asChild>
            <Link to="/catalog">Показати всі пропозиції</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCars;
