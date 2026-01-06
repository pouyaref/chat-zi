# API Routes Documentation

این فولدر شامل API routes بک‌اند Node.js برای ارتباط با Soupabase API است.

## Endpoints

### GET `/api/soups`
دریافت لیست همه سوپ‌ها

**Query Parameters:**
- `limit` (optional): تعداد سوپ‌های مورد نظر

**Example:**
```javascript
fetch('/api/soups')
fetch('/api/soups?limit=5')
```

### GET `/api/soups/[id]`
دریافت سوپ با ID مشخص

**Example:**
```javascript
fetch('/api/soups/1')
```

### GET `/api/soups/category/[category]`
دریافت سوپ‌ها بر اساس دسته‌بندی

**Example:**
```javascript
fetch('/api/soups/category/all')
fetch('/api/soups/category/vegetarian')
```

### POST `/api/soups`
ایجاد سوپ جدید

**Body:**
```json
{
  "name": "سوپ جدید",
  "ingredients": ["مواد اولیه"],
  "price": 50000,
  "hot": true,
  "description": "توضیحات",
  "imgUrl": "https://example.com/image.jpg",
  "category": "vegetarian"
}
```

**Example:**
```javascript
fetch('/api/soups', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'سوپ جدید', ... })
})
```

### PUT `/api/soups/[id]`
به‌روزرسانی کامل سوپ

**Example:**
```javascript
fetch('/api/soups/1', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ name: 'سوپ به‌روز شده', ... })
})
```

### PATCH `/api/soups/[id]`
به‌روزرسانی جزئی سوپ

**Example:**
```javascript
fetch('/api/soups/1', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ price: 60000 })
})
```

### DELETE `/api/soups/[id]`
حذف سوپ

**Example:**
```javascript
fetch('/api/soups/1', {
  method: 'DELETE'
})
```

## استفاده در Frontend

همه این توابع در `lib/api.ts` تعریف شده‌اند و می‌توانید از آنها استفاده کنید:

```typescript
import { getAllSoups, getSoupById, createSoup, updateSoup, deleteSoup } from '@/lib/api';
```

