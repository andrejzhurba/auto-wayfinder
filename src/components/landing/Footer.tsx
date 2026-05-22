import { Link } from "react-router-dom";
import { Phone, Mail } from "lucide-react";

const Footer = () => (
  <footer id="footer" className="border-t border-border py-14">
    <div className="container">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
        <div>
          <Link to="/" className="text-xl font-black">
            AUTO<span className="text-gradient">NEX</span>
          </Link>
          <p className="text-sm text-muted-foreground mt-3">
            Надійна доставка авто з США та Європи під ключ. Прозоро. Швидко. Без ризику.
          </p>
        </div>

        <div>
          <h4 className="font-bold mb-4">Послуги</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>Доставка з США</li>
            <li>Доставка з Європи</li>
            <li>Аукціонні послуги</li>
            <li>Страхування</li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-4">Компанія</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a href="/#featured-cars" className="text-primary font-bold hover:underline transition-colors">
                Актуальні пропозиції
              </a>
            </li>
            <li><Link to="/contacts" className="hover:text-foreground transition-colors">Про нас</Link></li>
            <li><Link to="/contacts" className="hover:text-foreground transition-colors">Контакти</Link></li>
            <li><Link to="/tracking" className="hover:text-foreground transition-colors">Трекінг</Link></li>
            <li><Link to="/auth" className="hover:text-foreground transition-colors">Вхід / Реєстрація</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold mb-4">Контакти</h4>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary" />
              <a href="tel:+380981234567" className="hover:text-foreground transition-colors">+38 (098) 123 45 67</a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" />
              <a href="mailto:info@autonex.com" className="hover:text-foreground transition-colors">info@autonex.com</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border pt-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} AutoNex. Усі права захищено.
      </div>
    </div>
  </footer>
);

export default Footer;
