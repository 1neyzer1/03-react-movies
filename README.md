# React Movies

- **Жива сторінка** — [React Movies на Vercel](https://03-react-movies-alpha-steel.vercel.app)
- **Репозиторій** — [03-react-movies на GitHub](https://github.com/1neyzer1/03-react-movies)

Пошук фільмів через TMDB на React 19, TypeScript і Vite.

## Локальний запуск

Потрібен Node.js 20.19+ або 22.12+.

```bash
npm install
cp .env.example .env.local
```

Отримайте API Read Access Token у [налаштуваннях TMDB](https://www.themoviedb.org/settings/api) і додайте його в `.env.local` як `VITE_TMDB_TOKEN`. Після зміни змінної перезапустіть Vite.

```bash
npm run dev
```

## Перевірка

```bash
npm test
npm run build
npm run format:check
npm run preview
```

## Розгортання на Vercel

Імпортуйте репозиторій у Vercel, виберіть Vite та задайте `VITE_TMDB_TOKEN` у змінних оточення проєкту перед збиранням. Команда збирання — `npm run build`, вихідна папка — `dist`.

## Структура

- `src/components` містить компоненти та їхні CSS-модулі.
- `src/services/movieService.ts` виконує пошук через axios.
- `src/types/movie.ts` містить спільний тип фільму.

Стилі компонентів взято з [goitacademy/react-movies-styles](https://github.com/goitacademy/react-movies-styles) і доповнено адаптивними правилами.
