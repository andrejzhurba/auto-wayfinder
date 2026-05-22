import { useState } from "react";
import { Link } from "react-router-dom";
import Header from "@/components/landing/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CarManagement from "@/components/admin/CarManagement";
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  TrendingUp,
  DollarSign,
  Package,
  Truck,
  AlertCircle,
  Search,
  MoreHorizontal,
  Eye,
  CheckCircle2,
  XCircle,
  Car as CarIcon,
} from "lucide-react";

interface Order {
  id: string;
  client: string;
  car: string;
  origin: string;
  destination: string;
  amount: number;
  status: "new" | "processing" | "shipped" | "customs" | "delivered";
  date: string;
}

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  type: "retail" | "wholesale";
  totalOrders: number;
  totalSpent: number;
}

const mockOrders: Order[] = [
  { id: "AN-2024-061", client: "Олександр Петренко", car: "Lexus RX 350 2024", origin: "США", destination: "Київ", amount: 55000, status: "processing", date: "28.03.2025" },
  { id: "AN-2024-060", client: "Марія Коваленко", car: "Honda Accord 2023", origin: "США", destination: "Одеса", amount: 28000, status: "shipped", date: "25.03.2025" },
  { id: "AN-2024-059", client: "ТОВ 'АвтоТрейд'", car: "Toyota Camry 2024 (5 шт.)", origin: "Японія", destination: "Львів", amount: 125000, status: "new", date: "29.03.2025" },
  { id: "AN-2024-058", client: "Іванчук Андрій", car: "Mercedes C300 2022", origin: "Німеччина", destination: "Харків", amount: 35000, status: "customs", date: "15.03.2025" },
  { id: "AN-2024-057", client: "Сергій Воронін", car: "BMW X3 2023", origin: "США", destination: "Дніпро", amount: 42000, status: "delivered", date: "01.03.2025" },
  { id: "AN-2024-056", client: "ТОВ 'ЕкоАвто'", car: "Tesla Model Y (3 шт.)", origin: "США", destination: "Київ", amount: 135000, status: "shipped", date: "20.03.2025" },
];

const mockClients: Client[] = [
  { id: "1", name: "Олександр Петренко", email: "alex@email.com", phone: "+38 (097) 123-45-67", type: "retail", totalOrders: 12, totalSpent: 285000 },
  { id: "2", name: "ТОВ 'АвтоТрейд'", email: "info@autotrade.ua", phone: "+38 (044) 123-45-67", type: "wholesale", totalOrders: 45, totalSpent: 1250000 },
  { id: "3", name: "Марія Коваленко", email: "maria@email.com", phone: "+38 (093) 987-65-43", type: "retail", totalOrders: 3, totalSpent: 75000 },
  { id: "4", name: "ТОВ 'ЕкоАвто'", email: "eko@auto.ua", phone: "+38 (050) 111-22-33", type: "wholesale", totalOrders: 28, totalSpent: 890000 },
];

const getStatusBadge = (status: Order["status"]) => {
  const config = {
    new: { label: "Нове", variant: "destructive" as const },
    processing: { label: "В обробці", variant: "outline" as const },
    shipped: { label: "В дорозі", variant: "default" as const },
    customs: { label: "Митниця", variant: "secondary" as const },
    delivered: { label: "Доставлено", variant: "default" as const },
  };
  return config[status];
};

const Admin = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const stats = [
    { title: "Активні замовлення", value: "24", icon: Package, color: "bg-blue-500" },
    { title: "Авто в каталозі", value: "128", icon: CarIcon, color: "bg-orange-500" },
    { title: "Доходи цього місяця", value: "$485k", icon: DollarSign, color: "bg-green-500" },
    { title: "Нові клієнти", value: "+12", icon: Users, color: "bg-purple-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="pt-24 pb-12 container">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black">Адмін-панель</h1>
            <p className="text-muted-foreground">Керування замовленнями, клієнтами та каталогом авто</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <TrendingUp className="w-4 h-4 mr-2" /> Звіти
            </Button>
            <Button>
              <Package className="w-4 h-4 mr-2" /> Нове замовлення
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => (
            <Card key={i} className="bg-card border-border">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                    <stat.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Tabs */}
        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList>
            <TabsTrigger value="orders" className="gap-2">
              <ShoppingCart className="w-4 h-4" /> Замовлення
            </TabsTrigger>
            <TabsTrigger value="cars" className="gap-2">
              <CarIcon className="w-4 h-4" /> Автопарк
            </TabsTrigger>
            <TabsTrigger value="clients" className="gap-2">
              <Users className="w-4 h-4" /> Клієнти
            </TabsTrigger>
            <TabsTrigger value="stats" className="gap-2">
              <LayoutDashboard className="w-4 h-4" /> Статистика
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <Card className="bg-card border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <CardTitle>Всі замовлення</CardTitle>
                  <div className="relative w-full max-sm:max-w-none max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="Пошук замовлення..."
                      className="pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Клієнт</TableHead>
                      <TableHead>Авто</TableHead>
                      <TableHead>Маршрут</TableHead>
                      <TableHead>Сума</TableHead>
                      <TableHead>Статус</TableHead>
                      <TableHead>Дата</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>{order.client}</TableCell>
                        <TableCell>{order.car}</TableCell>
                        <TableCell className="text-sm">
                          <span className="text-muted-foreground">{order.origin}</span>
                          <span className="mx-1">→</span>
                          <span>{order.destination}</span>
                        </TableCell>
                        <TableCell className="font-medium">${order.amount.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={getStatusBadge(order.status).variant}>
                            {getStatusBadge(order.status).label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{order.date}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="w-8 h-8">
                              <Eye className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="w-8 h-8">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cars">
            <CarManagement />
          </TabsContent>

          <TabsContent value="clients">
            <Card className="bg-card border-border">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <CardTitle>Клієнти</CardTitle>
                  <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Пошук клієнта..." className="pl-10" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ім'я / Компанія</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Телефон</TableHead>
                      <TableHead>Тип</TableHead>
                      <TableHead>Замовлень</TableHead>
                      <TableHead>Витрачено</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mockClients.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>{client.email}</TableCell>
                        <TableCell>{client.phone}</TableCell>
                        <TableCell>
                          <Badge variant={client.type === "wholesale" ? "default" : "secondary"}>
                            {client.type === "wholesale" ? "Опт" : "Роздріб"}
                          </Badge>
                        </TableCell>
                        <TableCell>{client.totalOrders}</TableCell>
                        <TableCell className="font-medium">${client.totalSpent.toLocaleString()}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">Деталі</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>Замовлення по статусу</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries({ new: 5, processing: 8, shipped: 12, customs: 3, delivered: 156 }).map(([status, count]) => (
                      <div key={status} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${status === "new" ? "bg-red-500" : status === "processing" ? "bg-yellow-500" : status === "shipped" ? "bg-blue-500" : status === "customs" ? "bg-purple-500" : "bg-green-500"}`} />
                          <span className="text-sm capitalize">{status === "new" ? "Нові" : status === "processing" ? "В обробці" : status === "shipped" ? "В дорозі" : status === "customs" ? "На митниці" : "Доставлено"}</span>
                        </div>
                        <span className="font-medium">{count}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>Доходи</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Графіки доходів</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;