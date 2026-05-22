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
      const data = await getFeaturedCars(6);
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
            title: "Honda CR-V EX-L",
            price: 24500,
            year: 2023,
            mileage: 8500,
            location: "USA - Illinois",
            image: "https://images.unsplash.com/photo-1606148633849-19bb1e1fabf4?q=80&w=800",
            created_at: new Date().toISOString()
          },
          {
            id: "mock-6",
            title: "Jeep Wrangler",
            price: 35000,
            year: 2021,
            mileage: 41000,
            location: "USA - Colorado",
            image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=800",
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
            <Link to="/calculator">Показати всі <ArrowRight className="ml-2 w-4 h-4" /></Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <Card key={car.id} className="overflow-hidden border-border hover:border-primary/50 transition-all duration-300 group hover:shadow-xl hover:shadow-primary/5">
              <div className="aspect-[16/10] relative overflow-hidden">
                <img 
                  src={car.image || "https://images.unsplash.com/photo-1555353540-64580b51c258?q=80&w=600&auto=format&fit=crop"} 
                  alt={car.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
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
            <Link to="/calculator">Показати всі пропозиції</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCars;
