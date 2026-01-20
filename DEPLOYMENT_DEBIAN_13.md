# Инструкция по деплою M-etod Hub на Debian 13

Эта инструкция поможет вам запустить проект на чистом сервере Debian 13.

## 1. Подготовка системы

Обновите пакеты и установите необходимые зависимости:

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git nginx
```

## 2. Установка Node.js (v20+)

Рекомендуется использовать NodeSource или nvm:

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
```

## 3. Клонирование и настройка проекта

```bash
git clone <URL_вашего_репозитория>
cd <папка_проекта>
npm install
```

## 4. Переменные окружения

Создайте файл `.env` в корне проекта:

```bash
VITE_BLINK_PROJECT_ID=metod-finance-hub-vb5rh5y0
VITE_BLINK_PUBLISHABLE_KEY=blnk_pk_YBYvM7bNi_9CJELLDOGcFHXWK5HIAvm_
```

## 5. Сборка проекта

```bash
npm run build
```

После этого в папке `dist` появятся готовые файлы.

## 6. Настройка Nginx

Создайте конфиг `/etc/nginx/sites-available/metod-hub`:

```nginx
server {
    listen 80;
    server_name ваш_домен_или_ip;

    root /путь/к/проекту/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Кэширование статики
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```

Активируйте конфиг:

```bash
sudo ln -s /etc/nginx/sites-available/metod-hub /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## 7. Важные замечания
- Проект использует **Blink SDK** для авторизации. Убедитесь, что домен вашего сервера добавлен в разрешенные в панели управления Blink.
- Для HTTPS используйте **Certbot (Let's Encrypt)**.
