import { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Menu, X, User } from "lucide-react";
import { Button } from "@/components/ui/button";

const navItems = [
  { label: "Авто для пригону", href: "/#featured-cars" },
  { label: "Калькулятор", href: "/calculator" },
  { label: "Контакти", href: "/contacts" },
];

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-card">
      <div className="container flex items-center justify-between h-16 md:h-20">
        <Link to="/" className="text-xl md:text-2xl font-black tracking-tight">
          AUTO<span className="text-gradient">NEX</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8">
          {navItems.map((item) =>
            item.href.includes("#") ? (
              <a key={item.label} href={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {item.label}
              </a>
            ) : (
              <Link key={item.label} to={item.href} className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <a href="tel:+380981234567" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <Phone className="w-4 h-4" />
            +38 (098) 123 45 67
          </a>
          <Button variant="outline" size="sm" asChild className="hidden lg:flex">
            <a href="/#featured-cars">Замовити авто</a>
          </Button>
          <Button size="sm" asChild>
            <Link to="/auth">Вхід</Link>
          </Button>
        </div>

        <button className="lg:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)}>
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden glass-card border-t border-border pb-6 px-6">
          <nav className="flex flex-col gap-4 pt-4">
            {navItems.map((item) =>
              item.href.includes("#") ? (
                <a key={item.label} href={item.href} className="text-sm text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(false)}>
                  {item.label}
                </a>
              ) : (
                <Link key={item.label} to={item.href} className="text-sm text-muted-foreground hover:text-foreground" onClick={() => setMobileOpen(false)}>
                  {item.label}
                </Link>
              )
            )}
            <a href="tel:+380981234567" className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="w-4 h-4" /> +38 (098) 123 45 67
            </a>
            <Button size="sm" className="w-fit" asChild>
              <Link to="/auth">Вхід</Link>
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
