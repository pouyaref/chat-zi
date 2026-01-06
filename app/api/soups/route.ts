import { NextRequest, NextResponse } from "next/server";
import { Soup } from "@/types/soup";

const API_BASE_URL = "https://soupabase.com";

// GET /api/soups - دریافت همه سوپ‌ها
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = searchParams.get("limit");

    const url = limit 
      ? `${API_BASE_URL}/soup?limit=${parseInt(limit)}` 
      : `${API_BASE_URL}/soup`;

    const response = await fetch(url, {
      next: { revalidate: 60 }, // Cache for 60 seconds
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "خطا در دریافت اطلاعات از API" },
        { status: response.status }
      );
    }

    const data: Soup[] = await response.json();

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error fetching soups:", error);
    return NextResponse.json(
      { error: "خطای سرور در دریافت اطلاعات" },
      { status: 500 }
    );
  }
}

// POST /api/soups - ایجاد سوپ جدید
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const response = await fetch(`${API_BASE_URL}/soup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "خطا در ایجاد سوپ" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data, {
      status: 201,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error creating soup:", error);
    return NextResponse.json(
      { error: "خطای سرور در ایجاد سوپ" },
      { status: 500 }
    );
  }
}

