import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  MessageCircle,
  SendIcon,
  ArrowLeft,
} from "lucide-react";

const formatPhone = (value: string): string => {
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.length === 0) return "";
  if (cleaned.length <= 3) return `+${cleaned}`;
  if (cleaned.length <= 5) return `+${cleaned.slice(0, 3)} (${cleaned.slice(3)}`;
  if (cleaned.length <= 7) return `+${cleaned.slice(0, 3)} (${cleaned.slice(3, 5)}) ${cleaned.slice(5)}`;
  return `+${cleaned.slice(0, 3)} (${cleaned.slice(3, 5)}) ${cleaned.slice(5, 8)}-${cleaned.slice(8, 10)}-${cleaned.slice(10, 12)}`;
};

const Contacts = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    topic: "",
    message: "",
  });

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setFormData({ ...formData, phone: formatted });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast({
        title: "Помилка",
        description: "Будь ласка, заповніть всі обов'язкові поля",
        variant: "destructive",
      });
      return;
    }
    const phoneClean = formData.phone.replace(/\D/g, "");
    if (formData.phone && (phoneClean.length < 10 || /^0+$/.test(phoneClean))) {
      toast({
        title: "Помилка",
        description: "Введіть коректний номер телефону (мін. 10 цифр)",
        variant: "destructive",
      });
      return;
    }
    toast({
      title: "Дякуємо!",
      description: "Ваше повідомлення відправлено. Ми зв'яжемося з вами найближчим часом.",
      variant: "default",
    });
    setFormData({ name: "", email: "", phone: "", topic: "", message: "" });
  };

  const contacts = [
    { icon: MapPin, label: "Адреса", value: "м. Київ, вул. Хрещатик, 1, офіс 101" },
    { icon: Phone, label: "Телефон", value: "+38 (098) 123-45-67" },
    { icon: Mail, label: "Email", value: "info@autonex.com.ua" },
    { icon: Clock, label: "Графік", value: "Пн-Пт: 9:00 - 18:00, Сб: 10:00 - 15:00" },
  ];

  const socials = [
    { icon: MessageCircle, label: "Telegram", color: "bg-blue-500" },
    { icon: MessageCircle, color: "bg-purple-500" },
    { icon: MessageCircle, color: "bg-green-500" },
    { icon: SendIcon, color: "bg-[#25D366]" },
  ];

  return (
    <div className="min-h-screen">
      <Header />
      <section className="pt-24 pb-12 px-4">
        <div className="container">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          {/* Hero */}
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-black mb-4">Контакти</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Маєте питання? Напишіть нам — ми завжди на зв'язку та готові допомогти
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="space-y-8">
              <div className="grid sm:grid-cols-2 gap-4">
                {contacts.map((contact, i) => (
                  <Card key={i} className="bg-card border-border">
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <contact.icon className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">{contact.label}</p>
                          <p className="font-medium">{contact.value}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Social */}
              <Card className="bg-card border-border">
                <CardContent className="pt-6">
                  <h3 className="font-semibold mb-4">Напишіть нам</h3>
                  <div className="flex gap-3">
                    {socials.map((social, i) => (
                      <a
                        key={i}
                        href="#"
                        className={`w-10 h-10 rounded-lg ${social.color} flex items-center justify-center text-white hover:opacity-90 transition-opacity`}
                        title={social.label || "Написати"}
                      >
                        <social.icon className="w-5 h-5" />
                      </a>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-3">
                    Відповідаємо протягом 15 хвилин у робочий час
                  </p>
                </CardContent>
              </Card>

              {/* Map placeholder */}
              <Card className="bg-card border-border overflow-hidden">
                <div className="h-48 bg-secondary flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">Карта</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Contact Form */}
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <h3 className="text-xl font-bold mb-6">Форма зворотного зв'язку</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Ім'я</Label>
                      <Input
                        id="name"
                        placeholder="Ваше ім'я"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Телефон</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+38 (0XX) XXX-XX-XX"
                        value={formData.phone}
                        onChange={handlePhoneChange}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="topic">Тема</Label>
                    <Select value={formData.topic} onValueChange={(v) => setFormData({ ...formData, topic: v })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Оберіть тему" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">Загальне питання</SelectItem>
                        <SelectItem value="calculator">Розрахунок вартості</SelectItem>
                        <SelectItem value="order">Замовлення авто</SelectItem>
                        <SelectItem value="tracking">Відстеження доставки</SelectItem>
                        <SelectItem value="partnership">Партнерство</SelectItem>
                        <SelectItem value="other">Інше</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Повідомлення</Label>
                    <Textarea
                      id="message"
                      placeholder="Опишіть ваше питання..."
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" size="lg" className="w-full">
                    <Send className="w-4 h-4 mr-2" /> Надіслати повідомлення
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-black mb-6">Про компанію AutoNex</h2>
              <p className="text-muted-foreground mb-4">
                Ми — команда професіоналів з понад 10-річним досвідом у сфері доставки автомобілів 
                з США та Європи. За цей час ми допомогли тисячам клієнтів отримати своє ідеальне авто.
              </p>
              <p className="text-muted-foreground mb-6">
                Наша мета — зробити процес купівлі та доставки авто максимально прозорим, зручним 
                та безпечним для кожного клієнта. Ми беремо на себе всі турботи: від підбору авто 
                на аукціоні до доставки до ваших дверей.
              </p>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-card rounded-lg border border-border">
                  <p className="text-3xl font-black text-primary">10+</p>
                  <p className="text-sm text-muted-foreground">років досвіду</p>
                </div>
                <div className="text-center p-4 bg-card rounded-lg border border-border">
                  <p className="text-3xl font-black text-primary">2500+</p>
                  <p className="text-sm text-muted-foreground">авто доставлено</p>
                </div>
                <div className="text-center p-4 bg-card rounded-lg border border-border">
                  <p className="text-3xl font-black text-primary">98%</p>
                  <p className="text-sm text-muted-foreground">клієнтів задоволені</p>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="aspect-square bg-secondary rounded-xl flex items-center justify-center">
                <span className="text-muted-foreground">Фото 1</span>
              </div>
              <div className="aspect-square bg-secondary rounded-xl flex items-center justify-center">
                <span className="text-muted-foreground">Фото 2</span>
              </div>
              <div className="aspect-square bg-secondary rounded-xl flex items-center justify-center">
                <span className="text-muted-foreground">Фото 3</span>
              </div>
              <div className="aspect-square bg-secondary rounded-xl flex items-center justify-center">
                <span className="text-muted-foreground">Фото 4</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Contacts;