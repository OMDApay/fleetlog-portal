# Fleet Portal — Architecture & Design

## Design direction
- **المختار: Command Center Editorial** — لوحة عمليات عصرية تمزج الانضباط العسكري مع وضوح تقارير الأعمال، باحتمالية اختيار 0.06.
- بديل: Industrial Minimal — 0.04.
- بديل: Midnight Dispatch — 0.03.

## Design movement
Command-center editorial: شريط جانبي داكن، بطاقات بيضاء مائلة للرمادي، ومؤشرات Amber للحالات التي تستحق الانتباه.

## Core principles
1. الحالة التشغيلية تظهر قبل التفاصيل.
2. كثافة معلومات عالية بدون ازدحام بصري.
3. كل إجراء حساس يحمل سياقًا واضحًا.
4. RTL وLTR مواطنان متكافئان، لا ترجمة سطحية.

## Color philosophy
Deep Indigo `#1A237E` يبني الثقة، Amber Gold `#FFB300` يلفت للنشاط والانتظار، Slate White `#F8F9FA` يخفف إجهاد القراءة، والأخضر/الأحمر للحالة لا للزينة.

## Layout paradigm
شريط جانبي ثابت على سطح المكتب، رأس تشغيل مضغوط، ثم مساحة عمل مرنة تتقدمها مؤشرات الحالة وخط زمني للمهمات بدل شبكة بطاقات متساوية.

## Signature elements
- شارة حالة صغيرة ذات نقطة نابضة للمهمات المباشرة.
- خط زمني للموقع والـ geofence.
- بطاقات إعلانية منفصلة بصريًا لا تعترض البيانات الحرجة.

## Interaction & animation
انتقالات 160ms، رفع بسيط للبطاقة عند المرور، ونبض محدود فقط للمهمة النشطة. لا نستخدم حركة تجعل الأرقام صعبة القراءة.

## Typography
`Inter` للأرقام والواجهات، مع `Noto Sans Arabic` للعربية عبر fallback system. العناوين 28/34، عناوين الأقسام 16/24، النص 13/20.

## Brand essence
مركز قيادة موثوق لفرق النقل والمشاريع: واضح، سريع، قابل للتدقيق.

## Brand voice
مباشر وعملي: «كل رحلة موثقة. كل وصول محسوب.» و«راجع التوقيع قبل إغلاق المهمة.»

## Wordmark & logo
علامة طريق مختصرة داخل مربع Indigo مع خط Amber يمثل المسار، بجانب اسم Fleet Portal.

## Signature brand color
Amber Gold `#FFB300`.

## Technical architecture
React + Vite + Tailwind frontend، Express/tRPC backend، Drizzle/MySQL persistence. The first milestone uses local demo state for the dashboard while preserving API seams for authenticated mission sync and future role-based persistence. `POST /api/shifts/sync` accepts the Android payload and returns normalized geofence status.
