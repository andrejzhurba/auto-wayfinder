import carBmw from "@/assets/car-bmw.jpg";
import carSports from "@/assets/car-sports.jpg";
import heroTruck from "@/assets/hero-truck.jpg";

const clients = [
  { img: carBmw, title: "Приватні клієнти", desc: "Без стресу пригонить авто для себе" },
  { img: heroTruck, title: "Перекупи та майданчики", desc: "Стабільний партнер для вашого бізнесу" },
  { img: carSports, title: "Бізнес", desc: "Масштабуйте логістику разом з нами" },
];

const ClientTypes = () => (
  <section className="py-20 md:py-28">
    <div className="container">
      <h2 className="text-3xl md:text-4xl font-black mb-14">Для кого ми працюємо</h2>
      <div className="grid sm:grid-cols-3 gap-6">
        {clients.map((c, i) => (
          <div key={i} className="group relative rounded-xl overflow-hidden aspect-[4/5]">
            <img src={c.img} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" width={640} height={512} />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h3 className="font-bold text-lg mb-1">{c.title}</h3>
              <p className="text-sm text-muted-foreground">{c.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default ClientTypes;
