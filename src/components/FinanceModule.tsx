import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Search, 
  Plus, 
  Trash2, 
  FileLock2, 
  DollarSign, 
  PieChart, 
  Layers, 
  Calendar,
  AlertCircle,
  Landmark,
  Coins,
  ShieldCheck,
  Scale,
  Receipt,
  Wallet,
  CreditCard,
  ArrowUpRight,
  Percent,
  Calculator
} from 'lucide-react';
import { LedgerTransaction, UserRole, AppLanguage } from '../types';
import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer 
} from 'recharts';

interface FinanceModuleProps {
  role: UserRole;
  language: AppLanguage;
}

export default function FinanceModule({ role, language }: FinanceModuleProps) {
  const isAr = language === 'ar';
  
  const [searchTerm, setSearchTerm] = useState('');
  // Active Account Group Filter Option: 'all' | 'sales' | 'expense' | 'loan' | 'capital' | 'funding'
  const [filterAccountGroup, setFilterAccountGroup] = useState<'all' | 'sales' | 'expense' | 'loan' | 'capital' | 'funding'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  // Transactions State with localStorage support
  const [transactions, setTransactions] = useState<LedgerTransaction[]>(() => {
    const cached = localStorage.getItem('mawared_finance_ledger');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'tx-1',
        title_ar: 'دفعة عقد التحول الرقمي شبكة جبل عمر',
        title_en: 'Milestone payment - Jabal Omar Cloud Migration',
        type: 'income',
        amount: 155000,
        date: '2026-05-18',
        category_ar: 'إيرادات مبيعات وتدريب',
        category_en: 'Project Revenue & Training',
        notes_ar: 'تم استلام الحوالة في الحساب الجاري لمصرف الراجحي',
        notes_en: 'Transferred successfully to Al Rajhi corporate account.',
        account_group: 'sales'
      },
      {
        id: 'tx-2',
        title_ar: 'مستحقات التأمينات الاجتماعية GOSI لجميع الموظفين',
        title_en: 'GOSI social insurance contributions',
        type: 'expense',
        amount: 24200,
        date: '2026-05-01',
        category_ar: 'رسوم ومستندات حكومية',
        category_en: 'Government Fees & WPS',
        notes_ar: 'الدفعة الدورية الإلزامية لشهر مايو',
        notes_en: 'Mandatory GOSI corporate contributions',
        account_group: 'expense'
      },
      {
        id: 'tx-3',
        title_ar: 'عقد استشارات الدعم الفني لهيئة تطوير الرياض',
        title_en: 'Tech Advisory Advance - Riyadh Dev Board',
        type: 'income',
        amount: 80000,
        date: '2026-05-15',
        category_ar: 'إيرادات مبيعات مستمرة',
        category_en: 'SaaS Advisory Sales',
        notes_ar: 'دفعة مقدمة لبداية مرحلة التخطيط والتحول',
        notes_en: 'Advance payment for project kick-off',
        account_group: 'sales'
      },
      {
        id: 'tx-10',
        title_ar: 'سحب شريحة القرض الإسلامي (مرابحة ريادية) - مصرف الراجحي',
        title_en: 'Al Rajhi Islamic Murabaha Loan Drawdown',
        type: 'income',
        amount: 350000,
        date: '2026-05-10',
        category_ar: 'تمويلات وقروض سد السيولة',
        category_en: 'Islamic Debt & Financing',
        notes_ar: 'قرض تجاري مدعوم لدعم المخزون والعمليات التوسعية',
        notes_en: 'Facilitated loan to boost working capital and asset reserves',
        account_group: 'loan'
      },
      {
        id: 'tx-4',
        title_ar: 'قيمة إيجار وتراخيص مكاتب الرياض الرئيسية',
        title_en: 'Riyadh Corporate HQ Lease Payment',
        type: 'expense',
        amount: 45000,
        date: '2026-05-05',
        category_ar: 'بدلات وعقود إيجار ومقرات',
        category_en: 'Rent & Leases',
        notes_ar: 'الربع الثاني لعام 2026 - السداد التلقائي المعتمد',
        notes_en: 'Offices rent second quarter',
        account_group: 'expense'
      },
      {
        id: 'tx-11',
        title_ar: 'حقن رأس مال إضافي من الشركاء لتطوير المنصة السحابية',
        title_en: 'Equity Partners Capital Injection on Escrow',
        type: 'income',
        amount: 500000,
        date: '2026-05-01',
        category_ar: 'رأس مال المساهمة المكتمل',
        category_en: 'Shareholders Paid-in Capital',
        notes_ar: 'تمديد رصيد الملاك لتحديث التقييم وإجراء قرارات التوطين المتقدمة',
        notes_en: 'Consolidated partners capital enhancement to support growth',
        account_group: 'capital'
      },
      {
        id: 'tx-5',
        title_ar: 'سداد رواتب الكادر التشغيلي والمهندسين والوافدين',
        title_en: 'Operations staff monthly salaries',
        type: 'expense',
        amount: 82000,
        date: '2026-05-25',
        category_ar: 'رواتب وأجور الموظفين والمستحقات',
        category_en: 'Salaries & Wages',
        notes_ar: 'شاملة المقابل المالي وحماية الأجور WPS بمدد',
        notes_en: 'WPS compliant payroll distribution',
        account_group: 'expense'
      },
      {
        id: 'tx-12',
        title_ar: 'حوالة تمويل استثماري (جولة تمهيدية Seed) - صندوق واعد لريادة الأعمال',
        title_en: 'Venture Capital Seed Round - Waed Ventures',
        type: 'income',
        amount: 250000,
        date: '2026-05-20',
        category_ar: 'تمويل خارجي ومستثمرين',
        category_en: 'External Institutional Funding',
        notes_ar: 'دفعة الدعم المخصص للربط مع المنصات الحكومية "قوى ونطاقات"',
        notes_en: 'VC investment round to build localized digital tools',
        account_group: 'funding'
      },
      {
        id: 'tx-6',
        title_ar: 'خدمات الحماية السحابية CyberShield Arabia',
        title_en: 'CyberShield cloud firewall subscription',
        type: 'expense',
        amount: 7200,
        date: '2026-05-10',
        category_ar: 'مصاريف تشغيل عامة ورخص',
        category_en: 'Operating Expenses',
        notes_ar: 'رخصة حماية الخوادم والأنظمة السحابية لوزارة العمل وقوى',
        notes_en: 'Security antivirus software licensing',
        account_group: 'expense'
      },
      {
        id: 'tx-13',
        title_ar: 'سداد قسط مرابحة ربع سنوي - البنك العربي الوطني',
        title_en: 'Quarterly Murabaha Loan Installment - ANB',
        type: 'expense',
        amount: 60000,
        date: '2026-05-28',
        category_ar: 'سداد أقساط قروض',
        category_en: 'Loan Installment Repayment',
        notes_ar: 'استقطاع القسط المتفق عليه لتخفيض الالتزامات الائتمانية',
        notes_en: 'Deducted cash out for outstanding commercial credit line',
        account_group: 'loan'
      }
    ];
  });

  // Entry Inputs Form States
  const [titleAr, setTitleAr] = useState('');
  const [titleEn, setTitleEn] = useState('');
  const [amount, setAmount] = useState<number>(15000);
  const [date, setDate] = useState('2026-05-31');
  const [notesAr, setNotesAr] = useState('');
  const [notesEn, setNotesEn] = useState('');

  // Five Account Separation selection state
  // 'sales' | 'expense' | 'loan' | 'capital' | 'funding'
  const [inputAccountGroup, setInputAccountGroup] = useState<'sales' | 'expense' | 'loan' | 'capital' | 'funding'>('sales');
  // Optional custom category name or automated default
  const [customCategoryAr, setCustomCategoryAr] = useState('');
  const [customCategoryEn, setCustomCategoryEn] = useState('');

  // Loan cashflow direction indicator: 'loan_drawdown' (income +) or 'loan_payback' (expense -)
  const [loanDirection, setLoanDirection] = useState<'loan_drawdown' | 'loan_payback'>('loan_drawdown');

  // Manual Interactive VAT Calculator states
  const [sandboxAmount, setSandboxAmount] = useState<number>(1000);
  const [sandboxCalcMode, setSandboxCalcMode] = useState<'forward' | 'backward'>('forward');

  const saveToLocal = (newTx: LedgerTransaction[]) => {
    setTransactions(newTx);
    localStorage.setItem('mawared_finance_ledger', JSON.stringify(newTx));
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'observer') {
      alert(isAr ? 'حساب المراقب المباشر لا يمكنه تسجيل أو تحرير القيود المالية والمحاسبية!' : 'Observer accounts are restricted from inserting ledger transaction entries.');
      return;
    }
    if (!titleAr || !titleEn || !amount || amount <= 0) {
      alert(isAr ? 'الرجاء ملاءمة كافة التفاصيل المطلوبة باللغتين مع تحديد قيمة دقيقة وموجبة!' : 'Please fill all fields accurately in both languages and specify a positive transaction amount.');
      return;
    }

    // Determine type (Income versus Expense) based on Account Group selection
    let determinedType: 'income' | 'expense' = 'income';
    if (inputAccountGroup === 'expense') {
      determinedType = 'expense';
    } else if (inputAccountGroup === 'loan') {
      determinedType = loanDirection === 'loan_drawdown' ? 'income' : 'expense';
    } else {
      determinedType = 'income';
    }

    // Determine categories based on default selected Account Group if custom is empty
    let finalCategoryAr = customCategoryAr.trim();
    let finalCategoryEn = customCategoryEn.trim();

    if (!finalCategoryAr || !finalCategoryEn) {
      switch (inputAccountGroup) {
        case 'sales':
          finalCategoryAr = 'مبيعات مباشرة وإيرادات زبائن';
          finalCategoryEn = 'Direct Sales & Revenues';
          break;
        case 'expense':
          finalCategoryAr = 'مصاريف تشغيل وتكاليف عمومية';
          finalCategoryEn = 'Operating Overhead Costs';
          break;
        case 'loan':
          finalCategoryAr = loanDirection === 'loan_drawdown' ? 'سحب دفعة قرض ائتماني' : 'سداد قسط مالي للقروض';
          finalCategoryEn = loanDirection === 'loan_drawdown' ? 'Commercial Loan Drawdown' : 'Debt Repayment Service';
          break;
        case 'capital':
          finalCategoryAr = 'زيادة رأس مال المساهمة';
          finalCategoryEn = 'Partners Paid-in Equity';
          break;
        case 'funding':
          finalCategoryAr = 'شراكات تمويلية جولات استثمارية';
          finalCategoryEn = 'Venture Investment Inflow';
          break;
      }
    }

    const newTx: LedgerTransaction = {
      id: 'tx-' + Date.now(),
      title_ar: titleAr,
      title_en: titleEn,
      type: determinedType,
      amount: Number(amount),
      date: date,
      category_ar: finalCategoryAr,
      category_en: finalCategoryEn,
      notes_ar: notesAr || (isAr ? 'تم تقييده تلقائياً' : 'Recorded automatically'),
      notes_en: notesEn || 'Registered via accounting module',
      account_group: inputAccountGroup
    };

    const updated = [newTx, ...transactions];
    saveToLocal(updated);

    // Reset Inputs fields
    setTitleAr('');
    setTitleEn('');
    setAmount(15000);
    setNotesAr('');
    setNotesEn('');
    setCustomCategoryAr('');
    setCustomCategoryEn('');
  };

  const handleDeleteTransaction = (id: string, name: string) => {
    if (role !== 'admin') {
      alert(isAr ? 'هذا الإجراء محصور للمدراء الماليين والمسؤولين حماية للنظام المحاسبي العام!' : 'Only administrators maintain permission levels to delete ledger entries.');
      return;
    }
    if (confirm(isAr ? `هل أنت متأكد من شطب القيد المحاسبي (${name}) بشكل نهائي وتحديث القوائم المالية؟` : `Are you sure you want to permanently delete transaction (${name})?`)) {
      const filtered = transactions.filter(t => t.id !== id);
      saveToLocal(filtered);
    }
  };

  // Helper mapping to group old transactions that might lack account_group field
  const getTransactionGroup = (t: LedgerTransaction): 'sales' | 'expense' | 'loan' | 'capital' | 'funding' => {
    if (t.account_group) return t.account_group;
    // Map dynamically based on type as fullback
    return t.type === 'expense' ? 'expense' : 'sales';
  };

  // Calculate separated balances for each of the 5 requested accounts
  const salesTx = transactions.filter(t => getTransactionGroup(t) === 'sales');
  const expenseTx = transactions.filter(t => getTransactionGroup(t) === 'expense');
  const loanTx = transactions.filter(t => getTransactionGroup(t) === 'loan');
  const capitalTx = transactions.filter(t => getTransactionGroup(t) === 'capital');
  const fundingTx = transactions.filter(t => getTransactionGroup(t) === 'funding');

  // Sum valuations
  const sumSales = salesTx.reduce((sum, t) => sum + t.amount, 0);
  const sumExpenses = expenseTx.reduce((sum, t) => sum + t.amount, 0);
  
  // Loans can be a net indicator. Let's calculate total borrowed and total repaid
  const loanInflow = loanTx.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const loanOutflow = loanTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const sumCapital = capitalTx.reduce((sum, t) => sum + t.amount, 0);
  const sumFunding = fundingTx.reduce((sum, t) => sum + t.amount, 0);

  // General Summary Balances
  const totalIncomeFlow = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenseFlow = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const netBalance = totalIncomeFlow - totalExpenseFlow;

  // Render variables for localized headers
  const totalAllocated = sumSales + sumExpenses + loanInflow + sumCapital + sumFunding || 1;

  const CHART_COLORS = [
    '#ec4899', // pink-500
    '#3b82f6', // blue-500
    '#06b6d4', // cyan-500
    '#f59e0b', // amber-500
    '#8b5cf6', // violet-500
    '#10b981', // emerald-500
    '#6366f1', // indigo-500
    '#ef4444', // red-500
    '#14b8a6', // teal-500
  ];

  // Create grouped expenses data for the Pie Chart
  const expenseCategoriesData = React.useMemo(() => {
    const groups: { [key: string]: { nameAr: string; nameEn: string; value: number } } = {};
    
    expenseTx.forEach(tx => {
      const key = (tx.category_en || 'Other Expenses').trim();
      const nameAr = (tx.category_ar || 'مصاريف أخرى').trim();
      const nameEn = key;
      
      if (!groups[key]) {
        groups[key] = {
          nameAr,
          nameEn,
          value: 0
        };
      }
      groups[key].value += tx.amount;
    });
    
    return Object.values(groups).map((g, idx) => ({
      id: `cat-${idx}`,
      name: isAr ? g.nameAr : g.nameEn,
      nameAr: g.nameAr,
      nameEn: g.nameEn,
      value: g.value,
    }));
  }, [expenseTx, isAr]);

  const totalExpensesValue = React.useMemo(() => {
    return expenseCategoriesData.reduce((sum, item) => sum + item.value, 0);
  }, [expenseCategoriesData]);

  // Filter lists according to search box & selected Account Group
  const filteredTransactions = transactions.filter(t => {
    // Search keyword matching
    const groupNameAr = getTransactionGroup(t) === 'sales' ? 'مبيعات' : getTransactionGroup(t) === 'expense' ? 'مصروفات' : getTransactionGroup(t) === 'loan' ? 'قروض' : getTransactionGroup(t) === 'capital' ? 'رأس مال' : 'تمويل';
    const groupNameEn = getTransactionGroup(t);
    const title = isAr ? t.title_ar : t.title_en;
    const cat = isAr ? t.category_ar : t.category_en;
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          cat.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          groupNameAr.includes(searchTerm) ||
                          groupNameEn.includes(searchTerm.toLowerCase());

    // Account group filter
    const matchesGroup = filterAccountGroup === 'all' || getTransactionGroup(t) === filterAccountGroup;

    // Sub-category filter
    const matchesCategory = filterCategory === 'all' || (isAr ? t.category_ar === filterCategory : t.category_en === filterCategory);

    return matchesSearch && matchesGroup && matchesCategory;
  });

  // Unique categories for sublist filter dropdown
  const uniqueCategories = Array.from(
    new Set(transactions.map(t => isAr ? t.category_ar : t.category_en))
  );

  return (
    <div className="space-y-6 text-right" dir={isAr ? 'rtl' : 'ltr'}>
      
      {/* 💼 UPPER HEADER: Account Segmentation Information */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2 justify-end md:justify-start">
            <Scale className="w-5 h-5 text-teal-600" />
            <span>{isAr ? 'دليل تصنيف الحسابات وشبكة الميزانية' : 'Separation of Accounts & Ledger Balances'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isAr 
              ? 'تقسيم هيكل القيود إلى: المصروفات، المبيعات والمستحقات، القروض الائتمانية، رأس المال، والتمويل الخارجي' 
              : 'Classified general ledger split into: Expenses, Sales Revenue, Loans & Debt, Owner Capital, and Venture Funding'}
          </p>
        </div>
        
        {/* Net Cash Reserve */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-center md:text-right">
          <span className="text-[10px] text-slate-400 font-bold block">
            {isAr ? 'رصيد السيولة النقدية الصافي' : 'Net Corporate Liquidity Reserve'}
          </span>
          <span className={`text-sm font-black font-mono tracking-tight ${netBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {netBalance >= 0 ? '+' : ''}{netBalance.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
          </span>
        </div>
      </div>

      {/* 📊 THE FIVE CATEGORY ACCOUNT CARDS (تقسيم الحسابات الخمسة) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        
        {/* 1. SALES CARD (المبيعات) */}
        <button
          onClick={() => setFilterAccountGroup('sales')}
          className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between h-32 relative group select-none ${
            filterAccountGroup === 'sales'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-emerald-500/40 text-slate-800 hover:shadow-xs'
          }`}
          id="btn-account-sales"
        >
          <div className="flex justify-between items-start w-full">
            <span className={`p-1.5 rounded-lg ${filterAccountGroup === 'sales' ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-600'}`}>
              <TrendingUp className="w-4 h-4" />
            </span>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${filterAccountGroup === 'sales' ? 'bg-emerald-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {salesTx.length} {isAr ? 'قيود' : 'tx'}
            </span>
          </div>
          <div>
            <span className={`text-[11px] font-bold block ${filterAccountGroup === 'sales' ? 'text-emerald-100' : 'text-slate-400'}`}>
              {isAr ? 'المبيعات والإيرادات' : 'Sales Revenue'}
            </span>
            <span className="text-sm font-black font-mono block mt-1">
              +{sumSales.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
            </span>
          </div>
        </button>

        {/* 2. EXPENSES CARD (المصروفات) */}
        <button
          onClick={() => setFilterAccountGroup('expense')}
          className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between h-32 relative group select-none ${
            filterAccountGroup === 'expense'
              ? 'bg-rose-650 text-white border-rose-650 shadow-md ring-2 ring-rose-500/20'
              : 'bg-white border-slate-200 hover:border-rose-400 text-slate-800 hover:shadow-xs'
          }`}
          id="btn-account-expense"
        >
          <div className="flex justify-between items-start w-full">
            <span className={`p-1.5 rounded-lg ${filterAccountGroup === 'expense' ? 'bg-rose-500 text-white' : 'bg-rose-50 text-rose-600'}`}>
              <TrendingDown className="w-4 h-4" />
            </span>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${filterAccountGroup === 'expense' ? 'bg-rose-800 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {expenseTx.length} {isAr ? 'قيود' : 'tx'}
            </span>
          </div>
          <div>
            <span className={`text-[11px] font-bold block ${filterAccountGroup === 'expense' ? 'text-rose-100' : 'text-slate-400'}`}>
              {isAr ? 'المصروفات والتشغيل' : 'Operating Expenses'}
            </span>
            <span className="text-sm font-black font-mono block mt-1 text-rose-600 group-hover:text-rose-700" style={{ color: filterAccountGroup === 'expense' ? '#fff' : undefined }}>
              -{sumExpenses.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
            </span>
          </div>
        </button>

        {/* 3. LOANS CARD (القروض والالتزامات) */}
        <button
          onClick={() => setFilterAccountGroup('loan')}
          className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between h-32 relative group select-none ${
            filterAccountGroup === 'loan'
              ? 'bg-amber-600 text-white border-amber-600 shadow-md ring-2 ring-amber-500/20'
              : 'bg-white border-slate-200 hover:border-amber-400 text-slate-800 hover:shadow-xs'
          }`}
          id="btn-account-loan"
        >
          <div className="flex justify-between items-start w-full">
            <span className={`p-1.5 rounded-lg ${filterAccountGroup === 'loan' ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-600'}`}>
              <Landmark className="w-4 h-4" />
            </span>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${filterAccountGroup === 'loan' ? 'bg-amber-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {loanTx.length} {isAr ? 'قيود' : 'tx'}
            </span>
          </div>
          <div>
            <span className={`text-[11px] font-bold block ${filterAccountGroup === 'loan' ? 'text-amber-100' : 'text-slate-400'}`}>
              {isAr ? 'القروض والالتزامات' : 'Loans & Credit Lines'}
            </span>
            <span className="text-sm font-black font-mono block mt-1">
              {loanInflow >= loanOutflow ? '+' : ''}{(loanInflow - loanOutflow).toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
            </span>
          </div>
        </button>

        {/* 4. CAPITAL CARD (رأس المال أساسي) */}
        <button
          onClick={() => setFilterAccountGroup('capital')}
          className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between h-32 relative group select-none ${
            filterAccountGroup === 'capital'
              ? 'bg-blue-600 text-white border-blue-600 shadow-md ring-2 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-blue-400 text-slate-800 hover:shadow-xs'
          }`}
          id="btn-account-capital"
        >
          <div className="flex justify-between items-start w-full">
            <span className={`p-1.5 rounded-lg ${filterAccountGroup === 'capital' ? 'bg-blue-500 text-white' : 'bg-blue-50 text-blue-600'}`}>
              <Wallet className="w-4 h-4" />
            </span>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${filterAccountGroup === 'capital' ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {capitalTx.length} {isAr ? 'قيود' : 'tx'}
            </span>
          </div>
          <div>
            <span className={`text-[11px] font-bold block ${filterAccountGroup === 'capital' ? 'text-blue-100' : 'text-slate-400'}`}>
              {isAr ? 'رأس مال الشركاء' : 'Paid-in Capital'}
            </span>
            <span className="text-sm font-black font-mono block mt-1">
              +{sumCapital.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
            </span>
          </div>
        </button>

        {/* 5. FUNDING CARD (التحركات التمويلية والهبات) */}
        <button
          onClick={() => setFilterAccountGroup('funding')}
          className={`p-4 rounded-2xl border text-right transition-all flex flex-col justify-between h-32 relative group select-none ${
            filterAccountGroup === 'funding'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-500/20'
              : 'bg-white border-slate-200 hover:border-indigo-400 text-slate-800 hover:shadow-xs'
          }`}
          id="btn-account-funding"
        >
          <div className="flex justify-between items-start w-full">
            <span className={`p-1.5 rounded-lg ${filterAccountGroup === 'funding' ? 'bg-indigo-500 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
              <Coins className="w-4 h-4" />
            </span>
            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${filterAccountGroup === 'funding' ? 'bg-indigo-700 text-white' : 'bg-slate-100 text-slate-500'}`}>
              {fundingTx.length} {isAr ? 'قيود' : 'tx'}
            </span>
          </div>
          <div>
            <span className={`text-[11px] font-bold block ${filterAccountGroup === 'funding' ? 'text-indigo-100' : 'text-slate-400'}`}>
              {isAr ? 'التمويل والاستثمار' : 'Venture Funding'}
            </span>
            <span className="text-sm font-black font-mono block mt-1">
              +{sumFunding.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
            </span>
          </div>
        </button>

      </div>

      {/* 📊 DUAL ANALYTICAL PANELS: Ratios Map & Expenses Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* BUDGET MATRIX RATIOS */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-slate-400" />
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  {isAr ? 'نسب تمثيل وتوزيع هيكل شجرة الحسابات الخمسة' : 'Separated Account Ratio Mapping'}
                </h3>
              </div>
              {filterAccountGroup !== 'all' && (
                <button
                  onClick={() => setFilterAccountGroup('all')}
                  className="text-[10px] font-bold text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-1 rounded-lg transition"
                >
                  {isAr ? 'عرض الكل الموحد ✕' : 'Clear Filter ✕'}
                </button>
              )}
            </div>

            <div className="space-y-4">
              {/* Progress stack */}
              <div className="h-4.5 w-full bg-slate-100 rounded-lg overflow-hidden flex shadow-xs select-none">
                <div 
                  style={{ width: `${(sumSales / totalAllocated) * 100}%` }} 
                  className="bg-emerald-500 h-full transition-all cursor-pointer hover:opacity-90" 
                  title={isAr ? `مبيعات: ${Math.round((sumSales / totalAllocated) * 100)}%` : `Sales: ${Math.round((sumSales / totalAllocated) * 100)}%`}
                  onClick={() => setFilterAccountGroup('sales')}
                />
                <div 
                  style={{ width: `${(sumExpenses / totalAllocated) * 100}%` }} 
                  className="bg-rose-500 h-full transition-all cursor-pointer hover:opacity-90" 
                  title={isAr ? `مصروفات: ${Math.round((sumExpenses / totalAllocated) * 100)}%` : `Expenses: ${Math.round((sumExpenses / totalAllocated) * 100)}%`}
                  onClick={() => setFilterAccountGroup('expense')}
                />
                <div 
                  style={{ width: `${(loanInflow / totalAllocated) * 100}%` }} 
                  className="bg-amber-500 h-full transition-all cursor-pointer hover:opacity-90" 
                  title={isAr ? `قروض: ${Math.round((loanInflow / totalAllocated) * 100)}%` : `Loans: ${Math.round((loanInflow / totalAllocated) * 100)}%`}
                  onClick={() => setFilterAccountGroup('loan')}
                />
                <div 
                  style={{ width: `${(sumCapital / totalAllocated) * 100}%` }} 
                  className="bg-blue-500 h-full transition-all cursor-pointer hover:opacity-90" 
                  title={isAr ? `رأس مال: ${Math.round((sumCapital / totalAllocated) * 100)}%` : `Capital: ${Math.round((sumCapital / totalAllocated) * 100)}%`}
                  onClick={() => setFilterAccountGroup('capital')}
                />
                <div 
                  style={{ width: `${(sumFunding / totalAllocated) * 100}%` }} 
                  className="bg-indigo-500 h-full transition-all cursor-pointer hover:opacity-90" 
                  title={isAr ? `تمويل: ${Math.round((sumFunding / totalAllocated) * 100)}%` : `Funding: ${Math.round((sumFunding / totalAllocated) * 100)}%`}
                  onClick={() => setFilterAccountGroup('funding')}
                />
              </div>

              {/* Labels and values */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-bold text-slate-600">
                <button 
                  onClick={() => setFilterAccountGroup('sales')} 
                  className={`flex items-center gap-1.5 justify-end p-2.5 rounded-xl transition hover:bg-slate-50 border border-transparent ${filterAccountGroup === 'sales' ? 'bg-slate-50 border-emerald-500/20 ring-1 ring-emerald-500/20' : ''}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block shrink-0" />
                  <span className="truncate">{isAr ? 'المبيعات:' : 'Sales:'} {Math.round((sumSales / totalAllocated) * 100)}%</span>
                </button>
                <button 
                  onClick={() => setFilterAccountGroup('expense')} 
                  className={`flex items-center gap-1.5 justify-end p-2.5 rounded-xl transition hover:bg-slate-50 border border-transparent ${filterAccountGroup === 'expense' ? 'bg-slate-50 border-rose-500/20 ring-1 ring-rose-500/20' : ''}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 block shrink-0" />
                  <span className="truncate">{isAr ? 'المصروفات:' : 'Expenses:'} {Math.round((sumExpenses / totalAllocated) * 100)}%</span>
                </button>
                <button 
                  onClick={() => setFilterAccountGroup('loan')} 
                  className={`flex items-center gap-1.5 justify-end p-2.5 rounded-xl transition hover:bg-slate-50 border border-transparent ${filterAccountGroup === 'loan' ? 'bg-slate-50 border-amber-500/20 ring-1 ring-amber-500/20' : ''}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block shrink-0" />
                  <span className="truncate">{isAr ? 'القروض والذمم:' : 'Loans:'} {Math.round((loanInflow / totalAllocated) * 100)}%</span>
                </button>
                <button 
                  onClick={() => setFilterAccountGroup('capital')} 
                  className={`flex items-center gap-1.5 justify-end p-2.5 rounded-xl transition hover:bg-slate-50 border border-transparent ${filterAccountGroup === 'capital' ? 'bg-slate-50 border-blue-500/20 ring-1 ring-blue-500/20' : ''}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500 block shrink-0" />
                  <span className="truncate">{isAr ? 'رأس المال:' : 'Capital:'} {Math.round((sumCapital / totalAllocated) * 100)}%</span>
                </button>
                <button 
                  onClick={() => setFilterAccountGroup('funding')} 
                  className={`flex items-center gap-1.5 justify-end p-2.5 rounded-xl transition hover:bg-slate-50 border border-transparent ${filterAccountGroup === 'funding' ? 'bg-slate-50 border-indigo-500/20 ring-1 ring-indigo-500/20' : ''}`}
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 block shrink-0" />
                  <span className="truncate">{isAr ? 'التمويل:' : 'Funding:'} {Math.round((sumFunding / totalAllocated) * 100)}%</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 🍰 EXPENSES RECHARTS PIE CHART FOR CORPORATE OWNER */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200/80 flex flex-col justify-between" id="expenses-chart-card">
          <div>
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-red-500 animate-pulse" />
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  {isAr ? 'تحليل وتوزيع المصروفات التشغيلية لمالك الشركة' : 'Operational Expense Segregations'}
                </h3>
              </div>
              <span className="text-[10px] font-extrabold bg-rose-50 text-rose-700 px-3 py-1 rounded-full border border-rose-100">
                {isAr ? `إجمالي المصاريف: ${sumExpenses.toLocaleString()} ر.س` : `Total: SAR ${sumExpenses.toLocaleString()}`}
              </span>
            </div>

            {expenseCategoriesData.length === 0 ? (
              <div className="h-44 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
                <Layers className="w-8 h-8 text-slate-300 mb-2" />
                <p className="text-xs">{isAr ? 'لا توجد بنود مصروفات تشغيلية مسجلة حتى الآن!' : 'No categorized operational expenses found!'}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                {/* Visual Chart Graphic Representation */}
                <div className="md:col-span-5 h-44 relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <RechartsTooltip 
                        formatter={(value: any) => [`${Number(value).toLocaleString()} ر.س`, isAr ? 'إجمالي الصرف' : 'Total Expense']}
                        contentStyle={{
                          direction: isAr ? 'rtl' : 'ltr',
                          fontSize: '11px',
                          borderRadius: '8px',
                          borderColor: '#e2e8f0',
                          fontFamily: 'inherit',
                          boxShadow: '0 1px 3px 0 rgba(0,0,0,0.05)',
                        }}
                      />
                      <Pie
                        data={expenseCategoriesData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                      >
                        {expenseCategoriesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                    </RechartsPieChart>
                  </ResponsiveContainer>

                  {/* Visual Inner Badge displaying summary parameters */}
                  <div className="absolute text-center select-none pointer-events-none">
                    <span className="text-[9px] font-bold text-slate-400 block uppercase">
                      {isAr ? 'مصروفات' : 'Cost'}
                    </span>
                    <span className="text-xs font-black font-mono text-slate-800">
                      {sumExpenses >= 1000 ? `${(sumExpenses / 1000).toFixed(1)}k` : sumExpenses}
                    </span>
                  </div>
                </div>

                {/* Categories legends and direct numerical values */}
                <div className="md:col-span-7 space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  {expenseCategoriesData.map((item, index) => {
                    const percent = totalExpensesValue > 0 ? ((item.value / totalExpensesValue) * 100).toFixed(1) : '0.0';
                    const color = CHART_COLORS[index % CHART_COLORS.length];
                    return (
                      <div 
                        key={item.id}
                        onClick={() => {
                          setFilterCategory(item.nameEn);
                          setFilterAccountGroup('expense');
                        }}
                        className={`flex items-center justify-between text-[11px] p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer transition border border-transparent ${filterCategory === item.nameEn ? 'bg-slate-50 border-rose-100' : ''}`}
                        title={isAr ? 'انقر لتصفية القيود' : 'Click to filter ledger entries'}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: color }} />
                          <span className="truncate text-slate-700 font-bold" style={{ direction: isAr ? 'rtl' : 'ltr' }}>
                            {item.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 font-mono shrink-0">
                          <span className="text-slate-900 font-extrabold">{item.value.toLocaleString()} ر.س</span>
                          <span className="text-rose-600 font-bold bg-rose-50/70 px-1 py-0.5 rounded-xs text-[9px]/none">
                            {percent}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 🧾 أداة احتساب ضريبة القيمة المضافة (VAT Calculator & Compliance Tracker) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-xs space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-150">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-teal-50 text-teal-600">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-950 flex items-center gap-2">
                <span>{isAr ? 'حاسبة ضريبة القيمة المضافة التلقائية والامتثال الضريبي (15%)' : 'Automated 15% VAT & Tax Compliance Center'}</span>
                <span className="text-[10px] font-black bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full">
                  {isAr ? 'متطابق مع زاتكا ZATCA' : 'ZATCA Compliant'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isAr 
                  ? 'حساب ضريبة المخرجات على المبيعات، وضريبة المدخلات المستردة على المصروفات بدقة متناهية.' 
                  : 'Track outward VAT collected from sales, and claimable inward VAT on operational costs.'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-xs font-mono font-bold bg-slate-50 text-slate-650 px-3 py-1.5 rounded-xl border border-slate-200">
            <Percent className="w-4 h-4 text-emerald-600" />
            <span>{isAr ? 'النسبة المعتمدة بالمملكة: 15%' : 'Saudi Standard Rate: 15%'}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* 💻 Right/Left Side: Automated Tracker from dynamic ledger database */}
          <div className="lg:col-span-7 bg-slate-50/50 p-5 rounded-xl border border-slate-200/60 flex flex-col justify-between space-y-4">
            
            <div>
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                  {isAr ? 'ملخص الأرصدة الضريبية التلقائية للبث المباشر' : 'Automated Tax Balances Summary'}
                </span>
                <span className="text-[10px] bg-emerald-100/70 text-emerald-800 px-2 py-0.5 rounded-md font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse block" />
                  {isAr ? 'مستمر ومباشر' : 'Live Connected'}
                </span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Outward Tax Card (Sales) */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-250/50 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {isAr ? 'ضريبة المبيعات المحصلة (مخرجات)' : 'Outward VAT (Sales Tax)'}
                    </span>
                    <span className="text-xs text-slate-400 mt-0.5 block font-mono">
                      {isAr ? `من إجمالي مبيعات: ${sumSales.toLocaleString()} ر.س` : `From sales total: SAR ${sumSales.toLocaleString()}`}
                    </span>
                  </div>
                  <span className="text-base font-black font-mono text-emerald-600 mt-3 block">
                    +{(sumSales * 0.15).toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
                  </span>
                </div>

                {/* Inward Tax Card (Expense) */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-250/50 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block">
                      {isAr ? 'ضريبة المصروفات المدفوعة (مدخلات)' : 'Inward VAT (Claimable Cost)'}
                    </span>
                    <span className="text-xs text-slate-400 mt-0.5 block font-mono">
                      {isAr ? `من إجمالي مصروفات: ${sumExpenses.toLocaleString()} ر.س` : `From expenses total: SAR ${sumExpenses.toLocaleString()}`}
                    </span>
                  </div>
                  <span className="text-base font-black font-mono text-rose-600 mt-3 block">
                    -{(sumExpenses * 0.15).toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
                  </span>
                </div>

              </div>
            </div>

            {/* Dynamic Result Due bar */}
            <div className="p-4 rounded-xl border bg-white flex flex-col sm:flex-row justify-between items-center gap-3">
              <div className="text-center sm:text-right">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block">
                  {isAr ? 'صافي الرصيد الضريبي المستحق للجمع والسداد:' : 'Net VAT Tax Liability (ZATCA Payable):'}
                </span>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {isAr 
                    ? '(ضريبة المبيعات) مطروحاً منها (ضريبة المصروفات القابلة للاسترداد)' 
                    : '(Sales output tax) minus (Claimable input expense tax)'}
                </p>
              </div>

              <div className="text-center sm:text-left shrink-0">
                <div className="inline-block">
                  <span className={`text-lg font-black font-mono px-3 py-1.5 rounded-lg border block ${
                    (sumSales - sumExpenses) >= 0 
                      ? 'bg-amber-50 text-amber-700 border-amber-200' 
                      : 'bg-emerald-50 text-emerald-700 border-emerald-250'
                  }`}>
                    {((sumSales - sumExpenses) * 0.15).toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
                  </span>
                </div>
                <span className="text-[9px] block text-slate-400 font-bold mt-1 uppercase">
                  {(sumSales - sumExpenses) >= 0 
                    ? (isAr ? '⚠️ يتطلب السداد والإقرار للهيئة' : '⚠️ Liability Outstanding') 
                    : (isAr ? '✅ فائض مستحق الاسترجاع / ائتمان' : '✅ Excess Tax Credit Claimable')}
                </span>
              </div>
            </div>

          </div>

          {/* 💻 Left/Right Side: Interactive Quick Calculator & Tax Backtracker */}
          <div className="lg:col-span-5 bg-teal-50/20 p-5 rounded-xl border border-teal-600/10 space-y-4">
            
            <div className="flex justify-between items-center pb-2 border-b border-teal-600/10">
              <span className="text-xs font-extrabold text-teal-850 flex items-center gap-1.5">
                <Calculator className="w-4 h-4 text-teal-600" />
                <span>{isAr ? 'حاسبة سريعة ومقاصة فورية (Sandbox)' : 'Quick VAT Sandbox & Backtracker'}</span>
              </span>
              
              {/* Calc Mode Toggle */}
              <div className="flex bg-teal-100/75 p-0.5 rounded-lg select-none gap-0.5">
                <button
                  type="button"
                  onClick={() => setSandboxCalcMode('forward')}
                  className={`px-2 py-1 rounded-md text-[9px] font-black transition ${sandboxCalcMode === 'forward' ? 'bg-teal-600 text-white shadow-xs' : 'text-teal-700 hover:text-teal-950'}`}
                >
                  {isAr ? 'إضافة ضريبة (+)' : 'Add Tax'}
                </button>
                <button
                  type="button"
                  onClick={() => setSandboxCalcMode('backward')}
                  className={`px-2 py-1 rounded-md text-[9px] font-black transition ${sandboxCalcMode === 'backward' ? 'bg-teal-600 text-white shadow-xs' : 'text-teal-700 hover:text-teal-950'}`}
                >
                  {isAr ? 'استخراج ضريبة (➖)' : 'Extract Tax'}
                </button>
              </div>
            </div>

            {/* Price numeric Input field */}
            <div className="space-y-1">
              <label className="text-[10px] text-teal-700 font-bold uppercase tracking-wide block">
                {sandboxCalcMode === 'forward' 
                  ? (isAr ? 'المبلغ الصافي (قبل الضريبة) ر.س:' : 'Un-taxed base value (SAR):')
                  : (isAr ? 'المبلغ التمامي المكتمل (شامل للضريبة) ر.س:' : 'Total invoice value (tax inclusive SAR):')
                }
              </label>
              
              <div className="relative">
                <input 
                  type="number"
                  min="0"
                  value={sandboxAmount}
                  onChange={(e) => setSandboxAmount(Math.max(0, Number(e.target.value)))}
                  className="w-full text-center font-mono font-black text-sm text-slate-850 bg-white border border-teal-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-600"
                />
                <span className="absolute left-3 top-3.5 text-[10px] font-bold text-slate-400">ر.س</span>
              </div>
            </div>

            {/* Quick calculation outcomes display */}
            <div className="bg-white/80 rounded-xl p-4 border border-teal-200/40 text-xs space-y-2.5">
              
              <div className="flex justify-between items-center text-slate-600">
                <span>{isAr ? 'مبلغ القيمة الأساسية قبل الضريبة:' : 'Excluding VAT (Net Base):'}</span>
                <span className="font-mono font-bold">
                  {sandboxCalcMode === 'forward'
                    ? sandboxAmount.toLocaleString()
                    : (sandboxAmount / 1.15).toLocaleString(undefined, { maximumFractionDigits: 2 })
                  } ر.س
                </span>
              </div>

              <div className="flex justify-between items-center text-slate-600">
                <span className="flex items-center gap-1">
                  <Percent className="w-3.5 h-3.5 text-teal-605" />
                  <span>{isAr ? 'قيمة ضريبة القيمة المضافة (15%):' : 'Calculated VAT Amount (15%):'}</span>
                </span>
                <span className="font-mono font-black text-teal-600">
                  {sandboxCalcMode === 'forward'
                    ? (sandboxAmount * 0.15).toLocaleString(undefined, { maximumFractionDigits: 2 })
                    : (sandboxAmount - (sandboxAmount / 1.15)).toLocaleString(undefined, { maximumFractionDigits: 2 })
                  } ر.س
                </span>
              </div>

              <div className="border-t border-slate-100 pt-2.5 flex justify-between items-center text-slate-800 font-extrabold lg:text-sm">
                <span>{isAr ? 'المبلغ النهائي المجمع شامل الضريبة:' : 'Total Value (Inclusive of VAT):'}</span>
                <span className="font-mono text-teal-700 bg-teal-50 px-2.5 py-1 rounded border border-teal-100">
                  {sandboxCalcMode === 'forward'
                    ? (sandboxAmount * 1.15).toLocaleString(undefined, { maximumFractionDigits: 2 })
                    : sandboxAmount.toLocaleString()
                  } ر.س
                </span>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Grid of Transaction registration & lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* 📋 RIGHT/LEFT COLUMN: Add Custom Classified Transaction */}
        <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative">
          
          {/* Observer blocker check */}
          {role === 'observer' && (
            <div className="absolute inset-0 bg-slate-100/95 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 z-10 rounded-2xl">
              <FileLock2 className="w-10 h-10 text-slate-400 mb-2" />
              <h4 className="text-xs font-bold text-slate-800">
                {isAr ? 'صلاحيات مدقق الحسابات مقيدة' : 'Auditor Access Only'}
              </h4>
              <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
                {isAr ? 'تتمكن الإدارة المالية الفعالة فقط من تدوين قيود الحسابات الخمسة حفاظاً على الامتثال.' : 'Only finance officers have permission to register new cashflows.'}
              </p>
            </div>
          )}

          <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
            {isAr ? 'تقييد قيد مالي في تصنيفات الدليل' : 'Record Classified Transaction'}
          </h3>

          <form onSubmit={handleAddTransaction} className="space-y-3 font-medium text-slate-700 text-xs">
            
            {/* 1. Account Group dropdown state selector */}
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wide block mb-1">
                {isAr ? 'حساب التصنيف الرئيسي (شجرة الحسابات):' : 'Main Account Tree/Class:'}
              </label>
              <div className="grid grid-cols-5 bg-slate-100 p-1 rounded-xl gap-0.5 text-[10px] select-none text-center">
                {[
                  { id: 'sales', label_ar: 'مبيعات', label_en: 'Sales' },
                  { id: 'expense', label_ar: 'مصروفات', label_en: 'Costs' },
                  { id: 'loan', label_ar: 'قروض', label_en: 'Debt' },
                  { id: 'capital', label_ar: 'رأس مال', label_en: 'Capital' },
                  { id: 'funding', label_ar: 'تمويل', label_en: 'Funding' }
                ].map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      setInputAccountGroup(act.id as any);
                    }}
                    className={`py-1.5 rounded-lg font-bold transition ${
                      inputAccountGroup === act.id 
                        ? 'bg-teal-600 text-white shadow-xs' 
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {isAr ? act.label_ar : act.label_en}
                  </button>
                ))}
              </div>
            </div>

            {/* Title Ar */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                {isAr ? 'عنوان ووصف التسوية (بالعربية):' : 'Entry Title (Arabic):'}
              </label>
              <input 
                type="text"
                value={titleAr}
                onChange={(e) => setTitleAr(e.target.value)}
                placeholder={isAr ? 'مثال: سداد الفاتورة البنكية للراجحي' : 'Arabic detailed title'}
                className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                required
              />
            </div>

            {/* Title En */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                {isAr ? 'الوصف بالإنجليزية:' : 'Entry Title (English):'}
              </label>
              <input 
                type="text"
                value={titleEn}
                onChange={(e) => setTitleEn(e.target.value)}
                placeholder="e.g. Host billing settlement fees"
                className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-left font-sans"
                required
              />
            </div>

            {/* Smart dynamic loan/debt parameters options */}
            {inputAccountGroup === 'loan' && (
              <div className="bg-amber-50/80 p-2.5 rounded-xl border border-amber-200 text-[11px] space-y-2">
                <span className="font-extrabold text-amber-900 text-xs block mb-1">
                   {isAr ? '⚙️ إعداد المقاصة الائتمانية للقرض:' : '⚙️ Credit Facility Parameters:'}
                </span>
                <div className="flex gap-2">
                  <label className="flex items-center gap-1 cursor-pointer flex-1 justify-end">
                    <span className="text-slate-600 font-bold">{isAr ? 'سداد قسط (-)' : 'Payment (-)'}</span>
                    <input 
                      type="radio" 
                      name="loanDirection"
                      checked={loanDirection === 'loan_payback'}
                      onChange={() => setLoanDirection('loan_payback')}
                      className="text-teal-600"
                    />
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer flex-1 justify-end">
                    <span className="text-slate-600 font-bold">{isAr ? 'سحب دفعة (+)' : 'Drawdown (+)'}</span>
                    <input 
                      type="radio" 
                      name="loanDirection"
                      checked={loanDirection === 'loan_drawdown'}
                      onChange={() => setLoanDirection('loan_drawdown')}
                      className="text-teal-600"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* Amount & Date Grid */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  {isAr ? 'القيمة المالية (ر.س):' : 'Amount (SAR):'}
                </label>
                <input 
                  type="number"
                  value={amount}
                  min="1"
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-center font-mono font-bold"
                  required
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  {isAr ? 'تاريخ التدوين:' : 'Posting Date:'}
                </label>
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none text-center font-mono"
                  required
                />
              </div>
            </div>

            {/* Optional Custom Categories fields */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">
                  {isAr ? 'البند التفصيلي (عربي):' : 'Ledger Category (AR):'}
                </label>
                <input 
                  type="text"
                  value={customCategoryAr}
                  onChange={(e) => setCustomCategoryAr(e.target.value)}
                  placeholder={
                    inputAccountGroup === 'sales' ? (isAr ? 'مبيعات برمجيات' : 'SaaS Sales') :
                    inputAccountGroup === 'expense' ? (isAr ? 'بدلات تشاورية' : 'Consultancy Fees') :
                    inputAccountGroup === 'loan' ? (isAr ? 'فوائد ومرابحات' : 'Interest Costs') :
                    inputAccountGroup === 'capital' ? (isAr ? 'حصص نقدية' : 'Partner Cash') : (isAr ? 'دعم مستثمرين' : 'VC Subsidy')
                  }
                  className="w-full text-[11px] text-slate-750 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 block mb-1">
                  {isAr ? 'Category (EN):' : 'Category (EN):'}
                </label>
                <input 
                  type="text"
                  value={customCategoryEn}
                  onChange={(e) => setCustomCategoryEn(e.target.value)}
                  placeholder="e.g. Tech Services"
                  className="w-full text-[11px] text-slate-750 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-left font-sans"
                />
              </div>
            </div>

            {/* Notes details */}
            <div>
              <label className="text-[11px] font-bold text-slate-500 block mb-1">
                {isAr ? 'ملحوظات الحوالة والامتثال:' : 'Ledger Notes & Remarks:'}
              </label>
              <textarea 
                value={notesAr}
                onChange={(e) => setNotesAr(e.target.value)}
                placeholder={isAr ? 'سجل هنا تفاصيل رقم الفاتورة أو رقم المحفظة البنكية للتطابق الحوكمي المباشر...' : 'Bank routing codes or payment tags...'}
                className="w-full h-14 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none resize-none font-medium"
              />
            </div>

            <button
              type="submit"
              className="w-full mt-2 py-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-black rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'تسجيل وترحيل القيد الدفتري فورا' : 'Commit & Post to Account Class'}</span>
            </button>

          </form>
        </div>

        {/* 💻 LEFT/RIGHT COLUMN: Filterable transactions table logs */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Filters Area bar with groups */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs font-medium">
            
            {/* Search Box */}
            <div className="flex items-center gap-2 flex-1 md:max-w-xs relative bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={isAr ? 'بحث في القيود أو التصنيفات المفتوحة...' : 'Search ledger by keyword or groups...'}
                className="w-full text-xs text-slate-700 outline-none placeholder-slate-400 bg-transparent text-right"
                style={{ textAlign: isAr ? 'right' : 'left' }}
              />
            </div>

            {/* Selected Tab label indicator */}
            <div className="flex flex-wrap items-center gap-1.5 justify-end">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block pl-2">
                {isAr ? 'تصفية القائمة:' : 'Logs Filter:'}
              </span>
              
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="text-[11px] font-bold text-slate-600 border border-slate-200 bg-slate-50 rounded-lg p-1.5 outline-none"
              >
                <option value="all">{isAr ? 'كل الأبواب الفرعية' : 'All Sub-accounts'}</option>
                {uniqueCategories.map((cat, idx) => (
                  <option key={idx} value={cat}>{cat}</option>
                ))}
              </select>

              <div className="flex bg-slate-100 p-0.5 rounded-lg select-none gap-0.5">
                <button
                  onClick={() => setFilterAccountGroup('all')}
                  className={`px-2 py-1.5 rounded-md text-[10px] font-bold transition ${filterAccountGroup === 'all' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-500 hover:text-slate-850'}`}
                >
                  {isAr ? 'الكل المعمد' : 'Show All'}
                </button>
                <button
                  onClick={() => setFilterAccountGroup('expense')}
                  className={`px-2 py-1.5 rounded-md text-[10px] font-bold transition ${filterAccountGroup === 'expense' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-500 hover:text-rose-550'}`}
                >
                  {isAr ? 'مصروفات' : 'Costs'}
                </button>
                <button
                  onClick={() => setFilterAccountGroup('sales')}
                  className={`px-2 py-1.5 rounded-md text-[10px] font-bold transition ${filterAccountGroup === 'sales' ? 'bg-emerald-500 text-white shadow-xs' : 'text-slate-500 hover:text-emerald-550'}`}
                >
                  {isAr ? 'مبيعات' : 'Sales'}
                </button>
                <button
                  onClick={() => setFilterAccountGroup('loan')}
                  className={`px-2 py-1.5 rounded-md text-[10px] font-bold transition ${filterAccountGroup === 'loan' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-500 hover:text-amber-550'}`}
                >
                  {isAr ? 'قروض' : 'Debt'}
                </button>
              </div>

            </div>

          </div>

          {/* Transactions List */}
          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
            <div className="px-5 py-3 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-extrabold uppercase font-mono">
                {isAr ? `تطابق الميزانية: تم استرداد ${filteredTransactions.length} سجل مالي` : `System matching: ${filteredTransactions.length} records`}
              </span>
              <h4 className="font-bold text-xs text-slate-700">
                {isAr ? 'دفتر الأستاذ وقائمة القيود المحاسبية' : 'Classified Financial ledger entries'}
              </h4>
            </div>

            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100 select-none">
                <tr>
                  <th className="p-4">{isAr ? 'تفاصيل الحركة والتسوية' : 'Transaction description'}</th>
                  <th className="p-4">{isAr ? 'الحساب والباب المرجعي' : 'Account Group & Category'}</th>
                  <th className="p-4">{isAr ? 'القيمة ر.س' : 'Value SAR'}</th>
                  <th className="p-4 text-center">{isAr ? 'إجراءات' : 'Control'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-10 text-slate-400">
                      {isAr ? 'لا يوجد قيود ترحيل مطابقة للتصفية المختارة حالياً' : 'No ledger transaction posted under this account configuration.'}
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => {
                    const groupKey = getTransactionGroup(tx);
                    const isIncome = tx.type === 'income';

                    // Dynamic colors for the 5 segmented categories
                    let badgeColor = 'bg-slate-100 text-slate-700';
                    let groupBadgeName = isAr ? 'غير محدد' : 'Default';
                    
                    if (groupKey === 'sales') {
                      badgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-100';
                      groupBadgeName = isAr ? 'حساب المبيعات' : 'Sales Account';
                    } else if (groupKey === 'expense') {
                      badgeColor = 'bg-rose-50 text-rose-800 border-rose-100';
                      groupBadgeName = isAr ? 'حساب المصروفات' : 'Expense Account';
                    } else if (groupKey === 'loan') {
                      badgeColor = 'bg-amber-50 text-amber-800 border-amber-100';
                      groupBadgeName = isAr ? 'حساب القروض' : 'Loan Account';
                    } else if (groupKey === 'capital') {
                      badgeColor = 'bg-blue-50 text-blue-800 border-blue-100';
                      groupBadgeName = isAr ? 'رأس المال' : 'Capital Equity';
                    } else if (groupKey === 'funding') {
                      badgeColor = 'bg-indigo-50 text-indigo-850 border-indigo-100';
                      groupBadgeName = isAr ? 'حساب التمويل' : 'VC Funding';
                    }

                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/40 transition">
                        <td className="p-4">
                          <div className="flex items-start gap-2.5">
                            {/* Direction Indicator */}
                            <span className={`p-1.5 rounded-lg shrink-0 ${isIncome ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                              {isIncome ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                            </span>
                            
                            <div>
                              <span className="font-extrabold text-slate-800 block">
                                {isAr ? tx.title_ar : tx.title_en}
                              </span>
                              
                              <div className="flex items-center gap-2 mt-1.5 text-[10px] text-slate-400 font-mono">
                                <Calendar className="w-3.5 h-3.5 text-slate-300" />
                                <span>{tx.date}</span>
                                
                                {tx.notes_ar && (
                                  <>
                                    <span>•</span>
                                    <span className="italic block truncate max-w-[250px]">
                                      {isAr ? tx.notes_ar : tx.notes_en}
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex flex-col gap-1 items-start">
                            <span className={`px-2 py-0.5 rounded-md border text-[9px] font-black select-none ${badgeColor}`}>
                              {groupBadgeName}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {isAr ? tx.category_ar : tx.category_en}
                            </span>
                          </div>
                        </td>

                        <td className="p-4 font-mono font-black text-right text-xs">
                          <span className={isIncome ? 'text-emerald-700' : 'text-rose-600'}>
                            {isIncome ? '+' : '-'}{tx.amount.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
                          </span>
                        </td>

                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDeleteTransaction(tx.id, isAr ? tx.title_ar : tx.title_en)}
                            disabled={role !== 'admin'}
                            className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition disabled:opacity-20 cursor-pointer"
                            title={isAr ? 'إلغاء ترحيل لمسؤول النظام فقط' : 'Erase general ledger entry'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>

    </div>
  );
}
