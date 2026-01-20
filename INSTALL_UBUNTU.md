# Полная инструкция по установке M-etod Hub на Ubuntu 22.04 LTS

Эта инструкция поможет вам развернуть проект на чистом сервере с доступом по SSH.

## 1. Обновление системы и установка зависимостей
Зайдите на сервер и выполните команды для установки Node.js, Nginx, MySQL и инструментов сборки:

```bash
# Обновление списка пакетов
sudo apt update && sudo apt upgrade -y

# Установка Node.js 20 (рекомендуемая версия)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx git build-essential mysql-server

# Проверка версий
node -v
npm -v
mysql --version
```

## 2. Настройка базы данных MySQL
После установки MySQL необходимо создать базу данных и пользователя для приложения:

```bash
# Запуск настройки безопасности (необязательно, но рекомендуется)
sudo mysql_secure_installation

# Вход в консоль MySQL
sudo mysql

# Выполните следующие SQL-команды (замените 'ваш_пароль' на надежный пароль):
CREATE DATABASE metodb;
CREATE USER 'metoduser'@'localhost' IDENTIFIED BY 'ваш_пароль';
GRANT ALL PRIVILEGES ON metodb.* TO 'metoduser'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## 3. Подготовка директории проекта
```bash
# Создаем папку для сайта
sudo mkdir -p /var/www/m-etod
sudo chown -R $USER:$USER /var/www/m-etod
cd /var/www/m-etod

# Клонируем ваш репозиторий (замените ссылку на свою)
git clone <URL_ВАШЕГО_РЕПОЗИТОРИЯ> .

# Установка зависимостей проекта
npm install
```

## 4. Настройка переменных окружения
Создайте файл `.env` в корневой папке проекта:

```bash
nano .env
```

Скопируйте и вставьте туда следующие переменные (используйте данные созданной БД):

```env
PORT=5001
# Пример строки подключения для MySQL
DATABASE_URL=mysql://metoduser:ваш_пароль@localhost:3306/metodb
# Ваш ключ OpenAI для генерации новостей
OPENAI_API_KEY=sk-your-openai-key-here
# Любая секретная строка для сессий
SESSION_SECRET=a_very_secret_random_string
# Данные Blink SDK (из настроек проекта)
VITE_BLINK_PROJECT_ID=metod-finance-hub-vb5rh5y0
VITE_BLINK_PUBLISHABLE_KEY=blnk_pk_...
```

## 4. Сборка фронтенда
Скомпилируйте React-приложение для работы в продакшене:

```bash
npm run build
```
После этого в проекте появится папка `dist`.

## 5. Настройка автозапуска Backend (PM2)
Установите PM2, чтобы сервер работал постоянно:

```bash
sudo npm install -g pm2

# Запуск сервера через npm скрипт (это надежнее, так как PM2 будет использовать локальный tsx)
pm2 start npm --name "m-etod-hub" -- run server

# Настройка автозапуска при рестарте ОС
pm2 save
pm2 startup
```

## 6. Настройка Nginx (Веб-сервер)
Создайте конфигурационный файл для вашего домена:

```bash
sudo nano /etc/nginx/sites-available/m-etod.ru
```

Вставьте следующий конфиг (замените `m-etod.ru` на ваш домен):

```nginx
server {
    listen 80;
    server_name m-etod.ru www.m-etod.ru;

    # Проксирование API запросов на Node.js сервер
    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Раздача статических файлов фронтенда
    location / {
        root /var/www/m-etod/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }

    # Настройки безопасности и лимиты
    client_max_body_size 20M;
}
```

Активируйте сайт и перезапустите Nginx:

```bash
# Удаляем старую ссылку, если она существует, и создаем новую
sudo rm -f /etc/nginx/sites-enabled/m-etod.ru
sudo ln -s /etc/nginx/sites-available/m-etod.ru /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 7. Установка SSL (HTTPS)

### Вариант А: Бесплатный сертификат через Certbot (Рекомендуется)
Используйте Certbot для получения бесплатного сертификата Let's Encrypt:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d m-etod.ru -d www.m-etod.ru
```

### Вариант Б: Установка собственного (купленного) SSL сертификата
Если у вас есть свои файлы сертификата (`.crt` или `.pem`) и приватный ключ (`.key`), выполните следующие шаги:

1. **Загрузите файлы на сервер** (например, в `/etc/nginx/ssl/`):
```bash
sudo mkdir -p /etc/nginx/ssl
# Скопируйте туда ваши файлы m-etod.crt и m-etod.key
```

2. **Отредактируйте конфигурацию Nginx**:
```bash
sudo nano /etc/nginx/sites-available/m-etod.ru
```

3. **Замените блок `listen 80` на конфигурацию для 443 порта**:
```nginx
server {
    listen 80;
    server_name m-etod.ru www.m-etod.ru;
    return 301 https://$server_name$request_uri; # Перенаправление на HTTPS
}

server {
    listen 443 ssl;
    server_name m-etod.ru www.m-etod.ru;

    ssl_certificate /etc/nginx/ssl/m-etod.crt; # Путь к сертификату
    ssl_certificate_key /etc/nginx/ssl/m-etod.key; # Путь к ключу

    # Оптимизация SSL
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        root /var/www/m-etod/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

4. **Проверьте и перезапустите Nginx**:
```bash
sudo nginx -t
sudo systemctl restart nginx
```

## 8. Проверка работы
1. Перейдите на `https://m-etod.ru`.
2. Проверьте, что запросы к API (например, курсы валют или авторизация) работают корректно.
3. Логи сервера можно смотреть командой: `pm2 logs m-etod-hub`.

---
**Совет:** Регулярно делайте бэкап базы данных и файла `.env`.
