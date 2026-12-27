export default function Story() {
  return (
    <section className="story" id="story">
      <div className="wrap">
        <div className="story-grid">
          <div className="story-photo">
            <img src="/assets/art/story-grill.webp" alt="برجر بيتشوي على الجمر" width="1120" height="1400" loading="lazy" decoding="async" />
            <p className="story-quote">"مفيش برجر بيطلع من غير ما يعدي على الجمر."</p>
          </div>
          <div>
            <p className="eyebrow">الحكاية</p>
            <h2 className="section-title">بداية من <em>شواية صغيرة</em></h2>
            <p className="lead" style={{ marginTop: 18 }}>
              بدأنا في ٦ أكتوبر بشواية وشوية كراسي، والطلب كان بيزيد كل أسبوع. النهارده عندنا مطبخ كامل،
              بس نفس الحاجة ما اتغيرتش: اللحم بيتفرم كل يوم، العيش بيتخبز عندنا، والجمر هو اللي بيطعم الأكل.
            </p>
            <div className="stats">
              <div className="stat"><b>٤٨</b><span>ساعة تتبيلة</span></div>
              <div className="stat"><b>١٠٠٪</b><span>لحم بلدي</span></div>
              <div className="stat"><b>٣٠</b><span>دقيقة توصيل</span></div>
            </div>
            <ul className="story-list">
              <li>مفيش فريزر: اللحم بيتفرم على الأوردر.</li>
              <li>العيش البريوش بيتخبز كل يوم الصبح.</li>
              <li>الصوصات كلها معمولة في المطبخ، مفيش جاهز.</li>
              <li>توصيل لحد باب البيت في ٦ أكتوبر وحدائق أكتوبر.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
