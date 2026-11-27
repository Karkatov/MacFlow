# Используем официальный образ Node.js
FROM node:20-alpine

WORKDIR /app

# Копируем зависимости
COPY package*.json ./
RUN npm install

# Копируем весь исходный код
COPY . .

# Открываем порт 3000
EXPOSE 3000

# Запускаем dev-сервер
CMD ["npm", "run", "dev"]
