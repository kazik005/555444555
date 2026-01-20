# Полное руководство по развёртыванию M-etod Finance Hub на Debian 13

## Содержание
1. [Предварительные требования](#предварительные-требования)
2. [Подготовка сервера](#подготовка-сервера)
3. [Установка зависимостей](#установка-зависимостей)
4. [Развёртывание приложения](#развёртывание-приложения)
5. [Настройка базы данных](#настройка-базы-данных)
6. [Конфигурация веб-сервера](#конфигурация-веб-сервера)
7. [SSL сертификаты](#ssl-сертификаты)
8. [Запуск приложения](#запуск-приложения)
9. [Мониторинг и обслуживание](#мониторинг-и-обслуживание)

---

## Предварительные требования

### Рекомендуемые параметры сервера:
- **ОС**: Debian 13
- **RAM**: минимум 2GB (рекомендуется 4GB)
- **CPU**: 2 ядра (рекомендуется 4 ядра)
- **Диск**: минимум 20GB свободного места
- **Доступ**: root или пользователь с правами sudo

### Необходимые знания:
- Основы работы с Linux/Debian
- Понимание концепции веб-приложений
- Общее представление о базах данных

---

## Подготовка сервера

### Шаг 1: Подключение к серверу
```bash
ssh root@your_server_ip
```

### Шаг 2: Обновление системы
```bash
apt update && apt upgrade -y
```

### Шаг 3: Установка основных утилит
```bash
apt install -y curl wget git nano htop
```

### Шаг 4: Создание пользователя для приложения (необязательно, но рекомендуется)
```bash
useradd -m -s /bin/bash metod
usermod -aG sudo metod
su - metod
```

---

## Установка зависимостей

### Шаг 1: Установка Node.js (версия 20.x)
```bash
# Добавление репозитория NodeSource
curl -sL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Установка Node.js
sudo apt install -y nodejs
```

### Проверка установки:
```bash
node --version
npm --version
```

### Шаг 2: Установка MySQL 8.0
```bash
sudo apt install -y mysql-server
```

### Проверка установки:
```bash
mysql --version
```

### Начальная настройка MySQL:
```bash
sudo mysql_secure_installation
```

Следуйте подсказкам и выберите:
- Установите пароль для root пользователя
- Удалите анонимных пользователей
- Отключите удалённый вход для root
- Удалите тестовые базы данных

### Шаг 3: Установка Nginx (веб-сервер и reverse proxy)
```bash
sudo apt install -y nginx
```

### Проверка установки:
```bash
nginx -v
```

### Включение автозагрузки Nginx:
```bash
sudo systemctl enable nginx
sudo systemctl start nginx
```

### Шаг 4: Установка Git (если ещё не установлен)
```bash
sudo apt install -y git
```

---

## Развёртывание приложения

### Шаг 1: Клонирование репозитория
```bash
cd /var/www
sudo git clone https://github.com/your-repo/m-etod-finance-hub.git
sudo chown -R metod:metod m-etod-finance-hub
cd m-etod-finance-hub
```

### Шаг 2: Установка зависимостей Node.js
```bash
npm install
```

### Шаг 3: Построение фронтенда
```bash
npm run build
```

---

## Настройка базы данных

### Шаг 1: Создание БД и пользователя
```bash
sudo mysql -u root -p
```

### Введите пароль MySQL и затем выполните:
```sql
-- Создание базы данных
CREATE DATABASE metod_finance;

-- Создание пользователя
CREATE USER 'metod_user'@'localhost' IDENTIFIED BY 'strong_password_here';

-- Предоставление прав доступа
GRANT ALL PRIVILEGES ON metod_finance.* TO 'metod_user'@'localhost';

-- Применение изменений
FLUSH PRIVILEGES;

-- Выход
EXIT;
```

### Шаг 2: Создание таблиц в БД
```bash
# Создайте файл schema.sql с структурой БД
# или используйте ORМ для миграций
npm run db:push
```

### Шаг 3: Проверка подключения к БД
```bash
mysql -u metod_user -p metod_finance
SHOW TABLES;
EXIT;
```

---

## Конфигурация веб-сервера

### Шаг 1: Создание конфигурации Nginx
```bash
sudo nano /etc/nginx/sites-available/metod-finance
```

### Вставьте следующую конфигурацию:
```nginx
upstream nodejs_backend {
    server localhost:5001;
}

server {
    listen 80;
    listen [::]:80;
    
    server_name your_domain.com www.your_domain.com;
    
    # Редирект на HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    
    server_name your_domain.com www.your_domain.com;
    
    # SSL сертификаты (будут установлены позже)
    ssl_certificate /etc/letsencrypt/live/your_domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your_domain.com/privkey.pem;
    
    # SSL параметры
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;
    
    # Ограничения по размеру для аудио файлов
    client_max_body_size 50M;
    
    # Логи
    access_log /var/log/nginx/metod-finance-access.log;
    error_log /var/log/nginx/metod-finance-error.log;
    
    # Статические файлы фронтенда
    location / {
        proxy_pass http://nodejs_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # Кэширование статических ресурсов
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### Шаг 2: Активация конфигурации
```bash
sudo ln -s /etc/nginx/sites-available/metod-finance /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default
```

### Шаг 3: Проверка синтаксиса Nginx
```bash
sudo nginx -t
```

### Шаг 4: Перезагрузка Nginx
```bash
sudo systemctl reload nginx
```

---

## SSL сертификаты

### Шаг 1: Установка Certbot (Let's Encrypt)
```bash
sudo apt install -y certbot python3-certbot-nginx
```

### Шаг 2: Получение сертификата
```bash
sudo certbot certonly --nginx -d your_domain.com -d www.your_domain.com
```

### Шаг 3: Автоматическое обновление сертификатов
```bash
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

### Проверка обновлений:
```bash
sudo certbot renew --dry-run
```

---

## Запуск приложения

### Шаг 1: Создание файла переменных окружения
```bash
cd /var/www/m-etod-finance-hub
nano .env
```

### Вставьте переменные окружения:
```bash
# Базы данных
DATABASE_URL="mysql://metod_user:strong_password_here@localhost:3306/metod_finance"
PGDATABASE=metod_finance
PGHOST=localhost
PGPORT=5432
PGUSER=metod_user
PGPASSWORD=strong_password_here

# OpenAI Integration (если используется)
AI_INTEGRATIONS_OPENAI_API_KEY=your_api_key_here
AI_INTEGRATIONS_OPENAI_BASE_URL=https://api.openai.com/v1

# Blink Authentication
VITE_BLINK_PUBLISHABLE_KEY=your_blink_key_here
VITE_BLINK_PROJECT_ID=your_project_id_here

# Сессия
SESSION_SECRET=generate_random_string_here

# Домен
REPLIT_DOMAINS=your_domain.com
REPLIT_DEV_DOMAIN=localhost:5000
```

### Шаг 2: Установка PM2 для управления процессом
```bash
sudo npm install -g pm2
```

### Шаг 3: Создание конфигурации PM2
```bash
cat > /var/www/m-etod-finance-hub/ecosystem.config.js << 'EOF'
module.exports = {
  apps: [
    {
      name: 'metod-finance-server',
      script: './server/index.ts',
      interpreter: 'npx tsx',
      watch: false,
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 5001
      },
      error_file: '/var/log/pm2/error.log',
      out_file: '/var/log/pm2/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z'
    }
  ]
};
EOF
```

### Шаг 4: Запуск приложения через PM2
```bash
cd /var/www/m-etod-finance-hub
pm2 start ecosystem.config.js
pm2 save
```

### Шаг 5: Включение автозагрузки PM2
```bash
sudo pm2 startup systemd -u metod --hp /home/metod
```

### Шаг 6: Проверка статуса приложения
```bash
pm2 status
pm2 logs metod-finance-server
```

---

## Мониторинг и обслуживание

### Шаг 1: Проверка работы приложения
```bash
# Проверка процесса Node.js
ps aux | grep node

# Проверка портов
netstat -tulpn | grep 5001

# Проверка логов
pm2 logs metod-finance-server

# Проверка статуса MySQL
sudo systemctl status mysql

# Проверка статуса Nginx
sudo systemctl status nginx
```

### Шаг 2: Настройка мониторинга с PM2
```bash
# Открытие веб-интерфейса PM2
pm2 web
# Будет доступен на http://localhost:9615
```

### Шаг 3: Основные команды управления
```bash
# Перезагрузка приложения
pm2 restart metod-finance-server

# Остановка приложения
pm2 stop metod-finance-server

# Запуск приложения
pm2 start metod-finance-server

# Просмотр логов в реальном времени
pm2 logs metod-finance-server --lines 100

# Удаление приложения
pm2 delete metod-finance-server
```

### Шаг 4: Резервное копирование БД
```bash
# Создание резервной копии
mysqldump -u metod_user -p metod_finance > backup_$(date +%Y%m%d_%H%M%S).sql

# Восстановление из резервной копии
mysql -u metod_user -p metod_finance < backup_20240120_120000.sql
```

### Шаг 5: Установка автоматического резервного копирования
```bash
# Создание скрипта резервного копирования
sudo nano /usr/local/bin/backup-mysql.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/backups/mysql"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR
mysqldump -u metod_user -pstrong_password_here metod_finance > $BACKUP_DIR/backup_$TIMESTAMP.sql

# Удаление резервных копий старше 30 дней
find $BACKUP_DIR -name "backup_*.sql" -mtime +30 -delete
```

```bash
# Установка прав на исполнение
sudo chmod +x /usr/local/bin/backup-mysql.sh

# Добавление в crontab (ежедневное резервное копирование в 3:00)
sudo crontab -e
# Добавьте строку:
# 0 3 * * * /usr/local/bin/backup-mysql.sh
```

### Шаг 6: Мониторинг производительности
```bash
# Установка Htop для мониторинга
sudo apt install -y htop
htop

# Проверка использования дискового пространства
df -h

# Проверка использования памяти
free -h

# Проверка процессов
top
```

---

## Трублшутинг (решение проблем)

### Приложение не запускается
```bash
# Проверка логов
pm2 logs metod-finance-server

# Проверка файла .env
cat .env

# Проверка прав доступа
ls -la /var/www/m-etod-finance-hub/

# Проверка портов
netstat -tulpn | grep 5001
```

### Ошибка подключения к БД
```bash
# Проверка статуса MySQL
sudo systemctl status mysql

# Проверка подключения к БД
mysql -u metod_user -p metod_finance -e "SELECT 1;"

# Проверка переменных окружения
echo $DATABASE_URL
```

### Проблемы с Nginx
```bash
# Проверка синтаксиса
sudo nginx -t

# Просмотр логов ошибок
sudo tail -f /var/log/nginx/error.log

# Перезагрузка Nginx
sudo systemctl reload nginx
```

### SSL сертификаты не работают
```bash
# Проверка статуса сертификатов
sudo certbot certificates

# Обновление сертификатов вручную
sudo certbot renew

# Проверка автоматического обновления
sudo systemctl status certbot.timer
```

---

## Обновление приложения

### Получение последних изменений
```bash
cd /var/www/m-etod-finance-hub
git pull origin main
```

### Переустановка зависимостей
```bash
npm install
```

### Построение новой версии фронтенда
```bash
npm run build
```

### Перезагрузка приложения
```bash
pm2 restart metod-finance-server
```

---

## Финальная проверка

После завершения всех шагов выполните проверку:

1. **Проверка веб-сайта**:
   - Откройте браузер и перейдите на https://your_domain.com
   - Убедитесь, что сайт загружается без ошибок
   - Проверьте SSL сертификат (зелёный замок)

2. **Проверка API**:
   ```bash
   curl https://your_domain.com/api/categories
   ```

3. **Проверка БД**:
   ```bash
   mysql -u metod_user -p metod_finance -e "SELECT COUNT(*) FROM categories;"
   ```

4. **Проверка производительности**:
   - Используйте htop для проверки использования ресурсов
   - Проверьте логи приложения на предмет ошибок

---

## Дополнительные рекомендации

- **Брандмауэр**: Включите UFW и откройте только необходимые порты
  ```bash
  sudo ufw enable
  sudo ufw allow 22
  sudo ufw allow 80
  sudo ufw allow 443
  ```

- **Обновления безопасности**: Регулярно обновляйте систему
  ```bash
  sudo apt update && sudo apt upgrade -y
  ```

- **Логирование**: Регулярно проверяйте логи для обнаружения проблем
  - `/var/log/nginx/metod-finance-access.log`
  - `/var/log/nginx/metod-finance-error.log`
  - `pm2 logs metod-finance-server`

- **Масштабирование**: При необходимости увеличьте количество рабочих процессов
  - Отредактируйте `ecosystem.config.js`
  - Установите `instances: 'max'` для использования всех ядер процессора

---

## Контакты и поддержка

При возникновении проблем:
1. Проверьте логи (PM2, Nginx, MySQL)
2. Убедитесь в правильности переменных окружения
3. Проверьте права доступа файлов и папок
4. Проверьте подключение к интернету и DNS
