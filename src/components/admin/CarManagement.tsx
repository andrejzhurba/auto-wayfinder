import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { getCars, updateCar, deleteCar, addCar, uploadCarImage, Car, formatCarPrice, optimizeImage } from "@/lib/cars";
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  X, 
  Image as ImageIcon,
  Loader2,
  ExternalLink,
  Zap
} from "lucide-react";

const CarManagement = () => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Partial<Car> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadCars();
  }, []);

  const loadCars = async () => {
    setLoading(true);
    const data = await getCars(100);
    setCars(data);
    setLoading(false);
  };

  const handleMigrateToWebP = async () => {
    if (!window.confirm("Це завантажить усі поточні фото, стисне їх до 1200px, конвертує у WebP та оновить базу. Продовжити?")) return;
    
    setIsMigrating(true);
    toast({ title: "Міграція почалася", description: "Оптимізуємо зображення... Будь ласка, не закривайте сторінку." });
    
    let processedCount = 0;
    try {
      for (const car of cars) {
        let needsUpdate = false;
        const updatedImages: string[] = [];
        
        // 1. Process all images for this car
        const imagesToProcess = car.images || (car.image ? [car.image] : []);
        
        for (const imgUrl of imagesToProcess) {
          if (imgUrl.includes('.webp') || imgUrl.includes('unsplash')) {
            updatedImages.push(imgUrl);
            continue;
          }
          
          try {
            // Fetch original image
            const response = await fetch(imgUrl);
            const blob = await response.blob();
            const file = new File([blob], "image.png", { type: blob.type });
            
            // Upload optimized version (uploadCarImage now handles WebP conversion)
            const newUrl = await uploadCarImage(file);
            if (newUrl) {
              updatedImages.push(newUrl);
              needsUpdate = true;
            } else {
              updatedImages.push(imgUrl);
            }
          } catch (e) {
            console.error(`Failed to migrate image: ${imgUrl}`, e);
            updatedImages.push(imgUrl);
          }
        }
        
        if (needsUpdate) {
          const mainImage = updatedImages[0] || car.image;
          await updateCar(car.id, { 
            images: updatedImages, 
            image: mainImage 
          });
          processedCount++;
        }
      }
      
      toast({ title: "Успішно", description: `Оптимізовано ${processedCount} автомобілів` });
      loadCars();
    } catch (error) {
      toast({ title: "Помилка", description: "Під час міграції стався збій", variant: "destructive" });
    } finally {
      setIsMigrating(false);
    }
  };

  const handleEdit = (car: Car) => {
    setEditingCar({ ...car });
    setIsEditDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingCar({
      title: "",
      price: 0,
      image: "",
      images: [],
      year: new Date().getFullYear(),
      location: "",
      description: "",
      vin: "",
      lot_number: "",
      transmission: "Автомат",
      drive: "AWD",
      fuel_type: "Бензин",
      engine: "",
      primary_damage: "",
      secondary_damage: "",
      keys: "Так",
    });
    setIsEditDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingCar?.title || !editingCar?.price) {
      toast({
        title: "Помилка",
        description: "Назва та ціна є обов'язковими",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      const result = ('id' in editingCar && editingCar.id) 
        ? await updateCar(editingCar.id, editingCar)
        : await addCar(editingCar as Omit<Car, 'id' | 'created_at'>);

      if (result) {
        toast({ title: "Успішно", description: editingCar.id ? "Автомобіль оновлено" : "Автомобіль додано" });
        setIsEditDialogOpen(false);
        loadCars();
      } else {
        toast({ title: "Помилка", description: "Не вдалося зберегти зміни", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Помилка", description: "Сталася технічна помилка", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Ви впевнені, що хочете видалити цей автомобіль?")) {
      const success = await deleteCar(id);
      if (success) {
        toast({ title: "Видалено", description: "Автомобіль видалено з бази" });
        loadCars();
      } else {
        toast({ title: "Помилка", description: "Не вдалося видалити автомобіль", variant: "destructive" });
      }
    }
  };

  const handleImageDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    handleImageFiles(files);
  };

  const handleImageFiles = async (files: File[]) => {
    toast({
      title: "Завантаження...",
      description: `Завантажуємо ${files.length} фото на сервер`,
    });

    const uploadPromises = files.map(file => uploadCarImage(file));
    const urls = await Promise.all(uploadPromises);
    const validUrls = urls.filter((url): url is string => url !== null);

    setEditingCar(prev => ({
      ...prev,
      images: [...(prev?.images || []), ...validUrls],
      image: prev?.image || validUrls[0] // Set first image as main if not set
    }));

    if (validUrls.length < files.length) {
      toast({
        title: "Попередження",
        description: "Деякі фото не вдалося завантажити",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Успішно",
        description: "Всі фото завантажено",
      });
    }
  };

  const removeImage = (index: number) => {
    setEditingCar(prev => {
      const newImages = [...(prev?.images || [])];
      newImages.splice(index, 1);
      return {
        ...prev,
        images: newImages,
        image: prev?.image === prev?.images?.[index] ? (newImages[0] || "") : prev?.image
      };
    });
  };

  const filteredCars = cars.filter(car => 
    car.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    car.vin?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Пошук авто за назвою або VIN..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleMigrateToWebP} 
            disabled={isMigrating || loading}
            className="border-primary text-primary hover:bg-primary/10"
          >
            {isMigrating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Zap className="w-4 h-4 mr-2" />}
            Оптимізувати фото (WebP)
          </Button>
          <Button onClick={handleAddNew}>
            <Plus className="w-4 h-4 mr-2" /> Додати авто
          </Button>
        </div>
      </div>

      <Card className="bg-card border-border">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[80px]">Фото</TableHead>
                <TableHead>Назва / Модель</TableHead>
                <TableHead>VIN</TableHead>
                <TableHead>Ціна</TableHead>
                <TableHead>Рік</TableHead>
                <TableHead>Статус</TableHead>
                <TableHead className="text-right">Дії</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    Завантаження автомобілів...
                  </TableCell>
                </TableRow>
              ) : filteredCars.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                    Автомобілів не знайдено
                  </TableCell>
                </TableRow>
              ) : (
                filteredCars.map((car) => (
                  <TableRow key={car.id}>
                    <TableCell>
                      <div className="w-12 h-12 rounded overflow-hidden bg-secondary">
                        <img src={car.image} alt={car.title} className="w-full h-full object-cover" />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{car.title}</span>
                        <span className="text-[10px] text-muted-foreground uppercase">{car.location}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{car.vin || "—"}</TableCell>
                    <TableCell>{formatCarPrice(car.price)}</TableCell>
                    <TableCell>{car.year}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{car.status || "available"}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="w-8 h-8" asChild>
                          <a href={`/car/${car.id}`} target="_blank" rel="noreferrer">
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        </Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8" onClick={() => handleEdit(car)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="w-8 h-8 text-destructive hover:text-destructive" onClick={() => handleDelete(car.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCar?.id ? "Редагування авто" : "Додати нове авто"}</DialogTitle>
            <DialogDescription>Заповніть інформацію про автомобіль. Всі зміни відобразяться на публічній сторінці.</DialogDescription>
          </DialogHeader>

          {editingCar && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Назва (Марка та Модель)</Label>
                  <Input 
                    id="title" 
                    value={editingCar.title} 
                    onChange={(e) => setEditingCar({ ...editingCar, title: e.target.value })} 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="price">Ціна на аукціоні ($)</Label>
                    <Input 
                      id="price" 
                      type="number" 
                      value={editingCar.price} 
                      onChange={(e) => setEditingCar({ ...editingCar, price: Number(e.target.value) })} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year">Рік</Label>
                    <Input 
                      id="year" 
                      type="number" 
                      value={editingCar.year} 
                      onChange={(e) => setEditingCar({ ...editingCar, year: Number(e.target.value) })} 
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="mileage">Пробіг (км)</Label>
                    <Input 
                      id="mileage" 
                      type="number" 
                      value={editingCar.mileage} 
                      onChange={(e) => setEditingCar({ ...editingCar, mileage: Number(e.target.value) })} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Локація</Label>
                    <Input 
                      id="location" 
                      value={editingCar.location} 
                      onChange={(e) => setEditingCar({ ...editingCar, location: e.target.value })} 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Опис автомобіля</Label>
                  <Textarea 
                    id="description" 
                    rows={4} 
                    value={editingCar.description} 
                    onChange={(e) => setEditingCar({ ...editingCar, description: e.target.value })} 
                    placeholder="Детальний опис технічного стану та комплектації..."
                  />
                </div>
                
                <div className="space-y-4 pt-4 border-t border-border">
                  <h4 className="font-bold text-sm">Технічні деталі</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="vin">VIN номер</Label>
                      <Input id="vin" value={editingCar.vin} onChange={(e) => setEditingCar({ ...editingCar, vin: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lot_number">Номер лоту</Label>
                      <Input id="lot_number" value={editingCar.lot_number} onChange={(e) => setEditingCar({ ...editingCar, lot_number: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="engine">Двигун</Label>
                      <Input id="engine" value={editingCar.engine} onChange={(e) => setEditingCar({ ...editingCar, engine: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="transmission">Коробка передач</Label>
                      <Input id="transmission" value={editingCar.transmission} onChange={(e) => setEditingCar({ ...editingCar, transmission: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="drive">Привід</Label>
                      <Input id="drive" value={editingCar.drive} onChange={(e) => setEditingCar({ ...editingCar, drive: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fuel_type">Тип палива</Label>
                      <Input id="fuel_type" value={editingCar.fuel_type} onChange={(e) => setEditingCar({ ...editingCar, fuel_type: e.target.value })} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label>Фотографії автомобіля</Label>
                <div 
                  className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary/50 transition-colors cursor-pointer bg-secondary/10"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleImageDrop}
                  onClick={() => document.getElementById('file-upload')?.click()}
                >
                  <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm font-medium">Перетягніть фото сюди або натисніть для вибору</p>
                  <p className="text-xs text-muted-foreground mt-1">Підтримується завантаження декількох файлів одночасно</p>
                  <input 
                    id="file-upload" 
                    type="file" 
                    multiple 
                    className="hidden" 
                    onChange={(e) => handleImageFiles(Array.from(e.target.files || []))}
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {editingCar.images?.map((img, index) => (
                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden group border border-border">
                      <img src={img} alt={`Car ${index}`} className="w-full h-full object-cover" />
                      <button 
                        className="absolute top-1 right-1 bg-destructive text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(index)}
                      >
                        <X className="w-3 h-3" />
                      </button>
                      {editingCar.image === img && (
                        <div className="absolute bottom-0 left-0 right-0 bg-primary/80 text-white text-[10px] py-0.5 text-center font-bold">
                          Головне
                        </div>
                      )}
                      {editingCar.image !== img && (
                        <button 
                          className="absolute bottom-1 left-1 bg-black/60 text-white text-[8px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => setEditingCar({ ...editingCar, image: img })}
                        >
                          Зробити головним
                        </button>
                      )}
                    </div>
                  ))}
                  {(!editingCar.images || editingCar.images.length === 0) && (
                    <div className="col-span-3 py-10 flex flex-col items-center justify-center border border-border rounded-lg text-muted-foreground">
                      <ImageIcon className="w-8 h-8 mb-2 opacity-20" />
                      <p className="text-xs">Фотографії ще не додано</p>
                    </div>
                  )}
                </div>

                <div className="space-y-4 pt-4 border-t border-border">
                  <h4 className="font-bold text-sm">Пошкодження</h4>
                  <div className="space-y-2">
                    <Label htmlFor="primary_damage">Основне пошкодження</Label>
                    <Input id="primary_damage" value={editingCar.primary_damage} onChange={(e) => setEditingCar({ ...editingCar, primary_damage: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="secondary_damage">Другорядне пошкодження</Label>
                    <Input id="secondary_damage" value={editingCar.secondary_damage} onChange={(e) => setEditingCar({ ...editingCar, secondary_damage: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="keys">Наявність ключів</Label>
                    <Input id="keys" value={editingCar.keys} onChange={(e) => setEditingCar({ ...editingCar, keys: e.target.value })} />
                  </div>
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Скасувати</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              <span>{editingCar?.id ? "Зберегти зміни" : "Додати авто"}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CarManagement;
