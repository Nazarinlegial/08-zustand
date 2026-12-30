# NoteHub · 08-zustand

Застосунок для роботи з нотатками на Next.js App Router і TypeScript. Сторінки колекції та деталей завантажують дані на сервері й передають результат клієнтові через TanStack Query.

## Запуск

1. Встановіть залежності командою `npm ci`.
2. Створіть `.env.local` за зразком `.env.example`. Додайте навчальний токен із [документації NoteHub](https://notehub-public.goit.study/api/docs/) без префікса Bearer.
3. Виконайте `npm run dev` і відкрийте [сторінку нотаток](http://localhost:3000/notes/filter/all).

## Перевірка

`npm test` використовує імітовані відповіді без запису в реальний API. `npm run lint` перевіряє код. `npm run build` створює збірку, яку можна запустити через `npm start`.

[Стилі GoIT](https://github.com/goitacademy/react-notehub-styles/tree/hw-08) поширюються за ліцензією MIT у файлі LICENSE-styles.

## Публічне розгортання

У Vercel додайте лише серверну змінну `NOTEHUB_TOKEN` для Production. Клієнт звертається до локального маршруту `/api/notes`. Сервер додає заголовок Authorization. Файл `.env.local` не публікуйте. Відвідувачі демо можуть читати, додавати й видаляти нотатки у спільній навчальній колекції.
