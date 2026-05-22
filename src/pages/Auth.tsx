import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Eye, EyeOff, Mail, Lock, User, Phone, Building2, ArrowLeft, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

const validatePhone = (phone: string): boolean => {
  const cleaned = phone.replace(/\D/g, "");
  return cleaned.length >= 10 && !/^0+$/.test(cleaned);
};

const formatPhone = (value: string): string => {
  const cleaned = value.replace(/\D/g, "");
  if (cleaned.length === 0) return "";
  if (cleaned.length <= 3) return `+${cleaned}`;
  if (cleaned.length <= 5) return `+${cleaned.slice(0, 3)} (${cleaned.slice(3)}`;
  if (cleaned.length <= 7) return `+${cleaned.slice(0, 3)} (${cleaned.slice(3, 5)}) ${cleaned.slice(5)}`;
  return `+${cleaned.slice(0, 3)} (${cleaned.slice(3, 5)}) ${cleaned.slice(5, 8)}-${cleaned.slice(8, 10)}-${cleaned.slice(10, 12)}`;
};

const Auth = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    password: "",
    confirmPassword: "",
    type: "retail" as "retail" | "wholesale",
    agreeTerms: false,
  });

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setRegisterData({ ...registerData, phone: formatted });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginData.email || !loginData.password) {
      toast({
        title: "Помилка",
        description: "Будь ласка, заповніть всі поля",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginData.email,
        password: loginData.password,
      });

      if (error) throw error;

      toast({
        title: "Успіх",
        description: "Ви успішно увійшли!",
      });

      // Save to localStorage for cabinet consistency (until we refactor cabinet to use session)
      if (data.user) {
        localStorage.setItem('user_data', JSON.stringify({
          name: data.user.user_metadata.full_name || data.user.email,
          email: data.user.email,
          phone: data.user.user_metadata.phone || "",
          type: data.user.user_metadata.type || "retail"
        }));
      }

      setTimeout(() => navigate("/cabinet"), 1000);
    } catch (error: any) {
      toast({
        title: "Помилка входу",
        description: error.message || "Неправильний email або пароль",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerData.name || !registerData.email || !registerData.phone || !registerData.password) {
      toast({
        title: "Помилка",
        description: "Будь ласка, заповніть всі обов'язкові поля",
        variant: "destructive",
      });
      return;
    }
    if (!validatePhone(registerData.phone)) {
      toast({
        title: "Помилка",
        description: "Введіть коректний номер телефону (мін. 10 цифр)",
        variant: "destructive",
      });
      return;
    }
    if (registerData.password !== registerData.confirmPassword) {
      toast({
        title: "Помилка",
        description: "Паролі не співпадають",
        variant: "destructive",
      });
      return;
    }
    if (registerData.password.length < 6) {
      toast({
        title: "Помилка",
        description: "Пароль повинен містити мінімум 6 символів",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: registerData.email,
        password: registerData.password,
        options: {
          data: {
            full_name: registerData.name,
            phone: registerData.phone,
            type: registerData.type,
            company: registerData.company,
          }
        }
      });

      if (error) throw error;

      toast({
        title: "Успіх",
        description: "Реєстрація успішна! Ласкаво просимо.",
      });
      
      // Persistence for cabinet
      localStorage.setItem('user_data', JSON.stringify({
        name: registerData.name,
        email: registerData.email,
        phone: registerData.phone,
        type: registerData.type
      }));

      setTimeout(() => navigate("/cabinet"), 1500);
    } catch (error: any) {
      toast({
        title: "Помилка реєстрації",
        description: error.message || "Не вдалося створити обліковий запис",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <section className="pt-24 pb-12 px-4">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 -ml-2">
          <ArrowLeft className="w-4 h-4 mr-2" /> Назад
        </Button>
        <div className="container max-w-md">
          <Card className="bg-card border-border">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-black">Ласкаво просимо</CardTitle>
              <CardDescription>Увійдіть або зареєструйтеся для доступу до кабінету</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="login">Вхід</TabsTrigger>
                  <TabsTrigger value="register">Реєстрація</TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="login-email"
                          type="email"
                          placeholder="your@email.com"
                          className="pl-10"
                          value={loginData.email}
                          onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Пароль</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="login-password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Введіть пароль"
                          className="pl-10 pr-10"
                          value={loginData.password}
                          onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Checkbox id="remember" />
                        <Label htmlFor="remember" className="text-sm cursor-pointer">Запам'ятати мене</Label>
                      </div>
                      <Link to="/auth?tab=reset" className="text-sm text-primary hover:underline">
                        Забули пароль?
                      </Link>
                    </div>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Увійти
                    </Button>
                  </form>
                  <div className="mt-4 text-center text-sm text-muted-foreground">
                    Немає облікового запису?{" "}
                    <button onClick={() => document.querySelector('[data-value="register"]')?.click()} className="text-primary hover:underline">
                      Зареєструватися
                    </button>
                  </div>
                </TabsContent>

                <TabsContent value="register">
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reg-name">Ім'я та прізвище</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="reg-name"
                          placeholder="Олександр Петренко"
                          className="pl-10"
                          value={registerData.name}
                          onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                          required
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="reg-email"
                          type="email"
                          placeholder="your@email.com"
                          className="pl-10"
                          value={registerData.email}
                          onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                          required
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-phone">Телефон</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="reg-phone"
                          type="tel"
                          placeholder="+38 (0XX) XXX-XX-XX"
                          className="pl-10"
                          value={registerData.phone}
                          onChange={handlePhoneChange}
                          required
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-company">Компанія (для оптових клієнтів)</Label>
                      <div className="relative">
                        <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="reg-company"
                          placeholder="ТОВ 'АвтоДіл'"
                          className="pl-10"
                          value={registerData.company}
                          onChange={(e) => setRegisterData({ ...registerData, company: e.target.value })}
                          disabled={isLoading}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Тип клієнта</Label>
                      <div className="flex gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="clientType"
                            value="retail"
                            checked={registerData.type === "retail"}
                            onChange={() => setRegisterData({ ...registerData, type: "retail" })}
                            className="accent-primary"
                            disabled={isLoading}
                          />
                          <span className="text-sm">Роздріб</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="clientType"
                            value="wholesale"
                            checked={registerData.type === "wholesale"}
                            onChange={() => setRegisterData({ ...registerData, type: "wholesale" })}
                            className="accent-primary"
                            disabled={isLoading}
                          />
                          <span className="text-sm">Опт</span>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-password">Пароль</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="reg-password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Мінімум 8 символів"
                          className="pl-10 pr-10"
                          value={registerData.password}
                          onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                          required
                          disabled={isLoading}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                          disabled={isLoading}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-confirm">Підтвердження пароля</Label>
                      <Input
                        id="reg-confirm"
                        type="password"
                        placeholder="Повторіть пароль"
                        value={registerData.confirmPassword}
                        onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="flex items-start gap-2">
                      <Checkbox
                        id="agree"
                        checked={registerData.agreeTerms}
                        onCheckedChange={(checked) => setRegisterData({ ...registerData, agreeTerms: checked as boolean })}
                        disabled={isLoading}
                      />
                      <Label htmlFor="agree" className="text-sm cursor-pointer leading-tight">
                        Я погоджуюсь з{" "}
                        <Link to="/terms" className="text-primary hover:underline">Умовами використання</Link>
                        {" "}та{" "}
                        <Link to="/privacy" className="text-primary hover:underline">Політикою конфіденційності</Link>
                      </Label>
                    </div>
                    <Button type="submit" className="w-full" disabled={!registerData.agreeTerms || isLoading}>
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Зареєструватися
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter className="justify-center">
              <p className="text-xs text-muted-foreground text-center">
                Після реєстрації ви отримаєте доступ до персонального кабінету для відстеження замовлень
              </p>
            </CardFooter>
          </Card>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Auth;