# إعداد Google Maps API

## الحصول على مفتاح Google Maps API

### 1. إنشاء مشروع في Google Cloud Console

1. اذهب إلى [Google Cloud Console](https://console.cloud.google.com/)
2. قم بإنشاء مشروع جديد أو اختر مشروع موجود
3. تأكد من أن المشروع محدد في الجزء العلوي من الصفحة

### 2. تفعيل Google Maps JavaScript API

1. في القائمة الجانبية، اذهب إلى **APIs & Services** > **Library**
2. ابحث عن "Maps JavaScript API"
3. انقر على النتيجة واضغط **Enable**

### 3. إنشاء مفتاح API

1. اذهب إلى **APIs & Services** > **Credentials**
2. انقر على **Create Credentials** > **API Key**
3. سيتم إنشاء مفتاح API جديد
4. انسخ المفتاح واحفظه في مكان آمن

### 4. تقييد مفتاح API (اختياري ولكن مُوصى به)

1. انقر على مفتاح API الذي أنشأته
2. في قسم **Application restrictions**:
   - اختر **HTTP referrers (web sites)**
   - أضف النطاقات المسموحة (مثل `localhost:3000/*` للتطوير)
3. في قسم **API restrictions**:
   - اختر **Restrict key**
   - حدد **Maps JavaScript API**
4. احفظ التغييرات

### 5. إعداد المفتاح في التطبيق

1. انسخ ملف `.env.example` إلى `.env`
2. استبدل `your_google_maps_api_key_here` بمفتاح API الخاص بك:

```env
REACT_APP_GOOGLE_MAPS_API_KEY=AIzaSyBxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 6. إعادة تشغيل التطبيق

```bash
npm start
```

## الميزات المتاحة

- **عرض الخريطة**: خريطة تفاعلية لمنطقة المملكة العربية السعودية
- **علامات الرحلات**: عرض نقاط البداية والوصول لكل رحلة
- **تتبع الشاحنات**: عرض موقع الشاحنات للرحلات الجارية
- **المسارات**: عرض المسار بين نقطتين
- **معلومات تفصيلية**: نوافذ معلومات تحتوي على تفاصيل الرحلة

## استكشاف الأخطاء

### خطأ "Google Maps JavaScript API error: RefererNotAllowedMapError"
- تأكد من إضافة النطاق الصحيح في إعدادات تقييد مفتاح API
- للتطوير المحلي، أضف `localhost:3000/*`

### خطأ "Google Maps JavaScript API error: ApiNotActivatedMapError"
- تأكد من تفعيل Maps JavaScript API في مشروعك

### الخريطة لا تظهر
- تحقق من صحة مفتاح API في ملف `.env`
- تأكد من إعادة تشغيل التطبيق بعد تحديث ملف `.env`
- افتح أدوات المطور في المتصفح للتحقق من وجود أخطاء

## الأمان

- **لا تشارك مفتاح API علناً**
- استخدم تقييدات النطاق والـ API
- راقب استخدام API في Google Cloud Console
- فكر في استخدام خدمة proxy للإنتاج

## التكلفة

- Google Maps API يوفر استخدام مجاني محدود شهرياً
- راجع [صفحة التسعير](https://cloud.google.com/maps-platform/pricing) للتفاصيل
- راقب الاستخدام لتجنب رسوم غير متوقعة