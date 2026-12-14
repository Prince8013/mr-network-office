// core.js — ثوابت وأدوات وبيانات البداية
export const VERSION = '1.0.1';

export const STATUSES = ['new', 'progress', 'review', 'done'];
export const STATUS_LABEL = { new: 'جديد', progress: 'شغّال', review: 'بانتظار المراجعة', done: 'خلص' };
export const STATUS_COLOR = { new: '#3B82F6', progress: '#FFB020', review: '#7B5CFA', done: '#22C55E' };

export const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export const PALETTE = {
  skins: ['#F7D5B8', '#EFC6A0', '#DCA87C', '#C4875B', '#96603B'],
  hairs: ['#241A14', '#4A2C1A', '#7A4A21', '#1B1B24', '#A8642B', '#6B3FA0'],
  dresses: ['#7B5CFA', '#12B5A5', '#3B82F6', '#FF5D8F', '#FFB020', '#22C55E', '#F43F5E', '#8B5CF6'],
  styles: ['long', 'curly', 'bun', 'short']
};

export const uid = (p = 'id') => p + '-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function todayISO(d = new Date()) {
  const x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return x.toISOString().slice(0, 10);
}
export function addDays(n, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + n);
  return todayISO(d);
}
export function daysDiff(iso) {
  if (!iso) return null;
  const a = new Date(iso + 'T00:00:00');
  const b = new Date(todayISO() + 'T00:00:00');
  return Math.round((a - b) / 86400000);
}
export function fmtDate(iso) {
  if (!iso) return 'بدون تاريخ';
  const d = new Date(iso + 'T00:00:00');
  return d.getDate() + ' ' + MONTHS[d.getMonth()];
}
export function dueInfo(iso, status) {
  if (!iso) return { text: 'بدون تاريخ', cls: '' };
  if (status === 'done') return { text: 'اتسلّم', cls: 'done' };
  const n = daysDiff(iso);
  if (n < 0) return { text: n === -1 ? 'متأخر يوم' : `متأخر ${Math.abs(n)} أيام`, cls: 'late' };
  if (n === 0) return { text: 'النهاردة', cls: 'today' };
  if (n === 1) return { text: 'بكرة', cls: '' };
  if (n <= 6) return { text: `بعد ${n} أيام`, cls: '' };
  return { text: fmtDate(iso), cls: '' };
}
export function timeAgo(ts) {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return 'الآن';
  const m = Math.round(s / 60);
  if (m < 60) return `قبل ${m} دقيقة`;
  const h = Math.round(m / 60);
  if (h < 24) return `قبل ${h} ساعة`;
  const d = Math.round(h / 24);
  return d === 1 ? 'امبارح' : `قبل ${d} أيام`;
}

// ---------- بيانات البداية (تجريبية — تتغيّر من التطبيق) ----------
export function makeSeed() {
  const depts = [
    { id: 'd-security', name: 'أمن المعلومات', color: '#7B5CFA', icon: '🛡', desc: 'اختبار الاختراق، سياسات الوصول، مراجعة السجلات', x: -2.5, z: -1.3 },
    { id: 'd-software', name: 'البرمجيات', color: '#3B82F6', icon: '⌨', desc: 'بناء المنصة، مراجعة الكود، الإصدارات', x: 0.3, z: -1.7 },
    { id: 'd-design', name: 'التصميم', color: '#FF5D8F', icon: '✎', desc: 'هوية الشركة، الشاشات، نظام التصميم', x: 2.9, z: -0.8 },
    { id: 'd-reception', name: 'الاستقبال', color: '#12B5A5', icon: '☎', desc: 'المواعيد، متابعة الطلبات، استقبال العملاء', x: -3.8, z: 1.6 }
  ];
  const people = [
    { id: 'p-noha', name: 'نهى عبد الرحمن', role: 'مديرة أمن المعلومات', dept: 'd-security', responsibilities: ['مراجعة الثغرات الأسبوعية', 'سياسات الوصول والصلاحيات', 'تقارير الاختراق للعميل'], lastUpdate: 'قفلت تقرير المراجعة الأمنية ورفعته على المشروع.', avatar: { skin: PALETTE.skins[1], hair: PALETTE.hairs[0], dress: '#7B5CFA', style: 'long' } },
    { id: 'p-salma', name: 'سلمى فتحي', role: 'مهندسة أمن', dept: 'd-security', responsibilities: ['اختبار اختراق التطبيق', 'مراقبة السجلات', 'الاستجابة للحوادث'], lastUpdate: 'لقت ثغرة في صلاحيات الـ API وبتبعت التفاصيل للبرمجيات.', avatar: { skin: PALETTE.skins[2], hair: PALETTE.hairs[1], dress: '#12B5A5', style: 'bun' } },
    { id: 'p-mariam', name: 'مريم الشريف', role: 'قائدة فريق البرمجيات', dept: 'd-software', responsibilities: ['تخطيط السباقات', 'مراجعة الكود', 'معمارية النظام'], lastUpdate: 'خلصت مراجعة الكود وفتحت البند اللي جاي.', avatar: { skin: PALETTE.skins[0], hair: PALETTE.hairs[2], dress: '#3B82F6', style: 'long' } },
    { id: 'p-yasmin', name: 'ياسمين كمال', role: 'مطوّرة واجهات', dept: 'd-software', responsibilities: ['شاشات العميل', 'مكتبة المكوّنات', 'سرعة التحميل'], lastUpdate: 'بتحوّل شاشة الدخول للمكتبة الجديدة.', avatar: { skin: PALETTE.skins[3], hair: PALETTE.hairs[3], dress: '#FF5D8F', style: 'curly' } },
    { id: 'p-dina', name: 'دينا مصطفى', role: 'مديرة التصميم', dept: 'd-design', responsibilities: ['هوية الشركة', 'نظام التصميم', 'مراجعة الشاشات'], lastUpdate: 'سلمت نسخة الهوية النهائية للاعتماد.', avatar: { skin: PALETTE.skins[1], hair: PALETTE.hairs[4], dress: '#FFB020', style: 'long' } },
    { id: 'p-heba', name: 'هبة سامي', role: 'مصممة واجهات', dept: 'd-design', responsibilities: ['واجهات الموبايل', 'الرسوم التوضيحية', 'النماذج التفاعلية'], lastUpdate: 'بتجهّز نموذج تفاعلي لشاشة التقارير.', avatar: { skin: PALETTE.skins[2], hair: PALETTE.hairs[0], dress: '#22C55E', style: 'short' } },
    { id: 'p-nour', name: 'نور حسن', role: 'منسّقة المكتب', dept: 'd-reception', responsibilities: ['تنظيم المواعيد', 'متابعة الطلبات', 'استقبال العملاء'], lastUpdate: 'رتّبت مقابلة العميل الجديد يوم الخميس.', avatar: { skin: PALETTE.skins[4], hair: PALETTE.hairs[1], dress: '#12B5A5', style: 'bun' } }
  ];
  const T = (title, project, owner, dept, due, status, output, notes) => ({
    id: uid('t'), title, project, ownerId: owner, dept, due, status, output, notes: notes || '',
    createdAt: Date.now() - 86400000 * 3, updatedAt: Date.now() - 3600000, handoffs: []
  });
  const tasks = [
    T('تقرير المراجعة الأمنية لمنصة العميل', 'منصة Mr Network', 'p-noha', 'd-security', addDays(-2), 'review', 'ملف PDF بالتقرير + ملخص تنفيذي', 'محتاج قرارك قبل ما يتبعت للعميل.'),
    T('إصلاح صلاحيات الـ API', 'منصة Mr Network', 'p-salma', 'd-security', addDays(0), 'progress', 'نسخة منشورة + اختبار يثبت الإصلاح', 'الثغرة في نقطة الوصول الخاصة بالتقارير.'),
    T('مراجعة كود وحدة التقارير', 'منصة Mr Network', 'p-mariam', 'd-software', addDays(0), 'progress', 'ملاحظات مراجعة على الـ PR', ''),
    T('شاشة الدخول على المكتبة الجديدة', 'تطبيق العميل', 'p-yasmin', 'd-software', addDays(2), 'progress', 'شاشة شغالة + لقطات', ''),
    T('نسخة الهوية النهائية', 'هوية جديدة', 'p-dina', 'd-design', addDays(-1), 'review', 'ملفات الشعار بكل الصيغ + دليل الاستخدام', 'محتاج موافقتك على اللون الأساسي.'),
    T('نموذج شاشة التقارير', 'تطبيق العميل', 'p-heba', 'd-design', addDays(1), 'new', 'نموذج تفاعلي على فيجما', ''),
    T('جدول مقابلات الأسبوع', 'داخلي', 'p-nour', 'd-reception', addDays(0), 'done', 'جدول محدّث على التقويم', ''),
    T('تقرير الاختراق — الجولة الأولى', 'مراجعة أمنية', 'p-salma', 'd-security', addDays(-5), 'done', 'تقرير بالثغرات المصنّفة', ''),
    T('خطة السباق الجاي', 'منصة Mr Network', 'p-mariam', 'd-software', addDays(3), 'new', 'قائمة مهام مقسّمة على الفريق', ''),
    T('مراجعة سرعة التحميل', 'منصة Mr Network', 'p-yasmin', 'd-software', addDays(5), 'new', 'تقرير قياس قبل/بعد', ''),
    T('تحديث دليل التصميم', 'هوية جديدة', 'p-dina', 'd-design', addDays(6), 'new', 'دليل محدّث على نظام واحد', ''),
    T('ملف ترحيب العميل الجديد', 'داخلي', 'p-nour', 'd-reception', addDays(-3), 'done', 'ملف PDF جاهز للإرسال', '')
  ];
  // سجل تسليم واحد واقعي
  const first = tasks[2];
  first.handoffs = [{ id: uid('h'), from: 'd-security', to: 'd-software', at: Date.now() - 86400000 * 2, note: 'الثغرة اتأكدت ومحتاجة إصلاح في الكود.' }];
  const leads = [
    { id: uid('l'), name: 'شركة النيل للتقسيط', source: 'واتساب', status: 'عرض سعر', value: 85000, note: 'عايزين مراجعة أمنية قبل نهاية الشهر.', at: Date.now() - 86400000 * 2 },
    { id: uid('l'), name: 'مطاعم بيت الشام', source: 'توصية', status: 'كلام', value: 0, note: 'محتاجين موقع + لوحة تحكم بسيطة.', at: Date.now() - 86400000 * 5 },
    { id: uid('l'), name: 'مؤسسة أفق', source: 'لينكدإن', status: 'جديد', value: 0, note: '', at: Date.now() - 86400000 }
  ];
  return {
    version: 1,
    company: { name: 'Mr Network', tagline: 'أمن معلومات · برمجيات · تصميم' },
    depts, people, tasks, leads,
    settings: { roleView: 'owner', theme: 'auto', introSeen: false, seeded: true }
  };
}

export const ROLE_LABEL = { owner: 'المالك', team: 'الفريق', client: 'العميل' };
export const ROLE_DESC = {
  owner: 'يشوف ويعدّل كل حاجة: الفريق، الأقسام، المهام، الإعدادات.',
  team: 'يشوف كل حاجة، ويغيّر حالة المهام ويضيف مهام. مش بيعدّل بيانات الفريق ولا الإعدادات.',
  client: 'يشوف مهام المشروع المختار بس، من غير ملاحظات داخلية ولا تسليمات ولا عملاء محتملين.'
};
