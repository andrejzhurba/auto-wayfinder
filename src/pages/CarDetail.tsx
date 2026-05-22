import { useParams, Link } from "react-router-dom";
import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  Gauge, 
  ShieldCheck, 
  FileText, 
  History, 
  Ship, 
  Truck, 
  DollarSign,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  Phone
} from "lucide-react";
import { getCarById, Car, formatCarPrice } from "@/lib/cars";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";

const CarDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: "", phone: "" });
  const { toast } = useToast();

  const validatePhone = (phone: string) => {
    const re = /^\+?[\d\s-]{10,}$/;
    return re.test(phone) && !/^0+$/.test(phone.replace(/\D/g, ''));
  };

  useEffect(() => {
    if (id) {
      loadCar(id);
    }
  }, [id]);

  const loadCar = async (carId: string) => {
    try {
      const data = await getCarById(carId);
      setCar(data);
    } catch (error) {
      console.error('Error loading car:', error);
    } finally {
      setLoading(false);
    }
  };

  // Use real data from car object or fallback to mocks
  const carSpecs = useMemo(() => ({
    vin: car?.vin || "1C4HJXDG0LW******",
    lotNumber: car?.lotNumber || "54239812",
    transmission: car?.transmission || "Автомат",
    drive: car?.drive || "AWD",
    fuelType: car?.fuelType || "Бензин",
    engineSize: car?.engine || "2.0L",
    primaryDamage: car?.primaryDamage || "Front End",
    secondaryDamage: car?.secondaryDamage || "Minor Dent/Scratches",
    keys: car?.keys || "Так",
    odometer: car?.mileage ? `${car.mileage.toLocaleString()} км` : "62,450 км",
  }), [car]);

  const images = useMemo(() => {
    if (car?.images && car.images.length > 0) return car.images;
    return [car?.image || "https://images.unsplash.com/photo-1555353540-64580b51c258?q=80&w=1000",
      "https://images.unsplash.com/photo-1583121274602-3e2820c69888?q=80&w=800",
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=800"
    ];
  }, [car]);

  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (images.length > 0) setActiveImage(0);
  }, [images]);

  const priceBreakdown = useMemo(() => {
    const auctionPrice = car?.price || 12500;
    const auctionFee = Math.round(auctionPrice * 0.08);
    const shipping = 1450;
    const customs = Math.round(auctionPrice * 0.35); // Simple estimate
    const serviceFee = 750;
    const total = auctionPrice + auctionFee + shipping + customs + serviceFee;

    return {
      auctionPrice,
      auctionFee,
      shipping,
      customs,
      serviceFee,
      total
    };
  }, [car]);

  const handleOrder = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePhone(formData.phone)) {
      toast({
        title: "Помилка",
        description: "Будь ласка, вкажіть коректний номер телефону (мін. 10 цифр).",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Заявку прийнято!",
      description: "Ми зателефонуємо вам протягом 15 хвилин для консультації.",
    });
    setFormData({ name: "", phone: "" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Завантаження деталей авто...</p>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-lg text-muted-foreground mb-4">Авто не знайдено</p>
          <Button onClick={() => window.location.href = "/"}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            На головну
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 pt-24 pb-12">
        {/* Breadcrumbs & Back Button */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Button variant="ghost" size="sm" onClick={() => window.history.back()} className="-ml-2">
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          <span>/</span>
          <span>Каталог</span>
          <span>/</span>
          <span className="text-foreground font-medium truncate max-w-[200px]">{car.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT COLUMN: Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Gallery Section */}
            <div className="space-y-4">
              <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-secondary/30 relative group">
                <img
                  src={images[activeImage]}
                  alt={car.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute bottom-4 left-4 flex gap-2">
                  <span className="bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium">
                    {activeImage + 1} / {images.length} фото
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                {images.map((img, i) => (
                  <div 
                    key={i} 
                    className={`aspect-square rounded-lg overflow-hidden bg-secondary/50 cursor-pointer hover:opacity-80 transition-opacity border-2 ${activeImage === i ? 'border-primary' : 'border-transparent'}`}
                    onClick={() => setActiveImage(i)}
                  >
                    <img 
                      src={img} 
                      alt={`Thumbnail ${i + 1}`} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* General Specs */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Технічні характеристики</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <SpecItem icon={<Calendar className="w-4 h-4" />} label="Рік" value={car.year?.toString() || "2021"} />
                <SpecItem icon={<Gauge className="w-4 h-4" />} label="Пробіг" value={carSpecs.odometer} />
                <SpecItem icon={<FileText className="w-4 h-4" />} label="Двигун" value={carSpecs.engineSize} />
                <SpecItem icon={<ShieldCheck className="w-4 h-4" />} label="Коробка" value={carSpecs.transmission} />
              </div>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 bg-secondary/20 p-6 rounded-xl border border-border">
                <div className="space-y-3">
                  <DetailRow label="VIN" value={carSpecs.vin} isCopyable />
                  <DetailRow label="Номер лоту" value={carSpecs.lotNumber} />
                  <DetailRow label="Тип палива" value={carSpecs.fuelType} />
                  <DetailRow label="Привід" value={carSpecs.drive} />
                </div>
                <div className="space-y-3">
                  <DetailRow label="Основні пошкодження" value={carSpecs.primaryDamage} />
                  <DetailRow label="Другорядні пошкодження" value={carSpecs.secondaryDamage} />
                  <DetailRow label="Ключі" value={carSpecs.keys} />
                  <DetailRow label="Локація" value={car.location || "USA - New York"} />
                </div>
              </div>
            </section>

            {/* Description */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Опис автомобіля</h2>
              <div className="prose dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                <p>
                  {car.description || `Цей ${car.title} був ретельно відібраний нашими експертами. Автомобіль має прозору історію обслуговування та підтверджений пробіг. Ми надаємо повний звіт Carfax та результати власної інспекції.`}
                </p>
                <p className="mt-4">
                  Вартість вказана за автомобіль "під ключ", включаючи аукціонний збір, логістику до України та митне оформлення. Це ідеальний варіант для тих, хто шукає надійне авто з економією до 30% від ринкової ціни в Україні.
                </p>
              </div>
            </section>

            {/* Delivery Steps */}
            <section>
              <h2 className="text-2xl font-bold mb-4">Процес пригону та доставки</h2>
              <div className="space-y-6">
                <TimelineStep 
                  number="01" 
                  title="Укладення договору" 
                  desc="Фіксуємо умови, бюджет та параметри авто. Вносимо страховий депозит." 
                  icon={<FileText className="w-5 h-5" />} 
                />
                <TimelineStep 
                  number="02" 
                  title="Аукціон та перевірка" 
                  desc="Перевірка історії по Carfax, виїзна інспекція та участь у торгах." 
                  icon={<History className="w-5 h-5" />} 
                />
                <TimelineStep 
                  number="03" 
                  title="Доставка до порту та моря" 
                  desc="Транспортування по США та завантаження в контейнер." 
                  icon={<Ship className="w-5 h-5" />} 
                />
                <TimelineStep 
                  number="04" 
                  title="Розмитнення та сертифікація" 
                  desc="Зустріч в порту Європи, доставка в Україну та митне оформлення." 
                  icon={<Truck className="w-5 h-5" />} 
                />
                <TimelineStep 
                  number="05" 
                  title="Видача автомобіля" 
                  desc="Допомога з постановкою на облік та передача ключів новому власнику." 
                  icon={<CheckCircle2 className="w-5 h-5" />} 
                  isLast
                />
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: Sticky Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="border-2 border-primary shadow-xl overflow-hidden">
                <div className="bg-primary px-6 py-4 text-primary-foreground">
                  <p className="text-xs uppercase tracking-wider font-bold opacity-80">Ціна під ключ</p>
                  <h3 className="text-3xl font-black">{formatCarPrice(priceBreakdown.total)}</h3>
                </div>
                <CardContent className="p-6">
                  <div className="space-y-4 mb-6">
                    <PriceRow label="Вартість на аукціоні" value={priceBreakdown.auctionPrice} />
                    <PriceRow label="Аукціонний збір" value={priceBreakdown.auctionFee} />
                    <PriceRow label="Доставка (море+суша)" value={priceBreakdown.shipping} />
                    <PriceRow label="Розмитнення (орієнт.)" value={priceBreakdown.customs} />
                    <PriceRow label="Послуги компанії" value={priceBreakdown.serviceFee} />
                    <div className="pt-2 border-t border-border flex justify-between items-center font-bold text-foreground">
                      <span>Разом до сплати</span>
                      <span className="text-lg">{formatCarPrice(priceBreakdown.total)}</span>
                    </div>
                  </div>

                  <form onSubmit={handleOrder} className="space-y-3">
                    <p className="text-sm font-semibold mb-2">Забронювати консультацію</p>
                    <Input 
                      placeholder="Ваше ім'я" 
                      required 
                      className="bg-secondary/30" 
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                    <Input 
                      placeholder="+380" 
                      type="tel" 
                      required 
                      className="bg-secondary/30" 
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                    <Button type="submit" className="w-full py-6 text-lg font-bold shadow-lg shadow-primary/20">
                      Замовити авто
                    </Button>
                    <p className="text-[10px] text-center text-muted-foreground mt-2">
                      Натискаючи кнопку, ви погоджуєтесь з політикою конфіденційності
                    </p>
                  </form>
                </CardContent>
              </Card>

              {/* Trust Signals */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 bg-secondary/30 rounded-xl border border-border text-center space-y-2">
                  <div className="bg-blue-500/10 p-2 rounded-full w-fit mx-auto">
                    <ShieldCheck className="w-6 h-6 text-blue-500" />
                  </div>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Гарантія</p>
                  <p className="text-xs font-semibold">100% повернення</p>
                </div>
                <div className="p-4 bg-secondary/30 rounded-xl border border-border text-center space-y-2">
                  <div className="bg-green-500/10 p-2 rounded-full w-fit mx-auto">
                    <CheckCircle2 className="w-6 h-6 text-green-500" />
                  </div>
                  <p className="text-[10px] font-bold uppercase text-muted-foreground">Перевірка</p>
                  <p className="text-xs font-semibold">Carfax Verified</p>
                </div>
              </div>

              <div className="p-6 bg-gradient-to-br from-primary/10 to-secondary/30 rounded-2xl border border-primary/20">
                <h4 className="font-bold flex items-center gap-2 mb-2 text-sm">
                  <Phone className="w-4 h-4 text-primary" /> Потрібна допомога?
                </h4>
                <p className="text-xs text-muted-foreground mb-4 leading-relaxed">
                  Наші менеджери допоможуть підібрати авто та розрахувати точну вартість розмитнення.
                </p>
                <Button variant="outline" className="w-full text-xs" asChild>
                  <Link to="/contacts">Зв'язатися з експертом</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

// --- Sub-components ---

const SpecItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) => (
  <div className="p-4 rounded-xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow">
    <div className="flex items-center gap-2 text-primary mb-1">
      {icon}
      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
    </div>
    <p className="font-bold text-sm sm:text-base">{value}</p>
  </div>
);

const DetailRow = ({ label, value, isCopyable }: { label: string, value: string, isCopyable?: boolean }) => (
  <div className="flex items-center justify-between text-sm py-1 border-b border-border/50 last:border-0">
    <span className="text-muted-foreground">{label}</span>
    <div className="flex items-center gap-2">
      <span className="font-medium text-foreground">{value}</span>
      {isCopyable && (
        <button className="text-primary hover:text-primary/80 transition-colors">
          <ExternalLink className="w-3 h-3" />
        </button>
      )}
    </div>
  </div>
);

const PriceRow = ({ label, value }: { label: string, value: number }) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-semibold text-foreground">${value.toLocaleString()}</span>
  </div>
);

const TimelineStep = ({ number, title, desc, icon, isLast }: { number: string, title: string, desc: string, icon: React.ReactNode, isLast?: boolean }) => (
  <div className="flex gap-4 group">
    <div className="flex flex-col items-center">
      <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold transition-transform group-hover:scale-110">
        {icon}
      </div>
      {!isLast && <div className="w-0.5 h-full bg-border mt-2 mb-2" />}
    </div>
    <div className="pb-8">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-xs font-black text-primary/40 leading-none">{number}</span>
        <h4 className="font-bold text-lg leading-none">{title}</h4>
      </div>
      <p className="text-sm text-muted-foreground max-w-lg leading-relaxed">{desc}</p>
    </div>
  </div>
);

export default CarDetail;
