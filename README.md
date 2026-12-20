# درگاه API رایگان هوش مصنوعی

این مخزن یک درگاه امن و قابل‌استقرار برای اتصال برنامه‌ها به ارائه‌دهندگان API سازگار با قالب OpenAI است. کلید ارائه‌دهنده در کد یا مخزن ذخیره نمی‌شود.

## معماری
- Cloudflare Worker به‌عنوان درگاه واسط
- پشتیبانی از APIهای سازگار با OpenAI
- احراز هویت درخواست‌های ورودی با `API_TOKEN`
- نگهداری کلید سرویس‌دهنده در Secret با نام `UPSTREAM_API_KEY`
- مسیر سازگار: `POST /v1/chat/completions`

## پیش‌نیازهای استقرار
برای انتشار Worker، یک حساب Cloudflare لازم است. برای استفاده واقعی نیز باید یک کلید API از ارائه‌دهنده انتخابی دریافت شود. این موارد را نمی‌توان از داخل GitHub ایجاد یا حدس زد.

## تنظیمات Worker

**Secrets**
- `API_TOKEN`: یک رمز تصادفی طولانی که فقط در اختیار برنامه‌های مجاز باشد.
- `UPSTREAM_API_KEY`: کلید API ارائه‌دهنده انتخابی.

**Variables**
- `UPSTREAM_BASE_URL`: نشانی پایه API، بدون اسلش انتهایی؛ نمونه: `https://openrouter.ai/api/v1`
- `UPSTREAM_MODEL`: نام مدل؛ نمونه: `openrouter/free`

## انتشار
1. مخزن را در Cloudflare Workers از طریق اتصال GitHub وارد کنید یا فایل‌ها را با Wrangler منتشر کنید.
2. Secrets و Variables بالا را در تنظیمات Worker ثبت کنید.
3. Worker را منتشر کنید.
4. آدرس Worker را در برنامه خود به‌عنوان Base URL قرار دهید و `API_TOKEN` را در بخش کلید دسترسی برنامه وارد کنید.

## نمونه درخواست
```bash
curl -X POST "https://YOUR-WORKER.workers.dev/v1/chat/completions" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [{"role": "user", "content": "سلام"}]
  }'
```

## نکات امنیتی
- هیچ کلید واقعی را در فایل‌ها، کد، Issue یا پیام Commit قرار ندهید.
- `API_TOKEN` و `UPSTREAM_API_KEY` باید Secret باشند.
- سهمیه و شرایط استفاده رایگان ارائه‌دهنده ممکن است تغییر کند؛ رایگان‌بودن دائمی تضمین نمی‌شود.
- این مخزن خودش API رایگان تولید نمی‌کند؛ درخواست‌ها را به سرویس‌دهنده‌ای که کلید آن را تنظیم کرده‌اید منتقل می‌کند.
