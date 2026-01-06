import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabase } from "./supabase";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

// Fallback به memory storage اگر Supabase تنظیم نشده باشد
const users: Map<string, any> = new Map();

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}

export async function createUser(
  username: string,
  email: string,
  password: string
) {
  const hashedPassword = await hashPassword(password);
  
  // اگر Supabase موجود است، از آن استفاده کن
  if (supabase) {
    console.log('Attempting to create user in Supabase...');
    const { data, error } = await supabase
      .from('users')
      .insert([
        {
          username,
          email,
          password: hashedPassword,
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('❌ Supabase insert error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      // اگر خطای unique constraint است، پیام بهتری بده
      if (error.code === '23505' || error.message?.includes('duplicate') || error.message?.includes('unique') || error.code === 'PGRST301') {
        // بررسی اینکه کدام فیلد تکراری است
        const errorDetails = error.details || error.message || '';
        if (errorDetails.includes('username') || errorDetails.includes('users_username_key')) {
          throw new Error('این نام کاربری قبلاً استفاده شده است');
        } else if (errorDetails.includes('email') || errorDetails.includes('users_email_key')) {
          throw new Error('این ایمیل قبلاً ثبت شده است');
        } else {
          throw new Error('این اطلاعات قبلاً ثبت شده است');
        }
      }
      throw new Error(error.message || 'خطا در ایجاد کاربر');
    }

    if (!data) {
      console.error('❌ No data returned from Supabase insert');
      throw new Error('خطا در ایجاد کاربر');
    }

    console.log('✅ User created successfully in Supabase:', data.id);
    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password,
      createdAt: new Date(data.created_at),
    };
  } else {
    console.warn('⚠️ Supabase not available, using memory storage');
  }

  // Fallback به memory storage
  const user = {
    id: Date.now().toString(),
    username,
    email,
    password: hashedPassword,
    createdAt: new Date(),
  };
  users.set(user.id, user);
  return user;
}

export async function findUserByEmail(email: string) {
  // اگر Supabase موجود است، از آن استفاده کن
  if (supabase) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .maybeSingle();

    // اگر خطا باشد یا داده نباشد، null برگردان
    if (error) {
      // خطای PGRST116 یعنی رکوردی پیدا نشد - این طبیعی است
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Error finding user by email:', error);
      return null;
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password,
      createdAt: new Date(data.created_at),
    };
  }

  // Fallback به memory storage
  for (const user of users.values()) {
    if (user.email === email) {
      return user;
    }
  }
  return null;
}

export async function findUserByUsername(username: string) {
  // اگر Supabase موجود است، از آن استفاده کن
  if (supabase) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    // اگر خطا باشد یا داده نباشد، null برگردان
    if (error) {
      // خطای PGRST116 یعنی رکوردی پیدا نشد - این طبیعی است
      if (error.code === 'PGRST116') {
        return null;
      }
      console.error('Error finding user by username:', error);
      return null;
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password,
      createdAt: new Date(data.created_at),
    };
  }

  // Fallback به memory storage
  for (const user of users.values()) {
    if (user.username === username) {
      return user;
    }
  }
  return null;
}

export async function getUserById(userId: string) {
  // اگر Supabase موجود است، از آن استفاده کن
  if (supabase) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (error || !data) {
      return null;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password,
      createdAt: new Date(data.created_at),
    };
  }

  // Fallback به memory storage
  return users.get(userId);
}

