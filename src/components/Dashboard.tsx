import React, { useState, useEffect, useMemo } from 'react';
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
  Scale,
  Settings,
  Bell,
  CheckSquare,
  Square,
  PlusCircle,
  Trash2,
  UploadCloud,
  Clock,
  Search,
  Check,
  Plus,
  Filter,
  Eye,
  EyeOff,
  Sparkles,
  Info,
  ChevronDown,
  User,
  Sliders,
  BellRing,
  CheckSquare2,
  Calendar,
  Layers3,
  X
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
import { motion, AnimatePresence } from 'motion/react';
import { SystemMetrics, GovDocument, CRMClient, LedgerTransaction, ExpenseRequest } from '../types';

interface DashboardProps {
  metrics: SystemMetrics;
  expiringDocs: GovDocument[];
  setActiveTab: (tab: string) => void;
  openAskQuestion: (q: string) => void;
}

interface CustomTask {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high';
  department: string;
  dueDate: string;
  assignedTo: string;
  completed: boolean;
}

interface CustomNotification {
  id: string;
  title: string;
  description: string;
  type: 'error' | 'warning' | 'success' | 'info';
  category: 'gov' | 'ops' | 'system';
  timestamp: string;
  read: boolean;
  snoozed: boolean;
}

export default function Dashboard({ metrics, expiringDocs, setActiveTab, openAskQuestion }: DashboardProps) {
  // -----------------------------------------------------------------------------
  // Load ERP Linked States (CRM, Ledger, etc.)
  // -----------------------------------------------------------------------------
  const clients = useMemo<CRMClient[]>(() => {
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

  const ledgerTransactions = useMemo<LedgerTransaction[]>(() => {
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

  const expenseRequests = useMemo<ExpenseRequest[]>(() => {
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

  // -----------------------------------------------------------------------------
  // Calculations for Dash curves and values
  // -----------------------------------------------------------------------------
  const wonDeals = useMemo(() => clients.filter(c => c.stage === 'won'), [clients]);
  const totalCrmWonRevenue = useMemo(() => wonDeals.reduce((sum, c) => sum + c.dealValue, 0), [wonDeals]);

  const totalLedgerExpAmt = useMemo(() => {
    return ledgerTransactions.filter(tx => tx.type === 'expense').reduce((sum, tx) => sum + tx.amount, 0);
  }, [ledgerTransactions]);

  const totalReqExpAmt = useMemo(() => {
    return expenseRequests.filter(req => req.status === 'approved').reduce((sum, req) => sum + req.amount, 0);
  }, [expenseRequests]);

  const totalOpex = useMemo(() => totalLedgerExpAmt + totalReqExpAmt, [totalLedgerExpAmt, totalReqExpAmt]);
  const netYtdSurplus = useMemo(() => totalCrmWonRevenue - totalOpex, [totalCrmWonRevenue, totalOpex]);
  const surplusPercent = useMemo(() => totalOpex > 0 ? Math.round((totalCrmWonRevenue / totalOpex) * 100) : 100, [totalCrmWonRevenue, totalOpex]);

  const monthlyTimelineData = useMemo(() => {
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

  // -----------------------------------------------------------------------------
  // Dynamic Workspace Customization & Custom Settings States
  // -----------------------------------------------------------------------------
  const [isCustomizing, setIsCustomizing] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'all' | 'admin' | 'ops' | 'observer'>(() => {
    const cached = localStorage.getItem('mawared_dash_view_mode');
    return (cached as any) || 'all';
  });
  
  const [visibleWidgets, setVisibleWidgets] = useState<Record<string, boolean>>(() => {
    const cached = localStorage.getItem('mawared_dash_widgets');
    return cached ? JSON.parse(cached) : {
      metrics: true,
      charts: true,
      pendingTasks: true,
      recentUploadedDocs: true,
      notifications: true,
      sensitiveDocs: true,
      aiAssistant: true,
    };
  });

  const [alertThreshold, setAlertThreshold] = useState<number>(() => {
    const cached = localStorage.getItem('mawared_dash_alert_days');
    return cached ? parseInt(cached, 10) : 30;
  });

  const [notificationFilters, setNotificationFilters] = useState<'all' | 'unread' | 'gov' | 'ops'>('all');

  useEffect(() => {
    localStorage.setItem('mawared_dash_view_mode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem('mawared_dash_widgets', JSON.stringify(visibleWidgets));
  }, [visibleWidgets]);

  useEffect(() => {
    localStorage.setItem('mawared_dash_alert_days', alertThreshold.toString());
  }, [alertThreshold]);

  // -----------------------------------------------------------------------------
  // Pending Tasks State Management (Actionable Items)
  // -----------------------------------------------------------------------------
  const [tasks, setTasks] = useState<CustomTask[]>(() => {
    const cached = localStorage.getItem('mawared_dashboard_tasks');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'task-1',
        title: 'رفع نسبة السعودة فوراً لتجنب غرامات نطاقات',
        priority: 'high',
        department: 'الموارد البشرية',
        dueDate: '2026-06-10',
        assignedTo: 'بدر العتيبي',
        completed: false
      },
      {
        id: 'task-2',
        title: 'سداد الفروقات المتراكمة لشهادة التأمينات الاجتماعية GOSI',
        priority: 'high',
        department: 'الشؤون المالية',
        dueDate: '2026-06-05',
        assignedTo: 'محمد فوزي',
        completed: false
      },
      {
        id: 'task-3',
        title: 'تنشيط رخصة بلدي المرتبطة بفرع السليمانية رقم 1',
        priority: 'medium',
        department: 'العمليات والتراخيص',
        dueDate: '2026-06-15',
        assignedTo: 'سارة صالح',
        completed: false
      },
      {
        id: 'task-4',
        title: 'تصدير ومطابقة كشف الأجور الموحد على منصة مدد',
        priority: 'medium',
        department: 'الموارد البشرية والمالية',
        dueDate: '2026-06-12',
        assignedTo: 'أحمد سعيد المنصور',
        completed: true
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('mawared_dashboard_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newTaskDept, setNewTaskDept] = useState('إدارة الامتثال');
  const [newTaskAssigned, setNewTaskAssigned] = useState('بدر بن خالد العتيبي');
  const [newTaskDate, setNewTaskDate] = useState('2026-06-15');
  const [showAddTaskForm, setShowAddTaskForm] = useState(false);

  const handleAddTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: CustomTask = {
      id: `task-${Date.now()}`,
      title: newTaskTitle,
      priority: newTaskPriority,
      department: newTaskDept,
      dueDate: newTaskDate,
      assignedTo: newTaskAssigned,
      completed: false
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setShowAddTaskForm(false);
  };

  const toggleTaskCompleted = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  // -----------------------------------------------------------------------------
  // Recently Scanned & Uploaded Files Simulator
  // -----------------------------------------------------------------------------
  const [recentUploads, setRecentUploads] = useState<{ id: string; title: string; size: string; status: 'verified' | 'indexing' | 'review'; date: string; type: string }[]>(() => {
    const cached = localStorage.getItem('mawared_dash_recent_uploads');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'rup-1', title: 'سجل تجاري - شركة النظم الذكية للأعمال.pdf', size: '1.8 MB', status: 'verified', date: '2026-05-31', type: 'وزارة التجارة' },
      { id: 'rup-2', title: 'وثيقة التزام اشتراك التأمينات الاجتماعية GOSI.pdf', size: '2.1 MB', status: 'verified', date: '2026-05-30', type: 'التأمينات الاجتماعية' },
      { id: 'rup-3', title: 'رخصة ريادة بلدية السليمانية الرياض.pdf', size: '840 KB', status: 'review', date: '2026-05-28', type: 'بلدي / وزارة الإسكان' }
    ];
  });

  useEffect(() => {
    localStorage.setItem('mawared_dash_recent_uploads', JSON.stringify(recentUploads));
  }, [recentUploads]);

  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  const simulateFileUpload = (fileName: string) => {
    setIsUploadingFile(true);
    setUploadProgress(10);
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            const newDoc = {
              id: `rup-${Date.now()}`,
              title: fileName || 'اتفاقية تجارية مصدقة.pdf',
              size: `${(Math.random() * 2 + 0.5).toFixed(1)} MB`,
              status: 'verified' as const,
              date: new Date().toISOString().split('T')[0],
              type: 'مستند مستخرج ذكياً'
            };
            setRecentUploads([newDoc, ...recentUploads]);
            setIsUploadingFile(false);
            setUploadProgress(0);
          }, 600);
          return 100;
        }
        return prev + 15;
      });
    }, 150);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      simulateFileUpload(e.dataTransfer.files[0].name);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      simulateFileUpload(e.target.files[0].name);
    }
  };

  // -----------------------------------------------------------------------------
  // Important Notifications States
  // -----------------------------------------------------------------------------
  const [notifications, setNotifications] = useState<CustomNotification[]>(() => {
    const cached = localStorage.getItem('mawared_dashboard_notifications');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'notif-1',
        title: 'انتهاء وشيك: السجل التجاري للشركة',
        description: 'ينتهي خلال 10 أيام. يرجى تجديد العضوية وسداد رسوم الغرفة التجارية لتفادي تعليق التواقيع.',
        type: 'error',
        category: 'gov',
        timestamp: 'قبل ساعتين',
        read: false,
        snoozed: false
      },
      {
        id: 'notif-2',
        title: 'تحذير حرج: شهادة التأمينات منتهية',
        description: 'انتهت الصلاحية منذ 16 يوماً. نوصي بمراجعة منصة قوى وإصدار شهادة التزام فوري.',
        type: 'error',
        category: 'gov',
        timestamp: 'قبل يوم',
        read: false,
        snoozed: false
      },
      {
        id: 'notif-3',
        title: 'سجل حماية الأجور (مدد)',
        description: 'فاتورة التأمينات للشهر المالي تم مطابقتها بنجاح بدون معلقات أو تباين في الرواتب.',
        type: 'success',
        category: 'ops',
        timestamp: 'قبل يومين',
        read: true,
        snoozed: false
      },
      {
        id: 'notif-4',
        title: 'مراجعة الموظفين غير المسجلين',
        description: 'المهندس جاسم عبدالرحمن العنزي نشط وغير مسجل في التأمينات الاجتماعية GOSI حالياً.',
        type: 'warning',
        category: 'ops',
        timestamp: 'قبل ٣ أيام',
        read: false,
        snoozed: false
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('mawared_dashboard_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const toggleNotificationRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: !n.read } : n));
  };

  const snoozeNotification = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, snoozed: true } : n));
  };

  const clearNotification = (id: string) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  // -----------------------------------------------------------------------------
  // Filter Notifications By Selection
  // -----------------------------------------------------------------------------
  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      if (n.snoozed) return false;
      if (notificationFilters === 'unread') return !n.read;
      if (notificationFilters === 'gov') return n.category === 'gov';
      if (notificationFilters === 'ops') return n.category === 'ops';
      return true;
    });
  }, [notifications, notificationFilters]);

  // Handle Widget Visibility Toggling
  const toggleWidgetVisibility = (widgetKey: string) => {
    setVisibleWidgets(prev => ({
      ...prev,
      [widgetKey]: !prev[widgetKey]
    }));
  };

  // Filter widgets by active View Mode focus
  // Admin View concentrates on Finance & Analytics
  // Ops View specializes in Documents & Action Tasks
  // Observer View highlights status check & documents
  const isWidgetVisible = (widgetKey: string) => {
    if (!visibleWidgets[widgetKey]) return false;
    if (viewMode === 'all') return true;
    if (viewMode === 'admin') {
      return ['metrics', 'charts', 'sensitiveDocs', 'aiAssistant'].includes(widgetKey);
    }
    if (viewMode === 'ops') {
      return ['metrics', 'pendingTasks', 'recentUploadedDocs', 'notifications'].includes(widgetKey);
    }
    if (viewMode === 'observer') {
      return ['metrics', 'recentUploadedDocs', 'sensitiveDocs', 'notifications'].includes(widgetKey);
    }
    return true;
  };

  const totalUnreadNotifCount = notifications.filter(n => !n.read && !n.snoozed).length;
  const pendingTasksCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="space-y-6 text-right" dir="rtl" id="mawared-dashboard-parent">
      {/* ----------------------------------------------------------------------------- */}
      {/* HEADER SECTION WITH ADVANCED CUSTOMIZATION GEAR */}
      {/* ----------------------------------------------------------------------------- */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-6 bg-slate-900 text-white rounded-2xl relative overflow-hidden shadow-sm">
        <div className="absolute left-0 bottom-0 opacity-10 pointer-events-none">
          <Building2 className="w-56 h-56 -rotate-12 text-teal-400" />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">نظام موارد للمؤسسات والتحول الرقمي</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold leading-none bg-teal-500/25 border border-teal-500/30 text-teal-300">
              {nitaqat.label}
            </span>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed max-w-2xl">
            إدارة شاملة مدفوعة بالذكاء الاصطناعي لحوكمة الرخص والامتثال والعمليات اليومية وتدقيق الميزانية لقطاع الشركات السعودية 🇸🇦
          </p>
        </div>
        
        {/* Real-time Toggles for customizing dashboard */}
        <div className="flex flex-wrap items-center gap-3 shrink-0 z-10 self-start lg:self-center">
          <button 
            type="button"
            id="btn-switch-all"
            onClick={() => setViewMode('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${viewMode === 'all' ? 'bg-teal-600 text-white border border-teal-500' : 'bg-slate-800 hover:bg-slate-755 text-slate-300 border border-slate-700'}`}
          >
            <Layers3 className="w-3.5 h-3.5" />
            <span>عرض شامل</span>
          </button>
          
          <button 
            type="button"
            id="btn-switch-admin"
            onClick={() => setViewMode('admin')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${viewMode === 'admin' ? 'bg-teal-600 text-white border border-teal-500' : 'bg-slate-800 hover:bg-slate-755 text-slate-300 border border-slate-700'}`}
          >
            <User className="w-3.5 h-3.5" />
            <span>المدير العام</span>
          </button>

          <button 
            type="button"
            id="btn-switch-ops"
            onClick={() => setViewMode('ops')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${viewMode === 'ops' ? 'bg-teal-600 text-white border border-teal-500' : 'bg-slate-800 hover:bg-slate-755 text-slate-300 border border-slate-700'}`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>مسؤولو العمليات</span>
          </button>

          <button 
            type="button"
            id="btn-switch-observer"
            onClick={() => setViewMode('observer')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${viewMode === 'observer' ? 'bg-teal-600 text-white border border-teal-500' : 'bg-slate-800 hover:bg-slate-755 text-slate-300 border border-slate-700'}`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>المراقب المالي</span>
          </button>

          <button
            type="button"
            id="btn-toggle-customizer"
            onClick={() => setIsCustomizing(!isCustomizing)}
            className={`p-2.5 rounded-xl border transition duration-300 ${isCustomizing ? 'bg-teal-555 text-slate-900 border-teal-400' : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'}`}
            title="تخصيص النوافذ"
          >
            <Settings className={`w-4 h-4 ${isCustomizing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* ----------------------------------------------------------------------------- */}
      {/* EXPANDABLE DASHBOARD WORKSPACE CUSTOMIZATION DRAWER */}
      {/* ----------------------------------------------------------------------------- */}
      <AnimatePresence>
        {isCustomizing && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-md space-y-5 overflow-hidden"
            id="customizer-panel"
          >
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-teal-600 animate-pulse" />
                <h3 className="font-bold text-slate-800 text-sm">تخصيص واجهة المستخدم وجداول التنبيهات</h3>
              </div>
              <button 
                type="button"
                onClick={() => setIsCustomizing(false)}
                className="text-slate-400 hover:text-slate-600 bg-slate-50 p-1.5 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-slate-600">
              {/* Col 1: Role Configuration */}
              <div className="space-y-3 bg-slate-55 border border-slate-100 p-4 rounded-xl">
                <h4 className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wide flex items-center gap-1">
                  <span>🏢</span> هرم تصفية الأدوار (Focus Profile)
                </h4>
                <p className="text-[10px] text-slate-400 leading-normal">
                  اختر أحد ملفات التركيز لإعادة ترتيب الواجهة فورا أو التبديل التلقائي لمسؤولي الصفقات والميزانية والامتثال.
                </p>
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button 
                    type="button"
                    onClick={() => setViewMode('all')}
                    className={`py-2 px-3 rounded-lg text-center font-bold transition flex flex-col items-center gap-1 ${viewMode === 'all' ? 'bg-teal-50 text-teal-800 border border-teal-200' : 'bg-white hover:bg-slate-50 border border-slate-200'}`}
                  >
                    <span>👀</span>
                    <span>عرض كامل</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => setViewMode('admin')}
                    className={`py-2 px-3 rounded-lg text-center font-bold transition flex flex-col items-center gap-1 ${viewMode === 'admin' ? 'bg-teal-55/65 text-teal-800 border border-teal-200' : 'bg-white hover:bg-slate-50 border border-slate-200'}`}
                  >
                    <span>💼</span>
                    <span>المدير المالي</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => setViewMode('ops')}
                    className={`py-2 px-3 rounded-lg text-center font-bold transition flex flex-col items-center gap-1 ${viewMode === 'ops' ? 'bg-teal-55/65 text-teal-800 border border-teal-200' : 'bg-white hover:bg-slate-50 border border-slate-200'}`}
                  >
                    <span>⚙️</span>
                    <span>الامتثال العام</span>
                  </button>
                  <button 
                    type="button"
                    onClick={() => setViewMode('observer')}
                    className={`py-2 px-3 rounded-lg text-center font-bold transition flex flex-col items-center gap-1 ${viewMode === 'observer' ? 'bg-teal-55/65 text-teal-800 border border-teal-200' : 'bg-white hover:bg-slate-50 border border-slate-200'}`}
                  >
                    <span>👁️</span>
                    <span>المراجعة القانونية</span>
                  </button>
                </div>
              </div>

              {/* Col 2: Custom widget visibility */}
              <div className="space-y-3 bg-slate-55 border border-slate-100 p-4 rounded-xl">
                <h4 className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wide flex items-center gap-1">
                  <span>🛠️</span> لوحات ومربعات المعرفة المستهدفة
                </h4>
                <p className="text-[10px] text-slate-400 leading-normal">
                  قم بتمكين أو إخفاء النوافذ التفاعلية حسب متطلبات الشاشات الذكية لتخفيف الاستهلاك.
                </p>
                
                <div className="space-y-2 pt-1 font-medium">
                  <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900 transition text-[11px]">
                    <input 
                      type="checkbox" 
                      className="accent-teal-600 rounded"
                      checked={visibleWidgets.metrics} 
                      onChange={() => toggleWidgetVisibility('metrics')} 
                    />
                    <span>مربعات المؤشرات القياسية (Metrics)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900 transition text-[11px]">
                    <input 
                      type="checkbox" 
                      className="accent-teal-600 rounded"
                      checked={visibleWidgets.charts} 
                      onChange={() => toggleWidgetVisibility('charts')} 
                    />
                    <span>صفقات الـ CRM ومطابقة المنحنيات (Financial Curves)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900 transition text-[11px]">
                    <input 
                      type="checkbox" 
                      className="accent-teal-600 rounded"
                      checked={visibleWidgets.pendingTasks} 
                      onChange={() => toggleWidgetVisibility('pendingTasks')} 
                    />
                    <span>المهام المعاملاتية المعلقة (Pending Operations Checklist)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900 transition text-[11px]">
                    <input 
                      type="checkbox" 
                      className="accent-teal-600 rounded"
                      checked={visibleWidgets.recentUploadedDocs} 
                      onChange={() => toggleWidgetVisibility('recentUploadedDocs')} 
                    />
                    <span>المستندات المرفوعة حديثا (Recent PDF Inbox)</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900 transition text-[11px]">
                    <input 
                      type="checkbox" 
                      className="accent-teal-600 rounded"
                      checked={visibleWidgets.notifications} 
                      onChange={() => toggleWidgetVisibility('notifications')} 
                    />
                    <span>مركز تنبيهات الامتثال والإشعارات (Notification Hub)</span>
                  </label>
                </div>
              </div>

              {/* Col 3: Reminder threshold adjustments */}
              <div className="space-y-3 bg-slate-55 border border-slate-100 p-4 rounded-xl">
                <h4 className="font-extrabold text-slate-800 text-[11px] uppercase tracking-wide flex items-center gap-1">
                  <span>🔔</span> جدولة الاستحقاقات ومعيار التقادم
                </h4>
                <p className="text-[10px] text-slate-400 leading-normal">
                  ضبط حد الأيام المتبقية لبدء تحذير انتهاء صلاحية الأوراق والتراخيص وعقود الموظفين:
                </p>
                
                <div className="space-y-3.5 pt-2">
                  <div className="flex gap-1.5">
                    {[15, 30, 45, 60].map((days) => (
                      <button
                        key={days}
                        type="button"
                        onClick={() => setAlertThreshold(days)}
                        className={`flex-1 py-1.5 rounded-lg border text-center font-bold tracking-tight transition text-[10px] ${alertThreshold === days ? 'bg-teal-600 text-white border-teal-500' : 'bg-white text-slate-600 border-slate-200 hover:text-slate-900'}`}
                      >
                        {days} يوم
                      </button>
                    ))}
                  </div>

                  <div className="p-3 bg-amber-50 rounded-xl text-[10px] text-amber-800 border border-amber-100 flex items-start gap-1.5 font-medium leading-relaxed">
                    <Info className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>أي مستند تتبقى صلاحيته لعدد أيام أقل من <strong>{alertThreshold} يوم</strong> سيوضع تلقائياً في خانة المستندات المستعجلة مع إشعار تحذير بمقدمة الواجهة.</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ----------------------------------------------------------------------------- */}
      {/* SECTION 1: MAIN METRIC CARDS GRID */}
      {/* ----------------------------------------------------------------------------- */}
      {isWidgetVisible('metrics') && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" id="metrics-grid">
          {/* Card 1: Saudization */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition duration-350">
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
              <div className="flex justify-between text-[11px] text-slate-455 mt-1.5">
                <span>كفاءة التوطين</span>
                <span>المجموع: {metrics.saudiCount} من {metrics.totalEmployees}</span>
              </div>
            </div>
          </div>

          {/* Card 2: Expiring Gov Documents */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition duration-350">
            <div className="flex justify-between items-center">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
                <FileText className="w-6 h-6" />
              </div>
              <button 
                onClick={() => setActiveTab('docs')}
                className="text-xs text-teal-600 hover:underline flex items-center gap-1 font-medium bg-transparent border-0 cursor-pointer"
              >
                عرض التراخيص <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-medium text-slate-400">الوثائق التي تنتهي قريباً</h3>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-slate-900">
                  {expiringDocs.filter(d => d.daysLeft <= alertThreshold).length}
                </span>
                <span className="text-xs text-slate-455">في الـ {alertThreshold} يوماً القادمة</span>
              </div>
              {expiringDocs.filter(d => d.daysLeft <= alertThreshold).length > 0 ? (
                <div className="mt-3 flex items-center gap-1.5 p-2 bg-amber-50 border border-amber-100 rounded-xl text-amber-800 text-xs text-right">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>مستندات قاربت على التقادم</span>
                </div>
              ) : (
                <div className="mt-3 flex items-center gap-1.5 p-2 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-800 text-xs text-right">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>جميع التراخيص سارية المفعول</span>
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Pending Tasks & Operations */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition duration-350">
            <div className="flex justify-between items-center">
              <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-xs bg-teal-50 text-teal-800 px-2.5 py-0.5 rounded-full font-bold">الالتزام</span>
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-medium text-slate-400">المعاملات والمهام النشطة</h3>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-slate-900">{pendingTasksCount}</span>
                <span className="text-xs text-slate-455">مهام تشغيلية قيد الانتظار</span>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4 text-[11px] font-mono border-t border-slate-100 pt-2 text-slate-500">
                <div>منجزة: <span className="font-bold text-emerald-600">{tasks.filter(t => t.completed).length}</span></div>
                <div>المجموع: <span className="font-bold text-slate-800">{tasks.length}</span></div>
              </div>
            </div>
          </div>

          {/* Card 4: Monthly Expenses */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-xs hover:shadow-md transition duration-350">
            <div className="flex justify-between items-center">
              <div className="p-3 bg-red-50 text-red-600 rounded-xl">
                <TrendingDown className="w-6 h-6" />
              </div>
              <span className="text-xs bg-red-50 text-red-700 px-2.5 py-1 rounded-full font-medium">الميزانية</span>
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-medium text-slate-400">إجمالي مصروفات مايو</h3>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="text-3xl font-extrabold text-slate-900">{metrics.monthlyExpenses.toLocaleString('ar-SA')}</span>
                <span className="text-xs font-bold text-slate-500">ريال</span>
              </div>
              <div className="mt-4 flex items-center gap-1 text-[11px] text-slate-422 pr-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>الرواتب مدد، الدفتر المالي والرسوم</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------------------------- */}
      {/* SECTION 2: CHARTS AND DEPARTMENT OPEX GRAPH */}
      {/* ----------------------------------------------------------------------------- */}
      {isWidgetVisible('charts') && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-xs space-y-6" id="dashboard-ytd-charts">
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
                type="button"
                onClick={() => setActiveTab('crm')}
                className="text-xs bg-slate-50 hover:bg-teal-55/45 hover:text-teal-700 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 transition font-bold cursor-pointer"
              >
                صفقات المبيعات (CRM)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('finance')}
                className="text-xs bg-slate-50 hover:bg-teal-55/45 hover:text-teal-700 text-slate-600 px-3 py-1.5 rounded-lg border border-slate-200 transition font-bold cursor-pointer"
              >
                الحسابات والدفتر المالي
              </button>
            </div>
          </div>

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
              <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center text-[10px] text-slate-333">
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
              <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center text-[10px] text-slate-333 animate-pulse">
                <span>الدفتر: {totalLedgerExpAmt.toLocaleString()} | مدد ورواتب: {totalReqExpAmt.toLocaleString()}</span>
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
              <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center text-[10px] text-slate-333">
                <span className="font-bold">كفاءة تغطية العوائد:</span>
                <span className={`px-2.5 py-0.5 rounded-full font-bold ${netYtdSurplus >= 0 ? 'bg-teal-50 text-teal-700' : 'bg-amber-50 text-amber-700'}`}>
                  {surplusPercent}%
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Timeline chart panel */}
            <div className="lg:col-span-8 bg-slate-900 border border-slate-800 p-5 rounded-xl flex flex-col justify-between min-h-[340px] relative">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4 text-xs font-bold">
                <div>
                  <h3 className="text-white text-sm font-sans">مخطط التدفق والنقد التراكمي ٢٠٢٦م (Chronological YTD Trend)</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5 font-sans">متابعة دقيقة لمجموع المقبوضات وصافي التدفقات التشغيلية شهراً بشهر</p>
                </div>
                <div className="flex items-center gap-3 self-center sm:self-start">
                  <span className="flex items-center gap-1.5 text-emerald-450 font-mono">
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
                <div className="space-y-3.5 text-[11px] font-bold text-slate-600">
                  {/* Government fees */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-slate-700">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 font-sans"></span>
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
                    <div className="flex justify-between items-center text-slate-700">
                      <span className="flex items-center gap-1.5 font-sans">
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
                    <div className="flex justify-between items-center text-slate-700">
                      <span className="flex items-center gap-1.5 font-sans">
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
      )}

      {/* ----------------------------------------------------------------------------- */}
      {/* SECTION 3: RECENTLY UPLOADED DOCUMENTS & SENSITIVE EXPIRYNGLIST */}
      {/* ----------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Widget A: Sensitive Documents Status (Exipring Docs) */}
        {isWidgetVisible('sensitiveDocs') && (
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-100 flex flex-col justify-between shadow-xs">
            <div>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                    <AlertTriangle className="w-4.5 h-4.5" />
                  </span>
                  <h2 className="text-base font-bold text-slate-800">حالة الوثائق والرخص الأكثر حساسية</h2>
                </div>
                <button 
                  onClick={() => setActiveTab('docs')}
                  className="text-xs text-teal-600 hover:text-teal-700 hover:underline font-bold bg-transparent border-0 cursor-pointer"
                >
                  إضافة وثيقة تجديد
                </button>
              </div>

              <div className="space-y-3.5">
                {expiringDocs.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                    <p className="text-slate-500 text-sm mt-2 font-sans">لا توجد وثائق قاربت على الانتهاء</p>
                    <p className="text-[11px] text-slate-400 mt-1 font-sans">يمكنك رفع مستنداتك السجلية لاستباق أي غرامات.</p>
                  </div>
                ) : (
                  expiringDocs.map((doc) => {
                    // Highlight based on current configured threshold
                    const isSensitive = doc.daysLeft <= alertThreshold;
                    const percentStyle = Math.max(5, Math.min(100, (doc.daysLeft / 90) * 100));
                    
                    let daysColor = "text-emerald-600 bg-emerald-50";
                    let barColor = "bg-emerald-500";
                    
                    if (doc.daysLeft <= 0) {
                      daysColor = "text-red-700 bg-red-100 font-black";
                      barColor = "bg-red-600";
                    } else if (doc.daysLeft <= 15) {
                      daysColor = "text-rose-700 bg-rose-50 font-bold";
                      barColor = "bg-rose-500";
                    } else if (doc.daysLeft <= alertThreshold) {
                      daysColor = "text-amber-700 bg-amber-50 font-medium";
                      barColor = "bg-amber-500";
                    } else {
                      // Normal view
                      daysColor = "text-slate-600 bg-slate-100";
                      barColor = "bg-emerald-505 bg-slate-350";
                    }

                    return (
                      <div key={doc.id} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-white rounded-lg border border-slate-200 text-slate-500">
                            <FileText className="w-5 h-5 text-teal-600" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="text-xs font-bold text-slate-800 font-sans">{doc.title}</h4>
                              {isSensitive && (
                                <span className="flex h-1.5 w-1.5 relative shrink-0">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-600"></span>
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5 font-sans">رقم: <span className="font-mono">{doc.docNumber}</span> • الانتهاء: <span className="font-mono">{doc.expiryDate}</span></p>
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${daysColor}`}>
                            {doc.daysLeft < 0 ? `منتهي منذ ${Math.abs(doc.daysLeft)} يوم` : `متبقي ${doc.daysLeft} يوم`}
                          </span>
                          <div className="w-24 bg-slate-200 h-1 rounded-full overflow-hidden">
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
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="border-t border-slate-100 pt-4 mt-4">
              <h3 className="text-xs font-bold text-slate-400 mb-2.5">روابط سريعة لأدوات الامتثال</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button 
                  onClick={() => setActiveTab('docs')}
                  className="p-3 text-right bg-teal-50/50 hover:bg-teal-50 border border-teal-100/50 rounded-xl transition flex items-center justify-between group cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-teal-900">المسح الضوئي الذكي</div>
                    <div className="text-[10px] text-slate-400">تحليل وربط التراخيص فورياً</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-teal-600 transform group-hover:translate-x-[-2px] transition" />
                </button>

                <button 
                  onClick={() => setActiveTab('operations')}
                  className="p-3 text-right bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100/50 rounded-xl transition flex items-center justify-between group cursor-pointer"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-indigo-900">سجل أجور الموظفين (مدد)</div>
                    <div className="text-[10px] text-slate-400">تحديث أجور مدد ومطابقتها</div>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-indigo-600 transform group-hover:translate-x-[-2px] transition" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Widget B: Recently Uploaded & Scanned Documents Inbox */}
        {isWidgetVisible('recentUploadedDocs') && (
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-100 flex flex-col justify-between shadow-xs" id="widget-uploaded-docs">
            <div>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-1.5">
                  <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">
                    <UploadCloud className="w-4.5 h-4.5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-800">صندوق المستندات والوثائق المرفوعة حديثاً</h2>
                    <p className="text-[10px] text-slate-400 font-sans">إجمالي المستندات المحوكمة بالذكاء الاصطناعي: {expiringDocs.length + recentUploads.length}</p>
                  </div>
                </div>
              </div>

              {/* Dynamic Uploder simulation widget */}
              <div 
                className={`p-4 border-2 border-dashed rounded-xl text-center transition cursor-pointer mb-5 ${dragActive ? 'border-teal-500 bg-teal-50/30' : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'}`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('dash-file-input')?.click()}
              >
                <input 
                  type="file" 
                  id="dash-file-input" 
                  className="hidden" 
                  accept=".pdf,.png,.jpg,.jpeg" 
                  onChange={handleFileInput} 
                />
                <div className="flex flex-col items-center justify-center gap-2">
                  <UploadCloud className="w-8 h-8 text-teal-600 animate-bounce" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-700">اسحب مستنداً سلبياً أو انقر للرفع المباشر</p>
                    <p className="text-[10px] text-slate-400">تحليل رخص بلدي، شهادات السعودة، السجلات التجارية (PDF أو صور)</p>
                  </div>
                </div>

                {isUploadingFile && (
                  <div className="mt-3.5 space-y-1 bg-white p-2.5 rounded-lg border border-slate-100">
                    <div className="flex justify-between text-[10px] text-slate-500 font-bold font-sans">
                      <span>جاري معالجة وفهرسة السجل ذكياً...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-teal-550 h-full transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Scanned Items Feed */}
              <div className="space-y-3.5">
                {recentUploads.map((rup) => (
                  <div key={rup.id} className="p-3 bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between gap-3 text-xs transition">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-white rounded-lg border border-slate-150 text-slate-400 shadow-3xs">
                        <FileText className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800 font-sans break-all line-clamp-1">{rup.title}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-1 font-sans">
                          <span className="font-bold text-teal-800 bg-teal-50 px-1.5 py-0.5 rounded">{rup.type}</span>
                          <span>•</span>
                          <span>{rup.size}</span>
                          <span>•</span>
                          <span className="font-mono">{rup.date}</span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      {rup.status === 'verified' ? (
                        <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600 shrink-0" /> مكتمل الامتثال
                        </span>
                      ) : (
                        <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 animate-pulse">
                          <Clock className="w-3 h-3 text-amber-500 shrink-0" /> قيد التحقق والتدقيق
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 flex items-center gap-1 leading-relaxed">
                <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                <span>يتم رصد الحقول تلقائياً بدعم من محرك Gemini للامتثال الحكومي السعودي ومطابقة الأرقام بلائحة وزارة التجارة.</span>
              </span>
            </div>
          </div>
        )}

      </div>

      {/* ----------------------------------------------------------------------------- */}
      {/* SECTION 4: ACTIONS / PENDING OPERATIONS CHECKLIST & NOTIFICATION ALERTS */}
      {/* ----------------------------------------------------------------------------- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Widget C: Pending Tasks Checklist with Form Inline */}
        {isWidgetVisible('pendingTasks') && (
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-100 flex flex-col justify-between shadow-xs" id="widget-pending-tasks">
            <div>
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="p-1.5 bg-teal-50 text-teal-600 rounded-lg">
                    <CheckSquare className="w-4.5 h-4.5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-800">مهام العمليات والالتزام اليومي المعلقة</h2>
                    <p className="text-[10px] text-slate-400 font-sans">إنجاز الالتزام: {tasks.filter(t => t.completed).length} من {tasks.length} ({tasks.length ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100) : 0}%)</p>
                  </div>
                </div>

                <button 
                  type="button"
                  id="btn-add-task-drawer"
                  onClick={() => setShowAddTaskForm(!showAddTaskForm)}
                  className="text-xs text-teal-600 hover:text-teal-700 font-bold flex items-center gap-1 bg-transparent border-0 cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-teal-600" />
                  <span>إضافة مهمة</span>
                </button>
              </div>

              {/* Expandable Task Quick-Add Form */}
              <AnimatePresence>
                {showAddTaskForm && (
                  <motion.form 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    onSubmit={handleAddTaskSubmit}
                    className="p-4 bg-slate-50 border border-slate-150 rounded-xl mb-4 space-y-3.5 overflow-hidden text-xs"
                    id="form-add-task"
                  >
                    <div className="space-y-1">
                      <label className="block text-slate-700 font-bold">بند المعاملة / عنوان المهمة مفرغة:</label>
                      <input 
                        type="text" 
                        id="task-title-input"
                        placeholder="مثال: تجديد اشتراك رعاية الغرفة التجارية لضمان التواقيع السحابية" 
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-205 rounded-lg text-xs"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-bold">القسم المستبادر:</label>
                        <select 
                          id="task-dept-select"
                          value={newTaskDept}
                          onChange={(e) => setNewTaskDept(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-205 rounded-lg text-xs"
                        >
                          <option value="الالتزام والتحصيل">الالتزام والتحصيل</option>
                          <option value="الموارد البشرية">الموارد البشرية</option>
                          <option value="الشؤون المالية">الشؤون المالية</option>
                          <option value="العمليات والتراخيص">العمليات والتراخيص</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-slate-700 font-bold">مسؤول التنفيذ:</label>
                        <select 
                          id="task-assignee-select"
                          value={newTaskAssigned}
                          onChange={(e) => setNewTaskAssigned(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-205 rounded-lg text-xs"
                        >
                          <option value="بدر بن خالد العتيبي">بدر العتيبي (معقب)</option>
                          <option value="محمد فوزي الصعيدي">محمد فوزي (محاسب)</option>
                          <option value="سارة صالح الحربي">سارة الحربي (قانوني)</option>
                          <option value="أحمد سعيد المنصور">أحمد المنصور (مدير)</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-slate-700 font-bold">الأهمية والأولوية المحددة:</label>
                        <select 
                          id="task-priority-select"
                          value={newTaskPriority}
                          onChange={(e) => setNewTaskPriority(e.target.value as any)}
                          className="w-full p-2 bg-white border border-slate-205 rounded-lg text-xs"
                        >
                          <option value="low">عادية (Low)</option>
                          <option value="medium">متوسطة (Medium)</option>
                          <option value="high">شديدة الأولوية (High)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-slate-700 font-bold">تاريخ الاستحقاق الأقصى:</label>
                        <input 
                          type="date" 
                          id="task-date-input"
                          value={newTaskDate}
                          onChange={(e) => setNewTaskDate(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-205 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 justify-end pt-1">
                      <button 
                        type="button" 
                        onClick={() => setShowAddTaskForm(false)}
                        className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 rounded-lg text-slate-700 font-bold"
                      >
                        إلغاء الأمر
                      </button>
                      <button 
                        type="submit" 
                        id="submit-new-task"
                        className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 rounded-lg text-white font-bold"
                      >
                        حفظ المعاملة
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Tasks List Content */}
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 font-sans">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-1.5" />
                    <span>تم إنجاز كافة معاملات ومهام الامتثال بنجاح!</span>
                  </div>
                ) : (
                  tasks.map((task) => {
                    let badgeColor = "bg-slate-100 text-slate-600";
                    if (task.priority === 'high') badgeColor = "bg-red-50 text-red-700 border border-red-100";
                    if (task.priority === 'medium') badgeColor = "bg-amber-50 text-amber-700 border border-amber-100";

                    return (
                      <div 
                        key={task.id} 
                        className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 text-xs transition duration-200 ${task.completed ? 'bg-slate-50 border-slate-100 opacity-65' : 'bg-white hover:bg-slate-50 border-slate-200 shadow-3xs'}`}
                      >
                        <div className="flex items-start gap-2.5">
                          {/* Interactive checkbox click for compliance status toggling */}
                          <button 
                            type="button"
                            onClick={() => toggleTaskCompleted(task.id)}
                            className="text-slate-400 hover:text-teal-600 mt-0.5"
                          >
                            {task.completed ? (
                              <CheckSquare2 className="w-5 h-5 text-teal-600 shrink-0" />
                            ) : (
                              <Square className="w-5 h-5 shrink-0" />
                            )}
                          </button>

                          <div className="space-y-1">
                            <h4 className={`font-bold text-slate-800 font-sans leading-snug ${task.completed ? 'line-through text-slate-400' : ''}`}>
                              {task.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 font-sans">
                              <span className="font-bold bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{task.department}</span>
                              <span>•</span>
                              <span>المسؤول: {task.assignedTo}</span>
                              <span>•</span>
                              <span className="flex items-center gap-1 font-mono">
                                <Calendar className="w-3 h-3 text-slate-400" />
                                {task.dueDate}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${badgeColor}`}>
                            {task.priority === 'high' ? 'مستعجل' : task.priority === 'medium' ? 'متوسط' : 'عادي'}
                          </span>
                          <button 
                            type="button"
                            onClick={() => handleDeleteTask(task.id)}
                            className="text-slate-400 hover:text-red-600 p-1 rounded-lg hover:bg-slate-50 transition"
                            title="حذف المهمة"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="p-3 bg-indigo-50/45 rounded-xl text-[10px] text-indigo-900 border border-indigo-100/50 mt-4 leading-relaxed font-sans">
              <span>💡 يمكنك التفاعل الفوري بتعليم المهام كـ "منجزة" لرفع كفاءة الالتزام ومطابقة الرخص فوراً داخل تيار العمل.</span>
            </div>
          </div>
        )}

        {/* Widget D: Notifications Center with Real-Time Actions */}
        {isWidgetVisible('notifications') && (
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-100 flex flex-col justify-between shadow-xs" id="widget-notification-center">
            <div>
              <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5">
                  <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg">
                    <BellRing className="w-4.5 h-4.5" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-slate-800">مركز وتنبيهات الامتثال والإشعارات</h2>
                    <p className="text-[10px] text-slate-400 font-sans">لديك {totalUnreadNotifCount} إشعار غير مقروء</p>
                  </div>
                </div>

                <button 
                  type="button"
                  id="btn-mark-all-read"
                  onClick={markAllNotificationsAsRead}
                  className="text-xs text-teal-600 hover:text-teal-700 font-bold bg-transparent border-0 cursor-pointer"
                >
                  تحديد الكل كقروء
                </button>
              </div>

              {/* Filters Tabs inside Notification center */}
              <div className="flex gap-1.5 mb-4 border-b border-slate-100 pb-2.5">
                {[
                  { id: 'all', label: 'الكل' },
                  { id: 'unread', label: 'غير المقروءة' },
                  { id: 'gov', label: 'مخالفات ورخص حكومية' },
                  { id: 'ops', label: 'عمليات والتزام' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setNotificationFilters(tab.id as any)}
                    className={`py-1 px-2.5 rounded-lg text-[10px] font-bold transition ${notificationFilters === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-100'}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Notification Cards Feed */}
              <div className="space-y-3.5 max-h-[380px] overflow-y-auto pr-1">
                {filteredNotifications.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 font-sans">
                    <Bell className="w-8 h-8 text-teal-400 mx-auto mb-1.5 animate-bounce" />
                    <span>لا توجد تنبيهات نشطة تطابق الاختيار الحالي!</span>
                  </div>
                ) : (
                  filteredNotifications.map((notif) => {
                    let cardBg = "bg-slate-50 border-slate-100";
                    let iconBg = "bg-slate-100 text-slate-600";
                    
                    if (!notif.read) {
                      cardBg = "bg-teal-50/15 border-teal-100/40 shadow-sm";
                    }
                    
                    if (notif.type === 'error') {
                      iconBg = "bg-rose-50 text-rose-600 border border-rose-100";
                    } else if (notif.type === 'success') {
                      iconBg = "bg-emerald-50 text-emerald-600 border border-emerald-100";
                    } else if (notif.type === 'warning') {
                      iconBg = "bg-amber-50 text-amber-600 border border-amber-100";
                    }

                    return (
                      <div 
                        key={notif.id} 
                        className={`p-3.5 rounded-xl border text-xs gap-3 flex items-start justify-between transition duration-200 ${cardBg}`}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className={`p-2 rounded-lg shrink-0 mt-0.5 ${iconBg}`}>
                            {notif.type === 'error' ? (
                              <AlertTriangle className="w-4 h-4" />
                            ) : notif.type === 'success' ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <Bell className="w-4 h-4" />
                            )}
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className={`font-bold text-slate-800 font-sans ${notif.read ? 'text-slate-500 font-normal' : ''}`}>
                                {notif.title}
                              </h4>
                              {!notif.read && (
                                <span className="p-1 px-1.5 text-[8px] bg-red-650 text-red-700 bg-red-50 rounded-full font-bold">جديد</span>
                              )}
                            </div>
                            <p className="text-slate-500 text-[11px] leading-relaxed font-sans mt-0.5">
                              {notif.description}
                            </p>
                            <div className="flex items-center gap-1.5 text-[9px] text-slate-400 pt-1 font-sans">
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span>{notif.timestamp}</span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive operations tools box */}
                        <div className="flex items-center gap-1 shrink-0 self-start lg:self-center">
                          <button 
                            type="button"
                            onClick={() => toggleNotificationRead(notif.id)}
                            className="text-slate-400 hover:text-teal-600 p-1.5 rounded hover:bg-slate-100 transition"
                            title={notif.read ? 'تعيين كغير مقروء' : 'تعيين كقروء'}
                          >
                            <Check className={`w-3.5 h-3.5 ${notif.read ? 'text-teal-600' : 'text-slate-400'}`} />
                          </button>

                          <button 
                            type="button"
                            onClick={() => snoozeNotification(notif.id)}
                            className="text-slate-400 hover:text-amber-600 p-1.5 rounded hover:bg-slate-100 transition text-[10px]"
                            title="تأجيل الإشعار"
                          >
                            <Clock className="w-3.5 h-3.5" />
                          </button>

                          <button 
                            type="button"
                            onClick={() => clearNotification(notif.id)}
                            className="text-slate-400 hover:text-red-650 p-1.5 rounded hover:bg-slate-100 transition text-[10px]"
                            title="حذف وحذف التنبيه"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="mt-4 pt-3.5 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 flex items-center gap-1.5 leading-relaxed font-sans">
                <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>يرتبط إرسال إشعارات التراخيص والجرائم تلقائياً بهواتف مديري الأقسام عند تجاوز التواريخ المحددة.</span>
              </span>
            </div>
          </div>
        )}

      </div>

      {/* ----------------------------------------------------------------------------- */}
      {/* SECTION 5: MASTER CHROME AI KNOWLEDGE SHORTCUTS */}
      {/* ----------------------------------------------------------------------------- */}
      {isWidgetVisible('aiAssistant') && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 flex flex-col lg:flex-row items-center justify-between gap-6" id="dashboard-ai-advisor">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-600"></span>
              </span>
              <h2 className="text-base font-bold text-slate-800">مستشار العمل والامتثال الذكي (المرتبط بـ قوى والتأمينات)</h2>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-2xl font-sans">
              توجيه متقدم ذكي لتحليل كروكي المنشأة، مواءمة نسب السعودة لحماية الكيان في نطاقات، وصياغة اللائحة التنظيمية الموحدة وعقود التوظيف المطابقة لوزارة الموارد البشرية.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              {quickQuestions.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => openAskQuestion(q.text)}
                  className="p-2.5 bg-slate-50 hover:bg-teal-50 border border-slate-100 hover:border-teal-200 rounded-xl transition text-right text-xs text-slate-700 flex items-center gap-1.5 font-bold cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>{q.text}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-teal-50/50 border border-teal-100 p-4 rounded-xl flex items-center gap-3 shrink-0 max-w-xs">
            <div className="text-2xl">⚡</div>
            <div>
              <h4 className="text-xs font-bold text-teal-950">التحديث الدوري لنطاقات</h4>
              <p className="text-[10px] text-slate-500 leading-normal mt-0.5 font-sans">
                تطبق عقود التوطين يوم الخميس من كل أسبوع تلقائياً في بوابة قوى ومكتب العمل لضمان استقرار تراخيص الاستقدام.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
