# 🍽 FindToEat — поиск рецептов

Сайт для тех, кто не знает, что приготовить сегодня. Можно листать блюда по категориям, искать по названию или нажать **Surprise recipe** и получить случайное блюдо. У каждого рецепта есть фото, список ингредиентов с количеством и пошаговая инструкция.

> Учебный проект: **Recipe App with API Integration**.

## ✨ Возможности

- **Surprise recipe** — всплывающее окно со случайным блюдом. Можно открыть рецепт (**View recipe**), получить другое блюдо (**⇄ Change**) или закрыть окно (кнопка **Close**, крестик, клавиша `Esc` или клик вне окна).
- **Категории** — Vegetarian, Beef, Chicken, Dessert, Lamb, Miscellaneous, Pasta, Pork. Клик по категории показывает её блюда, повторный клик возвращает общую подборку.
- **Поиск по названию** — введите название блюда (например, `pasta` или `soup`), результаты появляются во время набора.
- **Сетка на главной** — случайная подборка блюд из всех категорий при каждом открытии сайта.
- **Страница рецепта** — название, фото, категория, ингредиенты с картинками и количеством, инструкция.
- **Состояния загрузки, пустого результата и ошибки** — «Loading…», «Nothing found» и кнопка **Try again**, если пропала сеть.
- **Адаптивная вёрстка** — компьютер, планшет и телефон.

> Интерфейс сайта на английском, как в макете Figma. Названия блюд, ингредиенты и инструкции приходят из API на английском языке.

## 🛠 Технологии

- HTML5
- CSS3 (Grid, Flexbox, CSS-переменные, медиазапросы)
- JavaScript (ES6+, `fetch`, `async/await`, маршрутизация по hash), без фреймворков и сборки
- Шрифт [Raleway](https://fonts.google.com/specimen/Raleway) (Google Fonts)

## 🌐 API

[TheMealDB](https://www.themealdb.com/api.php) — бесплатная база рецептов. Публичный тестовый ключ `1` уже входит в адрес запроса, регистрация не нужна.

Базовый адрес: `https://www.themealdb.com/api/json/v1/1/`

| Назначение | Эндпоинт |
|---|---|
| Блюда категории | `filter.php?c=Beef` |
| Поиск по названию | `search.php?s=pasta` |
| Случайное блюдо | `random.php` |
| Полный рецепт по id | `lookup.php?i=52874` |

Картинки берутся с того же сервиса: фото блюд (`strMealThumb`), иконки категорий (`/images/category/beef.png`) и иконки ингредиентов (`/images/ingredients/Onion-Small.png`).

Пример ответа `lookup.php` (сокращён):

```json
{
  "meals": [{
    "idMeal": "52874",
    "strMeal": "Beef and Mustard Pie",
    "strCategory": "Beef",
    "strInstructions": "Preheat the oven to 150C/300F/Gas 2...",
    "strMealThumb": "https://www.themealdb.com/images/media/meals/sytuqu1511553755.jpg",
    "strIngredient1": "Beef", "strMeasure1": "1kg",
    "strIngredient2": "Plain Flour", "strMeasure2": "2 tbs"
  }]
}
```

API хранит ингредиенты в пронумерованных полях (`strIngredient1…20`), поэтому приложение собирает их в цикле и пропускает пустые.

## 📁 Структура проекта

```
recipe-app/
├── index.html   # разметка: шапка, баннер, поиск, категории, сетка, страница рецепта, окно, подвал
├── style.css    # стили и адаптивность
├── app.js       # запросы к API, отрисовка, поиск, окно-сюрприз, маршрутизация
└── README.md
```

## 🚀 Установка и запуск

Устанавливать зависимости не нужно.

**Вариант 1 — открыть файл**

1. Склонируйте репозиторий:
   ```bash
   git clone https://github.com/<ваш-логин>/recipe-app.git
   cd recipe-app
   ```
2. Дважды щёлкните по `index.html`.

**Вариант 2 — локальный сервер (рекомендуется)**

```bash
# Python
python -m http.server 8000

# или Node.js
npx serve .
```

Откройте в браузере http://localhost:8000

**Вариант 3 — VS Code**: установите расширение **Live Server**, нажмите правой кнопкой на `index.html` → *Open with Live Server*.

Нужен интернет: рецепты и картинки загружаются из API.

## 🧭 Как пользоваться

1. На главной нажмите **Surprise recipe**, чтобы получить случайное блюдо, или листайте карточки.
2. Выберите категорию или введите название в поле поиска.
3. Нажмите на карточку, чтобы открыть полный рецепт.
4. Нажмите на логотип **FINDTOEAT**, чтобы вернуться на главную.

## 🌍 Макет Figma и Презентация

Figma: https://www.figma.com/design/MbxmVGIOU5JgudjuK639dB/Web-recipe-book--Community-?node-id=31-3276&t=BrPkg81BioDt2h5X-1
Presentation: https://drive.google.com/file/d/1aP8WRTSZHNQmQozz2ZdZXBH7HDAa9Jzg/view?usp=sharing

## 📄 Лицензия

Учебный проект. Рецепты и изображения принадлежат [TheMealDB](https://www.themealdb.com/).
