import { useMemo, useState } from "react";
import {
  Activity, AlertTriangle, ArrowDownToLine, ArrowUpRight, Bell, Check,
  ChevronDown, CircleHelp, Clock3, Download, FileCheck2, FileText,
  Fuel, Gauge, Globe2, LayoutDashboard, MapPin, Menu, MoreHorizontal,
  Navigation, PackageCheck, PanelLeftClose, PenLine, Plus, Radio, Search,
  Settings2, ShieldCheck, Truck, UserRound, UsersRound, X, Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const missions = [
  { id: "MS-2481", driver: "أحمد حسن", plate: "ن ج 4821", route: "القاهرة → العين السخنة", status: "ongoing", progress: 68, km: "146.8", wait: "00:24", site: "بوابة السخنة", distance: "0.42 km", arrival: true, time: "بدأت 08:40" },
  { id: "MS-2479", driver: "محمود سمير", plate: "س م 9134", route: "الجيزة → العاصمة الإدارية", status: "ongoing", progress: 41, km: "82.3", wait: "00:08", site: "مشروع C2", distance: "1.84 km", arrival: false, time: "بدأت 09:15" },
  { id: "MS-2476", driver: "يوسف علي", plate: "ع د 7720", route: "التجمع الخامس → 6 أكتوبر", status: "completed", progress: 100, km: "220.0", wait: "00:25", site: "بوابة أكتوبر", distance: "0.18 km", arrival: true, time: "انتهت 12:56" },
  { id: "MS-2472", driver: "كريم فوزي", plate: "ر و 4018", route: "الإسكندرية → برج العرب", status: "completed", progress: 100, km: "174.6", wait: "00:31", site: "مخزن برج العرب", distance: "0.76 km", arrival: true, time: "انتهت أمس" },
];

const copy = {
  ar: {
    dashboard: "لوحة التشغيل", missions: "المهمات", drivers: "السائقون", sites: "مواقع المشاريع", reports: "التقارير", users: "المستخدمون", settings: "الإعدادات", help: "مركز المساعدة",
    active: "مباشر الآن", today: "الأربعاء، 16 ديسمبر 2026", overview: "نظرة عامة", ongoing: "المهمات القائمة", completed: "المهمات المنتهية", search: "بحث عن مهمة، سائق أو لوحة...", all: "الكل", within: "داخل النطاق", outside: "خارج النطاق", export: "تصدير المحدد", view: "عرض التقرير", map: "فتح الخريطة", role: "وضع العرض", admin: "مدير النظام", online: "متصل الآن", ad: "مساحة إعلانية", app: "حمّل تطبيق السائق", retention: "سيتم حذف 12 مهمة في 23 ديسمبر 2026", retentionSub: "تبقى 7 أيام على انتهاء مدة الاحتفاظ. نزّل نسخة ZIP الآن.", stats: ["رحلات اليوم", "قيد التنفيذ", "المسافة المقطوعة", "مصروفات الوقود"], navTitle: "مركز الأسطول", live: "تحديث لحظي", assign: "تعيين مهمة", signature: "التوقيع عن بعد", signatureHint: "صندوق توقيعك المعزول — Supervisor", sign: "توقيع المهمة", clear: "مسح", undo: "تراجع", save: "حفظ التوقيع", secure: "مؤمّن بصلاحيات الدور", recent: "النشاط الأخير", geofence: "التحقق الجغرافي", withinText: "وصل إلى موقع المشروع ضمن ±1 كم", outsideText: "خارج نطاق المشروع", report: "تقرير المهمة", close: "إغلاق", print: "طباعة PDF", fuel: "وقود", tolls: "رسوم طرق", signatures: "التوقيعات", verified: "متحقق", pending: "قيد الانتظار",
  },
  en: {
    dashboard: "Operations", missions: "Missions", drivers: "Drivers", sites: "Project sites", reports: "Reports", users: "Users", settings: "Settings", help: "Help center",
    active: "Live now", today: "Wednesday, Dec 16, 2026", overview: "Overview", ongoing: "Ongoing missions", completed: "Completed missions", search: "Search mission, driver or plate...", all: "All", within: "Within zone", outside: "Outside zone", export: "Export selected", view: "View report", map: "Open map", role: "View as", admin: "Admin", online: "Online now", ad: "Ad space", app: "Download driver app", retention: "12 missions expire on Dec 23, 2026", retentionSub: "7 days remaining in retention window. Download a ZIP archive now.", stats: ["Today's trips", "In progress", "Distance covered", "Fuel expenses"], navTitle: "Fleet command", live: "Live updates", assign: "Assign mission", signature: "Remote signature", signatureHint: "Your isolated signature box — Supervisor", sign: "Sign mission", clear: "Clear", undo: "Undo", save: "Save signature", secure: "Role-scoped & secure", recent: "Recent activity", geofence: "Geofence verification", withinText: "Arrived within ±1 km of project site", outsideText: "Outside project zone", report: "Mission report", close: "Close", print: "Print PDF", fuel: "Fuel", tolls: "Tolls", signatures: "Signatures", verified: "Verified", pending: "Pending",
  }
};

type Lang = "ar" | "en";

function StatCard({ icon: Icon, label, value, note, tone = "indigo" }: { icon: any; label: string; value: string; note: string; tone?: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19} /></div><div><div className="eyebrow">{label}</div><div className="stat-value">{value}</div><div className="stat-note"><ArrowUpRight size={13} /> {note}</div></div></div>;
}

function StatusBadge({ ok, children, lang }: { ok: boolean; children: React.ReactNode; lang: Lang }) {
  return <span className={`status-badge ${ok ? "ok" : "warn"}`}><span className="status-dot" />{children}</span>;
}

export default function Home() {
  const [lang, setLang] = useState<Lang>("ar");
  const [tab, setTab] = useState<"ongoing" | "completed">("ongoing");
  const [selected, setSelected] = useState("MS-2481");
  const [search, setSearch] = useState("");
  const [reportOpen, setReportOpen] = useState(false);
  const [signature, setSignature] = useState(false);
  const [signed, setSigned] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const t = copy[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const visible = useMemo(() => missions.filter(m => m.status === tab && (m.driver + m.plate + m.id + m.route).toLowerCase().includes(search.toLowerCase())), [tab, search]);
  const active = missions.find(m => m.id === selected) || missions[0];

  return <div className="app-shell" dir={dir}>
    <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
      <div className="brand"><div className="brand-mark"><Navigation size={21} /></div><div><strong>FLEET<span>PORTAL</span></strong><small>{t.navTitle}</small></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18} /></button></div>
      <div className="workspace"><div className="workspace-logo">OM</div><div><b>Omda Transport</b><small>Enterprise workspace</small></div><ChevronDown size={15} /></div>
      <nav><div className="nav-label">{lang === "ar" ? "التحكم" : "Control"}</div>
        <a className="nav-link active"><LayoutDashboard size={18} />{t.dashboard}<span className="nav-count">3</span></a>
        <a className="nav-link"><Truck size={18} />{t.missions}<span className="nav-count live-count">2</span></a>
        <a className="nav-link"><UsersRound size={18} />{t.drivers}</a><a className="nav-link"><MapPin size={18} />{t.sites}</a><a className="nav-link"><FileText size={18} />{t.reports}</a>
        <div className="nav-label bottom-label">{lang === "ar" ? "الإدارة" : "Manage"}</div><a className="nav-link"><UserRound size={18} />{t.users}</a><a className="nav-link"><Settings2 size={18} />{t.settings}</a><a className="nav-link"><CircleHelp size={18} />{t.help}</a>
      </nav>
      <div className="sidebar-footer"><div className="mini-profile"><div className="avatar">EG</div><div><b>Emad Galal</b><small>{t.admin}</small></div><MoreHorizontal size={16} /></div><div className="security-note"><ShieldCheck size={15} /><span>Protected workspace<br/><b>Last sync 2 min ago</b></span></div></div>
    </aside>
    {mobileNav && <div className="scrim" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20} /></button><div className="crumb"><span>{t.dashboard}</span><b>/</b><strong>{t.overview}</strong></div><div className="top-actions"><button className="lang-switch" onClick={() => setLang(lang === "ar" ? "en" : "ar")}><Globe2 size={16} />{lang === "ar" ? "EN" : "عربي"}</button><button className="icon-button"><Bell size={18} /><i /></button><div className="top-avatar">EG</div></div></header>
      <div className="content">
        <div className="page-head"><div><div className="eyebrow accent"><Radio size={13} /> {t.active}</div><h1>{t.overview}</h1><p>{t.today} <span className="separator">·</span> <span className="live-text"><span className="pulse" /> {t.live}</span></p></div><Button className="primary-action"><Plus size={17} /> {t.assign}</Button></div>
        <div className="retention-banner"><div className="banner-icon"><AlertTriangle size={19} /></div><div><b>{t.retention}</b><span>{t.retentionSub}</span></div><Button variant="outline" size="sm"><Download size={15} /> {t.export}</Button><button className="banner-close"><X size={15} /></button></div>
        <section className="stats-grid"><StatCard icon={Truck} label={t.stats[0]} value="24" note="12.5% vs yesterday" /><StatCard icon={Activity} label={t.stats[1]} value="02" note="All drivers connected" tone="amber" /><StatCard icon={Gauge} label={t.stats[2]} value="1,284.6 km" note="8.2% vs last week" tone="green" /><StatCard icon={Fuel} label={t.stats[3]} value="EGP 8,450" note="Within monthly budget" tone="purple" /></section>
        <div className="dashboard-grid"><section className="mission-panel panel"><div className="panel-head"><div><h2>{t.missions}</h2><p>Real-time operational feed</p></div><div className="head-actions"><button className="ghost-btn"><MoreHorizontal size={18} /></button><Button variant="outline" size="sm"><ArrowDownToLine size={15} /> {t.export}</Button></div></div><div className="tabs"><button className={tab === "ongoing" ? "selected" : ""} onClick={() => setTab("ongoing")}>{t.ongoing}<span>2</span></button><button className={tab === "completed" ? "selected" : ""} onClick={() => setTab("completed")}>{t.completed}<span>18</span></button></div><div className="toolbar"><div className="search"><Search size={16} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t.search} /></div><button className="filter-btn"><span className="filter-dot" /> {t.all}<ChevronDown size={14} /></button></div><div className="mission-list">{visible.map(m => <button key={m.id} className={`mission-row ${selected === m.id ? "active-row" : ""}`} onClick={() => setSelected(m.id)}><div className="mission-main"><div className={`mission-icon ${m.status}`}><Truck size={17} /></div><div><div className="mission-id">{m.id} <span>{m.time}</span></div><b>{m.driver}</b><small>{m.plate} <span>·</span> {m.route}</small></div></div><div className="mission-middle"><div className="progress-meta"><span>{m.km} km</span><span>{m.progress}%</span></div><div className="progress-track"><i style={{ width: `${m.progress}%` }} /></div><small><Clock3 size={12} /> {m.wait} waiting</small></div><div className="mission-end"><StatusBadge ok={m.arrival} lang={lang}>{m.arrival ? t.within : t.outside}</StatusBadge><small><MapPin size={12} /> {m.distance}</small></div><ChevronDown className="row-chevron" size={17} /></button>)}{visible.length === 0 && <div className="empty-state">No missions match your search.</div>}</div></section>
          <aside className="side-stack"><section className="panel detail-card"><div className="panel-head compact"><div><div className="eyebrow accent"><span className="pulse" /> {t.active}</div><h2>{active.id}</h2></div><button className="ghost-btn"><MoreHorizontal size={18} /></button></div><div className="driver-line"><div className="driver-avatar">{active.driver.split(" ").map(x => x[0]).join("")}</div><div><b>{active.driver}</b><span>{active.plate} · {active.route}</span></div><span className="connected"><span className="pulse" /> online</span></div><div className="map-preview"><div className="map-grid" /><div className="map-route"><span className="route-start" /><i /><i /><i /><span className="route-end"><MapPin size={17} /></span></div><div className="map-label start-label">Cairo</div><div className="map-label end-label">{active.site}</div><div className="map-controls"><button>+</button><button>−</button></div></div><div className="geo-row"><div className={`geo-icon ${active.arrival ? "good" : "bad"}`}>{active.arrival ? <Check size={17} /> : <AlertTriangle size={17} />}</div><div><b>{t.geofence}</b><span>{active.arrival ? t.withinText : t.outsideText}</span></div><strong>{active.distance}</strong></div><div className="detail-actions"><Button variant="outline" size="sm" onClick={() => setReportOpen(true)}><FileText size={15} /> {t.view}</Button><Button variant="outline" size="sm"><MapPin size={15} /> {t.map}</Button></div></section>
            <section className="panel signature-card"><div className="panel-head compact"><div><h2>{t.signature}</h2><p>{t.signatureHint}</p></div><ShieldCheck className="gold-icon" size={20} /></div><div className={`signature-pad ${signed ? "is-signed" : ""}`} onClick={() => !signed && setSignature(true)}>{signed ? <><Check size={25} /><span>Signed by Supervisor</span></> : <><PenLine size={23} /><span>Click to sign this mission</span></>}</div><div className="signature-foot"><span><ShieldCheck size={13} /> {t.secure}</span><Button size="sm" onClick={() => setSignature(true)} disabled={signed}>{signed ? t.verified : t.sign}</Button></div></section>
          </aside>
        </div>
        <section className="bottom-grid"><div className="panel activity-card"><div className="panel-head compact"><div><h2>{t.recent}</h2><p>Latest actions across your fleet</p></div><button className="text-btn">View all <ArrowUpRight size={14} /></button></div><div className="activity-list"><div><span className="activity-bubble green"><Check size={14} /></span><p><b>Mission MS-2476</b> was completed by Yusuf Ali<small>12 minutes ago</small></p><span className="activity-tag green-tag">Completed</span></div><div><span className="activity-bubble amber"><PenLine size={14} /></span><p><b>Signature requested</b> for mission MS-2481<small>28 minutes ago</small></p><span className="activity-tag amber-tag">Action needed</span></div><div><span className="activity-bubble blue"><Navigation size={14} /></span><p><b>Ahmed Hassan</b> entered Al Sokhna zone<small>42 minutes ago</small></p><span className="activity-tag blue-tag">Verified</span></div></div></div><div className="panel ad-card"><div className="ad-label">{t.ad}</div><div className="ad-content"><div className="ad-symbol"><Zap size={21} /></div><div><b>{t.app}</b><span>Sync trips faster. Work offline.</span></div><ArrowUpRight size={17} /></div></div></section>
        <footer><span>© 2026 Omda Transport · Fleet Portal</span><nav><a href="/privacy">Privacy Policy</a><a href="/terms">Terms of Service</a><a href="/about">About Us</a><a href="/contact">Contact Us</a></nav><span>v1.0.0 <span className="footer-dot" /> Secure</span></footer>
      </div>
    </main>
    {signature && <div className="modal-backdrop"><div className="modal signature-modal"><button className="modal-close" onClick={() => setSignature(false)}><X size={18} /></button><div className="modal-icon gold"><PenLine size={23} /></div><h2>{t.sign}</h2><p>{lang === "ar" ? "أكّد توقيعك على المهمة قبل إغلاقها." : "Confirm your signature before closing this mission."}</p><div className="draw-area"><PenLine size={26} /><span>Draw signature here</span></div><div className="modal-actions"><Button variant="outline" onClick={() => setSignature(false)}>{t.clear}</Button><Button onClick={() => { setSigned(true); setSignature(false); }}>{t.save}</Button></div></div></div>}
    {reportOpen && <div className="modal-backdrop"><div className="modal report-modal"><button className="modal-close" onClick={() => setReportOpen(false)}><X size={18} /></button><div className="report-top"><div className="brand-mark small"><Navigation size={17} /></div><div><b>{t.report}</b><span>#{active.id} · 16 Dec 2026</span></div><StatusBadge ok={active.arrival} lang={lang}>{active.arrival ? t.verified : t.pending}</StatusBadge></div><div className="report-driver"><div className="driver-avatar">{active.driver.split(" ").map(x => x[0]).join("")}</div><div><small>Driver / Vehicle</small><b>{active.driver} · {active.plate}</b></div></div><div className="report-grid"><div><small>Distance</small><b>{active.km} km</b></div><div><small>{t.fuel}</small><b>EGP 375</b></div><div><small>{t.tolls}</small><b>EGP 55</b></div><div><small>{t.signatures}</small><b className="good-text">2 / 3 {t.verified}</b></div></div><div className="report-note"><MapPin size={16} /><span>{active.site}</span><b>{active.distance}</b></div><div className="modal-actions"><Button variant="outline" onClick={() => setReportOpen(false)}>{t.close}</Button><Button onClick={() => window.print()}><Download size={16} /> {t.print}</Button></div></div></div>}
    <div className="mobile-app-banner"><div className="ad-symbol"><Zap size={17} /></div><span>{t.app}</span><button><ArrowUpRight size={15} /></button></div>
  </div>;
}
