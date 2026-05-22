-- 1. Сначала включим расширение для шифрования паролей, если оно еще не включено
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1.1 Гарантируем наличие всех нужных колонок в таблице orders
-- Выполняем напрямую, чтобы изменения были видны сразу
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS order_number TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS car_name TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- 1.2 Делаем старую колонку 'car' необязательной, если она существует
-- Это предотвратит ошибку при вставке в новую колонку car_name
DO $$ 
BEGIN 
  BEGIN
    ALTER TABLE public.orders ALTER COLUMN car DROP NOT NULL;
  EXCEPTION WHEN undefined_column THEN 
    NULL;
  END;
END $$;

-- Используем блок DO для работы с переменными (UUID)
DO $$
DECLARE
  user1_id UUID := gen_random_uuid();
  user2_id UUID := gen_random_uuid();
  order1_id UUID := gen_random_uuid();
  order2_id UUID := gen_random_uuid();
  order3_id UUID := gen_random_uuid();
BEGIN
  -- 2. СОЗДАНИЕ ПОЛЬЗОВАТЕЛЕЙ (Пароль: password123)
  INSERT INTO auth.users (id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, is_super_admin)
  VALUES
    (user1_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'ivan@test.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name": "Іван Іванов", "phone": "+380991112233", "type": "retail"}', now(), now(), '', '', '', false),
    (user2_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'petro@wholesale.com', crypt('password123', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}', '{"full_name": "Петро Петренко", "phone": "+380674445566", "type": "wholesale", "company": "AutoExport Ltd"}', now(), now(), '', '', '', false);

  -- 3. СОЗДАНИЕ ИДЕНТИФИКАТОРОВ (Нужно для корректной работы входа Supabase)
  INSERT INTO auth.identities (id, user_id, identity_data, provider, provider_id, last_sign_in_at, created_at, updated_at)
  VALUES
    (gen_random_uuid(), user1_id, format('{"sub":"%s","email":"ivan@test.com"}', user1_id)::jsonb, 'email', user1_id::text, now(), now(), now()),
    (gen_random_uuid(), user2_id, format('{"sub":"%s","email":"petro@wholesale.com"}', user2_id)::jsonb, 'email', user2_id::text, now(), now(), now());

  -- 4. ДОБАВЛЕНИЕ ЗАКАЗОВ
  INSERT INTO public.orders (id, user_id, order_number, car_name, amount, status, progress, created_at)
  VALUES 
    (order1_id, user1_id, 'AN-2024-101', 'Audi A4 2020 2.0 TDI', 17500, 'shipped', 65, now() - interval '30 days'),
    (order2_id, user1_id, 'AN-2024-102', 'VW Tiguan 2021 SEL', 21000, 'pending', 5, now() - interval '15 days'),
    (order3_id, user2_id, 'AN-2024-202', 'BMW X5 2021 xDrive40i', 34500, 'customs', 85, now() - interval '5 days');

  -- 5. ДОБАВЛЕНИЕ ДОКУМЕНТОВ (Таблица public.documents)
  INSERT INTO public.documents (order_id, user_id, name)
  VALUES
    (order1_id, user1_id, 'Договір купівлі-продажу Audi'),
    (order1_id, user1_id, 'Митна декларация (копія)'),
    (order2_id, user1_id, 'Рахунок на оплату лоту'),
    (order3_id, user2_id, 'Договір на підбір авто BMW'),
    (order3_id, user2_id, 'Звіт Carfax');

  RAISE NOTICE 'Setup complete!';
END $$;


QR-коду на упаковці він один на всіх продуктах та перехід буде на головну а там вже покупець дивится о бренді та продукціі.
   Стиль плюс мінус тільки обовязко фірменний логотип а далі вже щоб красиво вийшло та читабельно і зрозуміло.

   Логотип:
   '/d/gemini-cli-project/vivo-care-main/vivo logo.ai'
   '/d/gemini-cli-project/vivo-care-main/vivo logo.png'
   '/d/gemini-cli-project/vivo-care-main/vivo logo.svg'
