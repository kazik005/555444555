# Инструкция по развертыванию M-etod Finance Hub

Эта инструкция поможет вам запустить проект на собственном VPS/VDS сервере под управлением **Debian 13, Ubuntu (22.04+) или CentOS (Stream 9)**.

## 1. Подготовка системы

### Для Debian / Ubuntu:
```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx mysql-server certbot python3-certbot-nginx ffmpeg
```

### Для CentOS:
```bash
sudo dnf update -y
sudo dnf install -y epel-release
sudo dnf install -y curl git nginx mysql-server certbot python3-certbot-nginx ffmpeg
```

## 2. Установка Node.js (v20+)

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs # Для Debian/Ubuntu
# Или для CentOS: sudo dnf install -y nodejs
```

## 3. Настройка базы данных MySQL

```bash
sudo mysql_secure_installation
sudo mysql -u root -p
```

В консоли MySQL:
```sql
CREATE DATABASE metod_hub CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'metod_user'@'localhost' IDENTIFIED BY 'ВАШ_ПАРОЛЬ';
GRANT ALL PRIVILEGES ON metod_hub.* TO 'metod_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## 4. Клонирование и установка проекта

```bash
git clone <URL_ВАШЕГО_РЕПОЗИТОРИЯ> /var/www/metod-hub
cd /var/www/metod-hub
npm install
```

## 5. Настройка окружения

Создайте файл `.env`:
```bash
DATABASE_URL=mysql://metod_user:ВАШ_ПАРОЛЬ@localhost:3306/metod_hub
JWT_SECRET=ваша_секретная_строка
SESSION_SECRET=еще_одна_секретная_строка
AI_INTEGRATIONS_OPENAI_API_KEY=ваш_ключ_openai
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1
```

## 6. Сборка и запуск через PM2

```bash
sudo npm install -g pm2
npm run build

# Запуск бэкенда с поддержкой Cron и AI
pm2 start dist/server/index.js --name "metod-backend"

# Запуск фронтенда (если используете статику через Nginx, этот шаг можно пропустить)
# Но лучше настроить Nginx на отдачу папки dist
```

## 7. Настройка Nginx

Создайте конфиг `/etc/nginx/sites-available/metod-hub`:
```nginx
server {
    listen 80;
    server_name ваш-домен.com;

    root /var/www/metod-hub/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Активируйте конфиг и перезапустите Nginx:
```bash
sudo ln -s /etc/nginx/sites-available/metod-hub /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 8. Настройка SSL (HTTPS)

```bash
sudo certbot --nginx -d ваш-домен.com
```

## Важные примечания:
*   **Cron-задачи**: Система автоматического обновления новостей (каждые 2 часа) встроена в бэкенд и будет работать автоматически, пока запущен процесс `metod-backend` в PM2.
*   **ffmpeg**: Убедитесь, что `ffmpeg` установлен (шаг 1), так как он необходим для работы аудио-интеграций AI.
*   **OpenAI**: Для работы рерайта новостей необходимо наличие валидного API ключа в `.env`.
