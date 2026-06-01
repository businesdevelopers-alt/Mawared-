import React, { useState } from 'react';
import { 
  Briefcase, 
  Search, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  TrendingUp, 
  FileLock2, 
  Clock,
  Coins,
  ChevronDown,
  ChevronUp,
  Sliders,
  CheckCircle,
  Circle,
  GitBranch,
  ListTodo,
  CheckSquare,
  Square,
  Sparkles,
  Zap,
  Activity,
  Award,
  Calendar,
  Layers,
  CheckSquare2,
  AlertTriangle
} from 'lucide-react';
import { Project, ProjectTask, UserRole, AppLanguage } from '../types';

interface ProjectModuleProps {
  role: UserRole;
  language: AppLanguage;
}

// Fixed standard stages for the project workflow
const WORKFLOW_STAGES = [
  { id: 'initiation', label_ar: 'الاعتماد الأول', label_en: 'Initiation', desc_ar: 'اعتماد الميزانية وصياغة الميثاق', desc_en: 'Charter drafting & baseline clearance' },
  { id: 'planning', label_ar: 'التخطيط', label_en: 'Planning', desc_ar: 'رسم الخطط الزمنية وجدولة حزم العمل', desc_en: 'Resource allocation & task mapping' },
  { id: 'execution', label_ar: 'التشغيل الفني', label_en: 'Execution', desc_ar: 'الإنتاج والبرمجة والتفعيل الميداني', desc_en: 'Active build operations and configuration' },
  { id: 'compliance', label_ar: 'المطابقة والامتثال', label_en: 'Compliance', desc_ar: 'مطابقة لوائح جودة وسلامة العمل الفني', desc_en: 'Regulatory audit & quality assurance' },
  { id: 'handover', label_ar: 'التسليم والإغلاق', label_en: 'Handover', desc_ar: 'التقفيل والمخالصة ونقل المعرفة للعميل', desc_en: 'Deliverables sign-off & system handover' }
] as const;

export default function ProjectModule({ role, language }: ProjectModuleProps) {
  const isAr = language === 'ar';
  const [searchTerm, setSearchTerm] = useState('');
  
  // Track expanded projects for seeing tasks checklist & workflows
  const [expandedProjects, setExpandedProjects] = useState<Record<string, boolean>>({
    'proj-1': true, // Expanded by default to facilitate discovery
    'proj-2': true
  });

  // State for adding a new task inline
  const [newTaskAr, setNewTaskAr] = useState<Record<string, string>>({});
  const [newTaskEn, setNewTaskEn] = useState<Record<string, string>>({});

  // Core Projects with initial workflow stages and checklist tasks
  const [projects, setProjects] = useState<Project[]>(() => {
    const cached = localStorage.getItem('mawared_projects');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'proj-1',
        name_ar: 'التحول الرقمي وصيانة شبكة جبل عمر',
        name_en: 'Jabal Omar Network Digital Transformation',
        status: 'active',
        progress: 50,
        budget: 450000,
        spent: 310000,
        manager_ar: 'م. فهد بن المطيري',
        manager_en: 'Eng. Fahad Al-Mutairi',
        dueDate: '2026-08-30',
        currentStage: 'execution',
        tasks: [
          { id: 't-1-1', title_ar: 'مسح البنية الأساسية للشبكة والمنافذ السلكية', title_en: 'Physical Site Survey & Ethernet Outlets Audit', completed: true },
          { id: 't-1-2', title_ar: 'تركيب موجهات الألياف الضوئية المعتمدة للامتثال', title_en: 'Deploy Certified Fiber Optic Routing Core Nodes', completed: true },
          { id: 't-1-3', title_ar: 'ربط واجهة إدارة الأصول وبث النطاقات', title_en: 'Dashboard Binding & Local Cloud Integration', completed: false },
          { id: 't-1-4', title_ar: 'إجراء فحص جودة الاتصال وتدريب كادر الصيانة', title_en: 'QoS Testing & Technical SLA Support Briefing', completed: false }
        ]
      },
      {
        id: 'proj-2',
        name_ar: 'تأهيل البنية التحتية لهيئة تطوير الرياض',
        name_en: 'Riyadh Development Authority Infra Upgrade',
        status: 'active',
        progress: 25,
        budget: 1200000,
        spent: 240000,
        manager_ar: 'أحمد سعيد المنصور',
        manager_en: 'Ahmad Al-Mansour',
        dueDate: '2027-01-15',
        currentStage: 'planning',
        tasks: [
          { id: 't-2-1', title_ar: 'صياغة وثيقة المتطلبات الفنية والتشريعية', title_en: 'Draft Technical Requirements Document', completed: true },
          { id: 't-2-2', title_ar: 'مراجعة الميزانيات واعتماد تسامح خوادم التطبيقات', title_en: 'Approve Budget Allotments & Server Latency Thresholds', completed: false },
          { id: 't-2-3', title_ar: 'طرح كراسات المواصفات وتأهيل المجهزين المحليين', title_en: 'Issue RFPs and Tender Supplier Accreditations', completed: false },
          { id: 't-2-4', title_ar: 'تركيب خوادم النسخ الاحتياطية وتأمين المزامنة', title_en: 'Install Backup Cluster & Active Sync Nodes', completed: false }
        ]
      },
      {
        id: 'proj-3',
        name_ar: 'تكامل البوابة الوطنية الموحدة - بلدية جدة',
        name_en: 'National Unified Portal Integration - Jeddah Municipality',
        status: 'completed',
        progress: 100,
        budget: 180000,
        spent: 175000,
        manager_ar: 'سارة صالح الحربي',
        manager_en: 'Sarah Al-Harbi',
        dueDate: '2026-04-10',
        currentStage: 'handover',
        tasks: [
          { id: 't-3-1', title_ar: 'تفعيل المزامنة المتبادلة مع النظم الموحدة', title_en: 'Activate Bilateral Sync with Central Hub API', completed: true },
          { id: 't-3-2', title_ar: 'فحص سرعة استجابة استعلامات الهوية الوطنية', title_en: 'Validate National Identity Query Payload Speed', completed: true },
          { id: 't-3-3', title_ar: 'الحصول على وثيقة مطابقة المتطلبات السيبرانية', title_en: 'Secure Official Cybersecurity Compliance Sign-Off', completed: true }
        ]
      },
      {
        id: 'proj-4',
        name_ar: 'أبحاث الفحص الأمني للحلول السحابية',
        name_en: 'Cloud Solution Cybersecurity Security Audit Prep',
        status: 'planning',
        progress: 0,
        budget: 95000,
        spent: 5000,
        manager_ar: 'بدر العتيبي',
        manager_en: 'Badr Al-Otaibi',
        dueDate: '2026-11-20',
        currentStage: 'initiation',
        tasks: [
          { id: 't-4-1', title_ar: 'تأصيل وتشكيل لجنة فحص المخاطر البرمجية', title_en: 'Establish Cybersecurity Risk Assessment Workgroup', completed: false },
          { id: 't-4-2', title_ar: 'تحديد منافذ جدار الحماية وأنشطة التشفير والمفاتيح', title_en: 'Map Open Server Ports & Cryptographic Key Operations', completed: false }
        ]
      }
    ];
  });

  // Project Adding Inputs State
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [managerAr, setManagerAr] = useState('');
  const [managerEn, setManagerEn] = useState('');
  const [budget, setBudget] = useState<number>(150000);
  const [dueDate, setDueDate] = useState('2026-12-31');
  const [projStatus, setProjStatus] = useState<'planning'|'active'|'completed'>('planning');
  const [initialStage, setInitialStage] = useState<'initiation' | 'planning' | 'execution' | 'compliance' | 'handover'>('initiation');

  const saveToLocal = (newProj: Project[]) => {
    setProjects(newProj);
    localStorage.setItem('mawared_projects', JSON.stringify(newProj));
  };

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'observer') {
      alert(isAr ? 'عذراً، وضع المراقب يمنع إضافة مشاريع!' : 'Sorry, observer role is restricted from creating new projects!');
      return;
    }
    if (!nameAr || !nameEn || !managerAr) {
      alert(isAr ? 'الرجاء إدخال اسم المشروع والمسؤول المسؤول بالمنشأة' : 'Please provide project name and manager details');
      return;
    }

    const newProj: Project = {
      id: 'proj-' + Date.now(),
      name_ar: nameAr,
      name_en: nameEn,
      status: projStatus,
      progress: projStatus === 'completed' ? 100 : projStatus === 'active' ? 20 : 0,
      budget: Number(budget),
      spent: 0,
      manager_ar: managerAr,
      manager_en: managerEn || 'Local Manager',
      dueDate: dueDate,
      currentStage: initialStage,
      tasks: [
        { id: `t-new-${Date.now()}-1`, title_ar: 'خطوة الانطلاقة وصياغة وثائق العمل', title_en: 'Project initiation and drafting core documents', completed: false },
        { id: `t-new-${Date.now()}-2`, title_ar: 'التحقق والمقارنة المرجعية لمخرجات المشروع', title_en: 'Verify benchmarks and final deliverables', completed: false }
      ]
    };

    const updated = [newProj, ...projects];
    saveToLocal(updated);

    // Reset Form
    setNameAr('');
    setNameEn('');
    setManagerAr('');
    setManagerEn('');
    setBudget(150000);
  };

  const handleDeleteProject = (id: string) => {
    if (role !== 'admin') {
      alert(isAr ? 'صلاحية حذف المشاريع مقتصرة على المدير العام لربطها بالحسابات السنوية!' : 'Only administrators have rights to delete project records.');
      return;
    }
    if (confirm(isAr ? 'هل أنت متأكد من شطب هذا المشروع بالكامل؟ سيتم مسح المهام التابعة أيضاً.' : 'Are you sure you want to delete this project? Dynamic task records will be scrubbed.')) {
      const filtered = projects.filter(p => p.id !== id);
      saveToLocal(filtered);
    }
  };

  // Switch project workflow stage dynamically
  const handleUpdateStage = (projectId: string, stage: 'initiation' | 'planning' | 'execution' | 'compliance' | 'handover') => {
    if (role === 'observer') return;
    
    let status: 'planning' | 'active' | 'completed' = 'active';
    let progressRatio = 50;
    
    if (stage === 'initiation') { status = 'planning'; progressRatio = 15; }
    else if (stage === 'planning') { status = 'planning'; progressRatio = 35; }
    else if (stage === 'execution') { status = 'active'; progressRatio = 65; }
    else if (stage === 'compliance') { status = 'active'; progressRatio = 85; }
    else if (stage === 'handover') { status = 'completed'; progressRatio = 100; }

    const updated = projects.map(p => {
      if (p.id === projectId) {
        // If has tasks, preserve progress calculated via tasks. Otherwise update matching stage baseline
        const tasks = p.tasks || [];
        const finalProgress = tasks.length 
          ? Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100)
          : progressRatio;

        return { 
          ...p, 
          currentStage: stage,
          status,
          progress: finalProgress
        };
      }
      return p;
    });
    saveToLocal(updated);
  };

  // Task lists interaction functions
  const handleAddTask = (projectId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'observer') return;
    
    const taskTextAr = newTaskAr[projectId] || '';
    const taskTextEn = newTaskEn[projectId] || '';

    if (!taskTextAr && !taskTextEn) return;

    const newTask: ProjectTask = {
      id: 't-' + Date.now() + Math.floor(Math.random() * 1000),
      title_ar: taskTextAr || taskTextEn,
      title_en: taskTextEn || taskTextAr,
      completed: false
    };

    const updated = projects.map(p => {
      if (p.id === projectId) {
        const tasks = p.tasks ? [...p.tasks, newTask] : [newTask];
        const completedCount = tasks.filter(t => t.completed).length;
        const progress = Math.round((completedCount / tasks.length) * 100);
        return { 
          ...p, 
          tasks, 
          progress,
          status: progress === 100 ? 'completed' : progress > 0 ? 'active' : p.status
        };
      }
      return p;
    });

    saveToLocal(updated);

    // Clear inline form inputs for this project
    setNewTaskAr(prev => ({ ...prev, [projectId]: '' }));
    setNewTaskEn(prev => ({ ...prev, [projectId]: '' }));
  };

  const handleToggleTask = (projectId: string, taskId: string) => {
    if (role === 'observer') return;

    const updated = projects.map(p => {
      if (p.id === projectId && p.tasks) {
        const updatedTasks = p.tasks.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t);
        const completedCount = updatedTasks.filter(t => t.completed).length;
        const progress = Math.round((completedCount / updatedTasks.length) * 100);
        
        let status = p.status;
        if (progress === 100) status = 'completed';
        else if (progress > 0) status = 'active';

        return { 
          ...p, 
          tasks: updatedTasks, 
          progress,
          status
        };
      }
      return p;
    });
    saveToLocal(updated);
  };

  const handleDeleteTask = (projectId: string, taskId: string) => {
    if (role === 'observer') return;

    const updated = projects.map(p => {
      if (p.id === projectId && p.tasks) {
        const filteredTasks = p.tasks.filter(t => t.id !== taskId);
        const completedCount = filteredTasks.filter(t => t.completed).length;
        const progress = filteredTasks.length ? Math.round((completedCount / filteredTasks.length) * 100) : 0;
        return { 
          ...p, 
          tasks: filteredTasks, 
          progress,
          status: progress === 100 ? 'completed' : p.status
        };
      }
      return p;
    });
    saveToLocal(updated);
  };

  const toggleExpand = (projectId: string) => {
    setExpandedProjects(prev => ({
      ...prev,
      [projectId]: !prev[projectId]
    }));
  };

  const filteredProjects = projects.filter(p => {
    const text = isAr ? p.name_ar : p.name_en;
    const mgr = isAr ? p.manager_ar : p.manager_en;
    return text.toLowerCase().includes(searchTerm.toLowerCase()) || 
           mgr.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Calculate Metrics
  const activeCount = projects.filter(p => p.status === 'active').length;
  const planningCount = projects.filter(p => p.status === 'planning').length;
  const completedCount = projects.filter(p => p.status === 'completed').length;
  
  const totalTasksCount = projects.reduce((acc, p) => acc + (p.tasks?.length || 0), 0);
  const completedTasksCount = projects.reduce((acc, p) => acc + (p.tasks?.filter(t => t.completed).length || 0), 0);

  return (
    <div className="space-y-6" dir={isAr ? 'rtl' : 'ltr'}>
      
      {/* 🌟 PAGE HEADER */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/85 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="text-right">
          <h2 className="text-base md:text-lg font-black text-slate-900 flex items-center gap-2 justify-end md:justify-start">
            <Briefcase className="w-5 h-5 text-teal-600 shrink-0" />
            <span>{isAr ? 'إدارة سير المشاريع الرقمية وقوائم المهام' : 'Enterprise Projects & Task Checklist Hub'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isAr 
              ? 'تتبع المسار التدريجي والمراحل التنفيذية (سير المشروع)، مع صياغة ومتابعة قائمة المهام التفصيلية وإسنادها لضمان جودة الأداء والسرعة.' 
              : 'Control granular roadmap workflows (stages sequence) and customize complete to-do checklist tasks mapped to live contracts.'}
          </p>
        </div>
      </div>

      {/* 📊 INTERACTIVE STATS PANEL */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Projects Count */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'المشاريع قيد العمل' : 'Active Projects'}
            </span>
            <span className="text-lg font-black text-slate-800 font-mono mt-1 block">
              {activeCount} {isAr ? 'مشروع حاد' : 'Underway'}
            </span>
          </div>
          <div className="p-2.5 bg-teal-50 text-teal-600 rounded-lg">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        {/* Planning Projects Count */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'مشاريع قيد التأسيس' : 'Planning Stage'}
            </span>
            <span className="text-lg font-black text-slate-850 font-mono mt-1 block font-sans">
              {planningCount} {isAr ? 'في الانتظار' : 'Queued'}
            </span>
          </div>
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg">
            <Sliders className="w-5 h-5" />
          </div>
        </div>

        {/* Completed Projects Count */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'تم تسليمها للعميل' : 'Completed Charters'}
            </span>
            <span className="text-lg font-black text-emerald-700 font-mono mt-1 block">
              {completedCount} {isAr ? 'اتفاقية منتهية' : 'Delivered'}
            </span>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Total Checklist Tasks Metrics */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'معدل إنجاز قائمة المهام' : 'Checklists Success'}
            </span>
            <span className="text-sm font-black text-slate-800 font-mono mt-1 block">
              {completedTasksCount} / {totalTasksCount} ({totalTasksCount ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0}%)
            </span>
          </div>
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <ListTodo className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 💼 GRID VIEW: CREATION DESK & LIVE PROJECT MANAGEMENT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COMPONENT: CREATION DESK */}
        <div className="lg:col-span-4 self-start">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
            
            {/* Observer overlay blocker */}
            {role === 'observer' && (
              <div className="absolute inset-0 bg-slate-100/95 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 z-10 text-right">
                <FileLock2 className="w-10 h-10 text-slate-400 mb-2" />
                <h4 className="text-xs font-bold text-slate-800">
                  {isAr ? 'صلاحية مراقب مفعلة (للقرأة فقط)' : 'Auditor View Mode'}
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 max-w-[200px] leading-relaxed">
                  {isAr ? 'لا يوجد لديك تفويض لتشغيل أو تأسيس مشاريع أو مهام بالمنشأة.' : 'Observers are restricted from creating projects.'}
                </p>
              </div>
            )}

            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2 text-right flex items-center justify-between">
              <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
              <span>{isAr ? 'تأصيل مشروع وبناء سير جديد' : 'Originate Project Roadmap'}</span>
            </h3>

            <form onSubmit={handleCreateProject} className="space-y-4 text-xs text-right">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {isAr ? 'اسم المشروع (بالعربية)' : 'Project Title (Arabic)'}
                </label>
                <input 
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder="مثال: ترقية بوابات الدفع لمنصة قوى"
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right font-medium"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {isAr ? 'اسم المشروع (بالإنجليزية)' : 'Project Title (English)'}
                </label>
                <input 
                  type="text"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Qiwa Payment Portal Integration"
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-left font-sans"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-right">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {isAr ? 'المسؤول (عربي)' : 'Lead Person (AR)'}
                  </label>
                  <input 
                    type="text"
                    value={managerAr}
                    onChange={(e) => setManagerAr(e.target.value)}
                    placeholder="م. أحمد الرويلي"
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {isAr ? 'المسؤول (EN)' : 'Lead Person (EN)'}
                  </label>
                  <input 
                    type="text"
                    value={managerEn}
                    onChange={(e) => setManagerEn(e.target.value)}
                    placeholder="Eng. Ahmad Ruwaili"
                    className="w-full text-xs text-slate-705 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-left"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-right">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {isAr ? 'الميزانية (ر.س)' : 'Budget (SAR)'}
                  </label>
                  <input 
                    type="number"
                    min="100"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {isAr ? 'تاريخ التسليم' : 'Due Target Date'}
                  </label>
                  <input 
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-center font-mono"
                  />
                </div>
              </div>

              {/* SELECT INTIAL STAGE FOR PROGRESSION */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {isAr ? 'المرحلة التدشينية البدئية:' : 'Initial Roadmap Step:'}
                </label>
                <select
                  value={initialStage}
                  onChange={(e) => {
                    const st = e.target.value as any;
                    setInitialStage(st);
                    if (st === 'initiation' || st === 'planning') setProjStatus('planning');
                    else if (st === 'handover') setProjStatus('completed');
                    else setProjStatus('active');
                  }}
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none"
                >
                  <option value="initiation">{isAr ? '📦 الاعتماد والتأصيل (تخطيط)' : 'Charter & Initiation'}</option>
                  <option value="planning">{isAr ? '🗺️ وضع الخطط والخرائط (تخطيط)' : 'Detailed Planning'}</option>
                  <option value="execution">{isAr ? '⚙️ التطوير والعمل الميداني (نشط)' : 'Dev & Execution'}</option>
                  <option value="compliance">{isAr ? '🛡️ مطابقة شروط الامتثال (نشط)' : 'Auditing & Compliance'}</option>
                  <option value="handover">{isAr ? '🏁 التسليم والإغلاق (منتهي)' : 'Handover & closed'}</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>{isAr ? 'تأسيس المشروع وتعميم المهام' : 'Launch Master Project'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT COMPONENT: LIVE ACTIVE WORKFLOW & COMPREHENSIVE TASKS ACCORDION */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* SEARCH BAR ELEMENT */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'ابحث باسم المشروع، مدير التعاقد المسؤول، المهام المنسوبة...' : 'Search active workflows by lead or metadata...'}
              className="w-full text-xs text-slate-700 outline-none placeholder-slate-400 bg-transparent"
              style={{ textAlign: isAr ? 'right' : 'left' }}
            />
          </div>

          {/* MASTER ACCORDION LIST */}
          <div className="space-y-4">
            {filteredProjects.length === 0 ? (
              <div className="bg-slate-50 p-12 text-center rounded-2xl border border-slate-205 text-slate-400 font-bold text-xs">
                {isAr ? 'لم يتم العثور على نتائج تطابق مدخلات البحث الحالية' : 'No projects matched current search parameters.'}
              </div>
            ) : (
              filteredProjects.map((p) => {
                const isOverBudget = p.spent > p.budget;
                const percentBudget = Math.min(100, Math.round((p.spent / (p.budget || 1)) * 100));
                
                // Get list of tasks of current project
                const projectTasks = p.tasks || [];
                const totalTasks = projectTasks.length;
                const completedTasks = projectTasks.filter(t => t.completed).length;
                
                // Calculate current stage status matching index
                const currentStageIdx = WORKFLOW_STAGES.findIndex(s => s.id === (p.currentStage || 'initiation'));
                const isExpanded = expandedProjects[p.id];

                return (
                  <div 
                    key={p.id} 
                    className="bg-white rounded-2xl border border-slate-200 shadow-3xs overflow-hidden transition-all duration-300 hover:shadow-xs"
                  >
                    
                    {/* ACCORDION TRIGGER HEADER ROW */}
                    <div 
                      onClick={() => toggleExpand(p.id)}
                      className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4 cursor-pointer select-none bg-slate-50/50 hover:bg-slate-50 transition-colors border-b border-slate-100"
                    >
                      <div className="flex items-start gap-3 text-right">
                        <div className="p-2 bg-teal-50 text-teal-700 rounded-xl mt-0.5">
                          <Briefcase className="w-5 h-5 shrink-0" />
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-2 flex-wrap justify-end md:justify-start">
                            <span className={`w-2 h-2 rounded-full ${p.status === 'completed' ? 'bg-emerald-500' : p.status === 'active' ? 'bg-teal-500 animate-pulse' : 'bg-slate-400'}`} />
                            <h4 className="text-sm font-extrabold text-slate-800">
                              {isAr ? p.name_ar : p.name_en}
                            </h4>
                          </div>

                          <div className="text-[10px]/tight text-slate-405 mt-1.5 flex flex-wrap items-center gap-2 justify-end md:justify-start">
                            <span className="flex items-center gap-0.5 text-slate-500">
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{isAr ? `تاريخ التسليم: ${p.dueDate}` : `Due: ${p.dueDate}`}</span>
                            </span>
                            <span className="text-slate-300">•</span>
                            <span>{isAr ? `مشرف العقد: ${p.manager_ar}` : `Lead: ${p.manager_en}`}</span>
                            
                            {totalTasks > 0 && (
                              <>
                                <span className="text-slate-300">•</span>
                                <span className="px-1.5 py-0.5 bg-blue-50 text-blue-800 rounded text-[9px] font-bold">
                                  🧩 {completedTasks} / {totalTasks} {isAr ? 'مهمة مفرغة' : 'Tasks'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right Action buttons and chevron trigger indicator */}
                      <div className="flex items-center justify-between md:justify-end gap-3 self-end md:self-auto border-t md:border-t-0 pt-2 md:pt-0">
                        
                        {/* Status Label badge */}
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          p.status === 'completed' 
                            ? 'bg-emerald-100/70 text-emerald-800' 
                            : p.status === 'active' 
                            ? 'bg-teal-50 text-teal-800' 
                            : 'bg-slate-100 text-slate-650'
                        }`}>
                          {p.status === 'completed' ? (isAr ? 'تم التسليم' : 'Completed') : p.status === 'active' ? (isAr ? 'قيد العمل والإنتاج' : 'Active') : (isAr ? 'تخطيط وتأصيل' : 'Planning')}
                        </span>

                        <div className="flex items-center gap-1">
                          {/* Trash Project */}
                          {role === 'admin' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteProject(p.id);
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition shrink-0"
                              title={isAr ? 'حذف السجل نهائياً' : 'Erase record'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4 text-slate-400" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-400" />
                          )}
                        </div>

                      </div>
                    </div>

                    {/* COLLAPSED BODY SECTION */}
                    {isExpanded && (
                      <div className="p-5 space-y-6 transition-all duration-300">
                        
                        {/* 📈 COMPACT PROGRESS & BALANCE METERS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          
                          {/* Progress slider / dynamic tasks bar */}
                          <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-150">
                            <div className="flex justify-between items-center text-xs text-slate-600 mb-2 font-bold">
                              <span>{isAr ? 'تطور ونسبة إشغال المشروع:' : 'Roadmap Progress:'}</span>
                              <span className="font-mono text-teal-700 bg-teal-50 px-1.5 py-0.5 rounded text-[11px]">
                                {p.progress}%
                              </span>
                            </div>

                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden flex">
                              <div 
                                className="bg-teal-600 h-full rounded-full transition-all duration-500"
                                style={{ width: `${p.progress}%` }}
                              />
                            </div>

                            <p className="text-[10px] text-slate-400 mt-2 font-medium">
                              {totalTasks > 0 
                                ? (isAr ? '💡 يتم احتساب النسبة آلياً حسب حصيلة مهام القائمة بالأسفل.' : '💡 Progress synced directly with tasks checkpoint progress.')
                                : (isAr ? '💡 لا توجد مهام إنجاز مضافة حالياً. نسب الإنجاز تخضع لمسار تدفق المراحل.' : '💡 No granular tasks added. Stage rules define default progress values.')}
                            </p>
                          </div>

                          {/* Budget Utilization Metre */}
                          <div className="bg-slate-50/50 p-3.5 rounded-xl border border-slate-150">
                            <div className="flex justify-between items-center text-xs text-slate-600 mb-2 font-bold">
                              <span className="flex items-center gap-1">
                                <Coins className="w-3.5 h-3.5 text-slate-400" />
                                <span>{isAr ? 'الصرف والموازنة المالية:' : 'Budget Audit Balance:'}</span>
                              </span>
                              <span className={`font-mono text-[11px] font-bold ${isOverBudget ? 'text-rose-600' : 'text-slate-650'}`}>
                                {percentBudget}%
                              </span>
                            </div>

                            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                              <div 
                                className={`h-full rounded-full transition-all duration-500 ${isOverBudget ? 'bg-red-500' : 'bg-amber-500'}`}
                                style={{ width: `${percentBudget}%` }}
                              />
                            </div>

                            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-2 font-medium">
                              <span>{isAr ? `المنفق: ${p.spent.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س` : `Spent: ${p.spent.toLocaleString()} SAR`}</span>
                              <span>{isAr ? `الميزانية: ${p.budget.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س` : `Budget: ${p.budget.toLocaleString()} SAR`}</span>
                            </div>
                          </div>

                        </div>

                        {/* 🗺️ WORKFLOW STEPPER TIMELINE (سير المشروع) */}
                        <div className="border border-slate-200/60 rounded-xl p-4 bg-slate-50/30">
                          <h5 className="text-xs font-black text-slate-800 mb-3 flex items-center gap-1.5 justify-end md:justify-start">
                            <GitBranch className="w-4 h-4 text-emerald-600" />
                            <span>{isAr ? 'المسار التدريجي ومراحل المشروع الفعالة (سير المشروع)' : 'Roadmap Progression & Workflow Stages Tracker'}</span>
                          </h5>
                          
                          {/* Responsive stage indicators grid */}
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 relative z-10 select-none">
                            {WORKFLOW_STAGES.map((stg, index) => {
                              const isCurrent = p.currentStage === stg.id;
                              const isPassed = index <= currentStageIdx;
                              
                              return (
                                <button
                                  key={stg.id}
                                  type="button"
                                  disabled={role === 'observer'}
                                  onClick={() => handleUpdateStage(p.id, stg.id)}
                                  className={`p-2.5 rounded-xl border text-right transition-all flex flex-col justify-between ${
                                    isCurrent 
                                      ? 'border-teal-500 bg-teal-55/40 ring-1 ring-teal-500/30' 
                                      : isPassed 
                                      ? 'border-emerald-200 bg-emerald-50/10 hover:border-emerald-300' 
                                      : 'border-slate-200 hover:border-slate-350 bg-white'
                                  }`}
                                  title={isAr ? `تحديث المشروع إلى مرحلة: ${stg.label_ar}` : `Assign project to: ${stg.label_en}`}
                                >
                                  <div className="flex items-center justify-between w-full">
                                    <span className="text-[10px] text-slate-400 font-mono font-bold">0{index + 1}</span>
                                    {isCurrent ? (
                                      <span className="w-2.5 h-2.5 rounded-full bg-teal-600 animate-ping" />
                                    ) : isPassed ? (
                                      <CheckSquare2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                    ) : (
                                      <span className="w-2 h-2 rounded-full bg-slate-200 shrink-0" />
                                    )}
                                  </div>

                                  <div className="mt-2 text-right">
                                    <span className={`block text-[11px] font-extrabold ${isCurrent ? 'text-teal-900' : 'text-slate-800'}`}>
                                      {isAr ? stg.label_ar : stg.label_en}
                                    </span>
                                    <span className="block text-[9px] text-slate-500 mt-0.5 line-clamp-1">
                                      {isAr ? stg.desc_ar : stg.desc_en}
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                        </div>

                        {/* 📋 DYNAMIC TASK CHECKLIST (قوائم المهام المصاحبة) */}
                        <div className="border border-slate-200/70 rounded-xl p-4 bg-white space-y-4">
                          <h5 className="text-xs font-black text-slate-800 mb-1 flex items-center gap-1.5 justify-end md:justify-start">
                            <ListTodo className="w-4 h-4 text-blue-500" />
                            <span>{isAr ? 'قائمة المهام وحصيلة التزام الكادر بالتحقق' : 'Dynamic Tasks & Execution Checklist'}</span>
                          </h5>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            {isAr 
                              ? 'يمكنك وضع وإلغاء إشارة الفحص عن المهام؛ وبمجرد تحديث حالة المهمة يتعدل معدل إنجاز المشروع التلقائي.' 
                              : 'Toggle checkbox elements below to confirm milestone completions. Adding or removing items alters project percentages.'}
                          </p>

                          {/* Action line checkboxes list */}
                          {projectTasks.length === 0 ? (
                            <div className="text-center py-6 bg-slate-50 rounded-lg text-slate-400 flex flex-col items-center justify-center">
                              <AlertTriangle className="w-8 h-8 text-slate-300 mb-1" />
                              <span className="text-[11px] font-bold">{isAr ? 'لا توجد مهام مدرجة في حصر هذا المشروع حالياً. أضف مهمة أدناه!' : 'Checklist empty. Add checklist steps below!'}</span>
                            </div>
                          ) : (
                            <div className="space-y-2 border-b border-slate-100 pb-4">
                              {projectTasks.map((t) => (
                                <div 
                                  key={t.id} 
                                  className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                                    t.completed 
                                      ? 'border-emerald-100 bg-emerald-50/10' 
                                      : 'border-slate-150 bg-slate-50/30'
                                  }`}
                                >
                                  {/* Custom Styled Checklist Checkbox & Title */}
                                  <button
                                    type="button"
                                    disabled={role === 'observer'}
                                    onClick={() => handleToggleTask(p.id, t.id)}
                                    className="flex items-center gap-3 text-right flex-1"
                                  >
                                    {t.completed ? (
                                      <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                                    ) : (
                                      <Square className="w-4 h-4 text-slate-400 hover:text-teal-600 shrink-0" />
                                    )}
                                    
                                    <div className="text-right">
                                      <span className={`text-xs font-bold block ${t.completed ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                                        {isAr ? t.title_ar : t.title_en}
                                      </span>
                                      <span className="block text-[10px] text-slate-400 mt-0.5 font-sans">
                                        {isAr ? t.title_en : t.title_ar}
                                      </span>
                                    </div>
                                  </button>

                                  {/* Delete checkpoint task */}
                                  {role !== 'observer' && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteTask(p.id, t.id)}
                                      className="p-1 text-slate-300 hover:text-rose-500 rounded hover:bg-rose-50 transition"
                                      title={isAr ? 'حذف المهمة' : 'Erase Task'}
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                </div>
                              ))}
                            </div>
                          )}

                          {/* INLINE ADD TASK ACTION WINDOW */}
                          {role !== 'observer' && (
                            <form onSubmit={(e) => handleAddTask(p.id, e)} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                              <span className="text-[10px] font-bold text-slate-500 block mb-2">{isAr ? 'إلحاق مهمة إنجاز مستحدثة بالدليل:' : 'Append customized checklist milestone:'}</span>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-2">
                                <input 
                                  type="text"
                                  value={newTaskAr[p.id] || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setNewTaskAr(prev => ({ ...prev, [p.id]: val }));
                                  }}
                                  placeholder={isAr ? 'المسمى بالعربية.. (مثال: صياغة التقرير الكلي)' : 'Milestone title in Arabic...'}
                                  className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-right font-medium"
                                  required
                                />
                                <input 
                                  type="text"
                                  value={newTaskEn[p.id] || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setNewTaskEn(prev => ({ ...prev, [p.id]: val }));
                                  }}
                                  placeholder={isAr ? 'المسمى بالإنجليزية.. (Draft summary report)' : 'Milestone title in English...'}
                                  className="w-full text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-left font-sans font-medium"
                                  required
                                />
                              </div>

                              <div className="flex justify-end">
                                <button
                                  type="submit"
                                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-[10px] rounded-lg transition flex items-center gap-1 shadow-xs"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                  <span>{isAr ? 'أضف لقائمة المهام' : 'Append to checklist'}</span>
                                </button>
                              </div>
                            </form>
                          )}

                        </div>

                      </div>
                    )}

                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
