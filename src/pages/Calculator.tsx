import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { ArrowRight, Ship, Truck, Clock, DollarSign, Shield, Info, ArrowLeft } from "lucide-react";

// --- Pricing data ---

type Origin = "usa" | "germany" | "lithuania" | "poland" | "netherlands";
type CarType = "sedan" | "suv" | "minivan" | "electric" | "moto";
type Destination = "kyiv" | "odesa" | "lviv" | "kharkiv" | "dnipro";
type ShippingMethod = "container" | "roro" | "autotransporter";

const origins: { value: Origin; label: string }[] = [
  { value: "usa", label: "США" },
  { value: "germany", label: "Німеччина" },
  { value: "lithuania", label: "Литва" },
  { value: "poland", label: "Польща" },
  { value: "netherlands", label: "Нідерланди" },
];

const carTypes: { value: CarType; label: string }[] = [
  { value: "sedan", label: "Легкове авто / Седан" },
  { value: "suv", label: "Позашляховик / SUV" },
  { value: "minivan", label: "Мікроавтобус / Мінівен" },
  { value: "electric", label: "Електромобіль" },
  { value: "moto", label: "Мотоцикл" },
];

const destinations: { value: Destination; label: string }[] = [
  { value: "kyiv", label: "Київ" },
  { value: "odesa", label: "Одеса" },
  { value: "lviv", label: "Львів" },
  { value: "kharkiv", label: "Харків" },
  { value: "dnipro", label: "Дніпро" },
];

const shippingMethods: { value: ShippingMethod; label: string; desc: string; icon: typeof Ship }[] = [
  { value: "container", label: "Контейнер", desc: "Найбезпечніший спосіб", icon: Ship },
  { value: "roro", label: "RoRo", desc: "Економний варіант", icon: Ship },
  { value: "autotransporter", label: "Автовоз", desc: "Для Європи, швидко", icon: Truck },
];

// Base shipping cost by origin (USD)
const baseShippingCost: Record<Origin, Record<ShippingMethod, number>> = {
  usa:         { container: 1800, roro: 1200, autotransporter: 0 },
  germany:     { container: 900,  roro: 0,    autotransporter: 600 },
  lithuania:   { container: 700,  roro: 0,    autotransporter: 450 },
  poland:      { container: 600,  roro: 0,    autotransporter: 350 },
  netherlands: { container: 950,  roro: 0,    autotransporter: 650 },
};

// Car type multiplier
const carTypeMultiplier: Record<CarType, number> = {
  sedan: 1.0,
  suv: 1.25,
  minivan: 1.35,
  electric: 1.15,
  moto: 0.55,
};

// Destination surcharge (inland delivery)
const destinationSurcharge: Record<Destination, number> = {
  odesa: 0,
  kyiv: 150,
  dnipro: 180,
  kharkiv: 220,
  lviv: 250,
};

// Delivery time (days)
const deliveryTime: Record<Origin, { min: number; max: number }> = {
  usa: { min: 25, max: 35 },
  germany: { min: 5, max: 10 },
  lithuania: { min: 3, max: 7 },
  poland: { min: 2, max: 5 },
  netherlands: { min: 5, max: 10 },
};

// Available methods per origin
const availableMethods = (origin: Origin): ShippingMethod[] => {
  return (Object.keys(baseShippingCost[origin]) as ShippingMethod[]).filter(
    (m) => baseShippingCost[origin][m] > 0
  );
};

// Insurance rate
const INSURANCE_RATE = 0.015; // 1.5% of car value
const CUSTOMS_FLAT = 200; // customs broker fee
const DOCUMENTATION_FEE = 150;

interface CalcResult {
  shipping: number;
  inland: number;
  insurance: number;
  customs: number;
  documentation: number;
  total: number;
  deliveryDays: { min: number; max: number };
}

function calculate(
  origin: Origin,
  carType: CarType,
  destination: Destination,
  method: ShippingMethod,
  carValue: number,
  withInsurance: boolean
): CalcResult {
  const base = baseShippingCost[origin][method];
  const shipping = Math.round(base * carTypeMultiplier[carType]);
  const inland = destinationSurcharge[destination];
  const insurance = withInsurance ? Math.round(carValue * INSURANCE_RATE) : 0;
  const customs = CUSTOMS_FLAT;
  const documentation = DOCUMENTATION_FEE;
  const total = shipping + inland + insurance + customs + documentation;
  const deliveryDays = deliveryTime[origin];

  return { shipping, inland, insurance, customs, documentation, total, deliveryDays };
}

const Calculator = () => {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState<Origin>("usa");
  const [carType, setCarType] = useState<CarType>("sedan");
  const [destination, setDestination] = useState<Destination>("kyiv");
  const [method, setMethod] = useState<ShippingMethod>("container");
  const [carValue, setCarValue] = useState(15000);
  const [withInsurance, setWithInsurance] = useState(true);
  const [showResult, setShowResult] = useState(false);

  const methods = useMemo(() => availableMethods(origin), [origin]);

  // Reset method if not available for new origin
  useMemo(() => {
    if (!methods.includes(method)) {
      setMethod(methods[0]);
    }
  }, [methods, method]);

  const result = useMemo(
    () => calculate(origin, carType, destination, method, carValue, withInsurance),
    [origin, carType, destination, method, carValue, withInsurance]
  );

  const selectClass =
    "w-full bg-secondary border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 transition-shadow";

  return (
    <div className="min-h-screen">
      <Header />
      <section className="pt-24 pb-12 px-4">
        <div className="container max-w-3xl">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          <h1 className="text-3xl md:text-4xl font-black mb-2">Калькулятор вартості</h1>
          <p className="text-muted-foreground mb-10">Миттєвий розрахунок вартості доставки вашого авто</p>

          <div className="glass-card rounded-xl p-6 md:p-8 space-y-6">
            {/* Row 1: Origin, Destination */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground block mb-2">Звідки</label>
                <select className={selectClass} value={origin} onChange={(e) => setOrigin(e.target.value as Origin)}>
                  {origins.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground block mb-2">Куди</label>
                <select className={selectClass} value={destination} onChange={(e) => setDestination(e.target.value as Destination)}>
                  {destinations.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Car type, Car value */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-muted-foreground block mb-2">Тип авто</label>
                <select className={selectClass} value={carType} onChange={(e) => setCarType(e.target.value as CarType)}>
                  {carTypes.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground block mb-2">Вартість авто ($)</label>
                <input
                  type="number"
                  min={1000}
                  step={500}
                  value={carValue}
                  onChange={(e) => setCarValue(Number(e.target.value))}
                  className={selectClass}
                  placeholder="15000"
                />
              </div>
            </div>

            {/* Row 3: Shipping method */}
            <div>
              <label className="text-sm text-muted-foreground block mb-3">Спосіб доставки</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {shippingMethods
                  .filter((m) => methods.includes(m.value))
                  .map((m) => (
                    <button
                      key={m.value}
                      onClick={() => setMethod(m.value)}
                      className={`flex items-center gap-3 p-4 rounded-lg border transition-all duration-200 text-left ${
                        method === m.value
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-muted-foreground/30"
                      }`}
                    >
                      <m.icon className={`w-5 h-5 shrink-0 ${method === m.value ? "text-primary" : "text-muted-foreground"}`} />
                      <div>
                        <p className="text-sm font-semibold">{m.label}</p>
                        <p className="text-xs text-muted-foreground">{m.desc}</p>
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            {/* Insurance toggle */}
            <label className="flex items-center gap-3 cursor-pointer group">
              <div
                className={`w-10 h-6 rounded-full flex items-center transition-colors duration-200 ${
                  withInsurance ? "bg-primary" : "bg-muted"
                }`}
                onClick={() => setWithInsurance(!withInsurance)}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-foreground transition-transform duration-200 mx-1 ${
                    withInsurance ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary" />
                <span className="text-sm">Страхування ({(INSURANCE_RATE * 100).toFixed(1)}% від вартості авто)</span>
              </div>
            </label>

            {/* Calculate button */}
            <Button size="lg" className="w-full" onClick={() => setShowResult(true)}>
              Розрахувати вартість <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </div>

          {/* Results */}
          {showResult && (
            <div className="mt-6 glass-card rounded-xl p-6 md:p-8 animate-fade-up">
              <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                Деталізація вартості
              </h3>

              <div className="space-y-3">
                <CostRow label="Міжнародна доставка" value={result.shipping} />
                <CostRow label="Доставка по Україні" value={result.inland} />
                {withInsurance && <CostRow label="Страхування" value={result.insurance} />}
                <CostRow label="Митний брокер" value={result.customs} />
                <CostRow label="Документація" value={result.documentation} />

                <div className="border-t border-border pt-4 mt-4 flex items-center justify-between">
                  <span className="font-bold text-lg">Загальна вартість</span>
                  <span className="text-2xl font-black text-gradient">${result.total.toLocaleString()}</span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-4">
                <div className="flex items-center gap-2 bg-primary/10 rounded-lg px-4 py-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">
                    Термін: {result.deliveryDays.min}–{result.deliveryDays.max} днів
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-2 text-xs text-muted-foreground bg-secondary/50 rounded-lg p-4">
                <Info className="w-4 h-4 shrink-0 mt-0.5" />
                <p>
                  Зазначена вартість є орієнтовною. Фінальна ціна може відрізнятися залежно від
                  актуальних тарифів перевізників, митних зборів та додаткових послуг. Зв'яжіться
                  з нами для точного розрахунку.
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Button size="lg" asChild>
                  <Link to="/auth">
                    Замовити доставку <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild>
                  <Link to="/contacts">
                    Зв'язатися з менеджером
                  </Link>
                </Button>
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground mt-6 text-center">
            * Ціна не включає вартість розмитнення авто та акцизний збір
          </p>
        </div>
      </section>
      <Footer />
    </div>
  );
};

const CostRow = ({ label, value }: { label: string; value: number }) => (
  <div className="flex items-center justify-between text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span className="font-semibold">${value.toLocaleString()}</span>
  </div>
);

export default Calculator;
