import { NextRequest, NextResponse } from "next/server";
import { Soup } from "@/types/soup";

const API_BASE_URL = "https://soupabase.com";

// GET /api/soups/category/[category] - دریافت سوپ‌ها بر اساس دسته‌بندی
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ category: string }> }
) {
  try {
    const { category } = await params;

    const response = await fetch(`${API_BASE_URL}/soup/category/${category}`, {
      next: { revalidate: 60 },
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
    console.error("Error fetching soups by category:", error);
    return NextResponse.json(
      { error: "خطای سرور در دریافت اطلاعات" },
      { status: 500 }
    );
  }
}

