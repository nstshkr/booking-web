# Rehearsal Room Booking Web

Веб-интерфейс для сервера бронирования репетиционных комнат.

## Запуск сервера

Имя Docker-образа сервера:

```shell
docker run --rm -p 8000:8000 ghcr.io/nstshkr/booking-server:latest
```
После запуска откройте сайт приложения и укажите адрес сервера http://localhost:8000 — он сохранится в localStorage.

Команды
```shell
npm ci
npm run lint
npm run test
npm run build
```

Сайт приложения
https://nstshkr.github.io/booking-web/
