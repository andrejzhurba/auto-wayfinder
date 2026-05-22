import { ArrowRight, MessageCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const CTASection = () => (
  <section className="py-20 md:py-28">
    <div className="container">
      <div className="rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 border border-primary/20 p-8 md:p-14 text-center md:text-left md:flex md:items-center md:justify-between gap-8">
        <div>
          <h2 className="text-3xl md:text-4xl font-black mb-3">
            Готові пригнати своє авто?
          </h2>
          <p className="text-muted-foreground max-w-md">
            Отримайте точний розрахунок вартості прямо зараз
          </p>
        </div>
        <div className="flex flex-wrap gap-4 mt-6 md:mt-0 justify-center md:justify-end">
          <Button size="lg" asChild>
            <Link to="/calculator">
              Розрахувати доставку <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link to="/contacts">
              <MessageCircle className="ml-2 w-4 h-4 mr-2" /> Написати нам
            </Link>
          </Button>
        </div>
      </div>
    </div>
  </section>
);

export default CTASection;
