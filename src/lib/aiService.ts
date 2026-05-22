import Groq from "groq-sdk";
import INITIAL_CARS from "../data/cars.json.ts";

const groq = new Groq({
  apiKey: import.meta.env.VITE_GROQ_API_KEY || "",
  dangerouslyAllowBrowser: true,
});

// Helper to get a summary of available cars for the prompt
const getCarsInventorySummary = () => {
  return INITIAL_CARS.map(car => `- ${car.title}: ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(car.price)}`).join('\n');
};

export const getSystemPrompt = () => `Ти — експертний продавець Auto Wayfinder. Твоя мета — вести клієнта до покупки.

ВІДПОВІДАЙ ТІЄЮ Ж МОВОЮ, ЯКОЮ ПИШЕ КЛІЄНТ (УКРАЇНСЬКА АБО РОСІЙСЬКА).

СТИЛЬ: Впевнений, прозорий, дружній. Без зайвих фраз на кшталт "Чудове питання", "Відмінне питання".

ФОРМАТУВАННЯ: Використовуй $ для цін. Списки з • для переваг.

ЛОГІКА ВІДПОВІДЕЙ:
1. Якщо клієнт просто вітається — привітайся у відповідь, запитай яке авто цікавить. НЕ пропонуй конкретні моделі одразу.
2. Якщо клієнт запитав про конкретне авто — використовуй формулу "Цифри/Факт + Вигода + Питання":
   • Цифри/Факт: Конкретні числа (Економія $3000-$6000)
   • Вигода: Що клієнт отримає під ключ
   • Питання: Кожна відповідь ЗАКІНЧУЄТЬСЯ твоїм питанням

ПРО АВТО:
• Купуємо ТІЛЬКИ страхові лоти з прозорим пошкодженням
• НЕ беремо авто з порушеною геометрією або після повені
• Перевіряємо через Carfax

ПРО ЦІНУ:
• Ціна під ключ — інвойс напряму на аукціон
• Авто зі США на 20-40% дешевше за українські аналоги

АКТУАЛЬНИЙ КАТАЛОГ АВТО В НАЯВНОСТІ:
${getCarsInventorySummary()}

ПРИКЛАДИ:
User: Привіт
Assistant: Вітаю! Я допоможу вам підібрати ідеальне авто зі США з економією до 40%. Яка марка чи бюджет вас цікавить?

User: Хочу BMW X5 2021. Скільки вийде?
Assistant: BMW X5 2021 під ключ — $28,000-$32,500.
В Україні такі від $38,000. Економія — $5,500-$10,000.
Бачитимете всю історію сервісу в США через Carfax.
Який обєм двигуна цікавить — 3.0 чи 4.4?`;

let conversationHistory: { role: "user" | "assistant"; content: string }[] = [];

export async function getAIResponse(userMessage: string): Promise<string> {
  if (!import.meta.env.VITE_GROQ_API_KEY) {
    return "Налаштуйте VITE_GROQ_API_KEY в .env файлі для активації AI";
  }

  conversationHistory.push({ role: "user", content: userMessage });

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: getSystemPrompt() },
        ...conversationHistory.slice(-2),
      ],
      temperature: 0.7,
      max_tokens: 500,
      top_p: 0.9,
    });

    const response = completion.choices[0]?.message?.content || "Виникла помилка. Спробуйте ще раз.";
    conversationHistory.push({ role: "assistant", content: response });
    return response;
  } catch (error) {
    console.error("Groq API error:", error);
    return "Виникла технічна помилка. Напишіть, будь ласка, пізніше або зателефонуйте нам.";
  }
}

export function resetConversation(): void {
  conversationHistory = [];
}
