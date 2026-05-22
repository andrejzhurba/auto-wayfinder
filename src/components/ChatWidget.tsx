import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  MessageCircle,
  X,
  Send,
  Minimize2,
  Maximize2,
  Minus,
  ExternalLink,
  Image as ImageIcon,
  RotateCcw,
} from "lucide-react";
import { getAIResponse, resetConversation } from "@/lib/aiService";
import { findAnswer, Car } from "@/lib/knowledgeBase";
import { useNavigate } from "react-router-dom";
import { formatCarPrice } from "@/lib/cars";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  sender: "user" | "ai";
  text: string;
  time: string;
  carData?: Car[];
}

type ChatState = "idle" | "qualifying_brand" | "qualifying_engine" | "qualifying_budget" | "collecting_phone";

interface UserSpecs {
  brand?: string;
  engine?: string;
  budget?: string;
  phone?: string;
}

const ChatWidget = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatState, setChatState] = useState<ChatState>("idle");
  const [userSpecs, setUserSpecs] = useState<UserSpecs>({});
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen, isMinimized]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      resetConversation();
      const welcomeMsg: Message = {
        id: "welcome",
        sender: "ai",
        text: "Вітаю! 👋 Я AI-асистент Auto Wayfinder. Допоможу розрахувати вартість пригнаного авто «під ключ» або підберу варіанти. Яке авто вас цікавить?",
        time: new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages([welcomeMsg]);
    }
  }, [isOpen]);

  const addAiMessage = (text: string, carData?: Car[]) => {
    const msg: Message = {
      id: Date.now().toString(),
      sender: "ai",
      text,
      time: new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }),
      carData
    };
    setMessages((prev) => [...prev, msg]);
  };

  const validatePhone = (phone: string) => {
    const re = /^\+?[\d\s-]{10,}$/;
    const digits = phone.replace(/\D/g, '');
    return re.test(phone) && digits.length >= 10 && !/^0+$/.test(digits);
  };

  const parseSpecs = (text: string) => {
    const lower = text.toLowerCase();
    const specs: UserSpecs = {};
    
    if (lower.includes("дизель") || lower.includes("diesel")) specs.engine = "Дизель";
    else if (lower.includes("бензин") || lower.includes("petrol") || lower.includes("gasoline")) specs.engine = "Бензин";
    else if (lower.includes("електро") || lower.includes("electric") || lower.includes("tesla")) specs.engine = "Електро";
    else if (lower.includes("гібрид") || lower.includes("hybrid")) specs.engine = "Гібрид";

    const yearMatch = text.match(/\b(19|20)\d{2}\b/);
    if (yearMatch) specs.brand = text; 

    return specs;
  };

  const performAutoSearch = async (text: string) => {
    const { searchCars, filterCarsByPrice } = await import("@/lib/cars");
    const lower = text.toLowerCase();
    
    // Mapping for cyrillic brand names
    const brandMap: Record<string, string> = {
      "тесл": "tesla",
      "нисан": "nissan",
      "ніссан": "nissan",
      "нісан": "nissan",
      "бмв": "bmw",
      "ауді": "audi",
      "ауди": "audi",
      "мерседес": "mercedes",
      "тесла": "tesla",
      "тойот": "toyota",
      "фольксваген": "volkswagen",
      "хонд": "honda",
      "форд": "ford",
      "хюндай": "hyundai",
      "хундай": "hyundai",
      "кіа": "kia",
      "лексус": "lexus",
      "мазд": "mazda",
      "вольво": "volvo"
    };

    // Clean text from common stop words
    let query = lower
      .replace(/хочу|найди|шукаю|покажи|купити|пригнати|розрахувати|вартість|ціна|бюджет/g, "")
      .trim();

    // Apply transliteration if exists
    for (const [key, value] of Object.entries(brandMap)) {
      if (query.includes(key)) {
        // If we find a cyrillic brand, replace it with English and stop cleaning
        // This handles cases like "теслу" -> "tesla"
        query = value;
        break;
      }
    }

    // Check if there's a price mentioned
    const priceMatch = text.match(/\b\d{4,6}\b/);
    let results: Car[] = [];

    if (priceMatch) {
      const price = parseInt(priceMatch[0]);
      results = await filterCarsByPrice(price - 2000, price + 2000);
    } else if (query.length >= 2) {
      results = await searchCars(query);
    }

    return results;
  };

  const handleSend = async () => {
    if (!newMessage.trim()) return;

    const userText = newMessage.trim();
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: "user",
      text: userText,
      time: new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setNewMessage("");
    setIsTyping(true);

    setTimeout(async () => {
      try {
        const lowerText = userText.toLowerCase();
        
        // --- 1. Smart Search Interceptor ---
        const greetings = ["привіт", "вітаю", "добрий день", "доброго дня", "здравствуйте", "привет", "добрый день", "hello", "hi"];
        const isGreeting = greetings.some(g => lowerText.includes(g));

        // If the user mentions a specific car or price, try to find it
        if (chatState === "idle" && !isGreeting && userText.length >= 3) {
          const searchResults = await performAutoSearch(userText);
          if (searchResults && searchResults.length > 0) {
            addAiMessage(`Я знайшов кілька варіантів ${userText}, що відповідають вашому запиту:`, searchResults);
            addAiMessage("Чи підходить вам щось із цього, чи бажаєте розрахувати іншу модель?");
            setIsTyping(false);
            return;
          } else if (userText.length >= 3 && (lowerText.includes("bmw") || lowerText.includes("audi") || lowerText.includes("mercedes") || lowerText.includes("tesla") || lowerText.includes("volvo") || lowerText.includes("nissan"))) {
            // Mentioned a brand but no matches found
            addAiMessage(`На жаль, зараз у базі немає саме таких варіантів ${userText}. Але ми можемо підібрати їх на аукціоні спеціально для вас!`);
            addAiMessage("Бажаєте залишити номер телефону? Ми повідомимо вас, як тільки з'явиться підходящий лот.");
            setChatState("collecting_phone");
            setUserSpecs({ brand: userText });
            setIsTyping(false);
            return;
          }
        }

        // --- 2. Qualification Logic ---
        if (chatState !== "idle" || lowerText.includes("розрахувати") || lowerText.includes("ціна") || lowerText.includes("вартість") || lowerText.includes("хочу")) {
          
          if (chatState === "idle") {
            const extracted = parseSpecs(userText);
            const brand = (userText.length > 3 && !lowerText.includes("розрахувати")) ? userText : undefined;
            
            if (brand || extracted.engine) {
              const updated = { brand: brand || extracted.brand, engine: extracted.engine };
              setUserSpecs(updated);
              if (!updated.engine) {
                setChatState("qualifying_engine");
                addAiMessage(`Зрозумів, ${updated.brand}. Який тип двигуна вас цікавить (бензин, дизель, електро)?`);
              } else {
                setChatState("qualifying_budget");
                addAiMessage(`Прийнято: ${updated.brand} (${updated.engine}). На який бюджет «під ключ» ви розраховуєте?`);
              }
            } else {
              setChatState("qualifying_brand");
              addAiMessage("З радістю допоможу з розрахунком! Яка марка та модель авто вас цікавить?");
            }
          } 
          else if (chatState === "qualifying_brand") {
            const extracted = parseSpecs(userText);
            setUserSpecs({ brand: userText, engine: extracted.engine });
            if (!extracted.engine) {
              setChatState("qualifying_engine");
              addAiMessage("Який тип двигуна: бензин, дизель чи електро?");
            } else {
              setChatState("qualifying_budget");
              addAiMessage(`Прийнято: ${userText} (${extracted.engine}). Який ваш орієнтовний бюджет?`);
            }
          } 
          else if (chatState === "qualifying_engine") {
            const engine = lowerText.includes("бенз") ? "Бензин" : lowerText.includes("диз") ? "Дизель" : lowerText.includes("елек") ? "Електро" : userText;
            setUserSpecs(prev => ({ ...prev, engine }));
            setChatState("qualifying_budget");
            addAiMessage("Зрозумів. Який ваш орієнтовний бюджет або бажана ціна на аукціоні?");
          } 
          else if (chatState === "qualifying_budget") {
            setUserSpecs(prev => ({ ...prev, budget: userText }));
            setChatState("collecting_phone");
            addAiMessage("Дякую! Залиште ваш номер телефону. Ми підготуємо детальний розрахунок вартості и надішлемо вам у месенджер.");
          } 
          else if (chatState === "collecting_phone") {
            if (validatePhone(userText)) {
              const finalSpecs = { ...userSpecs, phone: userText };
              setChatState("idle");
              addAiMessage(`Дякую! Заявка прийнята. Наші спеціалісти вже готують розрахунок для ${finalSpecs.brand || 'вашого авто'}. Зв'яжемося з вами за номером ${userText} найближчим часом. 🚗`);
              
              toast({
                title: "Новий запит з чату",
                description: `${finalSpecs.brand || 'Авто'} | Тел: ${userText}`,
              });
              setUserSpecs({});
            } else {
              addAiMessage("Будь ласка, введіть коректний номер телефону (наприклад, +380981234567).");
            }
          }
        } 
        // --- 3. Not in qualification ---
        else {
          const result = await findAnswer(userText);
          if (result.answer) {
            addAiMessage(result.answer, result.carData);
          } else {
            const aiResponse = await getAIResponse(userText);
            
            // Automatic Car Detection in AI response
            const { getCars } = await import("@/lib/cars");
            const allCars = await getCars(100);
            const mentionedCars = allCars.filter(car => 
              aiResponse.toLowerCase().includes(car.title.toLowerCase())
            ).slice(0, 3);

            addAiMessage(aiResponse, mentionedCars.length > 0 ? mentionedCars : undefined);
          }
        }
      } catch (error) {
        addAiMessage("Вибачте, сталася технічна помилка. Будь ласка, спробуйте пізніше.");
      }
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleResetChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    resetConversation();
    setMessages([]);
    setChatState("idle");
    setUserSpecs({});
    const welcomeMsg: Message = {
      id: "welcome-reset",
      sender: "ai",
      text: "Діалог обнулено. Яку машину ви хочете пригнати?",
      time: new Date().toLocaleTimeString("uk-UA", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages([welcomeMsg]);
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center z-50 animate-bounce"
      >
        <MessageCircle className="w-6 h-6" />
        <span className="absolute top-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background" />
      </button>
    );
  }

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 transition-all duration-300 ${
        isMinimized ? "w-80 h-14" : "w-80 h-[500px]"
      }`}
    >
      <Card className="h-full bg-card border-border shadow-xl flex flex-col">
        {/* Header */}
        <div
          className="flex items-center justify-between p-4 border-b border-border cursor-pointer bg-primary text-primary-foreground rounded-t-lg"
          onClick={() => setIsMinimized(!isMinimized)}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <span className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border-2 border-primary" />
            </div>
            <div>
              <p className="font-bold text-xs uppercase tracking-wider">Auto Wayfinder AI</p>
              <p className="text-[10px] opacity-80">Онлайн</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={handleResetChat} className="hover:bg-white/10 p-1 rounded transition-colors mr-1" title="Обнулити діалог">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); }} className="hover:bg-white/10 p-1 rounded transition-colors">
              {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minus className="w-4 h-4" />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); setIsOpen(false); }} className="hover:bg-white/10 p-1 rounded transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {!isMinimized && (
          <>
            <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-secondary/5">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 shadow-sm ${
                      msg.sender === "user"
                        ? "bg-primary text-primary-foreground rounded-br-md"
                        : "bg-white dark:bg-secondary text-slate-900 dark:text-slate-100 rounded-bl-md border border-border"
                    }`}
                  >
                    <div className="whitespace-pre-line text-sm leading-relaxed">
                      {msg.carData && msg.carData.length > 0 ? (
                        <div className="space-y-3 my-2">
                          <p className="text-xs font-semibold uppercase opacity-70 mb-2">Подходящие варианты:</p>
                          {msg.carData.map((car) => (
                            <div
                              key={car.id}
                              className="bg-secondary/20 border border-border rounded-lg p-2.5 hover:border-primary/50 transition-colors cursor-pointer"
                              onClick={() => { navigate(`/car/${car.id}`); setIsMinimized(true); }}
                            >
                              <div className="flex gap-3">
                                {car.image && (
                                  <img 
                                    src={`${car.image}${car.image.includes('unsplash') ? '&auto=format&fit=crop&w=150&q=70' : ''}`} 
                                    alt={car.title} 
                                    loading="lazy"
                                    className="w-16 h-12 object-cover rounded shadow-inner" 
                                  />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="font-bold text-xs truncate">{car.title}</p>
                                  <p className="text-primary font-black text-sm">{formatCarPrice(car.price)}</p>
                                  <p className="text-[10px] text-muted-foreground mt-0.5">{car.year} • {car.location}</p>
                                </div>
                                <ExternalLink className="w-3 h-3 text-muted-foreground self-center shrink-0" />
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : <p>{msg.text}</p>}
                    </div>
                    <p className={`text-[9px] mt-1.5 opacity-60 ${msg.sender === "user" ? "text-right" : ""}`}>{msg.time}</p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-secondary rounded-2xl rounded-bl-md px-4 py-3 border border-border">
                    <div className="flex gap-1.5">
                      <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </CardContent>

            <div className="p-4 border-t border-border bg-card">
              <div className="flex gap-2">
                <Input
                  placeholder="Напишіть ваше питання"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  className="flex-1 bg-secondary/30 border-none focus-visible:ring-1 focus-visible:ring-primary shadow-none"
                />
                <Button size="icon" onClick={handleSend} className="shrink-0 shadow-lg shadow-primary/20">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default ChatWidget;
