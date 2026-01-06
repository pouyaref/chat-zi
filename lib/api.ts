import { Soup } from "@/types/soup";

// استفاده از API routes محلی (بک‌اند Node.js)
const API_BASE_URL = "/api";

// GET - دریافت همه سوپ‌ها
export async function getAllSoups(limit?: number): Promise<Soup[]> {
  const url = limit 
    ? `${API_BASE_URL}/soups?limit=${limit}` 
    : `${API_BASE_URL}/soups`;
  
  const response = await fetch(url);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "خطا در دریافت اطلاعات" }));
    throw new Error(error.error || "Failed to fetch soups");
  }
  
  return response.json();
}

// GET - دریافت سوپ با ID مشخص
export async function getSoupById(id: number): Promise<Soup> {
  const response = await fetch(`${API_BASE_URL}/soups/${id}`);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "خطا در دریافت اطلاعات" }));
    throw new Error(error.error || "Failed to fetch soup");
  }
  
  return response.json();
}

// GET - دریافت سوپ‌ها بر اساس دسته‌بندی
export async function getSoupsByCategory(category: string): Promise<Soup[]> {
  const response = await fetch(`${API_BASE_URL}/soups/category/${category}`);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "خطا در دریافت اطلاعات" }));
    throw new Error(error.error || "Failed to fetch soups by category");
  }
  
  return response.json();
}

// POST - ایجاد سوپ جدید
export async function createSoup(soup: Partial<Soup>): Promise<Soup> {
  const response = await fetch(`${API_BASE_URL}/soups`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(soup),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "خطا در ایجاد سوپ" }));
    throw new Error(error.error || "Failed to create soup");
  }
  
  return response.json();
}

// PUT - به‌روزرسانی کامل سوپ
export async function updateSoup(id: number, soup: Partial<Soup>): Promise<Soup> {
  const response = await fetch(`${API_BASE_URL}/soups/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(soup),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "خطا در به‌روزرسانی سوپ" }));
    throw new Error(error.error || "Failed to update soup");
  }
  
  return response.json();
}

// PATCH - به‌روزرسانی جزئی سوپ
export async function patchSoup(id: number, soup: Partial<Soup>): Promise<Soup> {
  const response = await fetch(`${API_BASE_URL}/soups/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(soup),
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "خطا در به‌روزرسانی سوپ" }));
    throw new Error(error.error || "Failed to patch soup");
  }
  
  return response.json();
}

// DELETE - حذف سوپ
export async function deleteSoup(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/soups/${id}`, {
    method: "DELETE",
  });
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: "خطا در حذف سوپ" }));
    throw new Error(error.error || "Failed to delete soup");
  }
  
  return response.json();
}

