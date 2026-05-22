import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/landing/Header";
import Footer from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import {
  User as UserIcon,
  Package,
  Truck,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
  Search,
  Calendar,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Clock,
  ArrowLeft,
  Loader2,
} from "lucide-react";

interface Order {
  id: string;
  car: string;
  date: string;
  status: "pending" | "processing" | "shipped" | "delivered" | "customs";
  amount: number;
  progress: number;
}

interface UserData {
  name: string;
  email: string;
  phone: string;
  type: "retail" | "wholesale";
  company?: string;
  totalOrders: number;
  totalSpent: number;
}

const mockOrders: Order[] = [
  {
    id: "AN-2024-001",
    car: "BMW X5 2023 xDrive40i",
    date: "12.03.2025",
    status: "shipped",
    amount: 45000,
    progress: 60,
  },
  {
    id: "AN-2024-042",
    car: "Mercedes GLE 2022 400d",
    date: "01.03.2025",
    status: "delivered",
    amount: 52000,
    progress: 100,
  },
  {
    id: "AN-2024-055",
    car: "Tesla Model 3 Long Range",
    date: "25.03.2025",
    status: "customs",
    amount: 38000,
    progress: 85,
  },
  {
    id: "AN-2024-061",
    car: "Lexus RX 350 2024",
    date: "28.03.2025",
    status: "processing",
    amount: 55000,
    progress: 25,
  },
];

const getStatusBadge = (status: Order["status"]) => {
  const config = {
    pending: { label: "Очікує", variant: "secondary" as const },
    processing: { label: "В обробці", variant: "outline" as const },
    shipped: { label: "В дорозі", variant: "default" as const },
    customs: { label: "На митниці", variant: "secondary" as const },
    delivered: { label: "Доставлено", variant: "default" as const },
  };
  return config[status];
};

const Cabinet = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<UserData | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [settingsForm, setSettingsForm] = useState({
    name: "",
    phone: "",
    password: "",
  });
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      const { data: { user: sbUser } } = await supabase.auth.getUser();
      
      if (sbUser) {
        setUser({
          name: sbUser.user_metadata.full_name || sbUser.email?.split('@')[0] || "Користувач",
          email: sbUser.email || "",
          phone: sbUser.user_metadata.phone || "",
          type: sbUser.user_metadata.type || "retail",
          company: sbUser.user_metadata.company,
          totalOrders: 0,
          totalSpent: 0,
        });

        setSettingsForm({
          name: sbUser.user_metadata.full_name || "",
          phone: sbUser.user_metadata.phone || "",
          password: "",
        });

        // Fetch Orders
        const { data: ordersData } = await supabase
          .from('orders')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (ordersData) {
          setOrders(ordersData.map(o => ({
            id: o.order_number,
            car: o.car_name,
            date: new Date(o.created_at).toLocaleDateString('uk-UA'),
            status: o.status,
            amount: o.amount,
            progress: o.progress
          })));
        }

        // Fetch Documents
        const { data: docsData } = await supabase
          .from('documents')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (docsData) {
          setDocuments(docsData.map(d => ({
            name: d.name,
            date: new Date(d.created_at).toLocaleDateString('uk-UA'),
            size: "PDF",
            url: d.url
          })));
        }
      } else {
        // Fallback to demo data
        const saved = localStorage.getItem('user_data');
        if (saved) {
          const parsed = JSON.parse(saved);
          setUser({
            ...parsed,
            totalOrders: 3,
            totalSpent: 135000,
          });
          setOrders(mockOrders);
        }
      }
      setIsLoading(false);
    };

    fetchData();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('user_data');
    navigate('/auth');
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    
    try {
      const updateData: any = {
        data: {
          full_name: settingsForm.name,
          phone: settingsForm.phone,
        }
      };
      
      if (settingsForm.password) {
        updateData.password = settingsForm.password;
      }
      
      const { error } = await supabase.auth.updateUser(updateData);
      
      if (error) throw error;
      
      toast.success("Налаштування успішно оновлено");
      
      // Update local state
      if (user) {
        setUser({
          ...user,
          name: settingsForm.name,
          phone: settingsForm.phone,
        });
      }
      
      setSettingsForm(prev => ({ ...prev, password: "" }));
    } catch (error: any) {
      toast.error(error.message || "Сталася помилка при оновленні");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDownload = (docName: string, docUrl?: string) => {
    if (!docUrl) {
      alert("Файл документа ще не завантажений на сервер");
      return;
    }
    
    // Создаем невидимую ссылку для скачивания
    const link = document.body.appendChild(document.createElement('a'));
    link.href = docUrl;
    link.target = '_blank';
    link.download = docName;
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
          <p className="text-muted-foreground animate-pulse">Завантаження кабінету...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="max-w-md w-full text-center p-8 border-border">
          <AlertCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Доступ обмежено</h2>
          <p className="text-muted-foreground mb-6">Будь ласка, увійдіть у свій акаунт, щоб переглянути особистий кабінет</p>
          <Button onClick={() => navigate('/auth')} className="w-full">
            Перейти до входу
          </Button>
        </Card>
      </div>
    );
  }

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "processing":
        return <AlertCircle className="w-4 h-4" />;
      case "shipped":
        return <Truck className="w-4 h-4" />;
      case "customs":
        return <FileText className="w-4 h-4" />;
      case "delivered":
        return <CheckCircle2 className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <section className="pt-24 pb-12 px-4">
        <div className="container">
          <Button variant="ghost" onClick={() => navigate(-1)} className="mb-4 -ml-2">
            <ArrowLeft className="w-4 h-4 mr-2" /> Назад
          </Button>
          {/* User Info Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center">
                <UserIcon className="w-8 h-8 text-primary" />
              </div>
              <div>
                <h2 className="text-xl font-bold">{user.name}</h2>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                <Badge variant={user.type === "wholesale" ? "default" : "secondary"} className="mt-1">
                  {user.type === "wholesale" ? "Опт" : "Роздріб"}
                </Badge>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" size="sm">
                <Settings className="w-4 h-4 mr-2" /> Налаштування
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" /> Вийти
              </Button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Package className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Активні замовлення</p>
                    <p className="text-2xl font-bold">{orders.filter(o => o.status !== "delivered").length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Доставлено</p>
                    <p className="text-2xl font-bold">{orders.filter(o => o.status === "delivered").length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Загалом витрачено</p>
                    <p className="text-2xl font-bold">${orders.reduce((sum, o) => sum + o.amount, 0).toLocaleString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Знижка</p>
                    <p className="text-2xl font-bold">{user.type === "wholesale" ? "15%" : "5%"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Tabs defaultValue="orders" className="space-y-6">
            <TabsList className="bg-secondary">
              <TabsTrigger value="orders" className="gap-2">
                <Package className="w-4 h-4" /> Мої замовлення
              </TabsTrigger>
              <TabsTrigger value="tracking" className="gap-2">
                <Truck className="w-4 h-4" /> Відстеження
              </TabsTrigger>
              <TabsTrigger value="documents" className="gap-2">
                <FileText className="w-4 h-4" /> Документи
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2">
                <Settings className="w-4 h-4" /> Налаштування
              </TabsTrigger>
            </TabsList>

            <TabsContent value="orders" className="space-y-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="relative flex-1 max-w-sm">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="Пошук замовлення..." className="pl-10" />
                </div>
              </div>

              {orders.length > 0 ? orders.map((order) => (
                <Card key={order.id} className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                          <CarIcon className="w-6 h-6 text-muted-foreground" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{order.id}</span>
                            <Badge variant={getStatusBadge(order.status).variant}>
                              {getStatusIcon(order.status)}
                              <span className="ml-1">{getStatusBadge(order.status).label}</span>
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">{order.car}</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            <Calendar className="w-3 h-3 inline mr-1" />
                            {order.date}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Вартість</p>
                          <p className="text-lg font-bold">${order.amount.toLocaleString()}</p>
                        </div>
                        <div className="w-32">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-muted-foreground">Прогрес</span>
                            <span>{order.progress}%</span>
                          </div>
                          <div className="h-2 bg-secondary rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all"
                              style={{ width: `${order.progress}%` }}
                            />
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <div className="text-center py-12 border-2 border-dashed border-border rounded-xl">
                  <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                  <p className="text-muted-foreground">У вас ще немає активних замовлень</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="tracking">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-primary" />
                    Активні доставки
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {orders.filter(o => o.status !== "delivered").map((order) => (
                    <div key={order.id} className="border-b border-border pb-6 last:border-0 last:pb-0">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="font-semibold">{order.car}</p>
                          <p className="text-sm text-muted-foreground">Замовлення {order.id}</p>
                        </div>
                        <Badge variant="default">{order.progress}%</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${order.progress}%` }}
                          />
                        </div>
                        <Link to={`/tracking?id=${order.id}`}>
                          <Button variant="link" size="sm">Деталі</Button>
                        </Link>
                      </div>
                    </div>
                  ))}
                  {orders.filter(o => o.status !== "delivered").length === 0 && (
                    <p className="text-center text-muted-foreground py-8">Немає активних доставок</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="documents">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-primary" />
                    Мої документи
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {documents.length > 0 ? documents.map((doc, i) => (
                    <div key={i} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg hover:bg-secondary transition-colors cursor-pointer">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{doc.name}</p>
                          <p className="text-xs text-muted-foreground">{doc.date} • {doc.size}</p>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDownload(doc.name, doc.url);
                        }}
                      >
                        Завантажити
                      </Button>
                    </div>
                  )) : (
                    <p className="text-center text-muted-foreground py-8">Документи ще не завантажені</p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="settings">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="w-5 h-5 text-primary" />
                    Налаштування профілю
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleUpdateSettings} className="space-y-6 max-w-md">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email (неможливо змінити)</Label>
                      <Input id="email" value={user?.email} disabled className="bg-secondary/50" />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="name">Повне ім'я</Label>
                      <Input 
                        id="name" 
                        value={settingsForm.name} 
                        onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                        placeholder="Іван Іванов"
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phone">Телефон</Label>
                      <Input 
                        id="phone" 
                        value={settingsForm.phone} 
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        placeholder="+380..."
                      />
                    </div>
                    
                    <div className="space-y-2 pt-4 border-t border-border">
                      <Label htmlFor="password">Новий пароль (залиште порожнім, якщо не хочете змінювати)</Label>
                      <Input 
                        id="password" 
                        type="password"
                        value={settingsForm.password} 
                        onChange={(e) => setSettingsForm({ ...settingsForm, password: e.target.value })}
                        placeholder="••••••••"
                      />
                    </div>
                    
                    <Button type="submit" disabled={isUpdating} className="w-full sm:w-auto">
                      {isUpdating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      Зберегти зміни
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>
      <Footer />
    </div>
  );
};

const CarIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.5 2.8C1.4 11.3 1 12.2 1 13v3c0 .6.4 1 1 1h2" />
    <circle cx="7" cy="17" r="2" />
    <circle cx="17" cy="17" r="2" />
  </svg>
);

export default Cabinet;