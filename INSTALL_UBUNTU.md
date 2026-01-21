# Полная инструкция по установке M-etod Hub на Ubuntu 22.04 LTS

Эта инструкция поможет вам развернуть проект на чистом сервере с доступом по SSH.

## 1. Обновление системы и установка зависимостей
Зайдите на сервер и выполните команды для установки Node.js, Nginx, PostgreSQL и инструментов сборки:

```bash
# Обновление списка пакетов
sudo apt update && sudo apt upgrade -y

# Установка Node.js 20 (рекомендуемая версия)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx git build-essential postgresql postgresql-contrib

# Проверка версий
node -v
npm -v
psql --version
```

## 2. Настройка базы данных PostgreSQL
После установки PostgreSQL необходимо создать базу данных и пользователя:

```bash
# Вход под пользователем postgres
sudo -i -u postgres

# Создание базы данных и пользователя
psql
CREATE DATABASE metodb;
CREATE USER metoduser WITH PASSWORD 'ваш_пароль';
GRANT ALL PRIVILEGES ON DATABASE metodb TO metoduser;
# В PostgreSQL 15+ нужно также выдать права на схему public:
\c metodb
GRANT ALL ON SCHEMA public TO metoduser;
\q
exit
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

Скопируйте и вставьте туда следующие переменные:

```env
PORT=5000
# Строка подключения для PostgreSQL:
DATABASE_URL=postgresql://metoduser:ваш_пароль@localhost:5432/metodb
```

## 5. Сборка фронтенда
Скомпилируйте React-приложение для работы в продакшене:

```bash
npm run build
```

## 6. Настройка автозапуска Backend (PM2)
Установите PM2, чтобы сервер работал постоянно:

```bash
sudo npm install -g pm2

# Запуск сервера
pm2 start npm --name "m-etod-hub" -- run server

# Настройка автозапуска при рестарте ОС
pm2 save
pm2 startup
```

## 7. Настройка Nginx (Веб-сервер)
Создайте конфигурационный файл для вашего домена:

```bash
sudo nano /etc/nginx/sites-available/m-etod.ru
```

Вставьте следующий конфиг:

```nginx
server {
    listen 80;
    server_name m-etod.ru www.m-etod.ru;

    location /api {
        proxy_pass http://localhost:5000;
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

Активируйте сайт и перезапустите Nginx:

```bash
sudo ln -s /etc/nginx/sites-available/m-etod.ru /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 8. Установка SSL (HTTPS)

### Вариант А: Автоматический сертификат (Let's Encrypt)
Если вы хотите, чтобы сертификат выпустился и обновлялся автоматически:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d m-etod.ru -d www.m-etod.ru
```

### Вариант Б: Установка собственного (купленного) сертификата
Если у вас есть свои файлы сертификата (`.crt` или `.pem`) и ключа (`.key`):

1. Скопируйте файлы на сервер (например, в `/etc/ssl/m-etod/`).
2. Откройте конфиг Nginx:
```bash
sudo nano /etc/nginx/sites-available/m-etod.ru
```
3. Измените секцию `server`, чтобы она выглядела так:
```nginx
server {
    listen 443 ssl;
    server_name m-etod.ru www.m-etod.ru;

    ssl_certificate /etc/ssl/m-etod/your_certificate.crt;
    ssl_certificate_key /etc/ssl/m-etod/your_private.key;

    # Рекомендуемые настройки безопасности
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location / {
        root /var/www/m-etod/dist;
        index index.html;
        try_files $uri $uri/ /index.html;
    }
}

# Редирект с HTTP на HTTPS
server {
    listen 80;
    server_name m-etod.ru www.m-etod.ru;
    return 301 https://$host$request_uri;
}
```
4. Проверьте и перезапустите Nginx:
```bash
sudo nginx -t
sudo systemctl restart nginx
```

### 9. Возможные проблемы и решение ошибок Nginx

Если `systemctl status nginx.service` показывает ошибку:

1. **Проверьте синтаксис конфига**:
```bash
sudo nginx -t
```

2. **Типичные ошибки в конфиге**:
   - **Пути к SSL**: Убедитесь, что файлы по путям `ssl_certificate` и `ssl_certificate_key` действительно существуют. Если файлов нет, Nginx не запустится.
   - **Порт 80/443 уже занят**: Проверьте, не запущено ли другое приложение на этих портах: `sudo lsof -i :80`.
   - **Права доступа**: Убедитесь, что у Nginx есть доступ к папке `dist`:
     ```bash
     sudo chmod -R 755 /var/www/m-etod
     ```
   - **Дублирование `default`**: Если вы создали новый конфиг, удалите дефолтный, чтобы избежать конфликтов имен:
     ```bash
     sudo rm /etc/nginx/sites-enabled/default
     sudo systemctl restart nginx
     ```

3. **Просмотр детальной ошибки**:
```bash
sudo journalctl -xeu nginx.service
```
