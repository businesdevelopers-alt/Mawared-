import React from 'react';
import { 
  Building2, 
  Users, 
  FileText, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle,
  Briefcase,
  Layers,
  ArrowUpRight,
  TrendingDown,
  Coins,
  Scale
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { SystemMetrics, GovDocument, CRMClient, LedgerTransaction, ExpenseRequest } from '../types';

interface DashboardProps {
  metrics: SystemMetrics;
  expiringDocs: GovDocument[];
  setActiveTab: (tab: string) => void;
  openAskQuestion: (q: string) => void;
}

export default function Dashboard({ metrics, expiringDocs, setActiveTab, openAskQuestion }: DashboardProps) {
  // Load CRM clients for YTD calculation
  const clients = React.useMemo<CRMClient[]>(() => {
    try {
      const cached = localStorage.getItem('mawared_crm');
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'crm-1', name: 'شركة سابك للصناعات الأساسية', email: 'procurement@sabic.com', phone: '011-225-8000', stage: 'proposal', dealValue: 280000, notes_ar: 'طلبوا عرض سعر لتوريد أجهزة الخوادم السحابية المتكاملة مع وزارة التجارة', notes_en: 'Requested detailed proposal for enterprise cloud servers integrated with MCI' },
      { id: 'crm-2', name: 'مجموعة الطيار القابضة للسياحة', email: 'info@altayyargroup.com', phone: '012-669-1555', stage: 'won', dealValue: 125000, notes_ar: 'تم توقيع الاتفاقية وبداية صيانة وتأهيل الغرف السحابية والشبكة', notes_en: 'Signed contract. Implementation team launched network migration work.' },
      { id: 'crm-3', name: 'شركة التعدين العربية السعودية (معادن)', email: 'hr-systems@maaden.com.sa', phone: '011-874-7000', stage: 'contacted', dealValue: 490000, notes_ar: 'تواصلنا مع قسم الموارد البشرية لمطابقة التأمينات GOSI وملف توطينهم الموحد', notes_en: 'Discussed Saudi GOSI compliance with HR systems director.' },
      { id: 'crm-4', name: 'مؤسسة الرياض للتطوير العقاري', email: 'sales@riyadh-realstate.com', phone: '056-321-9988', stage: 'lead', dealValue: 75000, notes_ar: 'مرشح محتمل للتدريب البرمجي واللائحة التنظيمية لوزارة العمل وقوى', notes_en: 'Interested in training sessions for Qiwa framework' }
    ];
  }, []);

  // Load finance ledger for YTD comparison
  const ledgerTransactions = React.useMemo<LedgerTransaction[]>(() => {
    try {
      const cached = localStorage.getItem('mawared_finance_ledger');
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'tx-1', title_ar: 'دفعة عقد التحول الرقمي شبكة جبل عمر', title_en: 'Milestone payment - Jabal Omar Cloud Migration', type: 'income', amount: 155000, date: '2026-05-18', category_ar: 'إيرادات مبيعات وتدريب', category_en: 'Project Revenue & Training', account_group: 'sales' },
      { id: 'tx-2', title_ar: 'مستحقات التأمينات الاجتماعية GOSI لجميع الموظفين', title_en: 'GOSI social insurance contributions', type: 'expense', amount: 24200, date: '2026-05-01', category_ar: 'رسوم ومستندات حكومية', category_en: 'Government Fees & WPS', account_group: 'expense' },
      { id: 'tx-3', title_ar: 'عقد استشارات الدعم الفني لهيئة تطوير الرياض', title_en: 'Tech Advisory Advance - Riyadh Dev Board', type: 'income', amount: 80000, date: '2026-05-15', category_ar: 'إيرادات مبيعات مستمرة', category_en: 'SaaS Advisory Sales', account_group: 'sales' }
    ];
  }, []);

  // Load operating expenses requests
  const expenseRequests = React.useMemo<ExpenseRequest[]>(() => {
    try {
      const cached = localStorage.getItem('mawared_expenses');
      if (cached) return JSON.parse(cached);
    } catch (e) {
      console.error(e);
    }
    return [
      { id: 'exp-1', title: 'رسوم تراخيص رخص بلدية الرياض الموحدة', amount: 3500, date: '2026-05-10', category: 'gov_fees', status: 'approved', submittedBy: 'بدر العتيبي' },
      { id: 'exp-2', title: 'سجل غبرة الرواتب مدد للشهر الجاري', amount: 81700, date: '2026-05-28', category: 'salaries', status: 'approved', submittedBy: 'نظام مدد الآلي' },
      { id: 'exp-4', title: 'صقر تأمين طبي للموظفين الجدد', amount: 9600, date: '2026-05-15', category: 'office_supplies', status: 'approved', submittedBy: 'أحمد سعيد المنصور' }
    ];
  }, []);

  const wonDeals = React.useMemo(() => clients.filter(c => c.stage === 'won'), [clients]);
  const totalCrmWonRevenue = React.useMemo(() => wonDeals.reduce((sum, c) => sum + c.dealValue, 0), [wonDeals]);

  const totalLedgerExpAmt = React.useMemo(() => {
    return ledgerTransactions.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
  }, [ledgerTransactions]);

  const totalReqExpAmt = React.useMemo(() => {
    return expenseRequests.filter(req => req.status === 'approved').reduce((sum, req) => sum + req.amount, 0);
  }, [expenseRequests]);

  const totalOpex = React.useMemo(() => totalLedgerExpAmt + totalReqExpAmt, [totalLedgerExpAmt, totalReqExpAmt]);
  const netYtdSurplus = React.useMemo(() => totalCrmWonRevenue - totalOpex, [totalCrmWonRevenue, totalOpex]);
  const surplusPercent = React.useMemo(() => totalOpex > 0 ? Math.round((totalCrmWonRevenue / totalOpex) * 100) : 100, [totalCrmWonRevenue, totalOpex]);

  const monthlyTimelineData = React.useMemo(() => {
    const timeline = [
      { nameAr: 'يناير', nameEn: 'Jan', revenue: 95000, expenses: 64000 },
      { nameAr: 'فبراير', nameEn: 'Feb', revenue: 140000, expenses: 72000 },
      { nameAr: 'مارس', nameEn: 'Mar', revenue: 110000, expenses: 58000 },
      { nameAr: 'أبريل', nameEn: 'Apr', revenue: 185000, expenses: 84000 },
      { nameAr: 'مايو', nameEn: 'May', revenue: 0, expenses: 0 },
      { nameAr: 'يونيو', nameEn: 'Jun', revenue: 0, expenses: 0 },
    ];

    // May (current) dynamic calculations
    const mayWonDeals = clients.filter(c => c.stage === 'won');
    const mayWonRevenue = mayWonDeals.reduce((sum, c) => sum + c.dealValue, 0);

    const mayLedgerExps = ledgerTransactions.filter(tx => tx.type === 'expense' && tx.date.includes('-05-'));
    const mayLedgerExpAmt = mayLedgerExps.reduce((sum, tx) => sum + tx.amount, 0);

    const mayReqExps = expenseRequests.filter(req => req.status === 'approved' && req.date.includes('-05-'));
    const mayReqExpAmt = mayReqExps.reduce((sum, req) => sum + req.amount, 0);

    timeline[4].revenue = mayWonRevenue || 125000;
    timeline[4].expenses = (mayLedgerExpAmt + mayReqExpAmt) || 119000;

    // June upcoming forecasts and elements
    const juneWonDeals = clients.filter(c => c.stage === 'won' && c.notes_ar && (c.notes_ar.includes('-06-') || c.notes_en.includes('June')));
    const juneWonRev = juneWonDeals.reduce((sum, c) => sum + c.dealValue, 0);
    const juneLedgerExps = ledgerTransactions.filter(tx => tx.type === 'expense' && tx.date.includes('-06-'));
    const juneLedgerExpAmt = juneLedgerExps.reduce((sum, tx) => sum + tx.amount, 0);
    const juneReqExps = expenseRequests.filter(req => req.status === 'approved' && req.date.includes('-06-'));
    const juneReqExpAmt = juneReqExps.reduce((sum, req) => sum + req.amount, 0);

    timeline[5].revenue = juneWonRev || 45000;
    timeline[5].expenses = (juneLedgerExpAmt + juneReqExpAmt) || 35000;

    // Distribute user-created elements to respective months dynamically
    clients.forEach(c => {
      if (c.stage === 'won' && c.id !== 'crm-2') {
        timeline[4].revenue += c.dealValue;
      }
    });

    ledgerTransactions.forEach(tx => {
      if (tx.type === 'expense') {
        const dateStr = tx.date || '';
        if (dateStr.includes('-01-')) timeline[0].expenses += tx.amount;
        else if (dateStr.includes('-02-')) timeline[1].expenses += tx.amount;
        else if (dateStr.includes('-03-')) timeline[2].expenses += tx.amount;
        else if (dateStr.includes('-04-')) timeline[3].expenses += tx.amount;
        else if (dateStr.includes('-05-') && tx.id !== 'tx-2') timeline[4].expenses += tx.amount;
        else if (dateStr.includes('-06-')) timeline[5].expenses += tx.amount;
      }
    });

    expenseRequests.forEach(req => {
      if (req.status === 'approved') {
        const dateStr = req.date || '';
        if (dateStr.includes('-01-')) timeline[0].expenses += req.amount;
        else if (dateStr.includes('-02-')) timeline[1].expenses += req.amount;
        else if (dateStr.includes('-03-')) timeline[2].expenses += req.amount;
        else if (dateStr.includes('-04-')) timeline[3].expenses += req.amount;
        else if (dateStr.includes('-05-') && !['exp-1', 'exp-2', 'exp-4'].includes(req.id)) {
          timeline[4].expenses += req.amount;
        } else if (dateStr.includes('-06-')) timeline[5].expenses += req.amount;
      }
    });

    return timeline;
  }, [clients, ledgerTransactions, expenseRequests]);

  // Translate Nitaqat color status for display
  const getNitaqatDetails = (status: string) => {
    switch (status) {
      case 'platinum':
        return { label: 'النطاق البلاتيني', color: 'bg-emerald-600 text-white border-emerald-700', textClass: 'text-emerald-600' };
      case 'high_green':
        return { label: 'النطاق الأخضر المرتفع', color: 'bg-green-600 text-white border-green-700', textClass: 'text-green-600' };
      case 'mid_green':
        return { label: 'النطاق الأخضر المتوسط', color: 'bg-teal-600 text-white border-teal-700', textClass: 'text-teal-600' };
      case 'low_green':
        return { label: 'النطاق الأخضر المنخفض', color: 'bg-lime-600 text-white border-lime-700', textClass: 'text-lime-600' };
      case 'yellow':
        return { label: 'النطاق الأصفر', color: 'bg-amber-500 text-amber-950 border-amber-600', textClass: 'text-amber-600' };
      case 'red':
        return { label: 'النطاق الأحمر', color: 'bg-red-600 text-white border-red-700', textClass: 'text-red-600' };
      default:
        return { label: 'الأخضر المتوسط', color: 'bg-teal-600 text-white border-teal-700', textClass: 'text-teal-600' };
    }
  };

  const nitaqat = getNitaqatDetails(metrics.nitaqatStatus);

  const quickQuestions = [
    { text: 'كيف تؤثر التأمينات على نسبة السعودة؟', category: 'saudization' },
    { text: 'ما هي غرامة انتهاء السجل التجاري لعام 2026؟', category: 'docs' },
    { text: 'مسودة جيدة لعقد عمل سعودي جديد', category: 'hr' },
    { text: 'كيف أسجل المنشأة في حماية الأجور منصة مدد؟', category: 'operations' },
  ];

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header and Welcome */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 bg-slate-50 border border-slate-100 rounded-2xl relative overflow-hidden">
        <div className="absolute left-0 bottom-0 opacity-10 pointer-events-none">
          <Building2 className="w-48 h-48 -rotate-12 text-teal-800" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">نظرة عامة على منشأتك</h1>
          <p className="text-slate-500 text-sm mt-1">الامتثال الحكومي، إدارة الموارد البشرية، وتسيير العمليات اليومية في منصة واحدة متكاملة 🇸🇦</p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-center">
          <span className="text-xs text-slate-500 font-mono">الامتثال العام:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${nitaqat.color}`}>
            {nitaqat.label}
          </span>
        </div>
      </div>

      {/* Main Grid Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Saudization */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
            <span className="text-xs bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-medium">نطاقات</span>
          </div>
          <div className="mt-4">
            <h3 className="text-sm font-medium text-slate-400">نسبة التوطين (السعودة)</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-slate-900">{metrics.saudizationRate}%</span>
              <span className="text-sm text-emerald-600 font-bold">متطابق</span>
            </div>
            {/* Visual Mini Progress */}
            <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(100, metrics.saudizationRate * 2.5)}%` }} 
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 mt-1.5">
              <span>نسبة السعودة</span>
              <span>المجموع: {metrics.saudiCount} من {metrics.totalEmployees}</span>
            </div>
          </div>
        </div>

        {/* Metric 2: Expiring Gov Documents */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <FileText className="w-6 h-6" />
            </div>
            <button 
              onClick={() => setActiveTab('docs')}
              className="text-xs text-teal-600 hover:underline flex items-center gap-1 font-medium"
            >
              عرض التراخيص <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-4">
            <h3 className="text-sm font-medium text-slate-400">الوثائق التي تنتهي قريباً</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-slate-900">{metrics.expiringDocsCount}</span>
              <span className="text-xs text-slate-400">في الـ 30 يوماً القادمة</span>
            </div>
            {/* Quick Warning pill or success */}
            {metrics.expiringDocsCount > 0 ? (
              <div className="mt-3.5 flex items-center gap-1.5 p-2 bg-amber-50 border border-amber-100 rounded-xl text-amber-800 text-xs text-right">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>يرجى مراجعة وتحديث المستندات من قوى</span>
              </div>
            ) : (
              <div className="mt-3.5 flex items-center gap-1.5 p-2 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs text-right">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>جميع المستندات والتراخيص فاعلة حالياً</span>
              </div>
            )}
          </div>
        </div>

        {/* Metric 3: Total Employees */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <button 
              onClick={() => setActiveTab('operations')}
              className="text-xs text-teal-600 hover:underline flex items-center gap-1 font-medium"
            >
              إدارة الموظفين <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-4">
            <h3 className="text-sm font-medium text-slate-400">إجمالي عمالة المنشأة</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-extrabold text-slate-900">{metrics.totalEmployees}</span>
              <span className="text-xs text-slate-400">مشتركين بالتأمينات</span>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-mono border-t border-slate-100 pt-2 text-slate-500">
              <div>سعوديين: <span className="font-bold text-emerald-600">{metrics.saudiCount}</span></div>
              <div>مقيمين: <span className="font-bold text-slate-700">{metrics.expatCount}</span></div>
            </div>
          </div>
        </div>

        {/* Metric 4: Monthly expenses */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition">
          <div className="flex justify-between items-center">
            <div className="p-3 bg-red-50 text-red-600 rounded-xl">
              <TrendingDown className="w-6 h-6" />
            </div>
            <span className="text-xs bg-red-50 text-red-700 px-2.5 py-1 rounded-full font-medium">الميزانية</span>
          </div>
          <div className="mt-4">
            <h3 className="text-sm font-medium text-slate-400">إجمالي مصروفات الشهر</h3>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-3xl font-extrabold text-slate-900">{metrics.monthlyExpenses.toLocaleString('ar-SA')}</span>
              <span className="text-xs font-bold text-slate-500">ريال</span>
            </div>
            <div className="mt-4 flex items-center gap-1 text-xs text-slate-400">
              <Briefcase className="w-3.5 h-3.5 text-slate-400" />
              <span>المصروفات، الرسوم والرواتب المعتمدة</span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Performance Section for YTD Tracking */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <span className="p-1.5 bg-teal-50 text-teal-600 rounded-lg">
                <TrendingUp className="w-5 h-5" />
              </span>
              <span>مؤشرات الأداء المالي التراكمي للعام الحالي (YTD KPI Performance)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              لوحة مقارنة تفاعلية تدمج إيرادات صفقات الـ CRM الرابحة مقابل المصروفات والتكاليف من دفتر القيود والطلبات المعتمدة.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('crm')}
              className="text-xs bg-slate-50 hover:bg-teal-50 hover:text-teal-700 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-teal-250 transition font-bold"
            >
              صفقات المبيعات (CRM)
            </button>
            <button
              onClick={() => setActiveTab('finance')}
              className="text-xs bg-slate-50 hover:bg-teal-50 hover:text-teal-700 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 hover:border-teal-250 transition font-bold"
            >
              الحسابات والدفتر المالي
            </button>
          </div>
        </div>

        {/* Bento Board Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Won CRM Revenue */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute left-2 bottom-2 opacity-5 pointer-events-none">
              <Coins className="w-24 h-24 text-teal-900" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide block mb-1">إجمالي إيرادات صفقات CRM المغلقة (Closed Won)</span>
              <div className="text-2xl font-black text-emerald-600 font-mono tracking-tight">
                {totalCrmWonRevenue.toLocaleString('en-US')} <span className="text-xs font-bold font-sans">ريال</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center text-[10px] text-slate-400">
              <span className="font-bold">مجموع العقود الناجحة: {wonDeals.length}</span>
              <span className="bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full font-bold">عائد محقق</span>
            </div>
          </div>

          {/* Card 2: Operating Expenses (OPEX) */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute left-2 bottom-2 opacity-5 pointer-events-none">
              <TrendingDown className="w-24 h-24 text-red-900" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide block mb-1">إجمالي التكاليف والمصروفات التشغيلية المعتمدة</span>
              <div className="text-2xl font-black text-rose-600 font-mono tracking-tight">
                {totalOpex.toLocaleString('en-US')} <span className="text-xs font-bold font-sans">ريال</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center text-[10px] text-slate-400">
              <span>الدفتر المالي: {totalLedgerExpAmt.toLocaleString()} • طلبات المصاريف: {totalReqExpAmt.toLocaleString()}</span>
              <span className="bg-rose-50 text-rose-700 px-2.5 py-0.5 rounded-full font-bold">تكاليف تشغيلية</span>
            </div>
          </div>

          {/* Card 3: Surplus / Margin */}
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 relative overflow-hidden flex flex-col justify-between">
            <div className="absolute left-2 bottom-2 opacity-5 pointer-events-none">
              <Scale className="w-24 h-24 text-teal-950" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wide block mb-1">الفائض التشغيلي المتبقي (Net Operating Margin)</span>
              <div className={`text-2xl font-black font-mono tracking-tight ${netYtdSurplus >= 0 ? 'text-teal-600' : 'text-amber-600'}`}>
                {netYtdSurplus >= 0 ? '+' : ''}{netYtdSurplus.toLocaleString('en-US')} <span className="text-xs font-bold font-sans">ريال</span>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center text-[10px] text-slate-400">
              <span className="font-bold">كفاءة تغطية العوائد:</span>
              <span className={`px-2.5 py-0.5 rounded-full font-bold ${netYtdSurplus >= 0 ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700'}`}>
                {surplusPercent}%
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Timeline Graph and category breakdowns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Timeline chart panel */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between min-h-[340px] relative">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 text-xs font-bold">
              <div>
                <h3 className="text-white text-sm">مخطط التدفق والنقد التراكمي ٢٠٢٦م (Chronological YTD Trend)</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">متابعة دقيقة لمجموع المقبوضات وصافي التدفقات التشغيلية شهراً بشهر</p>
              </div>
              <div className="flex items-center gap-3 self-center sm:self-start">
                <span className="flex items-center gap-1.5 text-emerald-400 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                  <span>عقود CRM</span>
                </span>
                <span className="flex items-center gap-1.5 text-rose-450 font-mono">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                  <span>المصاريف</span>
                </span>
              </div>
            </div>

            {/* Recharts Area comparison */}
            <div className="w-full h-64 text-slate-900" style={{ direction: 'ltr' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={monthlyTimelineData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis 
                    dataKey="nameEn" 
                    stroke="#94a3b8" 
                    fontSize={10}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={9}
                    tickFormatter={(v) => `${(v / 1000)}k`} 
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc', borderRadius: '8px', fontSize: '11px', textAlign: 'left' }}
                    formatter={(v: any) => [`${Number(v).toLocaleString()} SAR`]}
                  />
                  <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExp)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Share details sidebar */}
          <div className="lg:col-span-4 bg-slate-50 p-5 rounded-xl border border-slate-200/60 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-xs font-black text-slate-800 border-b border-slate-200 pb-2.5">
                توزيع المصروفات حسب الأقسام والتصنيف الصريح
              </h3>
              
              {/* Categorization Shares */}
              <div className="space-y-3.5 text-[11px] font-bold text-slate-605">
                {/* Government fees */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
                      <span>الرسوم البلدية والمستندات الحكومية</span>
                    </span>
                    <span className="font-mono text-slate-900">
                      {(
                        ledgerTransactions.filter(tx => tx.type === 'expense' && tx.category_en.toLowerCase().includes('fee')).reduce((s,t)=>s+t.amount, 0) +
                        expenseRequests.filter(req => req.status === 'approved' && req.category === 'gov_fees').reduce((s,r)=>s+r.amount,0)
                      ).toLocaleString()} ر.س
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-500 h-full rounded-full transition-all" 
                      style={{ width: `${Math.min(100, Math.round(((ledgerTransactions.filter(tx => tx.type === 'expense' && tx.category_en.toLowerCase().includes('fee')).reduce((s,t)=>s+t.amount, 0) + expenseRequests.filter(req => req.status === 'approved' && req.category === 'gov_fees').reduce((s,r)=>s+r.amount,0)) / (totalOpex || 1)) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Salaries */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-slate-705">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                      <span>الأجور ورواتب مدد</span>
                    </span>
                    <span className="font-mono text-slate-900">
                      {(
                        expenseRequests.filter(req => req.status === 'approved' && req.category === 'salaries').reduce((s,r)=>s+r.amount,0)
                      ).toLocaleString()} ر.س
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-teal-500 h-full rounded-full transition-all" 
                      style={{ width: `${Math.min(100, Math.round((expenseRequests.filter(req => req.status === 'approved' && req.category === 'salaries').reduce((s,r)=>s+r.amount,0) / (totalOpex || 1)) * 100))}%` }}
                    />
                  </div>
                </div>

                {/* Other supplies */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-slate-705">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                      <span>التجهيزات والتسويق والدعم اللوجستي</span>
                    </span>
                    <span className="font-mono text-slate-900">
                      {(
                        expenseRequests.filter(req => req.status === 'approved' && !['gov_fees', 'salaries'].includes(req.category)).reduce((s,r)=>s+r.amount,0) +
                        ledgerTransactions.filter(tx => tx.type === 'expense' && !tx.category_en.toLowerCase().includes('fee')).reduce((s,t)=>s+t.amount,0)
                      ).toLocaleString()} ر.س
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-400 h-full rounded-full transition-all" 
                      style={{ width: `${Math.min(100, Math.round(((expenseRequests.filter(req => req.status === 'approved' && !['gov_fees', 'salaries'].includes(req.category)).reduce((s,r)=>s+r.amount,0) + ledgerTransactions.filter(tx => tx.type === 'expense' && !tx.category_en.toLowerCase().includes('fee')).reduce((s,t)=>s+t.amount,0)) / (totalOpex || 1)) * 100))}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Hint details section */}
            <div className="p-3 bg-teal-500/5 text-teal-800 rounded-xl text-[10px] leading-relaxed border border-teal-500/10 font-medium">
              <span>💡 المحاكاة تفاعلية بالكامل. عند تغيير حالة أي صفقة للعملاء إلى "مكسب" (Won) أو تسجيل مصروف محاسبي معتمد جديد، ستتعدل المنحنيات والمؤشرات التراكمية في الدقيقة ذاتها لتسهيل التنبؤ وحماية الميزانية.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Two Columns: Expiry warnings & Interactive AI Prompt Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left/Right content: Expiry alert table */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-100">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-slate-800">حالة الوثائق والرخص الأكثر حساسية</h2>
            <button 
              onClick={() => setActiveTab('docs')}
              className="text-xs text-teal-600 hover:underline hover:text-teal-700 font-medium"
            >
              إضافة وثيقة تجديد
            </button>
          </div>

          <div className="space-y-4">
            {expiringDocs.length === 0 ? (
              <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <p className="text-slate-500 text-sm mt-2">لا توجد وثائق قاربت على الانتهاء</p>
                <p className="text-[11px] text-slate-400 mt-1">يمكنك رفع مستنداتك السجلية لاستباق أي غرامات.</p>
              </div>
            ) : (
              expiringDocs.slice(0, 3).map((doc) => {
                const percentStyle = Math.max(5, Math.min(100, (doc.daysLeft / 90) * 100));
                let daysColor = "text-emerald-600 bg-emerald-50";
                let barColor = "bg-emerald-500";
                
                if (doc.daysLeft <= 15) {
                  daysColor = "text-red-700 bg-red-50";
                  barColor = "bg-red-500";
                } else if (doc.daysLeft <= 45) {
                  daysColor = "text-amber-700 bg-amber-50";
                  barColor = "bg-amber-500";
                }

                return (
                  <div key={doc.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-slate-500">
                        <FileText className="w-5 h-5 text-teal-600" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{doc.title}</h4>
                        <p className="text-xs text-slate-400 mt-0.5">رقم المستند: <span className="font-mono">{doc.docNumber}</span> • الانتهاء: <span className="font-mono">{doc.expiryDate}</span></p>
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold font-mono ${daysColor}`}>
                        متبقي {doc.daysLeft} يوم
                      </span>
                      <div className="w-32 bg-slate-200 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${barColor}`} 
                          style={{ width: `${percentStyle}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Quick Actions Panel */}
            <div className="border-t border-slate-100 pt-4 mt-2">
              <h3 className="text-xs font-bold text-slate-400 mb-2.5">المكتب المتكامل للعمليات الفورية</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button 
                  onClick={() => setActiveTab('docs')}
                  className="p-3 text-right bg-teal-50/50 hover:bg-teal-50 border border-teal-100/50 rounded-xl transition flex items-center justify-between group"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-teal-900">المسح الضوئي الذكي</div>
                    <div className="text-[10px] text-slate-400">تحليل وربط التراخيص فورياً</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-teal-600 transform group-hover:translate-x-[-2px] transition" />
                </button>

                <button 
                  onClick={() => setActiveTab('operations')}
                  className="p-3 text-right bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/50 rounded-xl transition flex items-center justify-between group"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-indigo-900">سجل الرواتب (حماية الأجور)</div>
                    <div className="text-[10px] text-slate-400">تحديث أجور مدد ومطابقتها</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-indigo-600 transform group-hover:translate-x-[-2px] transition" />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Right/Left content: Quick Assistant Shortcuts */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-100 flex flex-col">
          <div className="flex items-center gap-2 mb-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-600"></span>
            </span>
            <h2 className="text-base font-bold text-slate-800">مستشار العمل الذكي (بوزارة العمل)</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed mb-4">
            توجيه مدعوم بالذكاء الاصطناعي لتحليل كروكي المنشأة، حسابات التوطين، اللائحة الداخلية للثقافة، وإجراءات مكاتب العمل الفنية.
          </p>

          <div className="space-y-3 flex-1">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => openAskQuestion(q.text)}
                className="w-full p-3.5 bg-slate-50 hover:bg-teal-50/40 border border-slate-100 hover:border-teal-100 rounded-xl transition text-right text-xs text-slate-700 flex items-center gap-2.5"
              >
                <HelpCircle className="w-4 h-4 text-teal-600 shrink-0" />
                <span className="font-medium line-clamp-1">{q.text}</span>
              </button>
            ))}
          </div>

          <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl mt-4 flex items-center gap-3">
            <div className="shrink-0 max-w-10">
              <span className="text-2xl">💡</span>
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">التحديث الفوري لنطاقات</h4>
              <p className="text-[11px] text-slate-400 leading-normal mt-0.5">
                تطبق عقود التوطين يوم الخميس من كل أسبوع تلقائياً في بوابة قوى حسب فترات سداد فواتير رخص العمل.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
