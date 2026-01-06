// این route برای WebSocket/Socket.io استفاده می‌شود
// در Next.js 14، باید از یک سرور جداگانه برای Socket.io استفاده کنیم
// یا از API routes با Server-Sent Events استفاده کنیم

export async function GET() {
  return new Response("WebSocket endpoint - Use Socket.io client", {
    status: 200,
  });
}

