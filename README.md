# LibreSpeed via Docker Compose (by Sakulin Ivan)

[Оригинальный проект LibreSpeed](https://github.com/librespeed/speedtest)

### Развёртывание

1. Установите Docker и Docker Compose

Например, как в [этой статье](https://ruvds.com/ru/helpcenter/kak-ustanovit-docker-i-docker-compose/).

2. Склонируйте проект

```bash
cd /opt/
git clone https://github.com/OneTwoZzzPlus/librespeed.git
```

3. Настройте `.env`

```bash
cd /opt/librespeed
cp .env.example .env
nano .env
```

4. Настройте `nginx.conf`

Сгенерируйте через certbot сертификаты letsencrypt в `/var/run/docker.sock`. 

Замените otz.duckdns.org своим dns адресом в `/opt/librespeed/nginx/nginx.conf`.

```nginx
server {    
    listen 80;
    listen 443 ssl;
    server_name otz.duckdns.org;

    if ($host != otz.duckdns.org) {
        return 444;
    }
    ...
    ssl_certificate /etc/letsencrypt/live/otz.duckdns.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/otz.duckdns.org/privkey.pem;
}
```

5. Соберите контейнеры

```bash
cd /opt/librespeed
docker compose build
```

6. Создайте systemd unit

```bash
cd /opt/librespeed
cp librespeed-docker.service /etc/system/systemd/librespeed-docker.service
systemctl enable librespeed-docker.service
systemctl start librespeed-docker.service
```