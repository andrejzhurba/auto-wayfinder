import { Car, Truck, Ship, MapPin } from "lucide-react";

const steps = [
  { num: "01", icon: Car, title: "Ви купуєте авто", desc: "На аукціоні або через нас" },
  { num: "02", icon: Truck, title: "Ми забираємо авто", desc: "З майданчика аукціону" },
  { num: "03", icon: Ship, title: "Доставка", desc: "Контейнером або автовозом" },
  { num: "04", icon: MapPin, title: "Видача у вашому місті", desc: "В Україні, зручно для вас" },
];

const HowItWorks = () => (
  <section id="how-it-works" className="py-20 md:py-28">
    <div className="container">
      <div className="mb-14">
        <p className="text-sm font-semibold text-primary uppercase tracking-wider mb-2">Як це працює</p>
        <h2 className="text-3xl md:text-4xl font-black">4 прості кроки</h2>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {steps.map((step, i) => (
          <div key={i} className="glass-card rounded-xl p-6 group hover:border-primary/40 transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <step.icon className="w-6 h-6 text-primary" />
              </div>
              <span className="text-2xl font-black text-muted-foreground/40">{step.num}</span>
            </div>
            <h3 className="font-bold text-lg mb-1">{step.title}</h3>
            <p className="text-sm text-muted-foreground">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;
