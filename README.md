# Drupal Coder — учебный WEB‑проект

Сделано под требования из задания: адаптивная mobile‑first верстка, видео в шапке, выпадающее меню, мобильное меню, слайдер, отправка формы через JS без перезагрузки.  

## Структура
- index.html
- css/styles.css
- js/main.js
- assets/video.mp4 (положи сюда свой файл)

## Как запустить
Самый простой вариант:
1) Открой index.html двойным кликом (для fetch лучше через локальный сервер)
2) Или запусти локальный сервер:
   - VS Code → Live Server
   - или: `python -m http.server 5173`

Открой: http://localhost:5173

## Важно про отправку формы
Проект отправляет формы через **Formcarry** (fetch, без перезагрузки).

1) Зарегистрируйся/войти в Formcarry и создай форму в Dashboard.
2) В настройках формы (обычно раздел **Setup**) скопируй endpoint вида:
   `https://formcarry.com/s/XXXXXXXX`
3) В `js/main.js` вставь его в константу `FORM_ENDPOINT`:
   `const FORM_ENDPOINT = 'https://formcarry.com/s/XXXXXXXX';`

После этого сабмиты будут появляться в Formcarry Dashboard. Док-страница с примером fetch: см. Formcarry “Fetch” docs. 

## Что заменить под Figma
- Тексты
- Картинки/иконки (папка assets/)
- Шрифты (подключение в <head>)
- Отступы/размеры — по значениям из Figma (Inspect)
