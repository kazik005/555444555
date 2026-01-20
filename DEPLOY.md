# Инструкция по деплою проекта m-etod.ru на Ubuntu 22.04/24.04

## 1. Подготовка сервера
Обновите пакеты и установите Node.js (v20) и Nginx:
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx git
```

## 2. Клонирование и установка
```bash
cd /var/www
sudo git clone <ВАШ_РЕПОЗИТОРИЙ> m-etod
sudo chown -R $USER:$USER m-etod
cd m-etod
npm install
```

## 3. Настройка переменных окружения
Создайте файл `.env`:
```bash
nano .env
```
Добавьте ваши секреты:
```env
PORT=5001
DATABASE_URL=mysql://user:password@localhost:3306/dbname
OPENAI_API_KEY=sk-your-key
SESSION_SECRET=your-secret-key
VITE_BLINK_PROJECT_ID=metod-finance-hub-vb5rh5y0
VITE_BLINK_PUBLISHABLE_KEY=blnk_pk_...
```

## 4. Сборка и запуск
```bash
npm run build
sudo npm install -g pm2
pm2 start server/index.ts --interpreter tsx --name m-etod-server
pm2 save
pm2 startup
```

## 5. Конфигурация Nginx
Создайте файл `/etc/nginx/sites-available/m-etod.ru`:
```nginx
server {
    listen 80;
    server_name m-etod.ru www.m-etod.ru;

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
Активируйте:
```bash
sudo ln -s /etc/nginx/sites-available/m-etod.ru /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 6. SSL (HTTPS)
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d m-etod.ru -d www.m-etod.ru
```
