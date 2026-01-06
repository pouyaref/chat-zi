-- SQL برای ایجاد جدول users در Supabase
-- این فایل را در Supabase SQL Editor اجرا کنید

-- حذف policy های قبلی اگر وجود دارند
DROP POLICY IF EXISTS "Allow read access" ON users;
DROP POLICY IF EXISTS "Allow insert access" ON users;

-- ایجاد جدول
CREATE TABLE IF NOT EXISTS users (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username VARCHAR(20) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ایجاد index برای جستجوی سریع‌تر
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- تنظیم RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Policy برای خواندن - همه می‌توانند بخوانند (برای احراز هویت)
CREATE POLICY "Allow read access" ON users
  FOR SELECT
  USING (true);

-- Policy برای نوشتن - فقط از طریق API (در production باید محدودتر باشد)
CREATE POLICY "Allow insert access" ON users
  FOR INSERT
  WITH CHECK (true);

