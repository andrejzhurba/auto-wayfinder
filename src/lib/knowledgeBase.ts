import { getCars, formatCarPrice, Car } from "./cars";

export const knowledgeBase = {
  greeting: `Вітаю! 👋 Я AI-асистент Auto Wayfinder. 
Можу допомогти з:
• Розрахунком вартості пригнаного авто
• Відповіддю на питання про аукціони
• Статусом вашої доставки

Що саме вас цікавить?`,

  calculator: `Щоб розрахувати вартість авто "під ключ", мені потрібно знати марку, модель, рік та тип двигуна. 
Бажаєте почати розрахунок?`,

  customs: `Вартість розмитнення в Україні залежить від:
1. Віку авто (чим старше, тим дорожче акциз).
2. Об'єму та типу двигуна.
3. Митної вартості авто.

Ціна включає мито (10%), ПДВ (20%) та акцизний збір. Хочете розрахувати для конкретного авто?`,

  copart: `Так, ми працюємо з Copart, IAAI та Manheim. 
Ми не просто купуємо авто, а проводимо повну перевірку історії по Carfax та AutoCheck перед ставкою, щоб ви не купили "кота в мішку".`,

  delivery: `Доставка з США зазвичай займає 25-35 днів:
• 3-7 днів: доставка в порт США.
• 14-21 день: морське перевезення.
• 3-5 днів: розвантаження та митне оформлення.
Ми контролюємо кожен етап!`,

  parts: `Так, ми допомагаємо з пошуком та доставкою запчастин для спецтехніки та легкових авто. 
Ви можете завантажити фото деталі або вказати серійний номер, і наш спеціаліст допоможе з ідентифікацією.`,

  carfax: `Carfax — це детальний звіт про історію авто в США та Канаді. 
Він показує: кількість власників, ДТП, сервісне обслуговування, реальний пробіг та чи не було авто в оренді або таксі. Ми надаємо цей звіт безкоштовно для наших клієнтів.`,
};

export const keywords: Record<string, string[]> = {
  greeting: ["привіт", "добрий день", "доброго дня", "вітаю", "здравствуйте", "привет", "добрый день", "hi", "hello"],
  customs: ["розмитнення", "растаможка", "мито", "податки", "чому так дорого"],
  copart: ["copart", "iaai", "manheim", "аукціон", "торги"],
  delivery: ["доставка", "термін", "скільки чекати", "в дорозі"],
  parts: ["запчастини", "деталі", "маніпулятор", "спецтехніка"],
  carfax: ["carfax", "карфакс", "історія", "перевірка"],
  show_cars: ["показати авто", "список авто", "які є варіанти", "машини в наявності", "покажи авто"]
};

export async function findAnswer(text: string): Promise<{ answer: string | null; type: "success" | "escalate" | "fallback"; carData?: Car[] }> {
  const lower = text.toLowerCase();

  // Explicit car list request
  if (keywords.show_cars.some(kw => lower.includes(kw))) {
    const cars = await getCars(5);
    return {
      answer: "Ось актуальні лоти, які можуть вас зацікавити:",
      type: "success",
      carData: cars
    };
  }

  // Knowledge base lookup
  for (const [topic, topicKeywords] of Object.entries(keywords)) {
    if (topicKeywords.some(kw => lower.includes(kw))) {
      const answer = knowledgeBase[topic as keyof typeof knowledgeBase];
      if (answer) return { answer, type: "success" };
    }
  }

  return { answer: null, type: "fallback" };
}
