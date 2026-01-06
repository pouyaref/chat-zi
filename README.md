# chat zi - تماس تصویری رندم

یک وب‌سایت تماس تصویری رندم مشابه Omegle با استفاده از Next.js 14، WebRTC و Socket.io

## ویژگی‌ها

- 🔐 سیستم احراز هویت (ثبت نام / ورود)
- 🎥 تماس تصویری رندم با WebRTC
- 🔄 سیستم matching برای پیدا کردن کاربران
- 🎨 رابط کاربری مدرن و زیبا
- 📱 واکنش‌گرا (Responsive)
- 🌙 پشتیبانی از Dark Mode

## تکنولوژی‌ها

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Real-time**: Socket.io
- **Video**: WebRTC
- **Authentication**: JWT, bcrypt

## نصب و راه‌اندازی

### 1. نصب پکیج‌ها

```bash
npm install
```

### 2. تنظیم متغیرهای محیطی

یک فایل `.env.local` ایجاد کنید:

```env
JWT_SECRET=your-secret-key-change-in-production
SOCKET_PORT=3001
CLIENT_URL=http://localhost:3000
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001

# Supabase (اختیاری - برای ذخیره‌سازی دائمی)
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

**نکته:** اگر Supabase تنظیم نکنید، سیستم از memory storage استفاده می‌کند (با restart سرور پاک می‌شود).

### 2.1. راه‌اندازی Supabase (اختیاری)

1. به [supabase.com](https://supabase.com) بروید و یک پروژه بسازید
2. در SQL Editor، فایل `supabase-setup.sql` را اجرا کنید
3. URL و Anon Key را از Settings > API کپی کنید
4. در `.env.local` قرار دهید

### 3. اجرای پروژه

برای اجرای همزمان Next.js و Socket.io server:

```bash
npm run dev:all
```

یا به صورت جداگانه:

```bash
# Terminal 1: Next.js
npm run dev

# Terminal 2: Socket.io Server
npm run dev:socket
```

### 4. دسترسی به سایت

باز کردن مرورگر و رفتن به:
- Frontend: http://localhost:3000
- Socket.io Server: http://localhost:3001

## ساختار پروژه

```
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/route.ts
│   │   │   └── register/route.ts
│   │   └── socket/route.ts
│   ├── video-call/
│   │   └── page.tsx
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── AuthForm.tsx
│   └── Loader.tsx
├── lib/
│   ├── auth.ts
│   ├── matching.ts
│   └── utils.ts
├── types/
│   └── user.ts
├── server.js (Socket.io server)
└── middleware.ts
```

## نحوه استفاده

1. **لودر**: در ابتدا یک لودر زیبا نمایش داده می‌شود
2. **احراز هویت**: کاربر باید ثبت نام یا ورود کند
3. **تماس تصویری**: پس از ورود، وارد صفحه تماس تصویری می‌شود
4. **شروع تماس**: با زدن دکمه "شروع" به دنبال شریک می‌گردد
5. **توقف تماس**: با زدن دکمه "استوپ" تماس قطع می‌شود
6. **کاربر بعدی**: با زدن دکمه "بعدی" به کاربر بعدی متصل می‌شود

## API Routes

### احراز هویت

- `POST /api/auth/register` - ثبت نام
- `POST /api/auth/login` - ورود

### Socket.io Events

- `search-partner` - جستجوی شریک
- `partner-found` - پیدا شدن شریک
- `offer` - ارسال offer برای WebRTC
- `answer` - ارسال answer برای WebRTC
- `ice-candidate` - ارسال ICE candidate
- `stop-call` - توقف تماس
- `partner-left` - خروج شریک

## نکات مهم

- در production باید از دیتابیس واقعی (مثل PostgreSQL یا MongoDB) استفاده کنید
- JWT_SECRET را در production تغییر دهید

## Deploy در Vercel

### 1. تنظیم Environment Variables

در Vercel Dashboard، به **Settings > Environment Variables** بروید و این متغیرها را اضافه کنید:

**الزامی:**
```
JWT_SECRET=your-secret-key-change-in-production
```

**برای Supabase (برای ذخیره‌سازی دائمی):**
```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

**اختیاری:**
```
NEXT_PUBLIC_SOCKET_URL=your-socket-server-url
```

**⚠️ نکات مهم:**
1. **بعد از اضافه کردن Environment Variables، باید پروژه را دوباره deploy کنید**
2. اگر Supabase تنظیم نکنید، سیستم از memory storage استفاده می‌کند (با restart پاک می‌شود)
3. برای دریافت Supabase credentials:
   - به [supabase.com](https://supabase.com) بروید
   - پروژه خود را باز کنید
   - به **Settings > API** بروید
   - **Project URL** را در `NEXT_PUBLIC_SUPABASE_URL` قرار دهید
   - **anon public** key را در `NEXT_PUBLIC_SUPABASE_ANON_KEY` قرار دهید

### 2. Deploy

1. پروژه را به GitHub push کنید
2. در Vercel، پروژه را import کنید
3. Environment Variables را تنظیم کنید
4. Deploy کنید

**نکته:** Socket.io server باید جداگانه deploy شود (مثلاً در Railway یا Render).
- برای production باید از HTTPS استفاده کنید
- ممکن است نیاز به STUN/TURN servers اضافی برای WebRTC داشته باشید

## توسعه

برای توسعه بیشتر می‌توانید:
- سیستم چت متنی اضافه کنید
- فیلتر کردن کاربران بر اساس علایق
- گزارش کاربران نامناسب
- سیستم امتیازدهی

## مجوز

MIT
