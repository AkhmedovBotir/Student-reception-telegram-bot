# Sarget IT Academy - Telegram Registration System

O'zbekiston, Andijon viloyatidagi Sarget IT Academy uchun Telegram bot orqali ro'yxatdan o'tish tizimi va admin panel.

## Xususiyatlari

### 🤖 Telegram Bot
- **Buyruqlar**: `/start`, `/help`, `/form`, `/cancel`
- **Ro'yxatdan o'tish jarayoni**:
  1. Ism va familiya
  2. Yosh (6-100)
  3. Telefon raqami (+998XXXXXXXXX)
  4. Maktab nomi
  5. Sinf
  6. Tuman tanlash (Andijon viloyati)
  7. To'liq manzil
  8. Kurs tanlash (14 xil kurs)
  9. Tasdiqlash

### 💻 Admin Panel
- **Filtrlar**: Sana, tuman, maktab, kurs, sinf, status, qidiruv
- **Statistika**: Umumiy, filter qilingan, kontakt qilingan/qilinmagan
- **Jadval**: Pagination, sorting, actions (ko'rish, status o'zgartirish, o'chirish)
- **Export**: CSV formatida yuklab olish
- **HTML profil**: Har bir ariza uchun alohida HTML sahifa

### 🗄️ Ma'lumotlar bazasi (MongoDB)
- **Database**: `sarget_it`
- **Collection**: `applications`
- **Indexlar**: Tezkor qidiruv uchun optimallashtirilgan
- **Validatsiya**: To'liq ma'lumot tekshiruvi

## O'rnatish

### 1. Loyihani klonlash
```bash
git clone <repository-url>
cd sarget-it-academy
```

### 2. Dependency larni o'rnatish
```bash
npm install
```

### 3. Environment variables sozlash
`.env.example` faylidan `.env` fayl yarating:

```bash
cp .env.example .env
```

`.env` faylini to'ldiring:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/sarget_it

# Telegram Bot Configuration
TELEGRAM_BOT_TOKEN=1234567890:ABCDEFGHIJK_your_bot_token_here
TELEGRAM_CHANNEL_ID=@your_channel_username

# Internal API Security
BOT_API_KEY=your_very_secret_api_key_here

# Admin Panel Authentication
ADMIN_USER=admin
ADMIN_PASSWORD=admin123
JWT_SECRET=your_jwt_secret_key_here

# CORS Configuration
FRONTEND_ORIGIN=http://localhost:3000
```

### 4. Telegram Bot sozlash

1. [@BotFather](https://t.me/botfather) ga murojaat qiling
2. `/newbot` buyrug'i bilan yangi bot yarating
3. Bot tokenini `.env` fayliga qo'ying
4. Kanal/guruh yarating va bot tokenini admin qiling
5. Kanal/guruh ID sini `.env` fayliga qo'ying

### 5. MongoDB ishga tushirish

#### Docker bilan (tavsiya etiladi):
```bash
docker-compose up -d mongodb
```

#### Yoki lokal MongoDB:
- MongoDB ni o'rnating va ishga tushiring
- `mongodb://localhost:27017/sarget_it` manzilini ishlating

### 6. Ma'lumotlar bazasini seed qilish
```bash
npm run seed
```

Bu buyruq 15 ta namunaviy ariza qo'shadi.

### 7. Serverni ishga tushirish

#### Development:
```bash
npm run dev
```

#### Production:
```bash
npm start
```

## Foydalanish

### Admin Panel
1. Brauzerda `http://localhost:3000/admin` ga o'ting
2. Login: `admin`, Parol: `admin123` (yoki `.env` dan o'zgartiring)
3. Arizalar ro'yxatini ko'ring va boshqaring

### Telegram Bot
1. `@your_bot_username` ga o'ting
2. `/start` buyrug'ini yuboring  
3. `/form` buyrug'i bilan ro'yxatdan o'tishni boshlang

## Docker bilan ishga tushirish

### To'liq loyihani Docker bilan:
```bash
# Environment variables sozlash
cp .env.example .env
# .env faylini to'ldiring

# Docker containers ni ishga tushirish
docker-compose up -d

# Seed qilish (birinchi marta)
docker-compose exec app npm run seed
```

### Foydalanilgan URLs:
- **Admin Panel**: http://localhost:3000/admin
- **Main Site**: http://localhost:3000
- **MongoDB**: mongodb://localhost:27017
- **API Base**: http://localhost:3000/api

## API Endpoints

### Autentifikatsiya
- `POST /api/auth/login` - Admin login
- `POST /api/auth/verify` - Token tekshirish

### Arizalar
- `GET /api/applications` - Arizalar ro'yxati (filtrlar bilan)
- `POST /api/applications` - Yangi ariza (bot tomonidan)
- `GET /api/applications/:id` - Bitta ariza
- `PUT /api/applications/:id` - Arizani yangilash
- `DELETE /api/applications/:id` - Arizani o'chirish
- `GET /api/applications/stats` - Statistika
- `GET /api/applications/export/csv` - CSV export
- `GET /api/applications/filters/options` - Filter options

## Xavfsizlik

- **Rate Limiting**: 15 daqiqada 100 ta so'rov
- **Input Validation**: Barcha ma'lumotlar tekshiriladi
- **XSS Protection**: HTML va JS injection himoyasi
- **CORS**: Faqat ruxsat etilgan domenlar
- **Authentication**: JWT tokenlar va parollar

## Test Ma'lumotlari

Seed scripti quyidagi test accountlarini yaratadi:

### Admin Login:
- **Username**: `admin`
- **Password**: `admin123`

### Sample Applications:
15 ta turli tumanlardagi o'quvchilar:
- Andijon shahri, Xonobod shahri
- Asaka, Baliqchi, Bo'ston tumanlari
- Turli kurslar: Frontend, Backend, SMM, Grafik dizayn
- Turli statuslar: contacted/not_contacted

## Deployment

### Heroku
1. Heroku CLI o'rnating
2. `heroku create sarget-it-academy`
3. MongoDB Atlas sozlang
4. Environment variables qo'shing:
```bash
heroku config:set MONGODB_URI=mongodb+srv://...
heroku config:set TELEGRAM_BOT_TOKEN=...
heroku config:set ADMIN_PASSWORD=...
```
5. Deploy qiling: `git push heroku main`

### VPS/Server
1. Node.js 18+ va MongoDB o'rnating
2. PM2 o'rnating: `npm install -g pm2`
3. Loyihani server ga yuklang
4. Environment variables sozlang
5. PM2 bilan ishga tushiring:
```bash
npm run seed
pm2 start server/app.js --name sarget-academy
pm2 startup
pm2 save
```

## Troubleshooting

### Bot ishlamayapti?
1. `TELEGRAM_BOT_TOKEN` to'g'ri kiritilganini tekshiring
2. Bot BotFather orqali yaratilganini tasdiqlang
3. Webhook o'rnatilmagan bo'lishi kerak (polling ishlatilyapti)

### Admin panel ochilmayapti?
1. `ADMIN_USER` va `ADMIN_PASSWORD` to'g'riligini tekshiring
2. Browser cache ni tozalang
3. Console da error lari tekshiring

### MongoDB connection error?
1. MongoDB service ishlab turganini tekshiring
2. `MONGODB_URI` to'g'riligini tekshiring
3. Network firewall sozlamalarini tekshiring

### Bot javob bermayapti?
1. Internet ulanishini tekshiring
2. Telegram API accessible ekanligini tasdiqlang
3. Rate limiting ga duch kelmasligingizni tekshiring

## Contributing

1. Fork qiling
2. Feature branch yarating (`git checkout -b feature/amazing-feature`)
3. Commit qiling (`git commit -m 'Add amazing feature'`)
4. Push qiling (`git push origin feature/amazing-feature`)
5. Pull Request oching

## License

MIT License - foydalanish va o'zgartirish erkin.

## Support

Savollaringiz bo'lsa:
- Email: support@sarget-academy.uz
- Telegram: @sarget_support
- Website: https://sarget-academy.uz

---

**Sarget IT Academy** - Zamonaviy IT ta'lim markazi 🚀