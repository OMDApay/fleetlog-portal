import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function InfoPage({ title, text }: { title: string; text: string }) {
  return (
    <main className="info-page" dir="rtl">
      <div className="info-mark">FP</div>
      <p className="eyebrow accent">Fleet Portal</p>
      <h1>{title}</h1>
      <p>{text}</p>
      <a href="/">العودة إلى لوحة التشغيل</a>
    </main>
  );
}

// NOTE: About pages
// - When the app has many pages, lazy-load them instead of importing each one above:
//   `const Foo = lazy(() => import("./pages/Foo"))`, and wrap `<Switch>` in `<Suspense>`
// - A page imported above is fetched on every load, and Preview requests each source file
//   separately, so the number of requests grows with the number of pages

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/privacy"}>
        <InfoPage title="سياسة الخصوصية" text="نحافظ على بيانات الرحلات والتوقيعات ومعلومات السائقين داخل مساحة العمل المصرح بها، ونستخدمها فقط لتشغيل التقارير وإدارة الأسطول." />
      </Route>
      <Route path={"/terms"}>
        <InfoPage title="شروط الاستخدام" text="باستخدام Fleet Portal يلتزم المستخدم بصلاحيات دوره، وبمراجعة بيانات المهمة قبل اعتمادها، وبحماية بيانات الدخول والرموز المخصصة للمزامنة." />
      </Route>
      <Route path={"/about"}>
        <InfoPage title="عن Fleet Portal" text="Fleet Portal هو مركز تشغيل ثنائي اللغة لفرق النقل والمشاريع، صُمم لربط سجلات السائقين بالتقارير والتوقيعات والتحقق الجغرافي." />
      </Route>
      <Route path={"/contact"}>
        <InfoPage title="تواصل معنا" text="للاستفسارات التشغيلية أو طلب تفعيل مساحة عمل، تواصل مع مسؤول الحساب في Omda Transport من خلال القنوات الداخلية المعتمدة." />
      </Route>
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
