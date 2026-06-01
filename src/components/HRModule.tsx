import React, { useState, useEffect } from 'react';
import { 
  Users, 
  GitFork, 
  UserCheck, 
  FileText, 
  Brain, 
  Award, 
  DollarSign, 
  Calendar, 
  UserPlus, 
  ArrowUpRight, 
  Search, 
  Plus, 
  Trash2, 
  Briefcase, 
  TrendingUp, 
  CheckCircle, 
  Download, 
  Share2, 
  Sliders, 
  X, 
  ChevronRight, 
  Sparkles, 
  UploadCloud, 
  Check, 
  CheckCircle2,
  RefreshCw,
  FileCheck,
  Building,
  Target
} from 'lucide-react';
import { Employee, UserRole, AppLanguage } from '../types';

interface HRModuleProps {
  role: UserRole;
  language: AppLanguage;
  employees: Employee[];
  setEmployees: React.Dispatch<React.SetStateAction<Employee[]>>;
}

interface Candidate {
  id: string;
  name: string;
  role: string;
  department: string;
  nationality: string;
  education: string;
  expectedSalary: number;
  stage: 'applied' | 'interview' | 'offer' | 'onboarded';
  experienceYears: number;
}

interface Resume {
  id: string;
  candidateName: string;
  role: string;
  fileName: string;
  uploadDate: string;
  skills: string[];
  education: string;
  experienceYears: number;
  parsedSummary_ar?: string;
  parsedSummary_en?: string;
  compatibilityScore?: number;
  status: 'pending' | 'parsed';
}

export default function HRModule({ role, language, employees, setEmployees }: HRModuleProps) {
  const isAr = language === 'ar';
  
  // Internal Sub-tabs of HR
  // 'directory' | 'orgchart' | 'recruitment' | 'resumes' | 'jd-generator' | 'task-generator'
  const [hrSubTab, setHrSubTab] = useState<'directory' | 'orgchart' | 'recruitment' | 'resumes' | 'generators' | 'letters'>('directory');
  
  // UI States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmpForService, setSelectedEmpForService] = useState<Employee | null>(null);
  const [activeServiceTab, setActiveServiceTab] = useState<'vacation' | 'promotion' | 'thanks' | 'commission' | 'payroll'>('vacation');
  
  // Toast Alerts
  const [hrToast, setHrToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const triggerToast = (msg: string, type: 'success' | 'info' | 'warning' = 'success') => {
    setHrToast({ message: msg, type });
    setTimeout(() => setHrToast(null), 4000);
  };

  // 1. Employee Management Extends
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpId, setNewEmpId] = useState('');
  const [newEmpRole, setNewEmpRole] = useState('');
  const [newEmpDept, setNewEmpDept] = useState('التطوير البرمجي');
  const [newEmpSalary, setNewEmpSalary] = useState(6000);
  const [newEmpNationality, setNewEmpNationality] = useState<'saudi' | 'expat'>('saudi');
  const [newEmpGosi, setNewEmpGosi] = useState(true);

  // New Employee Submission
  const handleAddNewEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName || !newEmpRole || !newEmpId) {
      triggerToast(isAr ? 'الرجاء تعبئة كافة الحقول العمالية الأساسية للموظف!' : 'Please fill all basic employee details!', 'warning');
      return;
    }

    const emp: Employee = {
      id: 'emp-' + Date.now(),
      name: newEmpName,
      role: newEmpRole,
      department: newEmpDept,
      salary: Number(newEmpSalary),
      joinDate: new Date().toISOString().split('T')[0],
      nationality: newEmpNationality,
      idNumber: newEmpId,
      gosiRegistered: newEmpGosi,
      insuranceExpiry: '2027-05-20'
    };

    setEmployees(prev => [emp, ...prev]);
    localStorage.setItem('mawared_employees', JSON.stringify([emp, ...employees]));

    triggerToast(isAr ? `🚀 تم توظيف ${newEmpName} بنجاح وتحديث نطاقات!` : `🚀 Successfully hired ${newEmpName}!`);
    // Reset Form
    setNewEmpName('');
    setNewEmpId('');
    setNewEmpRole('');
    setNewEmpSalary(6000);
  };

  // Delete Employee
  const handleRemoveEmployee = (id: string, name: string) => {
    if (window.confirm(isAr ? `هل أنت متأكد من استبعاد الموظف (${name}) من سجلات التأمينات والتوطين؟` : `Are you sure you want to offboard (${name})?`)) {
      const updated = employees.filter(e => e.id !== id);
      setEmployees(updated);
      localStorage.setItem('mawared_employees', JSON.stringify(updated));
      triggerToast(isAr ? 'تم استبعاد الموظف وتفريغ السجل العمالي.' : 'Employee removed successfully.', 'info');
      if (selectedEmpForService?.id === id) {
        setSelectedEmpForService(null);
      }
    }
  };

  // -----------------------------------------------------------------------------
  // STATES for Candidates & Recruitment pipeline
  // -----------------------------------------------------------------------------
  const [candidates, setCandidates] = useState<Candidate[]>(() => {
    const cached = localStorage.getItem('mawared_candidates');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'cand-1', name: 'خالد بن ناصر السبيعي', role: 'مطور برمجيات سحابية', department: 'التطوير البرمجي', nationality: 'سعودي', education: 'بكالوريوس هندسة حاسب', expectedSalary: 11500, stage: 'offer', experienceYears: 4 },
      { id: 'cand-2', name: 'ريم عمر الشمري', role: 'مصممة واجهات وتجربة مستخدم', department: 'التسويق الرقمي', nationality: 'سعودية', education: 'ماجستير تصميم تفاعلي', expectedSalary: 9500, stage: 'interview', experienceYears: 3 },
      { id: 'cand-3', name: 'عبدالسلام محمد اليماني', role: 'مدير عمليات مكتب مبيعات', department: 'العمليات التشغيلية', nationality: 'يمني', education: 'بكالوريوس إدارة أعمال', expectedSalary: 7200, stage: 'applied', experienceYears: 5 },
      { id: 'cand-4', name: 'منال فهد بن معمر', role: 'خبير قانوني ومستشار تجاري', department: 'الشؤون القانونية', nationality: 'سعودية', education: 'ماجستير قانون عام', expectedSalary: 13000, stage: 'interview', experienceYears: 6 },
      { id: 'cand-5', name: 'أوليفير ديفيد بيكر', role: 'مهندس أمن سيبراني', department: 'التطوير البرمجي', nationality: 'بريطاني', education: 'بكالوريوس علوم حاسب', expectedSalary: 18000, stage: 'onboarded', experienceYears: 8 }
    ];
  });

  useEffect(() => {
    localStorage.setItem('mawared_candidates', JSON.stringify(candidates));
  }, [candidates]);

  const [newCandName, setNewCandName] = useState('');
  const [newCandRole, setNewCandRole] = useState('');
  const [newCandDept, setNewCandDept] = useState('التطوير البرمجي');
  const [newCandNationality, setNewCandNationality] = useState('سعودي');
  const [newCandEducation, setNewCandEducation] = useState('بكالوريوس');
  const [newCandSalary, setNewCandSalary] = useState(8000);
  const [newCandExperience, setNewCandExperience] = useState(3);

  const handleCreateCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCandName || !newCandRole) {
      triggerToast(isAr ? 'يرجى إدخال اسم التقديم والوظيفة المطلوبة للمرشح' : 'Please provide candidate name and target role', 'warning');
      return;
    }
    const cand: Candidate = {
      id: 'cand-' + Date.now(),
      name: newCandName,
      role: newCandRole,
      department: newCandDept,
      nationality: newCandNationality,
      education: newCandEducation,
      expectedSalary: Number(newCandSalary),
      stage: 'applied',
      experienceYears: Number(newCandExperience)
    };
    setCandidates(prev => [cand, ...prev]);
    triggerToast(isAr ? '🎉 تم تسجيل المرشح الجديد في بوابة الاستقطاب بنجاح!' : '🎉 Registered new candidate successfully!');
    setNewCandName('');
    setNewCandRole('');
  };

  const handleChangeCandidateStage = (candId: string, nextStage: 'applied' | 'interview' | 'offer' | 'onboarded') => {
    setCandidates(prev => prev.map(c => {
      if (c.id === candId) {
        if (nextStage === 'onboarded') {
          // Add automatically to corporate employees list
          const convertedEmp: Employee = {
            id: 'emp-' + Date.now(),
            name: c.name,
            role: c.role,
            department: c.department,
            salary: c.expectedSalary,
            joinDate: new Date().toISOString().split('T')[0],
            nationality: c.nationality.includes('سعودي') ? 'saudi' : 'expat',
            idNumber: '10' + Math.floor(10000000 + Math.random() * 90000000),
            gosiRegistered: true,
            insuranceExpiry: '2027-06-01'
          };
          setEmployees(empPrev => [convertedEmp, ...empPrev]);
          triggerToast(isAr ? `📝 تم ترقية الملف وتوقيع العقد! ${c.name} أصبح موظفاً في عائلة المنشأة.` : `📝 ${c.name} has been onboarded and recruited officially!`);
        }
        return { ...c, stage: nextStage };
      }
      return c;
    }));
  };

  const handleRemoveCandidate = (candId: string) => {
    setCandidates(prev => prev.filter(c => c.id !== candId));
    triggerToast(isAr ? 'تم استبعاد ملف المرشح.' : 'Candidate profile deleted.');
  };

  // -----------------------------------------------------------------------------
  // STATES for Resumes / CV File Box
  // -----------------------------------------------------------------------------
  const [resumes, setResumes] = useState<Resume[]>(() => {
    const cached = localStorage.getItem('mawared_resumes');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'cv-1', candidateName: 'أنس عبدالله الفيفي', role: 'محلل مالي ومحاسب تكاليف', fileName: 'Anas_AlFifi_Financial_CV.pdf', uploadDate: '2026-05-30', skills: ['تحليل التقارير المالية', 'Excel', 'نظام المقابل المالي للأجانب', 'حساب الأرباح والخسائر'], education: 'بكالوريوس محاسبة - جامعة الملك سعود', experienceYears: 5, status: 'pending' },
      { id: 'cv-2', candidateName: 'نجود فواز السديري', role: 'أخصائية موارد بشرية ومديرة منصة قوى', fileName: 'Nujood_Sudairi_HR_Specialist.docx', uploadDate: '2026-05-29', skills: ['إدارة منصة قوى', 'سجل نطاقات', 'تأسيس العقود الموحدة', 'حماية الأجور'], education: 'بكالوريوس إدارة موارد بشرية - جامعة عفت', experienceYears: 4, status: 'pending' },
      { id: 'cv-3', candidateName: 'فيصل عبدالرحمن المطوع', role: 'مطور واجهات React / Next.js', fileName: 'Faisal_AlMutawa_Software_CV.pdf', uploadDate: '2026-05-28', skills: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'RESTful API'], education: 'بكالوريوس تقنية معلومات - جامعة الملك فهد', experienceYears: 3, status: 'pending' }
    ];
  });

  const [aiParsingId, setAiParsingId] = useState<string | null>(null);

  const simulateAiParsing = (resumeId: string) => {
    setAiParsingId(resumeId);
    setTimeout(() => {
      setResumes(prev => prev.map(cv => {
        if (cv.id === resumeId) {
          return {
            ...cv,
            status: 'parsed',
            compatibilityScore: cv.role.includes('محلل مالي') ? 92 : cv.role.includes('موارد بشرية') ? 96 : 89,
            parsedSummary_ar: cv.role.includes('محلل مالي') 
              ? `مترشح رائع ومحاسب تكاليف محترف يمتلك شهادة الهيئة السعودية للمحاسبين SOCPA. لديه إلمام كامل ببرامج الحوكمة المالية ونظام حماية الأجور السعودي للحد من الإقرارات الزكوية المعلقة.`
              : cv.role.includes('موارد بشرية')
              ? `كفاءة وطنية واثقة من إجراءات نظام العمل والبلدي وقوى ومنصة مدد. ممتاز جداً في إدارة السير الذاتية وصياغة اللوائح التنظيمية الداخلية لامتثال المنشأة والرد المباشر على مخاطر السعودة للشركات.`
              : `مهندس برمجيات واعد متمرس في بناء الواجهات السحابية التفاعلية مع أنظمة تخطيط الموارد ERP. متمكن من التقنيات والمواصفات التي نستخدمها في نظام النواة وموارد المالي.`,
            parsedSummary_en: cv.role.includes('محلل مالي')
              ? `Outstanding cost accountant and SOCPA certified practitioner. Fluent in WPS systems and Saudi corporate financials.`
              : cv.role.includes('موارد بشرية')
              ? `Highly competent HR administrator with complete command over MHRSD Qiwa, Mudad platforms and Saudization regulatory policies.`
              : `Skilled Frontend engineer with React/Next.js experience. Solid understanding of corporate software structure.`
          };
        }
        return cv;
      }));
      setAiParsingId(null);
      triggerToast(isAr ? '🤖 تم فحص وفرز السيرة الذاتية عبر المساعد الذكي بنجاح!' : '🤖 CV parsed & graded with AI score card successfully!');
    }, 1500);
  };

  const handleUploadCV = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const newCv: Resume = {
        id: 'cv-' + Date.now(),
        candidateName: file.name.split('.')[0].replace('_', ' '),
        role: isAr ? 'مُتَقَدِّم مبرمج/إداري جديد' : 'New Applied Applicant',
        fileName: file.name,
        uploadDate: new Date().toISOString().split('T')[0],
        skills: ['SQL', 'Office 365', 'تخطيط الموارد'],
        education: isAr ? 'شهادة أكاديمية مرفوعة' : 'Uploaded academic degree',
        experienceYears: Math.floor(Math.random() * 6) + 2,
        status: 'pending'
      };
      setResumes([newCv, ...resumes]);
      triggerToast(isAr ? `📎 تم رفع الملف ${file.name} وحفظه في خزانة السير` : `📎 Uploaded CV ${file.name} successfully!`);
    }
  };

  // -----------------------------------------------------------------------------
  // EMPLOYEES SERVICES ACTIONS STATE
  // -----------------------------------------------------------------------------
  // A. Vacations State
  const [leaves, setLeaves] = useState<{ id: string; empId: string; empName: string; type: string; start: string; end: string; days: number; status: 'approved' | 'pending' }[]>([
    { id: 'lv-1', empId: 'emp-5', empName: 'محمد فوزي الصعيدي', type: 'إجازة سنوية اعتيادية', start: '2026-06-15', end: '2026-07-15', days: 30, status: 'approved' },
    { id: 'lv-2', empId: 'emp-3', empName: 'بدر بن خالد العتيبي', type: 'إجازة اضطرارية', start: '2026-06-01', end: '2026-06-05', days: 4, status: 'approved' }
  ]);

  const [newLeaveType, setNewLeaveType] = useState('إجازة سنوية اعتيادية');
  const [newLeaveStart, setNewLeaveStart] = useState('2026-06-05');
  const [newLeaveEnd, setNewLeaveEnd] = useState('2026-06-15');

  const handleApplyLeave = () => {
    if (!selectedEmpForService) return;
    const startObj = new Date(newLeaveStart);
    const endObj = new Date(newLeaveEnd);
    const diffTime = Math.abs(endObj.getTime() - startObj.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    if (diffDays <= 0 || isNaN(diffDays)) {
      triggerToast(isAr ? 'يرجى تحديد تواريخ إجازة صحيحة!' : 'Please supply valid dates', 'warning');
      return;
    }

    const leaveObj = {
      id: 'lv-' + Date.now(),
      empId: selectedEmpForService.id,
      empName: selectedEmpForService.name,
      type: newLeaveType,
      start: newLeaveStart,
      end: newLeaveEnd,
      days: diffDays,
      status: 'approved' as const
    };

    setLeaves([leaveObj, ...leaves]);
    triggerToast(isAr ? `🌴 تم تسجيل الموافقة على ${newLeaveType} للموظف (${selectedEmpForService.name}) لمدة ${diffDays} يوم` : `🌴 Vacation registered for ${selectedEmpForService.name}`);
  };

  // B. Promotions
  const [promoNewTitle, setPromoNewTitle] = useState('');
  const [promoNewSalary, setPromoNewSalary] = useState(0);

  const handleApplyPromotion = () => {
    if (!selectedEmpForService || !promoNewTitle || promoNewSalary <= 0) {
      triggerToast(isAr ? 'يرجى إدخال المسمى الوظيفي والراتب الجديد للموظف' : 'Please input raw role title and valid salary', 'warning');
      return;
    }

    setEmployees(prev => prev.map(e => {
      if (e.id === selectedEmpForService.id) {
        return {
          ...e,
          role: promoNewTitle,
          salary: Number(promoNewSalary)
        };
      }
      return e;
    }));

    triggerToast(isAr 
      ? `📈 مبارك للقيادي! تم ترقية (${selectedEmpForService.name}) رسمياً لـ "${promoNewTitle}" براتب أساسي ${promoNewSalary} ر.س` 
      : `With pride, promoted ${selectedEmpForService.name} to ${promoNewTitle} successfully!`
    );
    setSelectedEmpForService(prev => prev ? { ...prev, role: promoNewTitle, salary: Number(promoNewSalary) } : null);
  };

  // C. Commissions
  const [commAmount, setCommAmount] = useState(1500);
  const [commReason, setCommReason] = useState('تحقيق مستهدف مبيعات الربع الأول ومطابقة التقرير الرقمي');
  const [recordedCommissions, setRecordedCommissions] = useState<{ id: string; empId: string; empName: string; amount: number; reason: string; date: string }[]>([]);

  const handleAddCommission = () => {
    if (!selectedEmpForService || commAmount <= 0) return;
    const item = {
      id: 'comm-' + Date.now(),
      empId: selectedEmpForService.id,
      empName: selectedEmpForService.name,
      amount: Number(commAmount),
      reason: commReason,
      date: new Date().toISOString().split('T')[0]
    };
    setRecordedCommissions([item, ...recordedCommissions]);
    triggerToast(isAr ? `💰 تم منح عمولة بقيمة ${commAmount} ر.س لـ ${selectedEmpForService.name} للمسير القادم.` : `💰 Commission of SAR ${commAmount} credited.`);
  };

  // D. Appreciation Letter Settings
  const [thanksReason, setThanksReason] = useState('الجهود الاستثنائية والالتزام بنجاح الربط الإلكتروني لوزارة الموارد البشرية');
  const [thanksSigner, setThanksSigner] = useState('سليمان الناصر (الرئيس التنفيذي)');

  // -----------------------------------------------------------------------------
  // AI GENERATORS HUB STATES (Job Description & Task Generator)
  // -----------------------------------------------------------------------------
  // A. Job Description Generator
  const [jdTitle, setJdTitle] = useState('أخصائي أنظمة حماية سحابية');
  const [jdDept, setJdDept] = useState('التطوير البرمجي');
  const [jdExperience, setJdExperience] = useState('٣ - ٥ سنوات خبرة');
  const [jdRequiredSkills, setJdRequiredSkills] = useState('تأمين الشبكات الصاعدة، هندسة الحوسبة السحابية، الربط مع نفاذ');
  const [generatedJD, setGeneratedJD] = useState<string | null>(null);
  const [isGeneratingJD, setIsGeneratingJD] = useState(false);

  const triggerGenerateJD = () => {
    setIsGeneratingJD(true);
    setGeneratedJD(null);
    setTimeout(() => {
      const jd = isAr 
        ? `🏢 **الوصف الوظيفي المعتمد لدى وزارة الموارد البشرية السعودية لمهنة: ${jdTitle}**
-----------------------------------------------------------------------------------

👨‍💼 **اسم الوظيفة**: ${jdTitle}
📁 **الإدارة التابعة**: ${jdDept}
📊 **المستوى المهني**: متوسط الخبرة (${jdExperience})
🇸🇦 **الامتثال لمرسوم التوطين**: تتطلب هذه المهنة الأولوية للكوادر الوطنية وتوافق شهادة التأمينات الاجتماعية.

🎯 **هدف وتلخيص الوظيفة**:
القيام بتطوير البنية الهيكلية وتسيير العمليات التقنية لربط أجهزة المنشأة بالأنظمة الحكومية السحابية، تأمين تفرعات البيانات السحابية وضمان استدامة سير عمل المنصات الحكومية "قوى، بلدي، مدد" ومطابقة شروط الأمن السيبراني للشركات العاملة في قطاع الخدمات بموجب نظام الاستضافة السعودي.

📝 **المهام والمسؤوليات الرئيسية**:
1. رصد المعالجة الإلكترونية وقنوات الحوسبة السحابية مع الشركاء التقنية لوزارة التجارة.
2. تسيير خيارات الأمن الوقائي والتأكد من تتبع خطط الدفاع السيبراني للمعلومات والموظفين.
3. دمج المهارات الأساسية المطلوبة: **(${jdRequiredSkills})**.
4. مراجعة تراخيص النظام والتنسيق المستمر مع رئيس قسم العمليات المباشر.
5. توجيه ودعم وتصحيح ثغرات التشفير وقرار الامتثال الحكومي السعودي.

🎓 **المؤهلات والشروط اللازمة**:
- درجة البكالوريوس في علوم الحاسب، تقنيات أمن المعلومات أو تخصص ذي صلة.
- خبرة لا تقل عن **${jdExperience}** في الحوكمة وحماية خوادم الشركات الكبرى.
- تمكن تقني من مهارات: **(${jdRequiredSkills})**.

🎁 **المزايا وبنود نظام العمل السعودي**:
- راتب شهري مجزي يحدد حسب القدرات والشهادات الإضافية.
- تأمين طبي فئة (أ) للموظف وعائلته ومكافأة أداء سنوية KPI.
- بيئة عمل مرنة ومحفزة تدعم الابتكار التقني بروح سعودية قيادية.`
        : `🏢 **Ministry of Human Resources Compliant Job Description: ${jdTitle}**
-----------------------------------------------------------------------------------

👨‍💼 **Role Title**: ${jdTitle}
📁 **Department Code**: ${jdDept}
📊 **Required Career Track**: ${jdExperience}
🇸🇦 **Saudization Priority**: Compliance aligned workspace.

🎯 **Purpose & Scope of Role**:
Spearhead and govern the engineering framework of our cloud infrastructure and corporate portal services, ensuring seamless integration with government hubs (Qiwa, Mudad) and adherence to strict NCA guidelines inside Saudi Arabia.

📝 **Core Responsibilities & Checklist**:
1. Administrate security channels and configure firewalls to protect cloud assets.
2. Integrate core required skills: **(${jdRequiredSkills})**.
3. Conduct structural diagnostics of internal information assets and prevent leaks.
4. Prepare diagnostic reviews for the CTO and senior leaders periodically.

🎓 **Requirements & Academic Background**:
- Bachelor of Computer Science, Information Security, or identical major.
- Mandatory past experience of **${jdExperience}** in corporate SaaS platforms.
- Demonstrable command over **(${jdRequiredSkills})** with industry standard certifications.`;

      setGeneratedJD(jd);
      setIsGeneratingJD(false);
      triggerToast(isAr ? '🤖 تم صياغة وتوليد بطاقة الوصف الوظيفي لوزارة العمل!' : '🤖 Generated compliant JD successfully!');
    }, 1200);
  };

  // B. Task Generator
  const [taskTitle, setTaskTitle] = useState('تحديث ومطابقة ملف الأجور لشهر مايو على منصة مدد');
  const [taskSelectedEmp, setTaskSelectedEmp] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('high');
  const [generatedTasksList, setGeneratedTasksList] = useState<string[]>([]);
  const [isGeneratingTasks, setIsGeneratingTasks] = useState(false);

  // -----------------------------------------------------------------------------
  // STATE & CONFIG FOR OFFICIAL HR LETTERS GENERATOR
  // -----------------------------------------------------------------------------
  const [letterSelectedEmpId, setLetterSelectedEmpId] = useState<string>(() => {
    return employees.length > 0 ? employees[0].id : '';
  });
  const [letterType, setLetterType] = useState<'salary' | 'experience' | 'conduct'>('salary');
  const [letterAddressedToAr, setLetterAddressedToAr] = useState<string>('إلى من يهمه الأمر');
  const [letterAddressedToEn, setLetterAddressedToEn] = useState<string>('To Whom It May Concern');
  const [letterIncludeGosi, setLetterIncludeGosi] = useState<boolean>(true);
  const [letterHousing, setLetterHousing] = useState<number>(0);
  const [letterTransport, setLetterTransport] = useState<number>(0);
  const [letterOtherAllow, setLetterOtherAllow] = useState<number>(0);
  
  // Signatory details
  const [sigNameAr, setSigNameAr] = useState<string>('أحمد بن عبدالمحسن بن سليمان');
  const [sigNameEn, setSigNameEn] = useState<string>('Ahmad A. Al-Sulaiman');
  const [sigRoleAr, setSigRoleAr] = useState<string>('الرئيس التنفيذي');
  const [sigRoleEn, setSigRoleEn] = useState<string>('Chief Executive Officer');
  const [showStamp, setShowStamp] = useState<boolean>(true);
  const [showSignature, setShowSignature] = useState<boolean>(true);

  const handleSelectLetterEmployee = (empId: string) => {
    setLetterSelectedEmpId(empId);
    if (!empId) return;
    const emp = employees.find(e => e.id === empId);
    if (emp) {
      const b = emp.salary;
      setLetterHousing(Math.round(b * 0.25));
      setLetterTransport(Math.round(Math.max(500, b * 0.1)));
      setLetterOtherAllow(0);
    }
  };

  const handlePrintLetter = () => {
    const emp = employees.find(e => e.id === letterSelectedEmpId) || employees[0];
    if (!emp) {
      triggerToast(isAr ? 'يرجى تسجيل موظف واحد على الأقل في دليل الموظفين لتوليد مستند!' : 'Please hire at least one employee in the directory to make letters!', 'warning');
      return;
    }
    
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      triggerToast(isAr ? 'يرجى السماح بالنوافذ المنبثقة لطباعة الخطاب!' : 'Please allow pop-ups to print the certificate!', 'warning');
      return;
    }
    
    const basic = emp.salary;
    const housing = letterHousing || Math.round(basic * 0.25);
    const transport = letterTransport || Math.round(Math.max(500, basic * 0.1));
    const other = letterOtherAllow || 0;
    const total = basic + housing + transport + other;
    
    const formattedJoinDate = emp.joinDate;
    const currentDate = new Date().toISOString().split('T')[0];
    
    let mainContentAr = '';
    let mainContentEn = '';
    let docTitleAr = '';
    let docTitleEn = '';
    
    if (letterType === 'salary') {
      docTitleAr = 'شهادة تعريف بالراتب الرقمية الموحدة';
      docTitleEn = 'Unified Electronic Salary Certificate';
      
      mainContentAr = `نفيدكم ونشهد بموجب هذا بأن الموظف المذكورة تفاصيله أدناه يعمل لدى شركة النواة للتقنية المتطورة وشركائها، وتحت كفالتنا والمسجل بالرقم الوظيفي المعتمد. ويتقاضى الموظف حالياً رواتب ومزايا مالية إجمالية كالتالي:\\n` +
        `• الراتب الأساسي: ${basic.toLocaleString('en-US')} ر.س\\n` +
        `• بدل السكن: ${housing.toLocaleString('en-US')} ر.س\\n` +
        `• بدل النقل: ${transport.toLocaleString('en-US')} ر.س\\n` +
        `${other > 0 ? `• بدلات أخرى: ${other.toLocaleString('en-US')} ر.س\\n` : ''}` +
        `• إجمالي الراتب الإجمالي: ${total.toLocaleString('en-US')} ر.س (فقط ${total.toLocaleString('en-US')} ريال سعودي لا غير).\\n\\n` +
        `وقد أُعطيت له هذه الشهادة بناءً على طلبه لتقديمها إلى (<b>${letterAddressedToAr}</b>) دون أدنى مسؤولية أو التزام على عاتق الشركة أو حساباتها البنكية المعتمدة.`;
        
      mainContentEn = `We hereby certify that the employee specified below is actively employed by Al-Nawah Tech Corporation and currently holds the designated role. The current cumulative breakdown of their monthly salary and allowances is as follows:\\n` +
        `• Basic Monthly Salary: SAR ${basic.toLocaleString('en-US')}\\n` +
        `• Housing Allowance: SAR ${housing.toLocaleString('en-US')}\\n` +
        `• Transportation Allowance: SAR ${transport.toLocaleString('en-US')}\\n` +
        `${other > 0 ? `• Other Allowances: SAR ${other.toLocaleString('en-US')}\\n` : ''}` +
        `• Total Package: SAR ${total.toLocaleString('en-US')} (Only ${total.toLocaleString('en-US')} Saudi Riyals).\\n\\n` +
        `This certificate was issued upon the employee's request to be submitted to (<b>${letterAddressedToEn}</b>) without any legal or financial liability on our company.`;
    } else if (letterType === 'experience') {
      docTitleAr = 'شهادة خــبـــرة عـمـلـيـة رسـمـيـة';
      docTitleEn = 'Official Certificate of Service & Experience';
      
      mainContentAr = `تشهد إدارة الموارد البشرية بشركة النواة للتقنية المتطورة بأن الموظف المذكورة تفاصيله أدناه قد عمل بالشركة في قسم (<b>${emp.department}</b>) بمسمى وظيفي رسمي (<b>${emp.role}</b>)، وذلك خلال الفترة الممتدة من تاريخ التحاقه بالعمل: <b>${formattedJoinDate}</b> م وحتّى تاريخ هذا الخطاب: <b>${currentDate}</b> م.\\n\\n` +
        `وخلال فترة عمله بالمنشأة، اتسم الموظف بالسلوك الحسن والأمانة والجد في أداء واجباته الوظيفية بكفاءة عالية، وساهم بفعالية في تسيير الأنشطة والربط الحكومي والتقني.\\n\\n` +
        `وقد أُعطيت له هذه الشهادة بناءً على طلبه لزيادة مستقبله العمالي وتقديمها إلى من يهمه الأمر (<b>${letterAddressedToAr}</b>) متمنين له دوام التوفيق والنجاح المهني.`;
        
      mainContentEn = `The Human Resources department of Al-Nawah Technology Corp. hereby certifies that the employee specified below has served our company under the department of (<b>${emp.department}</b>) as a (<b>${emp.role}</b>) starting from their employment join date: <b>${formattedJoinDate}</b> until the date of this certificate: <b>${currentDate}</b>.\\n\\n` +
        `Throughout his/her employment tenure, he/she has displayed outstanding professionalism, dedicated service, and committed integrity in executing tasks and fulfilling operational targets.\\n\\n` +
        `This letter is issued upon their request to be presented to any interested company or organization (<b>${letterAddressedToEn}</b>). We sincerely wish them success in their future career path.`;
    } else {
      docTitleAr = 'شــهادة حسن سـيـرة وسـلـوك عـمـلي';
      docTitleEn = 'Official Certificate of Conduct & Good Standing';
      
      mainContentAr = `تشهد إدارة الموارد الاستراتيجية بشركة النواة للتقنية المتطورة بأن الموظف المذكورة تفاصيله أدناه، قد عمل معنا وكان موظفاً ملتزماً ومنضبطاً بكامل آداب وقوانين العمل والبلد.\\n\\n` +
        `ولم يثبت في سجله طوال فترة خدمته أي مستحقات مالية معلقة أو أي تجاوزات تخل بالأداء السلوكي أو تسيير حوافز المنشأة، وهو ذو سمعة حسنة جداً ونشيد بخبرته وأخلاقياته العالية.\\n\\n` +
        `وقد حررت له هذه الشهادة بموجب الامتثال لإبداء الملاءمة السلوكية المهنية لتوجيهها لـ (<b>${letterAddressedToAr}</b>).`;
        
      mainContentEn = `The Strategic Personnel Administration at Al-Nawah Tech certifies that the employee mentioned below has maintained a flawless reputation, high administrative standing, and commendable moral conduct during their term of employment with our corporation.\\n\\n` +
        `No legal infractions or operational warnings are present in their file. We highly recommend their character, service ethics, and functional competence. This document is addressed to (<b>${letterAddressedToEn}</b>).`;
    }

    const stampElementHtml = showStamp ? `
      <div style="position: relative; width: 130px; height: 130px; margin: 0 auto;">
        <svg viewBox="0 0 100 100" style="width: 100%; height: 100%; opacity: 0.85;">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#0f766e" stroke-width="2" stroke-dasharray="2 1" />
          <circle cx="50" cy="50" r="41" fill="none" stroke="#0f766e" stroke-width="1.5" />
          <path id="stampRing" d="M 15,50 A 35,35 0 1,1 85,50 A 35,35 0 1,1 15,50" fill="none" stroke="none" />
          <text fill="#0f766e" font-size="6" font-weight="900" letter-spacing="0.5">
            <textPath href="#stampRing" startOffset="0%">* AL-NAWAH CO. FOR ADVANCED TECHNOLOGY *</textPath>
          </text>
          <path id="stampRingAr" d="M 19,50 A 31,31 0 1,0 81,50 A 31,31 0 1,0 19,50" fill="none" stroke="none" />
          <text fill="#0f766e" font-size="5" font-weight="900" letter-spacing="0.2">
            <textPath href="#stampRingAr" startOffset="50%">* شركة النواة للتقنية المتطورة والحلول *</textPath>
          </text>
          <circle cx="50" cy="50" r="22" fill="none" stroke="#0f766e" stroke-width="1" />
          <text x="50" y="47" font-[Inter] fill="#0f766e" font-size="5.5" text-anchor="middle" font-weight="bold">HR DEPT</text>
          <text x="50" y="55" font-[Inter] fill="#0f766e" font-size="4.5" text-anchor="middle">APPROVED</text>
          <text x="50" y="62" font-[Inter] fill="#0f766e" font-size="3.5" text-anchor="middle" font-weight="bold">ZATCA V4</text>
        </svg>
      </div>
    ` : '';

    const signatureElementHtml = showSignature ? `
      <div style="font-family: 'Reenie Beanie', cursive, 'Brush Script MT', cursive; font-size: 24px; color: #1e3a8a; transform: rotate(-5deg); margin-top: 10px; margin-bottom: 5px; text-align: center;">
        ${sigNameEn.split(' ').map(n => n[0]).join('.') || 'HR'}
        <span style="border-bottom: 1px font-serif; padding-right: 20px;"></span>
      </div>
    ` : '';

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>\${docTitleAr} - \${emp.name}</title>
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Inter:wght@400;500;600;750&display=swap" rel="stylesheet">
        <script src="https://cdn.tailwindcss.com"></script>
        <script>
          tailwind.config = {
            theme: {
              extend: {
                fontFamily: {
                  cairo: ['Cairo', 'sans-serif'],
                  sans: ['Inter', 'sans-serif'],
                }
              }
            }
          }
        </script>
        <style>
          @media print {
            body { background: white; margin: 0; padding: 0; }
            .no-print { display: none !important; }
            .print-padding { padding: 1cm !important; border: none !important; box-shadow: none !important; }
          }
          body { font-family: 'Cairo', 'Inter', sans-serif; }
        </style>
      </head>
      <body class="bg-slate-100 p-8 antialiased">
        
        <!-- Print Header Control (No print) -->
        <div class="no-print max-w-4xl mx-auto mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex justify-between items-center text-right" dir="rtl">
          <div>
            <h4 class="font-bold text-xs text-slate-800">نسخة معاينة وتصدير الخطابات الرسمية المعتمدة</h4>
            <p class="text-[10px] text-slate-400 mt-1 font-bold">يتم عزل هذا الشريط تلقائياً أثناء الطباعة أو التصدير بتنسيق PDF في المتصفح.</p>
          </div>
          <div class="flex gap-2">
            <button onclick="window.close()" class="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200 rounded-lg transition">
              إلغاء وإغلاق النافذة
            </button>
            <button onclick="window.print()" class="px-4 py-2 text-xs font-bold bg-teal-600 text-white hover:bg-teal-700 rounded-lg shadow-sm transition flex items-center gap-1.5">
              <span>🖨️ طباعة أو حفظ كـ PDF</span>
            </button>
          </div>
        </div>

        <!-- A4 Page Container -->
        <div class="print-padding max-w-4xl mx-auto bg-white border border-slate-200 shadow-xl rounded-sm p-[1.5cm] relative overflow-hidden text-right leading-relaxed text-xs">
          
          <!-- Colored Top Bar Accent -->
          <div class="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-teal-700 via-teal-600 to-teal-500"></div>

          <!-- Bilingual Corporate Letterhead Header -->
          <div class="flex justify-between items-start border-b-2 border-teal-700/20 pb-6 mb-6 text-slate-700">
            <!-- Left Info (English Letterhead) -->
            <div class="text-left font-sans text-[9px] leading-snug space-y-0.5">
              <h1 class="font-extrabold text-[13px] tracking-tight text-teal-800 mb-0.5">AL-NAWAH CORPORATION</h1>
              <p class="text-[8px] font-medium text-slate-500">For Advanced Enterprise & Digital Solutions</p>
              <p>National CR No. 1010729302</p>
              <p>Unified Saudi Tax Authority ID: 3004829310</p>
              <p>Riyadh Main Office, Kingdom of Saudi Arabia</p>
              <p>HR Admin Desk: hr@al-nawah.sa</p>
            </div>
            
            <!-- Center Seal Logo -->
            <div class="text-center shrink-0 mx-2 flex flex-col items-center">
              <div class="w-10 h-10 bg-teal-700 rounded-full flex items-center justify-center shadow-inner mb-0.5 text-white font-serif text-base font-black tracking-widest leading-none">
                N
              </div>
              <span class="text-[9px] font-extrabold text-teal-800 tracking-wider font-mono">AL-NAWAH</span>
              <span class="text-[7px] bg-teal-50 text-teal-900 border border-teal-200 font-bold px-1.5 rounded-full mt-0.5 font-sans">OFFICIAL</span>
            </div>

            <!-- Right Info (Arabic Letterhead) -->
            <div class="text-right text-[9px] leading-snug space-y-0.5" style="direction: rtl;">
              <h1 class="font-black text-[13px] text-teal-850 mb-0.5">شركة النــواة للتـقـنيـة المـتـطـورة</h1>
              <p class="text-[8px] font-bold text-slate-500">لحلول وأنظمة الكيانات والتحول الحكومي</p>
              <p>رقم السجل التجاري الوطني: ١٠١٠٧٢٩٣٠٢</p>
              <p>الرقم الضريبي الموحد للهيئة: ٣٠٠٤٨٢٩٣١٠</p>
              <p>المكتب الرئيسي، الرياض، المملكة العربية السعودية</p>
              <p>بريد قسم شؤون الموظفين: hr@al-nawah.sa</p>
            </div>
          </div>

          <!-- Document Reference, Dates & Metadata Bar -->
          <div class="grid grid-cols-3 gap-4 text-[9px] bg-slate-50 border border-slate-200/60 p-2.5 rounded-xl mb-6 font-medium text-slate-650">
            <div class="text-right">
              <span><b>التاريخ:</b> \${currentDate} م</span>
            </div>
            <div class="text-center font-mono">
              <span><b>المرجع:</b> ALN-HR-\${emp.idNumber.slice(-4)}-\${new Date().getFullYear()}</span>
            </div>
            <div class="text-left font-sans">
              <span><b>Date:</b> \${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>

          <!-- Letter Large Centered Headers -->
          <div class="text-center mb-6 space-y-1 select-none">
            <h2 class="text-sm font-black text-slate-900 tracking-wide">\${docTitleAr}</h2>
            <h3 class="text-[10px] font-bold text-teal-700 uppercase tracking-widest font-sans">\${docTitleEn}</h3>
          </div>

          <!-- Recipient block (Bilingual) -->
          <div class="flex justify-between items-center mb-6 bg-teal-50/50 px-3 py-2 rounded-lg border border-teal-600/10 text-[10px] font-bold text-slate-800">
            <div>
              <span>الجهة الموجه إليها: <b class="text-teal-900">\${letterAddressedToAr}</b></span>
            </div>
            <div class="font-sans text-left">
              <span>Addressed To: <b class="text-teal-900">\${letterAddressedToEn}</b></span>
            </div>
          </div>

          <!-- Bilingual Main Body Text -->
          <div class="space-y-4 text-[10.5px] text-slate-800 mb-6" style="text-align: justify;">
            <!-- Arabic Paragraph -->
            <div class="space-y-1">
              <h4 class="font-black text-teal-800 text-xs text-right">تحية طيبة وبعد،،</h4>
              <p class="whitespace-pre-wrap font-medium" style="direction: rtl; text-align: justify;">\${mainContentAr}</p>
            </div>

            <!-- English Paragraph -->
            <div class="space-y-1 border-t border-dashed border-slate-200 pt-3">
              <h4 class="font-bold text-teal-800 text-xs text-left font-sans">Dear Sir / Madam,</h4>
              <p class="whitespace-pre-wrap font-sans font-medium leading-relaxed" style="direction: ltr; text-align: justify;">\${mainContentEn}</p>
            </div>
          </div>

          <!-- Employee Database Table (Bilingually structured) -->
          <div class="border border-slate-200 rounded-lg overflow-hidden mb-6">
            <div class="bg-slate-50 p-2 font-bold border-b border-slate-200 flex justify-between items-center text-slate-700 text-[9px]">
              <span>بيانات سجل الموظف المعتمد بنظام الكيان</span>
              <span class="font-sans">Registered HR Service Employee Ledger</span>
            </div>
            
            <table class="w-full text-center text-[9px] divide-y divide-slate-200">
              <tbody class="divide-y divide-slate-200 font-bold text-slate-700 bg-white bg-opacity-100">
                <tr>
                  <td class="p-2 bg-slate-50/50 text-right font-black w-1/3">اسم الموظف الثلاثي:</td>
                  <td class="p-2 font-extrabold text-[#0f172a] text-center w-1/3">\${emp.name}</td>
                  <td class="p-2 bg-slate-50/50 text-left font-sans w-1/3">Full Legal Name:</td>
                </tr>
                <tr>
                  <td class="p-2 bg-slate-50/50 text-right">رقم الهوية الوطنية/الإقامة:</td>
                  <td class="p-2 font-mono text-[#0f172a] text-center">\${emp.idNumber}</td>
                  <td class="p-2 bg-slate-50/50 text-left font-sans">National ID / Iqama No:</td>
                </tr>
                <tr>
                  <td class="p-2 bg-slate-50/50 text-right">المسمى الوظيفي:</td>
                  <td class="p-2 text-[#0f172a] text-center">\${emp.role}</td>
                  <td class="p-2 bg-slate-50/50 text-left font-sans">Designated Official Role:</td>
                </tr>
                <tr>
                  <td class="p-2 bg-slate-50/50 text-right">قسم العمليات والتوظيف:</td>
                  <td class="p-2 text-[#0f172a] text-center">\${emp.department}</td>
                  <td class="p-2 bg-slate-50/50 text-left font-sans">Assigned Corporate Dept:</td>
                </tr>
                <tr>
                  <td class="p-2 bg-slate-50/50 text-right">تاريخ الالتحاق بالمؤسسة:</td>
                  <td class="p-2 font-mono text-[#0f172a] text-center">\${formattedJoinDate} م</td>
                  <td class="p-2 bg-slate-50/50 text-left font-sans">Employment Start Date:</td>
                </tr>
                \${letterIncludeGosi ? \`
                <tr>
                  <td class="p-2 bg-slate-50/50 text-right">حالة التأمينات الاجتماعية:</td>
                  <td class="p-2 text-[#0f172a] text-center">\${emp.gosiRegistered ? '🇸🇦 مسجّل بنظام المؤسسة العامة للتأمينات الاجتماعية' : 'غير مسجّل'}</td>
                  <td class="p-2 bg-slate-50/50 text-left font-sans">GOSI Compliance Registry:</td>
                </tr>
                \` : ''}
              </tbody>
            </table>
          </div>

          <!-- Bottom Footer Disclaimer -->
          <p class="text-[8px] text-slate-400 text-center mb-6 italic border-b border-slate-100 pb-2 leading-snug">
            * تم توليد واعتماد هذا المستند رقمياً بموجب نظام التعاملات الإلكترونية ونظام العمل المعتمد بالمملكة العربية السعودية، ولا يتطلب توقيعاً ملموساً للمطابقة. <br/>
            * This document is generated and governed electronically under the Saudi E-Transactions Regulation. No physical signature is required to assert validity.
          </p>

          <!-- Core Footer Signatures & Official Stamp Grid -->
          <div class="grid grid-cols-3 gap-4 items-end mt-4 pt-4 border-t border-slate-100 text-slate-700">
            <!-- QR Verification Section -->
            <div class="flex flex-col items-start text-right">
              <span class="text-[7px] text-slate-400 block mb-1 font-bold uppercase tracking-wider">Electronic Verification QR</span>
              <div class="w-16 h-16 bg-white border border-teal-700/20 p-1 flex items-center justify-center rounded-lg shadow-inner">
                <svg viewBox="0 0 100 100" style="width: 100%; height: 100%;">
                  <rect x="5" y="5" width="25" height="25" fill="none" stroke="#115e59" stroke-width="6" />
                  <rect x="13" y="13" width="9" height="9" fill="#115e59" />
                  
                  <rect x="70" y="5" width="25" height="25" fill="none" stroke="#115e59" stroke-width="6" />
                  <rect x="78" y="13" width="9" height="9" fill="#115e59" />
                  
                  <rect x="5" y="70" width="25" height="25" fill="none" stroke="#115e59" stroke-width="6" />
                  <rect x="13" y="78" width="9" height="9" fill="#115e59" />
                  
                  <rect x="40" y="40" width="20" height="20" fill="#115e59" />
                  <rect x="40" y="5" width="10" height="15" fill="#115e59" />
                  <rect x="55" y="15" width="10" height="10" fill="#115e59" />
                  <rect x="5" y="40" width="15" height="10" fill="#115e59" />
                  <rect x="75" y="40" width="15" height="15" fill="#115e59" />
                  <rect x="40" y="75" width="15" height="10" fill="#115e59" />
                  <rect x="70" y="70" width="10" height="10" fill="#115e59" />
                  <rect x="85" y="85" width="10" height="10" fill="#115e59" />
                </svg>
              </div>
              <span class="text-[6px] text-slate-400 font-mono mt-1">SECURE UID: NFC-9283-KSA</span>
            </div>

            <!-- Authentic Official Stamp -->
            <div class="text-center">
              \${stampElementHtml}
              <span class="text-[7px] text-slate-400 font-bold block mt-1 uppercase">الختم الرسمي للمنشأة / Official Stamp</span>
            </div>

            <!-- Signatory details -->
            <div class="text-left text-[9px] leading-snug space-y-0.5" style="direction: ltr;">
              <span class="text-[7px] text-slate-400 block font-bold mb-0.5 uppercase">HR Service Admin</span>
              <h5 class="font-extrabold text-slate-900 text-left">\${sigNameEn}</h5>
              <p class="text-[8px] text-slate-500 font-medium text-left">\${sigNameAr}</p>
              <span class="text-[8px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded-full inline-block font-bold">
                \${sigRoleEn}
              </span>
              \${signatureElementHtml}
            </div>
          </div>

          <!-- Subtle bottom footer contact line -->
          <div class="border-t border-slate-100 mt-6 pt-3 flex justify-between text-[7px] text-slate-400 select-none">
            <span>Riyadh Office: Olaya Dist, King Fahd Rd. Tel: +966 11 402 9302</span>
            <span>www.al-nawah.sa</span>
            <span>Powered by Al-Nawah digital HR systems v2.4</span>
          </div>

        </div>

      </body>
      </html>
    `;
    
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const triggerGenerateTasks = () => {
    if (!taskSelectedEmp) {
      triggerToast(isAr ? 'يرجى اختيار الموظف المسؤول أولاً لتفويض المهام!' : 'Please pick an assignee first!', 'warning');
      return;
    }
    setIsGeneratingTasks(true);
    setTimeout(() => {
      const tasksGenerated = isAr ? [
        `تحميل ملف الأجور بصيغة (WPS-CSV) من قائمة الحساب البنكي المعتمد لمصرف الراجحي.`,
        `التحقق عمالياً من تطابق رواتب السعوديين (لا يقل عن 4,000 ر.س) للحفاظ على رصيد نطاقات الأخضر.`,
        `رفع الملف المعتمد على منصة مدد قبل يوم 5 لشهر يونيو لتلافي نسبة الانقياد السلبي والغرامة التشغيلية.`,
        `تحليل الاستثناءات المسجلة من المنصة للغياب أو الخصم وتقديم المستند مخرزاً للشؤون القانونية للتوثيق.`
      ] : [
        `Download WPS compliant CSV spreadsheet database directly form the company corporate banking interface.`,
        `Double-check Saudization payroll minimum limit (SAR 4,000 basic entry) for full score compliance.`,
        `Upload and certify the wage ledger file on Mudad digital compliance platform before June 5.`,
        `Document and file all salary exemptions/deductions to the Legal Affairs desk.`
      ];
      setGeneratedTasksList(tasksGenerated);
      setIsGeneratingTasks(false);
      triggerToast(isAr ? '🤖 تم تفكيك المهمة وصياغة قوائم العمل الفرعية بنجاح!' : '🤖 Job tasks broken down into actionable checklists!');
    }, 1000);
  };

  return (
    <div className="space-y-6">
      
      {/* 🌟 HR MAIN ACTION BAR & SUBTABS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs gap-4 text-right">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 justify-end">
            <Users className="w-5 h-5 text-teal-600" />
            <span>{isAr ? 'الحوكمة العمالية وهندسة الموارد البشرية (MHRSD)' : 'Unified HR & Labor Governance Suite'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isAr ? 'نظام متكامل للهيكل الإداري، والخدمات العمالية، وفرز السير، والتوظيف الذكي' : 'Manage employee records, organizational charts, recruiting pipelines and AI engines'}
          </p>
        </div>

        {/* Dynamic Navigation Tabs */}
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => { setHrSubTab('directory'); setSelectedEmpForService(null); }}
            className={`flex-1 sm:flex-none px-3 py-2 text-xs font-bold rounded-lg transition text-center flex items-center justify-center gap-1.5 ${hrSubTab === 'directory' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'دليل الموظفين والخدمات' : 'Employees & Services'}</span>
          </button>

          <button
            onClick={() => { setHrSubTab('orgchart'); }}
            className={`flex-1 sm:flex-none px-3 py-2 text-xs font-bold rounded-lg transition text-center flex items-center justify-center gap-1.5 ${hrSubTab === 'orgchart' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            <GitFork className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'الهيكل الإداري' : 'Org Chart'}</span>
          </button>

          <button
            onClick={() => { setHrSubTab('recruitment'); }}
            className={`flex-1 sm:flex-none px-3 py-2 text-xs font-bold rounded-lg transition text-center flex items-center justify-center gap-1.5 ${hrSubTab === 'recruitment' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            <UserCheck className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'المرشحون والتوظيف' : 'Candidates Pipeline'}</span>
          </button>

          <button
            onClick={() => { setHrSubTab('resumes'); }}
            className={`flex-1 sm:flex-none px-3 py-2 text-xs font-bold rounded-lg transition text-center flex items-center justify-center gap-1.5 ${hrSubTab === 'resumes' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            <FileText className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'بنك السير والفرز' : 'Resumes & Parser'}</span>
          </button>

          <button
            onClick={() => { setHrSubTab('generators'); }}
            className={`flex-1 sm:flex-none px-3 py-2 text-xs font-bold rounded-lg transition text-center flex items-center justify-center gap-1.5 ${hrSubTab === 'generators' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
          >
            <Brain className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'المُولدات الذكية' : 'AI Generators Hub'}</span>
          </button>

          <button
            onClick={() => { setHrSubTab('letters'); }}
            className={`flex-1 sm:flex-none px-3 py-2 text-xs font-bold rounded-lg transition text-center flex items-center justify-center gap-1.5 ${hrSubTab === 'letters' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'}`}
            id="hr-letters-tab-btn"
          >
            <FileCheck className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'الخطابات والشهادات المهنية' : 'Official HR Letters'}</span>
          </button>
        </div>
      </div>

      {/* 💼 DYNAMIC ACTIVE HR SUBTAB INTERFACES */}

      {/* SUBTAB 1: EMPLOYEES DIRECTORY & SERVICES */}
      {hrSubTab === 'directory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main list of Employees - takes column 8 */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between">
            <div>
              <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="text-right">
                  <h3 className="font-bold text-sm text-slate-800">{isAr ? 'دليل موظفي المنشأة الفعالين' : 'Active Employee Ledger'}</h3>
                  <p className="text-[11px] text-slate-400">{isAr ? 'أنقر على زر "إجراء الخدمة" بجانب الموظف لفتح منبه الإجازات، الترقيات، العلاوات وتحضير مسير الرواتب المالي' : 'Click "Service Actions" to apply leaves, promotions, awards or print WPS slips'}</p>
                </div>
                {/* Search Bar */}
                <div className="relative w-full sm:w-[250px]">
                  <Search className="w-4 h-4 absolute top-2.5 right-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={isAr ? 'بحث باسم الموظف أو وظيفته...' : 'Search by name or department...'}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 pl-3 pr-9 outline-none focus:border-teal-500 text-right"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100 select-none">
                    <tr>
                      <th className="p-4">{isAr ? 'اسم الموظف وسجل التعيين' : 'Employee Details'}</th>
                      <th className="p-4">{isAr ? 'الجنسية والامتثال للعمل' : 'Nationality & Status'}</th>
                      <th className="p-4">{isAr ? 'القسم والمسمى' : 'Role & Dept'}</th>
                      <th className="p-4">{isAr ? 'الراتب الأساسي' : 'Basic Salary'}</th>
                      <th className="p-4 text-center">{isAr ? 'إجراء الخدمات العمالية المتطورة' : 'Interactive Services'}</th>
                      <th className="p-4 text-center">{isAr ? 'استبعاد' : 'Offboard'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {employees.filter(e => 
                      e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                      e.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      e.department.toLowerCase().includes(searchTerm.toLowerCase())
                    ).map((emp) => {
                      const isSelected = selectedEmpForService?.id === emp.id;
                      return (
                        <tr key={emp.id} className={`transition ${isSelected ? 'bg-teal-50/40 hover:bg-teal-50/60' : 'hover:bg-slate-50/70'}`}>
                          <td className="p-4">
                            <div className="font-bold text-slate-800">{emp.name}</div>
                            <div className="text-[10px] text-slate-400 mt-1 font-mono">
                              {isAr ? 'رقم الهوية:' : 'ID/Iqama:'} {emp.idNumber} • {isAr ? 'تعيين:' : 'Hired:'} {emp.joinDate}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col gap-1 items-start">
                              {emp.nationality === 'saudi' ? (
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold text-[9px] flex items-center gap-1 select-none">
                                  🇸🇦 {isAr ? 'سعودي الجنسية' : 'Saudi'}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 font-bold text-[9px] flex items-center gap-1 select-none">
                                  🌐 {isAr ? 'مقيم وافد' : 'Expat'}
                                </span>
                              )}
                              
                              {emp.gosiRegistered ? (
                                <span className="text-[9px] text-emerald-700 font-bold flex items-center gap-0.5">
                                  <Check className="w-3 h-3" />
                                  <span>{isAr ? 'مسجل بالتأمينات' : 'GOSI Compliant'}</span>
                                </span>
                              ) : (
                                <span className="text-[9px] text-rose-600 font-bold flex items-center gap-0.5">
                                  ⚠️ {isAr ? 'غير مدرج بالتأمينات' : 'GOSI Missing'}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-slate-800">{emp.role}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">{emp.department}</div>
                          </td>
                          <td className="p-4 font-mono font-bold text-slate-800">
                            {emp.salary.toLocaleString('ar-SA')} ر.س
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => {
                                setSelectedEmpForService(emp);
                                setPromoNewTitle(emp.role);
                                setPromoNewSalary(emp.salary);
                              }}
                              className={`px-3 py-1.5 text-[10px] font-bold rounded-xl transition ${
                                isSelected 
                                  ? 'bg-teal-700 text-white shadow-xs' 
                                  : 'bg-teal-55 text-teal-750 border border-teal-222 hover:bg-teal-100'
                              }`}
                            >
                              ⚙️ {isSelected ? (isAr ? 'الخدمة مفتوحة' : 'Service Active') : (isAr ? 'تفويض خدمة' : 'Service Actions')}
                            </button>
                          </td>
                          <td className="p-4 text-center">
                            <button
                              onClick={() => handleRemoveEmployee(emp.id, emp.name)}
                              className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-lg transition"
                              title={isAr ? "استبعاد ملف الموظف" : "Offboard employee"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Hiring manual form inside the tab */}
            <div className="p-5 border-t border-slate-100 bg-slate-50/60">
              <h4 className="text-xs font-bold text-slate-800 mb-3 text-right">➕ {isAr ? 'إجراء توظيف سريع لمنتسبي العمل' : 'Fast Manual Personnel Hiring Form'}</h4>
              <form onSubmit={handleAddNewEmployee} className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[11px] font-bold text-slate-600">
                <input
                  type="text"
                  value={newEmpName}
                  onChange={(e) => setNewEmpName(e.target.value)}
                  placeholder={isAr ? 'الاسم الثلاثي أو الرباعي المعتمد' : 'Full legal name'}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-right font-medium"
                />
                
                <input
                  type="text"
                  value={newEmpId}
                  onChange={(e) => setNewEmpId(e.target.value)}
                  placeholder={isAr ? 'رقم الهوية الوطنية/الإقامة' : 'Saudi National ID / Iqama'}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 font-mono text-center font-medium"
                />

                <input
                  type="text"
                  value={newEmpRole}
                  onChange={(e) => setNewEmpRole(e.target.value)}
                  placeholder={isAr ? 'المسمى الوظيفي المعتمد بقوى' : 'Approved JD Title'}
                  className="w-full bg-white border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-right font-medium"
                />

                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-lg p-2 text-xs font-bold transition flex items-center justify-center gap-1"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>{isAr ? 'توظيف وتأكيد فوري' : 'Hire and Commit'}</span>
                </button>
              </form>
            </div>
          </div>

          {/* HR Interactive Services Widget - takes column 4 */}
          <div className="lg:col-span-4 space-y-4">
            {selectedEmpForService ? (
              <div className="bg-white rounded-2xl border border-teal-500/30 shadow-md p-5 space-y-4 relative animate-fade-in text-right">
                <button
                  onClick={() => setSelectedEmpForService(null)}
                  className="absolute top-4 left-4 p-1 hover:bg-slate-100 rounded-full transition"
                  title={isAr ? "إغلاق نافذة الخدمة" : "Close service desk"}
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>

                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[9px] bg-teal-600 text-white font-bold px-2 py-0.5 rounded font-mono select-none">
                    {isAr ? 'مكتب خدمات شؤون الموظفين' : 'HR Active ServiceDesk'}
                  </span>
                  <h3 className="font-extrabold text-sm text-slate-800 mt-2 block">{selectedEmpForService.name}</h3>
                  <p className="text-[10px] text-slate-400 mt-0.5">{selectedEmpForService.role} • {selectedEmpForService.department}</p>
                </div>

                {/* Sub services tab toggle inside widget */}
                <div className="grid grid-cols-5 p-1 bg-slate-100 rounded-lg gap-0.5 select-none text-center">
                  {[
                    { id: 'vacation', label: isAr ? 'إجازة' : 'Leave', icon: Calendar },
                    { id: 'promotion', label: isAr ? 'ترقية' : 'Promo', icon: TrendingUp },
                    { id: 'commission', label: isAr ? 'عمولة' : 'Bonus', icon: DollarSign },
                    { id: 'thanks', label: isAr ? 'شكر' : 'Award', icon: Award },
                    { id: 'payroll', label: isAr ? 'مسير' : 'Pay', icon: FileCheck }
                  ].map((srv) => (
                    <button
                      key={srv.id}
                      onClick={() => setActiveServiceTab(srv.id as any)}
                      className={`py-1 rounded text-[10px] font-bold transition flex flex-col items-center gap-0.5 ${activeServiceTab === srv.id ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                    >
                      <srv.icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="text-[9px]">{srv.label}</span>
                    </button>
                  ))}
                </div>

                {/* SERVICE CONTAINER: 1. VACATIONS */}
                {activeServiceTab === 'vacation' && (
                  <div className="space-y-3 pt-1 text-xs">
                    <h4 className="font-bold text-slate-800 text-xs">🌴 {isAr ? 'استصدار وترحيل إجازة رسمية' : 'Issue Authorized Vacation Leave'}</h4>
                    <div className="space-y-2">
                      <div>
                        <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'نوع ومسار الإجازة:' : 'Leave Type Classification:'}</label>
                        <select
                          value={newLeaveType}
                          onChange={(e) => setNewLeaveType(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500"
                        >
                          <option value="إجازة سنوية اعتيادية">{isAr ? 'إجازة سنوية اعتيادية (٣٠ يوم)' : 'Annual Regular Leave (30d)'}</option>
                          <option value="إجازة اضطرارية عاجلة">{isAr ? 'إجازة اضطرارية عاجلة' : 'Emergency Special Leave'}</option>
                          <option value="إجازة مرضية بتقرير طبي">{isAr ? 'إجازة مرضية بتقرير طبي' : 'Sick Leave (Medical Report)'}</option>
                          <option value="إجازة مرافقة أو رعاية">{isAr ? 'إجازة مرافقة عائلية مصحوبة' : 'Family Companion Leave'}</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'تاريخ المباشرة/البدء:' : 'Start Effective Date:'}</label>
                          <input
                            type="date"
                            value={newLeaveStart}
                            onChange={(e) => setNewLeaveStart(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-center font-mono"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'تاريخ العودة/الانتهاء:' : 'End Return Date:'}</label>
                          <input
                            type="date"
                            value={newLeaveEnd}
                            onChange={(e) => setNewLeaveEnd(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-center font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleApplyLeave}
                      className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition mt-2"
                    >
                      {isAr ? 'ترحيل الإجازة وحفظ الرصيد' : 'Register and Deduct Leave'}
                    </button>
                  </div>
                )}

                {/* SERVICE CONTAINER: 2. PROMOTIONS */}
                {activeServiceTab === 'promotion' && (
                  <div className="space-y-3 pt-1 text-xs">
                    <h4 className="font-bold text-slate-800 text-xs">📈 {isAr ? 'تعديل السلم والترقيات الوظيفية' : 'Adjust Job Level & Salary Scale'}</h4>
                    <div className="space-y-2">
                      <div>
                        <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'المسمى الوظيفي الجديد:' : 'New HR Desired Role Title:'}</label>
                        <input
                          type="text"
                          value={promoNewTitle}
                          onChange={(e) => setPromoNewTitle(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-right"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'الراتب الأساسي الجديد (ريال سعودي):' : 'New Approved Base Wage (SAR):'}</label>
                        <input
                          type="number"
                          value={promoNewSalary}
                          onChange={(e) => setPromoNewSalary(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-center font-mono font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleApplyPromotion}
                      className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition mt-2 animate-pulse"
                    >
                      {isAr ? 'إجراء قرار ترقية فوري' : 'Commit Level Advancement'}
                    </button>
                  </div>
                )}

                {/* SERVICE CONTAINER: 3. COMMISSIONS */}
                {activeServiceTab === 'commission' && (
                  <div className="space-y-3 pt-1 text-xs">
                    <h4 className="font-bold text-slate-800 text-xs">💰 {isAr ? 'منح عمولات ومكافآت الأداء' : 'Grant Performance Commissions & Bonus'}</h4>
                    <div className="space-y-2">
                      <div>
                        <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'مبلغ المكافأة (ر.س):' : 'Bonus/Commission Amount (SAR):'}</label>
                        <input
                          type="number"
                          value={commAmount}
                          onChange={(e) => setCommAmount(Number(e.target.value))}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-center font-mono font-bold text-slate-800"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'تأطير أو مبرر صرف العمولة:' : 'Commission Justification Memo:'}</label>
                        <textarea
                          rows={2}
                          value={commReason}
                          onChange={(e) => setCommReason(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right font-medium"
                        />
                      </div>
                    </div>

                    <button
                      onClick={handleAddCommission}
                      className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition mt-2"
                    >
                      {isAr ? 'صرف مالي وإضافته لمغلف الأجور' : 'Credit Commission on Pay Slip'}
                    </button>
                  </div>
                )}

                {/* SERVICE CONTAINER: 4. APPRECIATION NOTES */}
                {activeServiceTab === 'thanks' && (
                  <div className="space-y-3 pt-1 text-xs leading-normal">
                    <h4 className="font-bold text-slate-800 text-xs">🎖️ {isAr ? 'صياغة خطاب شكر وتقدير معتمد' : 'Draft Official Certificate of Excellence'}</h4>
                    <div className="space-y-2">
                      <div>
                        <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'سبب وموضوع التقدير والشكر:' : 'Reason & Exemplary Achievement:'}</label>
                        <input
                          type="text"
                          value={thanksReason}
                          onChange={(e) => setThanksReason(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                        />
                      </div>
                      <div>
                        <label className="block mb-1 font-bold text-[10px] text-slate-500">{isAr ? 'المفوّض بالتوقيع:' : 'Authorized Official Corporate Signer:'}</label>
                        <input
                          type="text"
                          value={thanksSigner}
                          onChange={(e) => setThanksSigner(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right placeholder-slate-400"
                        />
                      </div>
                    </div>

                    {/* Highly aesthetic printable Saudi Certificate lookalike box */}
                    <div className="border border-amber-300 bg-amber-50/40 p-4 rounded-xl space-y-2 text-center text-slate-800 mt-2">
                      <div className="text-[9px] font-bold text-amber-800 border-b border-amber-200 pb-1 flex justify-between items-center px-1">
                        <span>{thanksSigner}</span>
                        <span>🇸🇦 {isAr ? 'شهادة امتياز النواة' : 'Al-Nawah Award'}</span>
                      </div>
                      <p className="text-[10px] font-extrabold text-amber-950 px-2 leading-relaxed">
                        {isAr 
                          ? `تتقدم إدارة منشأة "النواة للأعمال" بأسمى آيات الشكر والامتنان للموظف (${selectedEmpForService.name}) نظير: "${thanksReason}" متمنين له دوام العطاء الرقمي والريادة.`
                          : `Al-Nawah proudly recognizes the outstanding efforts of (${selectedEmpForService.name}) for: "${thanksReason}".`}
                      </p>
                      <div className="flex justify-between items-center pt-2 text-[8px] text-slate-400">
                        <span className="font-mono">No: ALN-2026-HR</span>
                        <div className="flex items-center gap-0.5 text-emerald-700 font-bold">
                          <span>✓ {isAr ? 'مختوم ورقمي' : 'Digitally Certified'}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => triggerToast(isAr ? '🖨️ تم طباعة وتصدير خطاب الشكر والتقدير للموظف كـ PDF!' : '🖨️ PDF certificate generated successfully!')}
                      className="w-full py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-bold text-xs rounded-xl transition mt-2 flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>{isAr ? 'تحميل وطباعة شهادة التفوق' : 'Download Printable Certificate'}</span>
                    </button>
                  </div>
                )}

                {/* SERVICE CONTAINER: 5. PAYROLL (WPS COMPLIANCE PAYSLIP GENERATOR) */}
                {activeServiceTab === 'payroll' && (
                  <div className="space-y-3 pt-1 text-xs leading-normal">
                    <h4 className="font-bold text-slate-800 text-xs">💸 {isAr ? 'مسير الرواتب الموحد وحماية الأجور WPS' : 'WPS Payroll & Compensation Slip'}</h4>
                    
                    {/* Payslip calculation breakdowns */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 space-y-2 font-mono text-[10px]">
                      <div className="flex justify-between border-b border-slate-200 pb-1.5 font-sans font-bold">
                        <span className="text-slate-800">{isAr ? 'البند ومسرد الراتب' : 'Ledger Category'}</span>
                        <span className="text-slate-800">{isAr ? 'المقدار المالي' : 'SAR Value'}</span>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-slate-500">{isAr ? 'الراتب الأساسي المعتمد:' : 'Base Monthly Salary:'}</span>
                        <span className="font-bold text-slate-800">{selectedEmpForService.salary.toLocaleString()} ر.س</span>
                      </div>

                      {/* Housing Allowance (25% by standard saudi template if not customized) */}
                      <div className="flex justify-between">
                        <span className="text-slate-500">{isAr ? 'بدل سكن مؤمن (٢٥٪):' : 'Housing Allowance (25%):'}</span>
                        <span className="font-bold text-emerald-700">+{Math.round(selectedEmpForService.salary * 0.25).toLocaleString()} ر.س</span>
                      </div>

                      {/* Transportation (10%) */}
                      <div className="flex justify-between">
                        <span className="text-slate-500">{isAr ? 'بدل مواصلات ونقل (١٠٪):' : 'Transport Allowance (10%):'}</span>
                        <span className="font-bold text-emerald-700">+{Math.round(selectedEmpForService.salary * 0.10).toLocaleString()} ر.س</span>
                      </div>

                      {/* Commissions recorded */}
                      {recordedCommissions.filter(c => c.empId === selectedEmpForService.id).length > 0 && (
                        <div className="flex justify-between">
                          <span className="text-slate-500 font-bold">{isAr ? 'العمولات المسجلة كأداء مبيعات:' : 'KPI Sales Commission:'}</span>
                          <span className="font-bold text-emerald-700">
                            +{recordedCommissions.filter(c => c.empId === selectedEmpForService.id).reduce((sum, c) => sum + c.amount, 0).toLocaleString()} ر.س
                          </span>
                        </div>
                      )}

                      {/* GOSI Deduction (Only for Saudis, expat is just insurance or free. Standard Saudi employee pays 9.75% for GOSI) */}
                      {selectedEmpForService.nationality === 'saudi' && (
                        <div className="flex justify-between text-rose-700">
                          <span>{isAr ? 'حسم اشتراك التأمينات GOSI (٩.٧٥٪):' : 'GOSI National Deduction (9.75%):'}</span>
                          <span className="font-bold">-{Math.round((selectedEmpForService.salary + (selectedEmpForService.salary * 0.25)) * 0.0975).toLocaleString()} ر.س</span>
                        </div>
                      )}

                      {/* Net distribution */}
                      <div className="flex justify-between border-t border-slate-200 pt-1.5 font-sans font-black text-xs text-teal-800">
                        <span>{isAr ? 'صافي مستحق التحويل بالبنك:' : 'Net WPS Bank Transfer:'}</span>
                        <span>
                          {Math.round(
                            selectedEmpForService.salary + 
                            (selectedEmpForService.salary * 0.25) + 
                            (selectedEmpForService.salary * 0.10) +
                            (recordedCommissions.filter(c => c.empId === selectedEmpForService.id).reduce((sum, c) => sum + c.amount, 0)) -
                            (selectedEmpForService.nationality === 'saudi' ? ((selectedEmpForService.salary + (selectedEmpForService.salary * 0.25)) * 0.0975) : 0)
                          ).toLocaleString()} ر.س
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 p-2 bg-emerald-50 border border-emerald-150 rounded-lg text-[9px] text-emerald-800 font-bold">
                      <span className="animate-ping w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                      <span>{isAr ? 'شهادة حماية الأجور جاهزة وملف المقارنة متوافق مع نظام مدد' : 'WPS Payroll is certified with MHRSD corporate standards'}</span>
                    </div>

                    <button
                      onClick={() => triggerToast(isAr ? '💸 تم تهيئة وطباعة قسيمة الراتب الرقمية المعتمدة للموظف!' : '💸 Payslip exported successfully!')}
                      className="w-full py-2 bg-teal-800 hover:bg-teal-950 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 shadow-xs"
                    >
                      <Download className="w-4 h-4" />
                      <span>{isAr ? 'تحميل قسيمة تحويل الراتب الموطأ' : 'Download Digitized PaySlip'}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-center text-slate-400 text-xs space-y-3 flex flex-col items-center justify-center h-full select-none py-12">
                <Sliders className="w-10 h-10 text-slate-300 shrink-0 animate-bounce" />
                <h4 className="font-bold text-slate-600">{isAr ? 'لم يتم تحديد ملف موظف حالياً' : 'No Employee Selected'}</h4>
                <p className="px-5">{isAr ? 'قم بالضغط على زر "تفويض خدمة" بجانب أي موظف من القائمة للبدء في تسيير رواتبه السنوية وإجازاته وترقياته بموثوقية كاملة.' : 'Please choose an employee from directory and tap "Service Actions" to launch HR management services.'}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: ORGANIZATIONAL CHART (الهيكل الإداري) */}
      {hrSubTab === 'orgchart' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 space-y-6">
          <div className="border-b border-slate-100 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-right">
            <div>
              <h3 className="font-extrabold text-sm text-slate-800">{isAr ? 'الهيكل الهرمي والإداري التفاعلي للمنشأة' : 'Interactive Corporate Management Org Chart'}</h3>
              <p className="text-xs text-slate-400">{isAr ? 'استعراض خطوط السلطة والتسلسل الهرمي وتفويض القرارات والتوطين' : 'Visualize reporting relationships, chains of command, and staff counts'}</p>
            </div>
            <span className="text-[10px] bg-slate-100 border border-slate-200 px-2.5 py-1 rounded font-bold font-mono">CEO &rarr; Management Desk</span>
          </div>

          {/* Org Tree Visual Representation */}
          <div className="bg-slate-50 border border-slate-150 rounded-2xl p-8 overflow-x-auto min-w-full flex flex-col items-center justify-center space-y-8 select-none" dir="rtl">
            
            {/* Level 1: CEO */}
            <div className="flex flex-col items-center relative">
              <div className="bg-teal-900 text-white rounded-2xl border-2 border-emerald-400 shadow-md p-4 w-[240px] text-center shrink-0">
                <span className="text-[9px] bg-emerald-500/30 text-emerald-300 font-extrabold px-2 py-0.5 rounded font-mono block mb-1">
                  {isAr ? 'رئيس مجلس الإدارة والمدير العام' : 'Chief Executive Officer'}
                </span>
                <h4 className="font-extrabold text-xs">{isAr ? 'م. سليمان بن ناصر الناصر' : 'Eng. Soliman Al-Nasser'}</h4>
                <p className="text-[10px] text-teal-200 mt-1">{isAr ? 'المستوى الإداري الأول إلـى فئة آ' : 'Grade A CEO Office'}</p>
              </div>
              <div className="w-0.5 h-8 bg-teal-800" />
            </div>

            {/* Subconnector line */}
            <div className="w-[60%] h-0.5 bg-teal-800 relative">
              {/* Vertical drops down to level 2 - three main directories */}
              <div className="absolute left-0 w-0.5 h-8 bg-teal-800" />
              <div className="absolute left-1/2 -translate-x-1/2 w-0.5 h-8 bg-teal-800" />
              <div className="absolute right-0 w-0.5 h-8 bg-teal-800" />
            </div>

            {/* Level 2: Main Directors */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full relative pt-2">
              
              {/* Branch A: CTO */}
              <div className="flex flex-col items-center">
                <div className="bg-white text-slate-800 rounded-xl border border-teal-600 shadow-sm p-4 w-[200px] text-center hover:border-teal-500 transition">
                  <span className="text-[8px] bg-teal-50 text-teal-800 px-2 py-0.5 rounded font-bold block mb-1">
                    {isAr ? 'إدارة التقنية والمعلومات' : 'IT & Development Dept'}
                  </span>
                  <h5 className="font-extrabold text-xs">{isAr ? 'أحمد سعيد المنصور' : 'Ahmed Al-Mansour'}</h5>
                  <p className="text-[9px] text-slate-400 mt-0.5">{isAr ? 'مدير المشروع الفني والبرمجة' : 'Project Director'}</p>
                </div>
                
                <div className="w-0.5 h-6 bg-slate-300" />
                
                {/* Branch A Employees */}
                <div className="space-y-2 w-[180px]">
                  {employees.filter(e => e.department === 'التطوير البرمجي').map(emp => (
                    <div key={emp.id} className="bg-slate-100 p-2 rounded-lg border border-slate-200 text-center hover:bg-white transition text-[10px]">
                      <div className="font-bold text-slate-800">{emp.name}</div>
                      <div className="text-[8px] text-slate-500">{emp.role}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Branch B: Legal & Compliance */}
              <div className="flex flex-col items-center">
                <div className="bg-white text-slate-800 rounded-xl border border-teal-600 shadow-sm p-4 w-[200px] text-center hover:border-teal-500 transition">
                  <span className="text-[8px] bg-teal-50 text-teal-800 px-2 py-0.5 rounded font-bold block mb-1">
                    {isAr ? 'الشؤون القانونية العمالية' : 'Legal & Compliance Desk'}
                  </span>
                  <h5 className="font-extrabold text-xs">{isAr ? 'سارة صالح الحربي' : 'Sarah Al-Harbi'}</h5>
                  <p className="text-[9px] text-slate-400 mt-0.5">{isAr ? 'مستشار حوكمة رخص مدد' : 'Legal Advisor'}</p>
                </div>

                <div className="w-0.5 h-6 bg-slate-300" />

                {/* Branch B Employees */}
                <div className="space-y-2 w-[180px]">
                  {employees.filter(e => e.department === 'الشؤون القانونية').length > 0 ? (
                    employees.filter(e => e.department === 'الشؤون القانونية').map(emp => (
                      <div key={emp.id} className="bg-slate-100 p-2 rounded-lg border border-slate-200 text-center hover:bg-white transition text-[10px]">
                        <div className="font-bold text-slate-800">{emp.name}</div>
                        <div className="text-[8px] text-slate-500">{emp.role}</div>
                      </div>
                    ))
                  ) : (
                    <span className="text-[9px] text-slate-400 italic block">{isAr ? 'لا توجد كوادر فرعية' : 'No subgroups'}</span>
                  )}
                </div>
              </div>

              {/* Branch C: HR Administration */}
              <div className="flex flex-col items-center">
                <div className="bg-white text-slate-800 rounded-xl border border-teal-600 shadow-sm p-4 w-[200px] text-center hover:border-teal-500 transition">
                  <span className="text-[8px] bg-teal-50 text-teal-800 px-2 py-0.5 rounded font-bold block mb-1">
                    {isAr ? 'إدارة الموارد والاستقطاب' : 'HR & Public Relations'}
                  </span>
                  <h5 className="font-extrabold text-xs">{isAr ? 'بدر بن خالد العتيبي' : 'Badr Al-Otaibi'}</h5>
                  <p className="text-[9px] text-slate-400 mt-0.5">{isAr ? 'علاقات عامة ومعقب حكومي' : 'Government Relations'}</p>
                </div>

                <div className="w-0.5 h-6 bg-slate-300" />

                {/* Branch C Employees */}
                <div className="space-y-2 w-[180px]">
                  {employees.filter(e => e.department === 'الموارد البشرية').length > 0 ? (
                    employees.filter(e => e.department === 'الموارد البشرية').map(emp => (
                      <div key={emp.id} className="bg-slate-100 p-2 rounded-lg border border-slate-200 text-center hover:bg-white transition text-[10px]">
                        <div className="font-bold text-slate-800">{emp.name}</div>
                        <div className="text-[8px] text-slate-500">{emp.role}</div>
                      </div>
                    ))
                  ) : (
                    <span className="text-[9px] text-slate-400 italic block">{isAr ? 'لا توجد كوادر فرعية' : 'No subgroups'}</span>
                  )}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* SUBTAB 3: RECRUITMENT & PORTAL PIPELINE */}
      {hrSubTab === 'recruitment' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-right">
            <div>
              <h3 className="font-black text-sm text-slate-800">{isAr ? 'لوحة تتبع طلبات التوظيف ومراحل الاستقطاب' : 'Applicants Attraction & Hiring Pipeline'}</h3>
              <p className="text-xs text-slate-400">{isAr ? 'بوابة إدارة المرشحين المهندسين والوافدين وتوقيع عروض العمل وتثبيت التوطين بسجل الشركة' : 'Advance prospective hires through evaluation stages until official contracting'}</p>
            </div>
            
            {/* Rapid Add Candidate Form */}
            <form onSubmit={handleCreateCandidate} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-wrap gap-2 text-xs w-full md:w-auto items-center">
              <input
                type="text"
                placeholder={isAr ? 'اسم المرشح...' : 'Candidate...'}
                value={newCandName}
                onChange={(e) => setNewCandName(e.target.value)}
                className="bg-white border rounded p-1.5 outline-none w-[120px]"
              />
              <input
                type="text"
                placeholder={isAr ? 'المهنة المستهدفة...' : 'Target job...'}
                value={newCandRole}
                onChange={(e) => setNewCandRole(e.target.value)}
                className="bg-white border rounded p-1.5 outline-none w-[120px]"
              />
              <select
                value={newCandDept}
                onChange={(e) => setNewCandDept(e.target.value)}
                className="bg-white border rounded p-1.5 outline-none"
              >
                <option value="التطوير البرمجي">{isAr ? 'التطوير البرمجي' : 'IT/Dev'}</option>
                <option value="المالية">{isAr ? 'المالية' : 'Finance'}</option>
                <option value="الموارد البشرية">{isAr ? 'الموارد البشرية' : 'HR'}</option>
                <option value="العمليات التشغيلية">{isAr ? 'التشغيل' : 'Ops'}</option>
              </select>
              <button
                type="submit"
                className="bg-teal-600 hover:bg-teal-700 text-white font-bold p-1.5 rounded transition inline-flex items-center gap-1 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAr ? 'تسجيل' : 'Add'}</span>
              </button>
            </form>
          </div>

          {/* Kanban Board of Stages */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-right">
            
            {/* Stage A: Applied */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex justify-between items-center bg-slate-200/50 p-2 rounded-xl text-slate-800">
                <span className="font-extrabold text-xs">{isAr ? 'تقديم الطلبات والسير (١)' : 'Applications (1)'}</span>
                <span className="bg-teal-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                  {candidates.filter(c => c.stage === 'applied').length}
                </span>
              </div>
              
              <div className="space-y-2 max-h-[450px] overflow-y-auto">
                {candidates.filter(c => c.stage === 'applied').map(cand => (
                  <div key={cand.id} className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2 shadow-xs group font-medium text-xs text-slate-600">
                    <div className="flex justify-between items-start">
                      <button onClick={() => handleRemoveCandidate(cand.id)} className="text-slate-300 hover:text-rose-600 transition">×</button>
                      <h4 className="font-bold text-slate-800 text-right">{cand.name}</h4>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px]">{cand.role} • {cand.department}</p>
                      <p className="text-slate-400 text-[9px] mt-0.5">{isAr ? 'المؤهل:' : 'Degree:'} {cand.education} • {isAr ? 'الخبرة:' : 'Exp:'} {cand.experienceYears} {isAr ? 'سنوات' : 'yrs'}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                      <button
                        onClick={() => handleChangeCandidateStage(cand.id, 'interview')}
                        className="text-[9px] text-teal-600 font-bold hover:underline flex items-center gap-0.5 shrink-0"
                      >
                        <span>{isAr ? 'ترقية للمقابلة ←' : 'To Interview ←'}</span>
                      </button>
                      <span className="text-[10px] font-mono text-slate-850 font-bold">{cand.expectedSalary.toLocaleString()} ر.س</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage B: Interview */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex justify-between items-center bg-slate-200/50 p-2 rounded-xl text-slate-800">
                <span className="font-extrabold text-xs">{isAr ? 'المقابلات الشخصية (٢)' : 'Interviews (2)'}</span>
                <span className="bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                  {candidates.filter(c => c.stage === 'interview').length}
                </span>
              </div>

              <div className="space-y-2 max-h-[450px] overflow-y-auto">
                {candidates.filter(c => c.stage === 'interview').map(cand => (
                  <div key={cand.id} className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2 shadow-xs group font-medium text-xs text-slate-600">
                    <div className="flex justify-between items-start">
                      <button onClick={() => handleRemoveCandidate(cand.id)} className="text-slate-300 hover:text-rose-600 transition">×</button>
                      <h4 className="font-bold text-slate-800 text-right">{cand.name}</h4>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px]">{cand.role} • {cand.department}</p>
                      <p className="text-slate-400 text-[9px] mt-0.5">{isAr ? 'المؤهل:' : 'Degree:'} {cand.education} • {isAr ? 'الخبرة:' : 'Exp:'} {cand.experienceYears} {isAr ? 'سنوات' : 'yrs'}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                      <button
                        onClick={() => handleChangeCandidateStage(cand.id, 'offer')}
                        className="text-[9px] text-teal-600 font-bold hover:underline flex items-center gap-0.5 shrink-0"
                      >
                        <span>{isAr ? 'ترقية لعرض العمل ←' : 'Review Offer ←'}</span>
                      </button>
                      <span className="text-[10px] font-mono text-slate-850 font-bold">{cand.expectedSalary.toLocaleString()} ر.س</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage C: Offer */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex justify-between items-center bg-slate-200/50 p-2 rounded-xl text-slate-800">
                <span className="font-extrabold text-xs">{isAr ? 'تأطير عروض العمل (٣)' : 'Contract Offer (3)'}</span>
                <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                  {candidates.filter(c => c.stage === 'offer').length}
                </span>
              </div>

              <div className="space-y-2 max-h-[450px] overflow-y-auto">
                {candidates.filter(c => c.stage === 'offer').map(cand => (
                  <div key={cand.id} className="bg-white p-3.5 rounded-xl border border-amber-200 bg-amber-50/10 space-y-2 shadow-xs group font-medium text-xs text-slate-600">
                    <div className="flex justify-between items-start">
                      <button onClick={() => handleRemoveCandidate(cand.id)} className="text-slate-300 hover:text-rose-600 transition">×</button>
                      <h4 className="font-bold text-slate-800 text-right">{cand.name}</h4>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px]">{cand.role} • {cand.department}</p>
                      <p className="text-slate-400 text-[9px] mt-0.5">{isAr ? 'المؤهل:' : 'Degree:'} {cand.education} • {isAr ? 'الخبرة:' : 'Exp:'} {cand.experienceYears} {isAr ? 'سنوات' : 'yrs'}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex justify-between items-center">
                      <button
                        onClick={() => handleChangeCandidateStage(cand.id, 'onboarded')}
                        className="text-[9px] bg-emerald-600 text-white px-2 py-0.5 rounded font-bold hover:bg-emerald-700 transition shrink-0"
                      >
                        <span>✓ {isAr ? 'توظيف وتوثيق بقوى' : 'Approve Onboarding'}</span>
                      </button>
                      <span className="text-[10px] font-mono text-slate-850 font-bold">{cand.expectedSalary.toLocaleString()} ر.س</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stage D: Onboarded / Recruited */}
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex justify-between items-center bg-slate-200/50 p-2 rounded-xl text-slate-800 animate-pulse">
                <span className="font-extrabold text-xs">{isAr ? 'تم تعيينهم بنجاح (٤)' : 'Onboarded & Active (4)'}</span>
                <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full font-mono">
                  {candidates.filter(c => c.stage === 'onboarded').length}
                </span>
              </div>

              <div className="space-y-2 max-h-[450px] overflow-y-auto">
                {candidates.filter(c => c.stage === 'onboarded').map(cand => (
                  <div key={cand.id} className="bg-white p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/10 space-y-2 shadow-xs group font-medium text-xs text-slate-600">
                    <div className="flex justify-between items-start">
                      <h4 className="font-bold text-slate-800 text-right">{cand.name}</h4>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px]">{cand.role} • {cand.department}</p>
                      <p className="text-[9px] text-emerald-700 font-bold flex items-center gap-0.5">
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                        <span>{isAr ? 'موظف مدرج وتأميم فاعل' : 'Enrolled in Ledger'}</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SUBTAB 4: RESUMES & PARSER */}
      {hrSubTab === 'resumes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Resume Vault */}
          <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-right">
            <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-sm text-slate-800">{isAr ? 'خزانة ملفات السيرة الذاتية' : 'Curriculum Vitae Repository'}</h3>
                <p className="text-xs text-slate-400">{isAr ? 'قم برفع ملفات السيرة الذاتية للفرز الفوري والتوافق بنسب السعودة' : 'Store and scan incoming talent records'}</p>
              </div>
              <label className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-2 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5 shrink-0">
                <UploadCloud className="w-4 h-4" />
                <span>{isAr ? 'رفع ملف سيرة جديد' : 'Upload CV'}</span>
                <input
                  type="file"
                  accept=".pdf,.docx,.doc"
                  onChange={handleUploadCV}
                  className="hidden"
                />
              </label>
            </div>

            <div className="space-y-3">
              {resumes.map((cv) => (
                <div key={cv.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="space-y-1 text-right">
                    <span className="text-[9px] bg-slate-200 group-hover:bg-teal-100 text-slate-700 font-bold px-2 py-0.5 rounded font-mono select-none">
                      {cv.uploadDate}
                    </span>
                    <h4 className="font-bold text-xs text-slate-800 pt-1">{cv.candidateName}</h4>
                    <p className="text-[10px] text-slate-400">{cv.education} • {cv.experienceYears} {isAr ? 'سنوات خبرة' : 'years exp'}</p>
                    
                    {/* Skills list preview tags */}
                    <div className="flex flex-wrap gap-1 pt-1.5 justify-end">
                      {cv.skills.map(sk => (
                        <span key={sk} className="text-[8px] bg-white border border-slate-200 px-1.5 py-0.2 rounded font-mono">
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="w-full sm:w-auto flex justify-end">
                    {cv.status === 'parsed' ? (
                      <div className="text-left">
                        <span className="text-xs font-black text-emerald-700 font-mono inline-block mb-1">
                          📊 {cv.compatibilityScore}% {isAr ? 'مقبول ذكياً' : 'Matching'}
                        </span>
                      </div>
                    ) : (
                      <button
                        onClick={() => simulateAiParsing(cv.id)}
                        disabled={aiParsingId !== null}
                        className="px-3 py-1.5 bg-teal-65 text-teal-800 border border-teal-222 text-[10px] font-bold rounded-xl hover:bg-teal-100 transition flex items-center gap-1 w-full sm:w-auto justify-center"
                      >
                        {aiParsingId === cv.id ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>{isAr ? 'جاري الفرز والتحليل...' : 'Analyzing with AI...'}</span>
                          </>
                        ) : (
                          <>
                            <Brain className="w-3.5 h-3.5 text-teal-600 animate-pulse" />
                            <span>{isAr ? 'قراءة وتحليل السيرة' : 'Scrape with Gemini'}</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Parser Realtime Grading Result Card */}
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center text-right">
                <span className="text-[10px] bg-teal-500/20 text-teal-400 font-bold px-2 py-0.5 rounded font-mono">Gemini Analytics</span>
                <h3 className="font-extrabold text-sm flex items-center gap-2 justify-end">
                  <Brain className="w-4.5 h-4.5 text-teal-400" />
                  <span>{isAr ? 'لوحة تقييم وملاءمة المرشحين' : 'Talent Match & Evaluation Hub'}</span>
                </h3>
              </div>

              {resumes.filter(cv => cv.status === 'parsed').length > 0 ? (
                <div className="space-y-4 text-right animate-fade-in text-xs leading-relaxed">
                  {resumes.filter(cv => cv.status === 'parsed').map(cv => (
                    <div key={cv.id} className="bg-slate-800/40 border border-slate-800 p-4 rounded-2xl relative space-y-2">
                      <div className="flex justify-between items-center font-bold">
                        <span className="text-teal-400 font-mono text-[14px]">
                          {cv.compatibilityScore}% {isAr ? 'تطابق وظيفي' : 'Role Compatibility'}
                        </span>
                        <h4 className="text-slate-200">{cv.candidateName}</h4>
                      </div>
                      <p className="text-[10px] text-teal-300 font-medium">{cv.role}</p>

                      <p className="text-slate-400 text-[10px] leading-relaxed pt-2 border-t border-slate-800">
                        📁 {isAr ? cv.parsedSummary_ar : cv.parsedSummary_en}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 text-slate-500 space-y-4 flex flex-col items-center">
                  <FileText className="w-12 h-12 text-slate-700 animate-pulse" />
                  <p className="text-xs max-w-xs">{isAr ? 'لا توجد بيانات سيرة ذاتية مفروزة حالياً. أنقر على زر "قراءة وتحليل السيرة" باليسار لتشغيل محلل السير الذاتية الذكي ومعرفة ملائمة الكوادر.' : 'Select a CV and trigger AI analysis to see detailed evaluation profiles here.'}</p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-800 pt-4 text-[10px] text-slate-500 font-mono flex justify-between">
              <span>AL-NAWAH CO. SECURITY AUDIT ACTIVE</span>
              <span>v1.2.0 API</span>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 5: GENERATORS HUB (Job Description & Task Breakdown) */}
      {hrSubTab === 'generators' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Column 1: Configs Generator Side (JD & Tasks forms) - Takes 5 */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Widget A: JD configuration */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-right">
              <div className="border-b border-slate-100 pb-2">
                <h4 className="font-extrabold text-xs text-slate-800">✍️ {isAr ? 'مولد الأوصاف الوظيفية لوزارة الموارد البشرية' : 'MHRSD Compliant Job Description Builder'}</h4>
                <p className="text-[10px] text-slate-400">{isAr ? 'يقوم المولد بإنشاء وصف وظيفي متكامل متوافق مع نظام العمل السعودي' : 'Generate structured JD for Qiwa & legal filings'}</p>
              </div>

              <div className="space-y-3 text-[11px] font-bold text-slate-600">
                <div>
                  <label className="block mb-1">{isAr ? 'المسمى الوظيفي المستهدف:' : 'Target Official Title:'}</label>
                  <input
                    type="text"
                    value={jdTitle}
                    onChange={(e) => setJdTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block mb-1">{isAr ? 'الإدارة والرمز:' : 'Department & ID:'}</label>
                    <select
                      value={jdDept}
                      onChange={(e) => setJdDept(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                    >
                      <option value="التطوير البرمجي">{isAr ? 'التطوير البرمجي' : 'IT/SaaS'}</option>
                      <option value="المالية والتخطيط">{isAr ? 'المالية والتدقيق' : 'Finance'}</option>
                      <option value="الموارد والاستقطاب">{isAr ? 'الموارد البشرية' : 'HR Admin'}</option>
                      <option value="العمليات اللوجستية">{isAr ? 'العمليات اللوجستية' : 'Operations'}</option>
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1">{isAr ? 'الخبرة العملية المطلوبة:' : 'Experience Level:'}</label>
                    <select
                      value={jdExperience}
                      onChange={(e) => setJdExperience(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                    >
                      <option value="حديث تخرج">{isAr ? 'حديث تخرج بدون خبرة' : 'Fresh Graduate'}</option>
                      <option value="سنوات خبرة ٣ - ٥">{isAr ? 'خبرة متوسطة (٣ - ٥ سنوات)' : '3 - 5 Years'}</option>
                      <option value="سنوات خبرة ٦ - ٩">{isAr ? 'خبرة متقدمة (٦ - ٩ سنوات)' : '6 - 9 Years'}</option>
                      <option value="مدير إدارة أو أكثر">{isAr ? 'مدير إدارة وقيادي (١٠+ خبرة)' : 'Lead Exec (10+ yrs)'}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block mb-1">{isAr ? 'المهارات والكفاءات المطلوبة (مفصولة بفاصلة):' : 'Key Desired Skills (comma-separated):'}</label>
                  <input
                    type="text"
                    value={jdRequiredSkills}
                    onChange={(e) => setJdRequiredSkills(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                  />
                </div>

                <button
                  type="button"
                  onClick={triggerGenerateJD}
                  disabled={isGeneratingJD}
                  className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition text-xs"
                >
                  {isGeneratingJD ? (isAr ? 'جاري الصياغة الفنية للوصف...' : 'Formulating description...') : (isAr ? 'توليد وصياغة الوصف الوظيفي' : 'Generate JD Now')}
                </button>
              </div>
            </div>

            {/* Widget B: Tasks setup Generator */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4 text-right">
              <div className="border-b border-slate-100 pb-2">
                <h4 className="font-extrabold text-xs text-slate-800">📋 {isAr ? 'مولد مهام الموظفين وتجزئة جداول الأعمال' : 'AI Job Tasks & Milestone Breakdown'}</h4>
                <p className="text-[10px] text-slate-400">{isAr ? 'يقوم المولد بتكسير هدف عمالي لخطوات تفصيلية جاهزة للتحقق' : 'Decompose massive objectives into employee tasks'}</p>
              </div>

              <div className="space-y-3 text-[11px] font-bold text-slate-600">
                <div>
                  <label className="block mb-1">{isAr ? 'اسم المهمة أو المخرجات الرئيسية المطلوب تفكيكها:' : 'Master Objective to Breakdown:'}</label>
                  <input
                    type="text"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-right">
                  <div>
                    <label className="block mb-1 text-right">{isAr ? 'إسناد للموظف المسؤول:' : 'Assign to Agent:'}</label>
                    <select
                      value={taskSelectedEmp}
                      onChange={(e) => setTaskSelectedEmp(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                    >
                      <option value="">{isAr ? '-- اختر موظفاً من طاقمك --' : '-- Pick an Assignee --'}</option>
                      {employees.map(e => (
                        <option key={e.id} value={e.name}>{e.name} ({e.role})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block mb-1 text-right">{isAr ? 'درجة الخطورة/الأولوية:' : 'Task Urgency Priority:'}</label>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none text-right"
                    >
                      <option value="high">{isAr ? 'عاجلة وحرجة جداً' : 'Urgent & Critical'}</option>
                      <option value="medium">{isAr ? 'أولوية متوسطة اعتيادية' : 'Normal / Routine'}</option>
                      <option value="low">{isAr ? 'أولوية منخفضة / معلقة' : 'Low priority'}</option>
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={triggerGenerateTasks}
                  disabled={isGeneratingTasks}
                  className="w-full py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl transition text-xs"
                >
                  {isGeneratingTasks ? (isAr ? 'جاري تفكيك الأعمال وبناء القائمة...' : 'Decomposing tasks...') : (isAr ? 'توليد قائمة المهام الفرعية للتحقق' : 'Slice Corporate Task')}
                </button>
              </div>
            </div>

          </div>

          {/* Column 2: Visual Generaton Output Panel - Takes 7 */}
          <div className="lg:col-span-7 bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl p-6 flex flex-col justify-between h-full">
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center text-right">
                <span className="text-[10px] bg-teal-500/20 text-teal-400 font-bold px-2 py-0.5 rounded font-mono">Output Viewer</span>
                <h3 className="font-extrabold text-sm flex items-center gap-2 justify-end">
                  <Sparkles className="w-4.5 h-4.5 text-teal-400 shrink-0" />
                  <span>{isAr ? 'منصة عرض المخرجات والمسودات المعتمدة' : 'Live Document Drafting Output View'}</span>
                </h3>
              </div>

              {/* JD Viewer */}
              {generatedJD && (
                <div className="bg-slate-850/50 border border-slate-800 rounded-2xl p-5 space-y-4 text-xs leading-normal font-sans text-right animate-fade-in text-slate-350">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(generatedJD);
                        triggerToast(isAr ? '📋 تم نسخ نص الوثيقة إلى الحافظة لتوثيقه بقوى!' : '📋 Coiped JD to Clipboard!');
                      }}
                      className="px-2.5 py-1 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg transition"
                    >
                      {isAr ? 'نسخ الوصف الكامل' : 'Copy Description'}
                    </button>
                    <span className="font-extrabold text-teal-400">{isAr ? 'مستند وصف وظيفي رسمي' : 'Job Description Record'}</span>
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-[11px] text-slate-300 pr-1">{generatedJD}</pre>
                </div>
              )}

              {/* Tasks List breakdown Viewer */}
              {generatedTasksList.length > 0 && (
                <div className="bg-slate-850/50 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs leading-normal text-right animate-fade-in text-slate-350">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                    <button
                      onClick={() => {
                        triggerToast(isAr ? '🚀 تم إرسال وبث المهام على الجوال الداخلي للموظف بنجاح!' : '🚀 Broadcasted tasks to assignee!');
                      }}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition"
                    >
                      {isAr ? 'إسناد وبث فوري للموظف' : 'Broadcast checklist'}
                    </button>
                    <span className="font-extrabold text-teal-400">{isAr ? 'مراحل ومخطط المخرجات للمهمة المرفوعة' : 'Subtasks Checkbox List'}</span>
                  </div>

                  <p className="font-bold text-slate-200 text-xs mb-2">📋 {isAr ? `مسرد المهام الفرعية لإسناده لـ (${taskSelectedEmp})` : `Tasks for ${taskSelectedEmp}`}:</p>
                  
                  <div className="space-y-2 text-right">
                    {generatedTasksList.map((tsk, idx) => (
                      <div key={idx} className="flex items-center gap-2.5 bg-slate-800/40 border border-slate-800 p-2.5 rounded-xl justify-end">
                        <span className="text-slate-300 font-medium text-[11px]">{tsk}</span>
                        <span className="w-5 h-5 rounded-full border border-teal-500/30 flex items-center justify-center text-[10px] text-teal-400 font-bold shrink-0 font-mono">
                          {idx + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {!generatedJD && generatedTasksList.length === 0 && (
                <div className="text-center py-20 text-slate-500 space-y-4 flex flex-col items-center">
                  <Brain className="w-12 h-12 text-slate-800 animate-bounce" />
                  <p className="text-xs max-w-sm">{isAr ? 'حدد المواصفات في الهامش الجانبي، وسيقوم نظام موارد بصياغة الأوصاف العمالية أو تفتيت قوائم المهام وإظهار المخرجات متوافقة مع لوائح الامتثال السعودي هنا على الفور.' : 'Fill the configuration parameters in the sidebar options to generate documents here instantly.'}</p>
                </div>
              )}
            </div>

            <div className="border-t border-slate-800 pt-4 text-[10px] text-slate-550 font-mono text-center">
              <span>AL-NAWAH CORPORATE DECISION WRITER POWERED BY GEMINI 3.5</span>
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 6: OFFICIAL HR LETTERS & PRE-FORMATTED CERTIFICATES */}
      {hrSubTab === 'letters' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in text-right">
          
          {/* Sidebar / Configuration Controls - Takes 5 cols */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Letter settings card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/85 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2 justify-end">
                  <FileCheck className="w-5 h-5 text-teal-605" />
                  <span>{isAr ? 'إصدار خطابات وشهادات الموظفين الرسمية' : 'HR Letters & Certificate Center'}</span>
                </h3>
                <p className="text-[11px] text-slate-400 mt-1">
                  {isAr 
                    ? 'اختر موظفاً ونوع الشهادة وتفاصيل الصياغة لتوليد صيغة معتمدة مطابقة للوائح العمل السعودية.' 
                    : 'Select employee and certificate type to automatically generate a compliant bilingual certified draft.'}
                </p>
              </div>

              <div className="space-y-4 text-xs font-bold text-slate-650">
                {/* 1. Select Employee */}
                <div>
                  <label className="block mb-1.5 text-slate-700">{isAr ? 'الموظف المستهدف من السجل الرقمي بالمنشأة *:' : 'Select Target Employee *:'}</label>
                  <select
                    value={letterSelectedEmpId}
                    onChange={(e) => handleSelectLetterEmployee(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none text-right text-xs"
                    id="letter-emp-select"
                  >
                    <option value="">{isAr ? '-- اختر موظفاً من السجلات --' : '-- Choose Employee --'}</option>
                    {employees.map(e => (
                      <option key={e.id} value={e.id}>{e.name} ({e.role})</option>
                    ))}
                  </select>
                </div>

                {/* 2. Certificate Type Selector */}
                <div>
                  <label className="block mb-1.5 text-slate-700">{isAr ? 'نوع الخطاب أو النموذج الرسمي:' : 'Certificate Template Type:'}</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setLetterType('salary')}
                      className={`py-2.5 px-1 rounded-xl text-[10px] font-black border transition ${
                        letterType === 'salary' 
                          ? 'bg-teal-600 text-white border-teal-600' 
                          : 'bg-white text-slate-655 border-slate-205 hover:bg-slate-50'
                      }`}
                    >
                      {isAr ? '💳 تعريف بالراتب' : 'Salary Letter'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLetterType('experience')}
                      className={`py-2.5 px-1 rounded-xl text-[10px] font-black border transition ${
                        letterType === 'experience' 
                          ? 'bg-teal-600 text-white border-teal-600' 
                          : 'bg-white text-slate-655 border-slate-205 hover:bg-slate-50'
                      }`}
                    >
                      {isAr ? '🎓 شهادة خبرة' : 'Experience Cert'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setLetterType('conduct')}
                      className={`py-2.5 px-1 rounded-xl text-[10px] font-black border transition ${
                        letterType === 'conduct' 
                          ? 'bg-teal-600 text-white border-teal-600' 
                          : 'bg-white text-slate-655 border-slate-205 hover:bg-slate-50'
                      }`}
                    >
                      {isAr ? '🤝 سيرة وسلوك' : 'Standing Letter'}
                    </button>
                  </div>
                </div>

                {/* 3. Addressed to: */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
                  <div>
                    <label className="block mb-1 text-[11px] text-slate-500">{isAr ? 'الجهة الموجه إليها (عربي):' : 'Addressed To (Ar):'}</label>
                    <input
                      type="text"
                      value={letterAddressedToAr}
                      onChange={(e) => setLetterAddressedToAr(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-right"
                      placeholder="إلى من يهمه الأمر"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-[11px] text-slate-500">{isAr ? 'الجهة الموجه إليها (إنجليزي):' : 'Addressed To (En):'}</label>
                    <input
                      type="text"
                      value={letterAddressedToEn}
                      onChange={(e) => setLetterAddressedToEn(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-left font-sans"
                      placeholder="To Whom It May Concern"
                    />
                  </div>
                </div>

                {/* 4. Salary breakdown edit elements */}
                {letterType === 'salary' && (
                  <div className="p-3.5 bg-teal-50/50 border border-teal-500/10 rounded-xl space-y-3">
                    <span className="text-[10px] font-black text-teal-800 block uppercase tracking-wide">💼 تفصيل الرواتب والبدلات الإضافية:</span>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[9px] text-slate-500 mb-1">{isAr ? 'بدل سكن (ر.س):' : 'Housing Allowance:'}</label>
                        <input
                          type="number"
                          value={letterHousing}
                          onChange={(e) => setLetterHousing(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-center font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-500 mb-1">{isAr ? 'بدل نقل (ر.س):' : 'Transport Allowance:'}</label>
                        <input
                          type="number"
                          value={letterTransport}
                          onChange={(e) => setLetterTransport(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-center font-mono font-bold"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-slate-500 mb-1">{isAr ? 'بدل آخر (ر.س):' : 'Other Allowances:'}</label>
                        <input
                          type="number"
                          value={letterOtherAllow}
                          onChange={(e) => setLetterOtherAllow(Math.max(0, Number(e.target.value)))}
                          className="w-full bg-white border border-slate-200 rounded-lg p-1.5 text-center font-mono font-bold"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. GOSI status inclusion toggle */}
                <div className="flex justify-between items-center bg-slate-50 p-2.5 border border-slate-200 rounded-xl">
                  <span className="text-[11px] text-slate-700">{isAr ? 'تأكيد وإدراج حالة التسجيل بالتأمينات الاجتماعية KSA' : 'Assert GOSI Registration State'}</span>
                  <input
                    type="checkbox"
                    checked={letterIncludeGosi}
                    onChange={(e) => setLetterIncludeGosi(e.target.checked)}
                    className="w-4 h-4 text-teal-600 border-slate-300 rounded focus:ring-teal-500 cursor-pointer"
                  />
                </div>

                {/* 6. Signatory configurations */}
                <div className="border-t border-slate-100 pt-3 space-y-3">
                  <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">{isAr ? 'بيانات المفوض بالتوقيع والاعتماد بالشركة:' : 'Authorized Signatory Configuration:'}</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 text-[10px] text-slate-500">{isAr ? 'اسم الموقع (بالعربي):' : 'Signer Name (Ar):'}</label>
                      <input
                        type="text"
                        value={sigNameAr}
                        onChange={(e) => setSigNameAr(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-right"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-[10px] text-slate-500">{isAr ? 'اسم الموقع (بالإنجليزي):' : 'Signer Name (En):'}</label>
                      <input
                        type="text"
                        value={sigNameEn}
                        onChange={(e) => setSigNameEn(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-left font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block mb-1 text-[10px] text-slate-500">{isAr ? 'المسمى الوظيفي (عربي):' : 'Signer Title (Ar):'}</label>
                      <input
                        type="text"
                        value={sigRoleAr}
                        onChange={(e) => setSigRoleAr(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-right"
                      />
                    </div>
                    <div>
                      <label className="block mb-1 text-[10px] text-slate-500">{isAr ? 'المسمى الوظيفي (إنجليزي):' : 'Signer Title (En):'}</label>
                      <input
                        type="text"
                        value={sigRoleEn}
                        onChange={(e) => setSigRoleEn(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-left font-sans"
                      />
                    </div>
                  </div>

                  {/* Stamp & signature toggles */}
                  <div className="grid grid-cols-2 gap-2 text-[10px]">
                    <label className="flex items-center gap-1.5 bg-slate-50 p-2.5 border border-slate-150 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showStamp}
                        onChange={(e) => setShowStamp(e.target.checked)}
                        className="w-4 h-4 text-teal-600 rounded cursor-pointer"
                      />
                      <span>{isAr ? 'الختم الرسمي للمنشأة' : 'Official Stamp'}</span>
                    </label>

                    <label className="flex items-center gap-1.5 bg-slate-50 p-2.5 border border-slate-150 rounded-lg cursor-pointer">
                      <input
                        type="checkbox"
                        checked={showSignature}
                        onChange={(e) => setShowSignature(e.target.checked)}
                        className="w-4 h-4 text-teal-600 rounded cursor-pointer"
                      />
                      <span>{isAr ? 'التوقيع البصري' : 'Include Signature'}</span>
                    </label>
                  </div>
                </div>

                {/* Print button click calls handlePrintLetter */}
                <button
                  type="button"
                  onClick={handlePrintLetter}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>🖨️ {isAr ? 'طباعة الوثيقة الرسمية / حفظ كـ PDF' : 'Print Official Certificate / Save as PDF'}</span>
                </button>

              </div>
            </div>

          </div>

          {/* Interactive Live Document Preview Panel - Takes 7 cols */}
          <div className="lg:col-span-7 bg-slate-900 text-slate-100 rounded-3xl p-6 flex flex-col justify-between" id="hr-letter-preview">
            <div className="space-y-4">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center text-right">
                <span className="text-[9px] bg-teal-500/20 text-teal-405 font-bold px-2 py-0.5 rounded font-mono">Live Document Canvas</span>
                <h3 className="font-extrabold text-sm flex items-center gap-2 justify-end text-slate-100">
                  <Award className="w-4.5 h-4.5 text-teal-400" />
                  <span>{isAr ? 'لوحة المحاكاة الحية والخطاب الرقمي' : 'Bilingual Official Certificate Preview'}</span>
                </h3>
              </div>

              {/* Mock A4 Paper container inside App */}
              {!letterSelectedEmpId && employees.length > 0 ? (
                <div className="text-center py-24 text-slate-500 bg-slate-850/20 rounded-2xl border border-dashed border-slate-850 flex flex-col items-center justify-center">
                  <Users className="w-12 h-12 text-slate-700 mb-2 animate-pulse" />
                  <p className="text-xs">{isAr ? 'الرجاء اختيار أحد الموظفين من الهامش الجانبي للشروع بالمعاينة والتوليد' : 'Select an employee first from the configuration card to begin live preview.'}</p>
                </div>
              ) : employees.length === 0 ? (
                <div className="text-center py-24 text-slate-500 bg-slate-850/20 rounded-2xl border border-dashed border-slate-850 flex flex-col items-center justify-center">
                  <Users className="w-12 h-12 text-slate-700 mb-2 animate-pulse" />
                  <p className="text-xs">{isAr ? 'لا يوجد موظفون في سجلات الكيان حالياً. يرجى التوظيف أولاً.' : 'No registered active employees found. Hire a team member first.'}</p>
                </div>
              ) : (
                (() => {
                  const emp = employees.find(e => e.id === letterSelectedEmpId) || employees[0];
                  if (!emp) return null;
                  
                  const basic = emp.salary;
                  const housing = letterHousing || Math.round(basic * 0.25);
                  const transport = letterTransport || Math.round(Math.max(500, basic * 0.1));
                  const other = letterOtherAllow || 0;
                  const total = basic + housing + transport + other;
                  const formattedJoinDate = emp.joinDate;
                  const currentDate = new Date().toISOString().split('T')[0];

                  return (
                    <div className="bg-white text-slate-800 rounded-xl p-5 font-medium text-[9px]/relaxed space-y-3 shadow-2xl relative border border-slate-300 overflow-hidden leading-relaxed text-right select-none">
                      {/* Colored Top Banner */}
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-teal-700 to-teal-500"></div>

                      {/* Header */}
                      <div className="flex justify-between items-start border-b border-teal-700/15 pb-1.5 text-[7px] text-slate-600 leading-tight">
                        <div className="text-left font-sans">
                          <h5 className="font-extrabold text-[9px] text-teal-800 mb-0.5">AL-NAWAH CO.</h5>
                          <p>Saudi CR: 1010729302</p>
                        </div>
                        <div className="text-center font-serif text-[12px] text-teal-700 font-extrabold">N</div>
                        <div className="text-right">
                          <h5 className="font-black text-[9px] text-teal-850 mb-0.5">شركة النــواة للتقنية</h5>
                          <p>سجل رقم: ١٠١٠٧٢٩٣٠٢</p>
                        </div>
                      </div>

                      {/* Dates and Reference */}
                      <div className="flex justify-between items-center text-[7px] text-slate-400 bg-slate-50 border border-slate-100 p-1 rounded-md font-mono scale-95 origin-right">
                        <span>Date: {currentDate}</span>
                        <span>Ref: ALN-HR-{emp.idNumber.slice(-4)}-{new Date().getFullYear()}</span>
                        <span>التاريخ: {currentDate} م</span>
                      </div>

                      {/* Central Title */}
                      <div className="text-center space-y-0.5 py-1">
                        <h4 className="font-extrabold text-[10px] text-slate-900">
                          {letterType === 'salary' ? 'شهادة تعريف بالراتب الرقمية الموحدة' : 
                           letterType === 'experience' ? 'شهادة خــبـــرة عـمـلـيـة رسـمـيـة' : 
                           'شــهادة حسن سـيـرة وسـلـوك عـمـلي'}
                        </h4>
                        <p className="font-sans font-bold text-teal-850 text-[7px] uppercase tracking-wider">
                          {letterType === 'salary' ? 'Unified Electronic Salary Certificate' : 
                           letterType === 'experience' ? 'Official Certificate of Experience' : 
                           'Official Certificate of Standing & Conduct'}
                        </p>
                      </div>

                      {/* Addressed To Box */}
                      <div className="flex justify-between items-center text-[8.5px] bg-teal-50/55 p-1.5 rounded border border-teal-600/5 select-none font-bold">
                        <div>
                          <span>موجه إلى: <b className="text-teal-900">{letterAddressedToAr}</b></span>
                        </div>
                        <div className="font-sans text-left">
                          <span>To: <b className="text-teal-900">{letterAddressedToEn}</b></span>
                        </div>
                      </div>

                      {/* Body Paragraph Sample */}
                      <div className="space-y-2 text-[8px] leading-relaxed text-slate-700">
                        <div className="space-y-0.5">
                          <span className="font-black text-teal-800 block text-[8.5px]">تحية طيبة وبعد،،</span>
                          <p className="indent-4 text-justify">
                            {letterType === 'salary' 
                              ? `نفيدكم ونشهد بموجب هذا بأن الموظف المذكور يعمل لدينا في شركة النواة براتب أساسي شهري قدره (${basic.toLocaleString()} ر.س) وبدل سكن (${housing.toLocaleString()} ر.س) وبدل نقل (${transport.toLocaleString()} ر.س)، ليكون إجمالي الراتب الشهري التقاعدي هو (${total.toLocaleString()} ر.س) ريال سعودي لا غير.` 
                              : letterType === 'experience'
                              ? `نشهد بموجب هذا بأن الموظف قد أمضى معنا فترة عملية في قطاع (${emp.department}) كشغل للمسمى الوظيفي (${emp.role}) وذلك من تاريخ التعيين وهو (${formattedJoinDate} م) وبسلوك عالي التوصية.`
                              : `نشهد بأن الموظف قد اتصف طيلة خدمته بحسن الروح والانضباط الكامل والمواظبة في تسيير المهام والالتزام بقواعد السلوك العمالي والامانة وتأصيل الحوافز.`}
                          </p>
                        </div>

                        <div className="border-t border-dashed border-slate-200 pt-1.5 font-sans text-left leading-normal" style={{ direction: 'ltr' }}>
                          <span className="font-bold text-teal-800 block text-[8.5px]">Dear Sirs / Madams,</span>
                          <p className="indent-4 text-justify">
                            {letterType === 'salary' 
                              ? `We certify that the specified employee is currently active in our team, receiving a monthly basic salary of SAR ${basic.toLocaleString()} and allowances yielding total monthly pakage of SAR ${total.toLocaleString()}.` 
                              : letterType === 'experience'
                              ? `We hereby certify that the applicant has served inside (${emp.department}) as ${emp.role} starting from their join date ${formattedJoinDate} and proved outstanding expertise.`
                              : `This is to certify that the above mentioned individual was a team-player showing good standing, outstanding conduct and perfect professional ethics during their tenure.`}
                          </p>
                        </div>
                      </div>

                      {/* Employee database table snapshot */}
                      <table className="w-full text-center text-[7.5px] border border-slate-100 rounded-lg overflow-hidden bg-slate-50/50">
                        <tbody>
                          <tr className="border-b border-slate-100">
                            <td className="p-1 font-extrabold text-[#0f172a]">{emp.name}</td>
                            <td className="p-1 font-mono text-[#0f172a]">ID/Iqama: {emp.idNumber}</td>
                            <td className="p-1 font-extrabold text-[#0f172a]">{emp.role}</td>
                          </tr>
                          {letterIncludeGosi && (
                            <tr>
                              <td colSpan={3} className="p-1 text-[7px] text-teal-700 font-bold bg-white">{isAr ? '🇸🇦 موثق بالربط المباشر مع سجلات المؤسسة العامة للتأمينات الاجتماعية (GOSI)' : '🇸🇦 Validated through Saudi Social Insurance (GOSI) direct channel registries'}</td>
                            </tr>
                          )}
                        </tbody>
                      </table>

                      {/* Signatures & Seal mockups */}
                      <div className="grid grid-cols-3 gap-2 items-end border-t border-slate-100 pt-1.5 text-[7px] text-slate-550 font-bold">
                        <div>
                          <span>Electronic QR Code:</span>
                          <div className="mt-1 w-8 h-8 bg-slate-50 border border-slate-200 rounded flex items-center justify-center p-0.5 select-none">
                            <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', fill: '#115e59' }}>
                              <rect x="5" y="5" width="25" height="25" stroke="#115e59" strokeWidth="5" fill="none" />
                              <rect x="70" y="5" width="25" height="25" stroke="#115e59" strokeWidth="5" fill="none" />
                              <rect x="5" y="70" width="25" height="25" stroke="#115e59" strokeWidth="5" fill="none" />
                              <rect x="40" y="40" width="20" height="20" />
                            </svg>
                          </div>
                        </div>

                        <div className="flex flex-col items-center">
                          {showStamp && (
                            <div className="w-8 h-8 border border-teal-600/30 rounded-full flex items-center justify-center text-[4px] text-teal-600 font-extrabold tracking-tight text-center flex-col scale-90">
                              <span>AL-NAWAH CO</span>
                              <span>APPROVED</span>
                            </div>
                          )}
                          <span>Official Stamp / Seal</span>
                        </div>

                        <div className="text-left font-sans text-[7px] leading-tight">
                          <span>Certifier Sig:</span>
                          <p className="text-slate-900 text-[8px] font-black">{sigNameEn}</p>
                          <p className="text-slate-400 text-[6.5px] font-medium">{sigRoleEn}</p>
                          {showSignature && (
                            <span className="font-serif italic text-teal-700 text-[10px] mt-0.5 block">/ {sigNameEn.split(' ').map(s => s[0]).join('.') || 'HR'} /</span>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })()
              )}
            </div>

            {/* Quick Action buttons for digital integration */}
            <div className="border-t border-slate-800 pt-4 flex justify-between items-center text-[10px] text-slate-500">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const emp = employees.find(e => e.id === letterSelectedEmpId) || employees[0];
                    if (!emp) return;
                    navigator.clipboard.writeText(emp.name + " - " + emp.role);
                    triggerToast(isAr ? '📋 تم نسخ بيانات الموظف الأساسية للمذكرة!' : '📋 Copied employee clipboard data!');
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-lg transition"
                >
                  {isAr ? 'نسخ اسم وبند الموظف' : 'Copy Profile Info'}
                </button>
              </div>

              <span>AL-NAWAH DIGITAL COMPLIANCE HR LETTERS HUB</span>
            </div>
          </div>

        </div>
      )}

      {/* Floating HR specific alerts notification Toast */}
      {hrToast && (
        <div className={`fixed bottom-5 left-5 z-50 p-4 rounded-xl shadow-xl border flex items-center gap-3 animate-bounce max-w-sm ${
          hrToast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' :
          hrToast.type === 'warning' ? 'bg-rose-50 border-rose-100 text-rose-900' :
          'bg-teal-50 border-teal-100 text-teal-900'
        }`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <div className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse shrink-0" />
          <div className="text-xs font-bold leading-normal">{hrToast.message}</div>
          <button 
            onClick={() => setHrToast(null)} 
            className="text-slate-400 hover:text-slate-600 text-xs font-bold font-mono px-1.5 py-0.5 hover:bg-slate-100 rounded transition shrink-0"
          >
            ×
          </button>
        </div>
      )}

    </div>
  );
}
