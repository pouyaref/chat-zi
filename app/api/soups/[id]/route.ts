import { NextRequest, NextResponse } from "next/server";
import { Soup } from "@/types/soup";

const API_BASE_URL = "https://soupabase.com";

// GET /api/soups/[id] - دریافت سوپ با ID مشخص
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const response = await fetch(`${API_BASE_URL}/soup/${id}`, {
      next: { revalidate: 60 },
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "سوپ یافت نشد" },
        { status: response.status }
      );
    }

    const data: Soup = await response.json();

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error fetching soup:", error);
    return NextResponse.json(
      { error: "خطای سرور در دریافت اطلاعات" },
      { status: 500 }
    );
  }
}

// PUT /api/soups/[id] - به‌روزرسانی کامل سوپ
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const response = await fetch(`${API_BASE_URL}/soup/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "خطا در به‌روزرسانی سوپ" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error updating soup:", error);
    return NextResponse.json(
      { error: "خطای سرور در به‌روزرسانی سوپ" },
      { status: 500 }
    );
  }
}

// PATCH /api/soups/[id] - به‌روزرسانی جزئی سوپ
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const response = await fetch(`${API_BASE_URL}/soup/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "خطا در به‌روزرسانی سوپ" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(data, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("Error patching soup:", error);
    return NextResponse.json(
      { error: "خطای سرور در به‌روزرسانی سوپ" },
      { status: 500 }
    );
  }
}

// DELETE /api/soups/[id] - حذف سوپ
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const response = await fetch(`${API_BASE_URL}/soup/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "خطا در حذف سوپ" },
        { status: response.status }
      );
    }

    const data = await response.json();

    return NextResponse.json(
      { message: "سوپ با موفقیت حذف شد", data },
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    console.error("Error deleting soup:", error);
    return NextResponse.json(
      { error: "خطای سرور در حذف سوپ" },
      { status: 500 }
    );
  }
}

