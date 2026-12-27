# GAMR — برجر على الجمر

موقع براند برجر كامل (واجهة + باك إند + داتابيز) لبراند خيالي في ٦ أكتوبر. عربي RTL، تصميم غامق، وهيرو متحرك بالسكرول.

**Stack:** React 18 + Vite · Express · SQLite (`node:sqlite` المدمج في Node، مفيش native build) · CSS مكتوب باليد، مفيش UI library ومفيش أي API ذكاء اصطناعي جوه المشروع.

## التشغيل

```bash
npm install
npm run build      # يبني الواجهة في dist/
npm start          # http://localhost:4173  (Express بيخدم الواجهة + الـ API)
```

للتطوير:

```bash
npm run dev        # Vite على 5173 + الـ API على 4173 مع proxy
```

الداتابيز بتتعمل وتتزرع أول مرة من `data/menu.json` في `data/gamr.db` (١١ صنف، ٤ أقسام). لمسحها وزرعها من جديد: `rm data/gamr.db && npm run seed`.

## اللي شغال فعلاً

- **هيرو متحرك بالسكرول:** الستيكي ستيدج بيمشي على ٢٨٠vh، والسكرول بيحرك البرجر (تكبير + ميل + رفع)، والقطع الطايرة (شطة، بطاطس، حلقات بصل، سمسم، ستيكر) بسرعات مختلفة، والعنوان بينزل بحركة قناع. على الموبايل ٢٢٠vh وبرجر بيخرج برة حدود الشاشة.
- **مختار الأصناف:** ٥ أصناف، تدوس على صنف يتغير الصورة والتفاصيل والسعر بحركة swap.
- **شريط ماركي:** شريطين، واحد غامق وواحد أمبر، عكس اتجاه بعض.
- **منيو كامل:** من الـ API، مع فلترة بالأقسام، وكارت فيه صورة وسعر وزر إضافة.
- **سلة:** بتتحفظ في `localStorage`، تعديل كميات، حد أدنى ٦٠ ج، توصيل ١٥ ج ومجاني فوق ٣٥٠ ج، أو استلام من الفرع.
- **تشيك أوت حقيقي:** فاليديشن في المتصفح وفي السيرفر، السيرفر بيراجع كل سعر من الداتابيز ويرفض الأصناف اللي خلصت، وبيطلع كود أوردر `GM-XXXXX`.
- **تتبع أوردر:** بيسأل الـ API كل ٢٠ ثانية ويعرض ٥ مراحل (استلمنا → على الجمر → جاهز → في الطريق → وصل). من الفوتر: اكتب الكود وتتبع.

## API

| Method | Route | الوظيفة |
| --- | --- | --- |
| GET | `/api/menu` | البراند + الأقسام + الأصناف |
| GET | `/api/menu/:slug` | صنف واحد |
| POST | `/api/orders` | يعمل أوردر (بيراجع الأسعار والتوفر بنفسه) |
| GET | `/api/orders/:code` | حالة الأوردر |
| PATCH | `/api/orders/:code/status` | المطبخ بيغير الحالة (هيدر `x-kitchen-key`) |
| GET | `/api/health` | فحص سريع |

مثال:

```bash
curl -X POST localhost:4173/api/orders -H 'content-type: application/json' \
  -d '{"name":"مروان","phone":"01012345678","area":"٨٠٠ فدان","address":"شارع محمد عيد عمارة ١٢","items":[{"slug":"double","qty":2}]}'

curl -X PATCH localhost:4173/api/orders/GM-XXXXX/status \
  -H 'content-type: application/json' -H 'x-kitchen-key: gamr-kitchen' \
  -d '{"status":"grilling"}'
```

مفتاح المطبخ الافتراضي `gamr-kitchen` — غيّره بـ `KITCHEN_KEY` قبل النشر.

## الهيكل

```
data/menu.json        بيانات المنيو اللي بتتزرع في الداتابيز
server/db.js          schema + seed (node:sqlite)
server/index.js       Express API + خدمة dist/
src/components/       Hero, Selector, MenuGrid, Story, Cart, OrderTracker, Marquee, Footer
src/styles.css        كل التصميم (مفيش framework)
scripts/make_art.py   رسم SVG للبرجر والقطع (النسخة الأولى، مش مستخدمة في النهاية)
scripts/process_art.py قص وتدريج وتصدير WebP لصور المنتجات
scripts/verify.mjs    بيفتح Chrome ويدوس ويسكرول ويصوّر ويتأكد من كل حاجة
screenshots/          ديسكتوب ١٤٤٠ وموبايل ٣٩٠
```

## الصور

صور المنتجات من [Pexels](https://www.pexels.com) (ترخيص Pexels: استخدام مجاني وتعديل بدون إسناد إلزامي)، اتقصت بـ `rembg` واتدرّجت واتصدّرت WebP. أسماء الملفات في `public/assets/art/` مش مرتبطة بالصور الأصلية، ولو البراند اتحوّل لحقيقي لازم تتصور المنتجات بتاعته.

الخطوط: Anton + Cairo + Manrope، مستضافة محليًا في `public/assets/fonts/` (SIL Open Font License) عشان الموقع يشتغل من غير ما يطلب حاجة من جوجل.

## الأداء

الهيرو ١٧٧ كيلو، كل الصور WebP، `loading="lazy"` لكل حاجة تحت الهيرو، الصور بأبعادها مكتوبة عشان مفيش layout shift. إجمالي طلبات الصفحة الأولى ~١.٣ ميجا، ومفيش أخطاء كونسول على ١٤٤٠ ولا ٣٩٠، ومفيش سكرول أفقي.
