import { DollarSign, Zap, Locate, Headphones, Handshake } from "lucide-react";

const reasons = [
  { icon: DollarSign, title: "Прозора ціна", desc: "Без прихованих платежів та сюрпризів" },
  { icon: Zap, title: "Швидка доставка", desc: "Оптимальні маршрути та терміни" },
  { icon: Locate, title: "Онлайн-трекінг", desc: "Відстежуйте авто в реальному часі" },
  { icon: Headphones, title: "Підтримка 24/7", desc: "Ми завжди на зв'язку" },
  { icon: Handshake, title: "B2B умови", desc: "Індивідуальні умови для партнерів" },
];

const WhyChooseUs = () => (
  <section id="services" className="py-20 md:py-28">
    <div className="container">
      <h2 className="text-3xl md:text-4xl font-black text-center mb-4">
        Чому обирають <span className="text-gradient">AUTONEX</span>
      </h2>
      <p className="text-muted-foreground text-center mb-14 max-w-xl mx-auto">
        Надійна логістика з повним контролем на кожному етапі
      </p>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {reasons.map((r, i) => (
          <div key={i} className="glass-card rounded-xl p-5 text-center hover:border-primary/40 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-primary/20 transition-colors">
              <r.icon className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-bold mb-1">{r.title}</h3>
            <p className="text-sm text-muted-foreground">{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default WhyChooseUs;
