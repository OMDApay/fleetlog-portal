# Product requirements — Fleet Portal

- لوحة إدارة أسطول ثنائية اللغة Arabic RTL / English LTR.
- هوية بصرية Deep Indigo `#1A237E`, Amber Gold `#FFB300`, Slate White `#F8F9FA`.
- تبويبان للمهمات: قائمة ومنتهية، مع مؤشرات الرحلات والمسافة والانتظار والموقع.
- أدوار Admin وSUPERVISOR وHR_MANAGER وPROJECT_MANAGER، مع عزل صندوق التوقيع لكل دور.
- توقيع عن بعد يدعم الرسم والتراجع والمسح، مع حالة مقفلة بعد الإنهاء.
- تحقق وصول geofence ضمن ±1 كم باستخدام Haversine وإظهار المسافة ورابط Google Maps.
- استقبال `POST /api/shifts/sync` مع payload تطبيق Android.
- تقارير وطباعة PDF وتصدير ZIP في الواجهة، مع بيانات التقارير ومؤشرات التوقيعات.
- سياسة احتفاظ 90 يومًا وتحذير قبل 7 أيام.
- مساحة إعلانية نظيفة لا تعيق أزرارًا أو بيانات حساسة.
- Banner تنزيل Android يظهر في الشاشات الصغيرة فقط.
- SEO أساسي: title، description، Open Graph، robots وsitemap.
- الحساب الإداري المؤقت يُدار خلف إعدادات الخادم ولا يظهر في الواجهة العامة.

## Milestone delivered
واجهة Dashboard تفاعلية عالية الجودة ببيانات تجريبية، تبديل لغة، فلاتر، اختيار دور التوقيع، geofence visualization، نافذة التقرير، وبنية API أولية. الربط الكامل بالبريد، التخزين الخاص، وإنشاء PDF/ZIP الإنتاجي يحتاج طبقة persistence وSMTP/Storage credentials في milestone لاحق.
