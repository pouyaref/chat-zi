import { NextRequest, NextResponse } from "next/server";
import { createUser, findUserByEmail, findUserByUsername, generateToken } from "@/lib/auth";
import { z } from "zod";

const registerSchema = z.object({
  username: z.string().min(3).max(20),
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = registerSchema.parse(body);

    console.log('Registration attempt:', { email: validatedData.email, username: validatedData.username });

    // بررسی اینکه ایمیل یا نام کاربری تکراری نباشد
    const existingUserByEmail = await findUserByEmail(validatedData.email);
    if (existingUserByEmail) {
      console.log('Email already exists:', validatedData.email);
      return NextResponse.json(
        { error: "این ایمیل قبلاً ثبت شده است. لطفاً وارد شوید." },
        { status: 400 }
      );
    }

    const existingUserByUsername = await findUserByUsername(validatedData.username);
    if (existingUserByUsername) {
      console.log('Username already exists:', validatedData.username);
      return NextResponse.json(
        { error: "این نام کاربری قبلاً استفاده شده است" },
        { status: 400 }
      );
    }

    console.log('No existing user found, creating new user...');

    // ایجاد کاربر جدید
    const user = await createUser(
      validatedData.username,
      validatedData.email,
      validatedData.password
    );

    console.log('User created successfully:', user.id);

    const token = generateToken(user.id);

    console.log('Token generated, returning response...');

    return NextResponse.json(
      {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          createdAt: user.createdAt,
        },
        token,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "اطلاعات وارد شده معتبر نیست" },
        { status: 400 }
      );
    }
    
    // اگر خطا از createUser است و پیام دارد، آن را نمایش بده
    if (error instanceof Error) {
      console.error("Registration error:", error.message);
      
      // بررسی خطاهای تکراری
      if (error.message.includes('نام کاربری') || error.message.includes('username')) {
        return NextResponse.json(
          { error: "این نام کاربری قبلاً استفاده شده است" },
          { status: 400 }
        );
      }
      
      if (error.message.includes('ایمیل') || error.message.includes('email')) {
        return NextResponse.json(
          { error: "این ایمیل قبلاً ثبت شده است" },
          { status: 400 }
        );
      }
      
      return NextResponse.json(
        { error: error.message || "خطا در ثبت نام" },
        { status: 400 }
      );
    }
    
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "خطا در ثبت نام" },
      { status: 500 }
    );
  }
}

