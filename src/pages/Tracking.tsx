import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Search,
  Ship,
  Truck,
  FileCheck,
  MapPin,
  CheckCircle2,
  Clock,
  Anchor,
  Package,
  CircleDot,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

// Leaflet imports
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix for default marker icons in Leaflet + Vite
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons HTML
const shipSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M2 21c.6.5 1.2 1 2.5 1 1.4 0 2.1-1.5 3.5-1.5 1.4 0 2.1 1.5 3.5 1.5 1.4 0 2.1-1.5 3.5-1.5 1.4 0 2.1 1.5 3.5 1.5 1.3 0 1.9-.5 2.5-1"/><path d="M19.38 20.51a2.2 2.2 0 0 0 1.87-2.39L20 7l-9-1-9 1-.25 11.12a2.2 2.2 0 0 0 1.87 2.39"/><path d="M19 15.57c-1.04-.3-1.04-1.3-2-1.3s-1 1-2 1-1-1-2-1-1 1-2 1-1-1-2-1-1 1-2 1-.96-.3-2-.3"/><path d="M11 18V6"/><path d="M6 15V6"/><path d="M16 15V6"/></svg>`;
const truckSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18h3a1 1 0 0 0 1-1l.34-3.57a1 1 0 0 0-.21-.69L17.25 11h-2.25V4h-1"/><circle cx="7.5" cy="18" r="2"/><circle cx="15.5" cy="18" r="2"/></svg>`;

const createLiveIcon = (isWater: boolean) => L.divIcon({
  html: `<div class="bg-primary p-2 rounded-full border-2 border-white shadow-lg animate-pulse">
          ${isWater ? shipSvg : truckSvg}
        </div>`,
  className: "",
  iconSize: [36, 36],
  iconAnchor: [18, 18],
});

// Simple helper to check if coordinates are likely over water (for demo purposes)
const isOverWater = (lat: number, lng: number) => {
  // Rough bounds for major oceans/seas
  const isAtlantic = lng > -70 && lng < -15;
  const isMed = lat > 30 && lat < 45 && lng > -5 && lng < 35;
  const isPacific = lng < -120 || lng > 140;
  return isAtlantic || isMed || isPacific;
};

interface TrackingStage {
  id: number;
  title: string;
  description: string;
  date: string;
  icon: React.ReactNode;
  completed: boolean;
  active: boolean;
}

interface OrderData {
  orderNumber: string;
  car: string;
  origin: string;
  originCoords: [number, number];
  destination: string;
  destinationCoords: [number, number];
  status: string;
  statusColor: "default" | "secondary" | "destructive" | "outline";
  progress: number;
  estimatedDelivery: string;
  stages: TrackingStage[];
}

const MOCK_ORDERS: Record<string, OrderData> = {
  "AN-2024-001": {
    orderNumber: "AN-2024-001",
    car: "BMW X5 2023",
    origin: "Лос-Анджелес, США",
    originCoords: [34.0522, -118.2437],
    destination: "Одеса, Україна",
    destinationCoords: [46.4825, 30.7233],
    status: "В дорозі (Атлантика)",
    statusColor: "default",
    progress: 60,
    estimatedDelivery: "15.05.2025",
    stages: [
      { id: 1, title: "Купівля на аукціоні", description: "Авто придбано на Copart, Лос-Анджелес", date: "12.03.2025", icon: <FileCheck className="w-5 h-5" />, completed: true, active: false },
      { id: 2, title: "Транспортування до порту", description: "Доставка на термінал Long Beach", date: "18.03.2025", icon: <Truck className="w-5 h-5" />, completed: true, active: false },
      { id: 3, title: "Завантаження на судно", description: "Контейнерне судно MSC Aurora", date: "25.03.2025", icon: <Package className="w-5 h-5" />, completed: true, active: false },
      { id: 4, title: "Морська доставка", description: "Транзит через Атлантику", date: "В дорозі", icon: <Ship className="w-5 h-5" />, completed: false, active: true },
      { id: 5, title: "Прибуття в порт Одеси", description: "Розвантаження та митне оформлення", date: "Очікується ~10.05", icon: <Anchor className="w-5 h-5" />, completed: false, active: false },
      { id: 6, title: "Доставка клієнту", description: "Передача авто замовнику", date: "Очікується ~15.05", icon: <CheckCircle2 className="w-5 h-5" />, completed: false, active: false },
    ],
  },
  "AN-2024-015": {
    orderNumber: "AN-2024-015",
    car: "Tesla Model 3 2024",
    origin: "Нью-Йорк, США",
    originCoords: [40.7128, -74.006],
    destination: "Київ, Україна",
    destinationCoords: [50.4501, 30.5234],
    status: "На митниці",
    statusColor: "secondary",
    progress: 85,
    estimatedDelivery: "20.04.2025",
    stages: [
      { id: 1, title: "Купівля на аукціоні", description: "Авто придбано на IAAI, Нью-Джерсі", date: "01.02.2025", icon: <FileCheck className="w-5 h-5" />, completed: true, active: false },
      { id: 2, title: "Транспортування до порту", description: "Доставка на термінал Newark", date: "05.02.2025", icon: <Truck className="w-5 h-5" />, completed: true, active: false },
      { id: 3, title: "Завантаження на судно", description: "Контейнерне судно Maersk Sealand", date: "12.02.2025", icon: <Package className="w-5 h-5" />, completed: true, active: false },
      { id: 4, title: "Морська доставка", description: "Прибуло до порту Одеси", date: "28.03.2025", icon: <Ship className="w-5 h-5" />, completed: true, active: false },
      { id: 5, title: "Митне оформлення", description: "Проходження митных процедур", date: "В процесі", icon: <Anchor className="w-5 h-5" />, completed: false, active: true },
      { id: 6, title: "Доставка в Київ", description: "Автовозом до клієнта", date: "Очікується ~20.04", icon: <CheckCircle2 className="w-5 h-5" />, completed: false, active: false },
    ],
  },
};

const MapUpdater = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
};

const Tracking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchValue, setSearchValue] = useState("");
  const [order, setOrder] = useState<OrderData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  
  // Real-time position (simulated or from API)
  const [livePos, setLivePos] = useState<[number, number] | null>(null);

  // Check for ID in URL on load
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('id');
    if (id) {
      setSearchValue(id);
      performSearch(id);
    }
  }, [location.search]);

  useEffect(() => {
    if (!order) return;

    // For demo: Fetch a real airplane from OpenSky to simulate the car ship/plane
    const fetchLivePos = async () => {
      try {
        const response = await fetch('https://opensky-network.org/api/states/all');
        const data = await response.json();
        if (data.states && data.states.length > 0) {
          // Pick a random plane that is currently in the air
          const planes = data.states.filter((s: any) => s[5] !== null && s[6] !== null);
          const randomPlane = planes[Math.floor(Math.random() * Math.min(planes.length, 100))];
          setLivePos([randomPlane[6], randomPlane[5]]);
        }
      } catch (error) {
        // Fallback: Calculate position based on progress
        const lat = order.originCoords[0] + (order.destinationCoords[0] - order.originCoords[0]) * (order.progress / 100);
        const lng = order.originCoords[1] + (order.destinationCoords[1] - order.originCoords[1]) * (order.progress / 100);
        setLivePos([lat, lng]);
      }
    };

    fetchLivePos();
    const interval = setInterval(fetchLivePos, 30000); // Update every 30s
    return () => clearInterval(interval);
  }, [order]);

  const performSearch = async (val: string) => {
    const trimmed = val.trim().toUpperCase();
    if (!trimmed) return;

    setIsSearching(true);
    setNotFound(false);

    try {
      // 1. Try to find in Supabase
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('order_number', trimmed)
        .maybeSingle();

      if (data && !error) {
        // Map DB data to UI OrderData
        const dbOrder: OrderData = {
          orderNumber: data.order_number,
          car: data.car_name,
          origin: "США (Аукціон)",
          originCoords: [34.0522, -118.2437],
          destination: "Україна",
          destinationCoords: [50.4501, 30.5234],
          status: getStatusText(data.status),
          statusColor: data.status === 'customs' ? 'secondary' : 'default',
          progress: data.progress,
          estimatedDelivery: "Очікується",
          stages: generateStages(data.status, data.progress)
        };
        setOrder(dbOrder);
        setNotFound(false);
      } else if (MOCK_ORDERS[trimmed]) {
        // 2. Fallback to mock data
        setOrder(MOCK_ORDERS[trimmed]);
        setNotFound(false);
      } else {
        setOrder(null);
        setNotFound(true);
      }
    } catch (err) {
      console.error("Search error:", err);
      if (MOCK_ORDERS[trimmed]) {
        setOrder(MOCK_ORDERS[trimmed]);
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = () => {
    performSearch(searchValue);
  };

  // Helper function to generate tracking stages based on status and progress
  const generateStages = (status: string, progress: number): TrackingStage[] => {
    return [
      { id: 1, title: "Купівля на аукціоні", description: "Авто придбано на аукціоні", date: "Виконано", icon: <FileCheck className="w-5 h-5" />, completed: true, active: false },
      { id: 2, title: "Транспортування до порту", description: "Доставка на термінал", date: "Виконано", icon: <Truck className="w-5 h-5" />, completed: progress > 20, active: progress <= 20 },
      { id: 3, title: "Завантаження на судно", description: "Контейнерне судно", date: progress > 40 ? "Виконано" : "Очікується", icon: <Package className="w-5 h-5" />, completed: progress > 40, active: progress > 20 && progress <= 40 },
      { id: 4, title: "Морська доставка", description: "Транзит через океан", date: progress > 70 ? "Прибуло" : "В дорозі", icon: <Ship className="w-5 h-5" />, completed: progress > 70, active: progress > 40 && progress <= 70 },
      { id: 5, title: "Митне оформлення", description: "Проходження митних процедур", date: status === "customs" ? "В процесі" : (progress > 85 ? "Завершено" : "Очікується"), icon: <Anchor className="w-5 h-5" />, completed: progress > 90, active: status === "customs" || (progress > 70 && progress <= 90) },
      { id: 6, title: "Доставка клієнту", description: "Передача авто замовнику", date: progress === 100 ? "Завершено" : "Очікується", icon: <CheckCircle2 className="w-5 h-5" />, completed: progress === 100, active: progress > 90 && progress < 100 },
    ];
  };

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      pending: "В обробці",
      processing: "Підготовка",
      shipped: "В дорозі",
      customs: "На митниці",
      delivered: "Доставлено"
    };
    return map[status] || status;
  };

  const currentMapCenter: [number, number] = livePos || [20, 0];
  const isOnWater = livePos ? isOverWater(livePos[0], livePos[1]) : true;

  return (
    <div className="min-h-screen">
      <Header />
      <section className="pt-24 pb-12 px-4">
        <div className="container max-w-4xl">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          <div className="text-center mb-10">
            <h1 className="text-3xl md:text-4xl font-black mb-4">Трекінг доставки</h1>
            <p className="text-muted-foreground">Введіть номер замовлення (напр. AN-2024-001)</p>
          </div>

          <div className="glass-card rounded-xl p-4 md:p-6 mb-8 flex flex-col md:flex-row gap-4">
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Номер замовлення..."
              className="flex-1 bg-secondary border border-border rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            <Button onClick={handleSearch} className="md:w-32" disabled={isSearching}>
              {isSearching ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />} 
              Знайти
            </Button>
          </div>

          {notFound && (
            <p className="mb-8 text-sm text-destructive text-center bg-destructive/10 py-3 rounded-lg border border-destructive/20 animate-shake">
              Замовлення не знайдено. Спробуйте: <b>AN-2024-001</b> або <b>AN-2024-015</b>
            </p>
          )}

          {order && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-up">
              {/* Left Column: Map */}
              <div className="lg:col-span-2 space-y-6">
                <Card className="overflow-hidden border-border bg-card h-[400px] md:h-[500px] relative z-0">
                  <MapContainer 
                    center={currentMapCenter} 
                    zoom={3} 
                    style={{ height: "100%", width: "100%" }}
                    scrollWheelZoom={false}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    />
                    
                    <Marker position={order.originCoords}>
                      <Popup>Відправлення: {order.origin}</Popup>
                    </Marker>
                    
                    <Marker position={order.destinationCoords}>
                      <Popup>Призначення: {order.destination}</Popup>
                    </Marker>

                    {livePos && (
                      <>
                        <Marker position={livePos} icon={createLiveIcon(isOnWater)}>
                          <Popup>
                            <div className="text-center">
                              <p className="font-bold">Об'єкт у дорозі</p>
                              <p className="text-xs text-muted-foreground">{order.car}</p>
                            </div>
                          </Popup>
                        </Marker>
                        <Polyline 
                          positions={[order.originCoords, livePos]} 
                          color="#3b82f6" 
                          dashArray="10, 10" 
                          weight={2}
                        />
                        <Polyline 
                          positions={[livePos, order.destinationCoords]} 
                          color="#64748b" 
                          dashArray="5, 5" 
                          weight={2}
                          opacity={0.5}
                        />
                        <MapUpdater center={livePos} />
                      </>
                    )}
                  </MapContainer>
                  
                  <div className="absolute bottom-4 left-4 z-[1000] bg-background/80 backdrop-blur-md p-3 rounded-lg border border-border text-xs flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-3 h-3 bg-primary rounded-full animate-pulse" />
                      <span className="font-medium">Live</span>
                    </div>
                  </div>
                </Card>

                {/* Progress Card */}
                <Card className="border-border bg-card">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-end mb-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Статус замовлення</p>
                        <h3 className="text-xl font-bold">{order.status}</h3>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Орієнтовно</p>
                        <p className="font-bold">{order.estimatedDelivery}</p>
                      </div>
                    </div>
                    <Progress value={order.progress} className="h-3 mb-2" />
                    <p className="text-xs text-muted-foreground text-right">{order.progress}% завершено</p>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column: Timeline */}
              <div className="lg:col-span-1 space-y-6">
                <Card className="border-border bg-card h-full">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Clock className="w-5 h-5 text-primary" /> Етапи доставки
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6">
                    <div className="relative space-y-8">
                      {order.stages.map((stage, i) => (
                        <div key={stage.id} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center relative z-10 ${
                              stage.completed ? "bg-primary text-white" : 
                              stage.active ? "bg-primary/20 text-primary border-2 border-primary ring-4 ring-primary/10" : 
                              "bg-secondary text-muted-foreground"
                            }`}>
                              {stage.completed ? <CheckCircle2 className="w-5 h-5" /> : 
                               stage.active ? <CircleDot className="w-5 h-5 animate-pulse" /> : 
                               <div className="w-2 h-2 bg-current rounded-full" />}
                            </div>
                            {i < order.stages.length - 1 && (
                              <div className={`w-0.5 h-full mt-2 ${stage.completed ? "bg-primary" : "bg-border"}`} />
                            )}
                          </div>
                          <div className="pb-2">
                            <p className={`font-bold text-sm ${stage.active ? "text-primary" : ""}`}>{stage.title}</p>
                            <p className="text-xs text-muted-foreground">{stage.description}</p>
                            <p className="text-[10px] mt-1 font-medium text-muted-foreground/70 uppercase tracking-wider">{stage.date}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Tracking;
