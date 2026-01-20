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
# Пример строки подключения для MySQL:
# mysql://ЛОГИН:ПАРОЛЬ@ХОСТ:ПОРТ/ИМЯ_БАЗЫ_ДАННЫХ
DATABASE_URL=mysql://metoduser:vash_parol@localhost:3306/metodb

# Примеры для разных ситуаций:
# 1. Если база на том же сервере (Ubuntu):
# DATABASE_URL=mysql://metoduser:05KaziK05)@localhost:3306/metodb

# 2. Если база внешняя (например, на Beget или удаленном сервере):
# DATABASE_URL=mysql://логин_бд:пароль_бд@ip_сервера:3306/имя_бд

# 3. Если используется PostgreSQL (например, Neon в Replit):
# DATABASE_URL=postgresql://user:password@host:5432/dbname?sslmode=require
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

1. **Создайте директорию для хранения ключей**:
```bash
sudo mkdir -p /etc/nginx/ssl
sudo chmod 700 /etc/nginx/ssl
```

2. **Загрузите файлы на сервер**:
Вы можете использовать SCP, SFTP (FileZilla) или просто создать файлы вручную и вставить содержимое:
```bash
# Создаем файл сертификата
sudo nano /etc/nginx/ssl/m-etod.crt
# Вставьте содержимое вашего сертификата (включая CA-Bundle, если есть)

# Создаем файл ключа
sudo nano /etc/nginx/ssl/m-etod.key
# Вставьте содержимое приватного ключа
```

3. **Установите права доступа** (безопасность крайне важна):
```bash
sudo chmod 600 /etc/nginx/ssl/m-etod.key
sudo chmod 644 /etc/nginx/ssl/m-etod.crt
```

4. **Отредактируйте конфигурацию Nginx**:
```bash
sudo nano /etc/nginx/sites-available/m-etod.ru
```

5. **Замените содержимое на этот блок** (полная конфигурация с HTTP -> HTTPS редиректом):
```nginx
# Перенаправление с HTTP на HTTPS
server {
    listen 80;
    listen [::]:80;
    server_name m-etod.ru www.m-etod.ru;
    return 301 https://$server_name$request_uri;
}

# Основной HTTPS сервер
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name m-etod.ru www.m-etod.ru;

    # Пути к вашим файлам
    ssl_certificate /etc/nginx/ssl/m-etod.crt;
    ssl_certificate_key /etc/nginx/ssl/m-etod.key;

    # Современные настройки безопасности SSL (A+ рейтинг)
    ssl_session_timeout 1d;
    ssl_session_cache shared:SSL:10m;
    ssl_session_tickets off;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;

    # HSTS (необязательно, но рекомендуется для SEO)
    add_header Strict-Transport-Security "max-age=63072000" always;

    # Проксирование Backend API
    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Раздача Frontend (React)
    location / {
        root /var/www/m-etod/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}
```

6. **Проверка и активация**:
```bash
# Проверка синтаксиса
sudo nginx -t

# Если всё OK, перезагрузка
sudo systemctl restart nginx
```

## 9. Решение проблем (Troubleshooting)

Если сайт `https://m-etod.ru/` не открывается, проверьте следующее:

### А. Проверка фаервола (Firewall) — САМАЯ ЧАСТАЯ ПРИЧИНА
Ошибка `ERR_CONNECTION_REFUSED` обычно означает, что порт закрыт фаерволом. Выполните:
```bash
# Разрешить SSH, HTTP и HTTPS
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
sudo ufw status
```

### Б. Проверка статуса Nginx
Если порты открыты, убедитесь, что Nginx запущен и слушает их:
```bash
sudo systemctl restart nginx
sudo systemctl status nginx
# Проверить, что порты 80 и 443 в состоянии LISTEN
sudo ss -tulpn | grep -E ":80|:443"
```

### В. Проверка Backend сервера
Если Nginx работает, но выдает 502 Bad Gateway:
```bash
# Проверьте, запущен ли PM2 процесс
pm2 status

# Проверьте, слушает ли Node.js порт 5001
sudo netstat -tulpn | grep :5001
```

### Г. Проверка DNS
Убедитесь, что ваш домен `m-etod.ru` направлен на IP-адрес вашего сервера (A-запись в настройках DNS вашего регистратора).

---
**Совет:** Регулярно делайте бэкап базы данных и файла `.env`.
