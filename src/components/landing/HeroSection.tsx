import { ArrowRight, Ship, Clock, Car } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroImg from "@/assets/hero-truck.jpg";

const stats = [
  { icon: Clock, value: "5-7 днів", label: "по Європі" },
  { icon: Ship, value: "25-35 днів", label: "з США" },
  { icon: Car, value: "500+", label: "авто доставлено" },
];

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img src={heroImg} alt="Автовоз на трасі" className="w-full h-full object-cover" width={1280} height={720} />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to right, hsl(220 20% 7% / 0.92) 0%, hsl(220 20% 7% / 0.6) 60%, hsl(220 20% 7% / 0.3) 100%)" }} />
      </div>

      <div className="container relative z-10 py-20">
        <div className="max-w-2xl">
          <span className="inline-block px-4 py-1.5 rounded-full border border-primary/40 text-primary text-sm font-medium mb-6 animate-fade-up">
            Логістика авто під ключ
          </span>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black leading-tight mb-6 animate-fade-up">
            Доставляємо авто
            <br />з США та Європи
            <br /><span className="text-gradient">під ключ</span>
          </h1>

          <p className="text-lg text-muted-foreground mb-8 max-w-lg animate-fade-up-delay">
            Від аукціону до вашого міста — швидко, прозоро та без зайвих клопотів
          </p>

          <div className="flex flex-wrap gap-4 mb-12 animate-fade-up-delay">
            <Button size="lg" asChild>
              <Link to="/calculator">
                Розрахувати доставку <ArrowRight className="ml-2 w-4 h-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to="/tracking">
                Трекінг доставки
              </Link>
            </Button>
          </div>

          <div className="flex flex-wrap gap-8">
            {stats.map((s) => (
              <div key={s.label} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <s.icon className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-bold text-lg">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
