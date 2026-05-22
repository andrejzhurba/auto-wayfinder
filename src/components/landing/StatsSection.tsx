const stats = [
  { value: "500+", label: "доставлених авто" },
  { value: "12+", label: "країн доставки" },
  { value: "4+", label: "роки на ринку" },
  { value: "98%", label: "клієнтів повертаються" },
];

const StatsSection = () => (
  <section className="py-16 border-y border-border">
    <div className="container">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((s, i) => (
          <div key={i} className="text-center">
            <p className="text-3xl md:text-4xl font-black text-gradient">{s.value}</p>
            <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default StatsSection;
