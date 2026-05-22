import { useState, useEffect } from "react";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { getCars, Car, formatCarPrice } from "@/lib/cars";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Gauge, MapPin, Search, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";

const Catalog = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchCars = async () => {
      const data = await getCars(100);
      setCars(data);
      setLoading(false);
    };
    fetchCars();
  }, []);

  const filteredCars = cars.filter(car => 
    car.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    car.location?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-20">
        <div className="container">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-black mb-3 text-gradient">Каталог автомобілів</h1>
              <p className="text-muted-foreground">Всі доступні пропозиції з аукціонів США та Європи</p>
            </div>
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Пошук авто..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
              <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
              <p>Завантаження каталогу...</p>
            </div>
          ) : filteredCars.length === 0 ? (
            <div className="text-center py-20 bg-secondary/20 rounded-2xl border border-dashed border-border">
              <p className="text-muted-foreground">Автомобілів за вашим запитом не знайдено</p>
              <Button variant="link" onClick={() => setSearchTerm("")}>Очистити пошук</Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCars.map((car) => (
                <Card key={car.id} className="overflow-hidden border-border hover:border-primary/50 transition-all duration-300 group hover:shadow-xl hover:shadow-primary/5">
                  <div className="aspect-[16/10] relative overflow-hidden">
                    <img 
                      src={car.image ? `${car.image}${car.image.includes('unsplash') ? '&auto=format&fit=crop&w=600&q=80' : ''}` : "https://images.unsplash.com/photo-1555353540-64580b51c258?q=80&w=600&auto=format&fit=crop"} 
                      alt={car.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110 opacity-0"
                      onLoad={(e) => e.currentTarget.classList.remove('opacity-0')}
                    />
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
                        <span>{car.mileage ? `${car.mileage.toLocaleString()} км` : "—"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span className="truncate">{car.location || "USA"}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-border">
                      <div className="flex flex-col">
                        <span className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Ціна</span>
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
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Catalog;
