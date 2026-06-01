/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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
  Trash2,
  Calendar,
  FileDown,
  PlusCircle,
  Sparkles,
  MessageSquare,
  Send,
  Calculator,
  Info,
  Shield,
  UploadCloud,
  RefreshCw,
  Search,
  Check,
  Plus,
  Globe,
  Bell,
  Clock,
  Settings,
  Mail,
  ShoppingBag
} from 'lucide-react';
import { CheckSquare, HardDrive, FileSpreadsheet } from 'lucide-react';
import { GovDocument, Employee, ExpenseRequest, SystemMetrics, DocumentType, UserRole, AppLanguage } from './types';
import Dashboard from './components/Dashboard';
import InventoryModule from './components/InventoryModule';
import ProjectModule from './components/ProjectModule';
import CRMModule from './components/CRMModule';
import FinanceModule from './components/FinanceModule';
import HRModule from './components/HRModule';
import ProductsServicesModule from './components/ProductsServicesModule';
import GoogleTasksModule from './components/GoogleTasksModule';
import GoogleDriveModule from './components/GoogleDriveModule';
import GoogleSheetsModule from './components/GoogleSheetsModule';

// Firebase core modules and Google Auth wrappers
import { auth, db, handleFirestoreError, OperationType, validateConnection } from './lib/firebase';
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, getDocs, writeBatch } from 'firebase/firestore';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout as googleLogout } from './lib/googleAuth';

// Mock presets for immediate government document scanning and testing
const PRESET_MOCK_DOCS = [
  {
    id: 'preset-1',
    title: 'سجل تجاري - شركة الحلول السيبرانية السعودية',
    type: 'commercial_registration' as const,
    docNumber: '1010398471',
    issueDate: '2021-02-15',
    expiryDate: '2026-06-20',
    textContent: 'وزارة التجارة - سجل تجاري رئيسي ذي الرقم 1010398471 لشركة الحلول السيبرانية السعودية المحدودة، رأس مالها 500,000 ريال، المالك عبدالرحمن عبدالعزيز آل مقرن، المنشأة متطابقة للنشاط البرمجي وتطوير السحابة والتحول الرقمي بموجب تراخيص سارية المفعول.'
  },
  {
    id: 'preset-2',
    title: 'رخصة ريادة الأنشطة التجارية - بلدي',
    type: 'balady_license' as const,
    docNumber: '4402938472',
    issueDate: '2023-08-10',
    expiryDate: '2026-07-02',
    textContent: 'وزارة الشؤون البلدية والقروية والإسكان - رخصة ريادة الأنشطة التجارية لفرع الرياض السليمانية. رقم الرخصة 4402938472، مساحة التشغيل 160متر مربع. ترخيص الدفاع المدني سلامة ساري، المنشأة تستوفي شروط البيئة والصحة المهنية.'
  },
  {
    id: 'preset-3',
    title: 'شهادة تسجيل المنشأة - التأمينات الاجتماعية GOSI',
    type: 'gosi' as const,
    docNumber: '8394857210',
    issueDate: '2022-01-01',
    expiryDate: '2026-06-15',
    textContent: 'المؤسسة العامة للتأمينات الاجتماعية - تشهد المؤسسة بأن شركة الحلول السيبرانية مسجلة بالرقم 8394857210 ولديها اشتراك ساري المفعول، عدد المشتركين الكلي 12 موظفاً (السعوديين: 6 موظفين، الوافدين: 6 موظفين)، تلتزم المنشأة بسداد المستحقات الشهرية وحماية الأجور.'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  
  const [role, setRole] = useState<UserRole>(() => {
    const cached = localStorage.getItem('mawared_user_role');
    return (cached as UserRole) || 'admin';
  });
  
  const [language, setLanguage] = useState<AppLanguage>(() => {
    const cached = localStorage.getItem('mawared_user_language');
    return (cached as AppLanguage) || 'ar';
  });

  useEffect(() => {
    localStorage.setItem('mawared_user_role', role);
  }, [role]);

  useEffect(() => {
    localStorage.setItem('mawared_user_language', language);
  }, [language]);

  // -----------------------------------------------------------------------------
  // Raw Data State with LocalStorage Persistence for corporate grade reliability
  // -----------------------------------------------------------------------------
  const [documents, setDocuments] = useState<GovDocument[]>(() => {
    const cached = localStorage.getItem('mawared_documents');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'doc-1',
        type: 'commercial_registration',
        title: 'السجل التجاري الرئيسي للشركة',
        docNumber: '1010488950',
        issueDate: '2021-05-10',
        expiryDate: '2026-06-10', // Expiress soon relative to 2026-05-31
        status: 'warning',
        daysLeft: 10,
        extractedData: {
          entityName: 'شركة النظم الذكية للأعمال المحدودة',
          ownerName: 'م. فهد بن عبدالعزيز المطيري',
          capital: '250,000 ريال سعودي',
          saudizationRate: '40%',
          gosiCount: '10 موظفين',
          notes: 'العضوية بالغرفة التجارية بحاجة لتنشيط وسداد الرسوم السنوية المقررة للحفاظ على التواقيع.'
        }
      },
      {
        id: 'doc-2',
        type: 'balady_license',
        title: 'رخصة بلدي - فرع الرياض السليمانية',
        docNumber: '4429931852',
        issueDate: '2022-08-20',
        expiryDate: '2026-07-15',
        status: 'active',
        daysLeft: 45,
        extractedData: {
          entityName: 'معرض الحلول الرقمية الذكية',
          ownerName: 'موقع السليمانية فرع 1',
          capital: 'غير محدد',
          saudizationRate: '40%',
          gosiCount: '5 موظفين',
          notes: 'مرتبطة بعقد إيجار موحد نشط حتى نهاية العام الحالي عبر شبكة إيجار.'
        }
      },
      {
        id: 'doc-3',
        type: 'gosi',
        title: 'شهادة الالتزام بالتأمينات الاجتماعية',
        docNumber: '3948572110',
        issueDate: '2020-04-12',
        expiryDate: '2026-05-15', // Expired already!
        status: 'expired',
        daysLeft: -16,
        extractedData: {
          entityName: 'شركة النظم الذكية للأعمال المحدودة',
          ownerName: 'صندوق المشتركين',
          capital: 'غير متوفر',
          saudizationRate: '33%',
          gosiCount: '12 موظف',
          notes: 'فاتورة التأمينات معلقة للشهر الماضي مما يستلزم سداد الفروقات لتفادي غرامات التأخير.'
        }
      }
    ];
  });

  const [employees, setEmployees] = useState<Employee[]>(() => {
    const cached = localStorage.getItem('mawared_employees');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'emp-1', name: 'أحمد سعيد المنصور', role: 'مدير تنفيذي للمشروعات', department: 'الإدارة العليا', salary: 16500, joinDate: '2022-01-15', nationality: 'saudi', idNumber: '1029384756', gosiRegistered: true, insuranceExpiry: '2027-02-14' },
      { id: 'emp-2', name: 'سارة صالح الحربي', role: 'مستشار قانوني وحوكمة', department: 'الشؤون القانونية', salary: 11000, joinDate: '2023-04-10', nationality: 'saudi', idNumber: '1098273645', gosiRegistered: true, insuranceExpiry: '2026-12-10' },
      { id: 'emp-3', name: 'بدر بن خالد العتيبي', role: 'علاقات عامة ومعقب حكومي', department: 'الموارد البشرية', salary: 7500, joinDate: '2024-02-01', nationality: 'saudi', idNumber: '1047382910', gosiRegistered: true, insuranceExpiry: '2026-08-11' },
      { id: 'emp-4', name: 'جاسم عبدالرحمن العنزي', role: 'مهندس جودة أول', department: 'التطوير البرمجي', salary: 9200, joinDate: '2023-09-20', nationality: 'saudi', idNumber: '1102938475', gosiRegistered: false, insuranceExpiry: '2026-06-01' }, // Warning GOSI false
      { id: 'emp-5', name: 'محمد فوزي الصعيدي', role: 'محاسب مالي معتمد', department: 'المالية', salary: 6500, joinDate: '2022-11-12', nationality: 'expat', idNumber: '2293847561', gosiRegistered: true, insuranceExpiry: '2027-01-20' },
      { id: 'emp-6', name: 'راجيش غوبتا موهان', role: 'مطور واجهات برمجية', department: 'التطوير البرمجي', salary: 8500, joinDate: '2023-07-05', nationality: 'expat', idNumber: '2301928374', gosiRegistered: true, insuranceExpiry: '2026-11-30' },
      { id: 'emp-7', name: 'أشرف محمود الكردي', role: 'مهندس شبكات وسيسكو', department: 'التطوير البرمجي', salary: 7500, joinDate: '2024-03-10', nationality: 'expat', idNumber: '2495837261', gosiRegistered: true, insuranceExpiry: '2026-10-15' },
      { id: 'emp-8', name: 'جون ستيفن ميلر', role: 'مصمم مظهر وتجربة العميل', department: 'التسويق الرقمي', salary: 12000, joinDate: '2023-11-20', nationality: 'expat', idNumber: '2102938471', gosiRegistered: true, insuranceExpiry: '2027-05-18' }
    ];
  });

  const [expenses, setExpenses] = useState<ExpenseRequest[]>(() => {
    const cached = localStorage.getItem('mawared_expenses');
    if (cached) return JSON.parse(cached);
    return [
      { id: 'exp-1', title: 'رسوم تراخيص رخص بلدية الرياض الموحدة', amount: 3500, date: '2026-05-10', category: 'gov_fees', status: 'approved', submittedBy: 'بدر العتيبي' },
      { id: 'exp-2', title: 'سجل غبرة الرواتب مدد للشهر الجاري', amount: 81700, date: '2026-05-28', category: 'salaries', status: 'approved', submittedBy: 'نظام مدد الآلي' },
      { id: 'exp-3', title: 'اشتراك عضوية فئة أولى الغرفة التجارية', amount: 2000, date: '2026-05-30', category: 'gov_fees', status: 'pending', submittedBy: 'سارة الحربي' },
      { id: 'exp-4', title: 'صقر تأمين طبي للموظفين الجدد', amount: 9600, date: '2026-05-15', category: 'office_supplies', status: 'approved', submittedBy: 'أحمد سعيد المنصور' }
    ];
  });

  const [chatMessages, setChatMessages] = useState<{role: 'user'|'model', content: string}[]>(() => {
    return [
      { role: 'model', content: 'أهلاً بك في نظام **موارد (Mawared ERP)** الذكي ومكتب مستشار العمل السعودي 🇸🇦.\n\nيسعدني جداً توجيهك وصياغة لوائح الموظفين، عقود العمل، ومراجعة أوراق التوطين ونطاقات ومستحقات حماية الأجور (مدد). أرسل لي أي مستند أو استفسار!' }
    ];
  });

  // -----------------------------------------------------------------------------
  // Firebase Auth and real-time Firestore sync
  // -----------------------------------------------------------------------------
  useEffect(() => {
    validateConnection();

    const unsubscribe = initAuth(
      (currentUser) => {
        setFirebaseUser(currentUser);
      },
      () => {
        setFirebaseUser(null);
      }
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!firebaseUser) return;

    const uid = firebaseUser.uid;

    // Seeding logic if Firestore is empty for this user, to preserve setup blueprints
    const checkAndSeedUser = async () => {
      try {
        const qDocsCheck = query(collection(db, 'documents'), where('ownerId', '==', uid));
        const snapDocsCheck = await getDocs(qDocsCheck);
        if (snapDocsCheck.empty) {
          console.log("Seeding Firestore ERP database for authenticated user:", uid);
          const batch = writeBatch(db);
          documents.forEach(docItem => {
            const docRef = doc(db, 'documents', docItem.id);
            batch.set(docRef, { ...docItem, ownerId: uid });
          });
          employees.forEach(empItem => {
            const docRef = doc(db, 'employees', empItem.id);
            batch.set(docRef, { ...empItem, ownerId: uid });
          });
          expenses.forEach(expItem => {
            const docRef = doc(db, 'expenses', expItem.id);
            batch.set(docRef, { ...expItem, ownerId: uid });
          });
          await batch.commit();
          console.log("Firestore ERP seeding completed successfully.");
        }
      } catch (err) {
        console.error("Migration/Seeding failed:", err);
      }
    };
    checkAndSeedUser();

    // Stream documents in real time
    const qDocs = query(collection(db, 'documents'), where('ownerId', '==', uid));
    const unsubDocs = onSnapshot(qDocs, (snapshot) => {
      const list: GovDocument[] = [];
      snapshot.forEach((snapDoc) => {
        const data = snapDoc.data();
        list.push({
          id: data.id,
          type: data.type,
          title: data.title,
          docNumber: data.docNumber,
          issueDate: data.issueDate,
          expiryDate: data.expiryDate,
          status: data.status,
          daysLeft: data.daysLeft,
          extractedData: data.extractedData || {},
          fileDetails: data.fileDetails || {}
        });
      });
      if (list.length > 0) {
        setDocuments(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, '/documents');
    });

    // Stream employees in real time
    const qEmps = query(collection(db, 'employees'), where('ownerId', '==', uid));
    const unsubEmps = onSnapshot(qEmps, (snapshot) => {
      const list: Employee[] = [];
      snapshot.forEach((snapDoc) => {
        const data = snapDoc.data();
        list.push({
          id: data.id,
          name: data.name,
          role: data.role,
          department: data.department,
          salary: data.salary,
          joinDate: data.joinDate,
          nationality: data.nationality,
          idNumber: data.idNumber,
          gosiRegistered: data.gosiRegistered,
          insuranceExpiry: data.insuranceExpiry || ''
        });
      });
      if (list.length > 0) {
        setEmployees(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, '/employees');
    });

    // Stream expenses in real time
    const qExps = query(collection(db, 'expenses'), where('ownerId', '==', uid));
    const unsubExps = onSnapshot(qExps, (snapshot) => {
      const list: ExpenseRequest[] = [];
      snapshot.forEach((snapDoc) => {
        const data = snapDoc.data();
        list.push({
          id: data.id,
          title: data.title,
          amount: data.amount,
          date: data.date,
          category: data.category,
          status: data.status,
          submittedBy: data.submittedBy
        });
      });
      if (list.length > 0) {
        setExpenses(list);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, '/expenses');
    });

    return () => {
      unsubDocs();
      unsubEmps();
      unsubExps();
    };
  }, [firebaseUser]);

  // -----------------------------------------------------------------------------
  // Sync States with LocalStorage
  // -----------------------------------------------------------------------------
  useEffect(() => {
    localStorage.setItem('mawared_documents', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem('mawared_employees', JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem('mawared_expenses', JSON.stringify(expenses));
  }, [expenses]);

  // -----------------------------------------------------------------------------
  // Document reminders and alerts states
  // -----------------------------------------------------------------------------
  const [reminderThresholdDays, setReminderThresholdDays] = useState<number>(() => {
    const cached = localStorage.getItem('mawared_reminder_threshold');
    return cached ? parseInt(cached, 10) : 30;
  });
  const [alertChannels, setAlertChannels] = useState<{ sms: boolean; email: boolean; whatsapp: boolean; system: boolean }>({
    sms: true,
    email: true,
    whatsapp: false,
    system: true,
  });
  const [snoozedDocIds, setSnoozedDocIds] = useState<string[]>(() => {
    const cached = localStorage.getItem('mawared_snoozed_docs');
    return cached ? JSON.parse(cached) : [];
  });
  const [alertNotificationLogs, setAlertNotificationLogs] = useState<{ id: string; docId: string; docTitle: string; channel: string; timestamp: string; status: 'delivered' | 'pending'; msg: string }[]>(() => {
    const cached = localStorage.getItem('mawared_alert_logs');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'log-1',
        docId: 'doc-1',
        docTitle: 'السجل التجاري الرئيسي للشركة',
        channel: 'SMS & Email',
        timestamp: '2026-05-31 09:00',
        status: 'delivered',
        msg: 'تنبيه امتثال: السجل التجاري الرئيسي رقم 1010488950 سينتهي خلال 10 أيام. يرجى التجديد تفادياً لتعليق العمل البرمجي ورخص الاستيراد.'
      },
      {
        id: 'log-2',
        docId: 'doc-3',
        docTitle: 'شهادة الالتزام بالتأمينات الاجتماعية',
        channel: 'SMS',
        timestamp: '2026-05-30 14:15',
        status: 'delivered',
        msg: 'تحذير حرج: شهادة التأمينات الاجتماعية منتهية منذ 16 يوماً (أيام متبقية: -16). يرجى إصدار شهادة التزام جديدة عبر قوى فورا.'
      }
    ];
  });
  const [activeToast, setActiveToast] = useState<{ message: string; type: 'success' | 'warning' | 'info' } | null>(null);

  // Sync state helpers to stay persistent to LocalStorage
  useEffect(() => {
    localStorage.setItem('mawared_reminder_threshold', reminderThresholdDays.toString());
  }, [reminderThresholdDays]);

  useEffect(() => {
    localStorage.setItem('mawared_snoozed_docs', JSON.stringify(snoozedDocIds));
  }, [snoozedDocIds]);

  useEffect(() => {
    localStorage.setItem('mawared_alert_logs', JSON.stringify(alertNotificationLogs));
  }, [alertNotificationLogs]);

  useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => setActiveToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [activeToast]);

  // -----------------------------------------------------------------------------
  // Computing Metrics and Saudization Rates Dynamically
  // -----------------------------------------------------------------------------
  const totalEmployees = employees.length;
  const saudiCount = employees.filter(e => e.nationality === 'saudi').length;
  const expatCount = totalEmployees - saudiCount;
  const saudizationRate = totalEmployees > 0 ? Math.round((saudiCount / totalEmployees) * 100) : 0;

  // Determine Nitaqat status based on real Saudi rules (simple translation logic)
  const getNitaqatStatus = (rate: number): 'platinum' | 'high_green' | 'mid_green' | 'low_green' | 'yellow' | 'red' => {
    if (rate >= 45) return 'platinum';
    if (rate >= 35) return 'high_green';
    if (rate >= 25) return 'mid_green';
    if (rate >= 15) return 'low_green';
    if (rate >= 5) return 'yellow';
    return 'red';
  };

  const nitaqatStatus = getNitaqatStatus(saudizationRate);

  // Expiring documents count - count items with less than 30 days left
  const expiringDocsCount = documents.filter(doc => doc.daysLeft <= 30).length;

  // Monthly Expenses Summed up
  const monthlyExpenses = expenses
    .filter(e => e.status === 'approved' && e.date.startsWith('2026-05'))
    .reduce((sum, current) => sum + current.amount, 0);

  const metrics: SystemMetrics = {
    saudizationRate,
    nitaqatStatus,
    totalEmployees,
    saudiCount,
    expatCount,
    expiringDocsCount,
    monthlyExpenses,
    activeTasks: employees.filter(e => !e.gosiRegistered).length, // using unregistered as interactive tasks for HR safety
  };

  // -----------------------------------------------------------------------------
  // TAB State and Actions
  // -----------------------------------------------------------------------------
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);

  // Document scanning and analysis states
  const [analyzingDocId, setAnalyzingDocId] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('preset-1');
  const [customDocTitle, setCustomDocTitle] = useState('');
  const [customDocType, setCustomDocType] = useState<DocumentType>('commercial_registration');
  const [customDocNumber, setCustomDocNumber] = useState('');
  const [customDocExpiry, setCustomDocExpiry] = useState('2026-10-30');
  const [customDocText, setCustomDocText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [activeAnalysisReport, setActiveAnalysisReport] = useState<any>(null);

  // Employee creation temporary states
  const [newEmpName, setNewEmpName] = useState('');
  const [newEmpRole, setNewEmpRole] = useState('');
  const [newEmpDept, setNewEmpDept] = useState('التطوير البرمجي');
  const [newEmpSalary, setNewEmpSalary] = useState<number>(6000);
  const [newEmpNationality, setNewEmpNationality] = useState<'saudi'|'expat'>('saudi');
  const [newEmpId, setNewEmpId] = useState('');
  const [newEmpGosi, setNewEmpGosi] = useState(true);

  // Expenses creation temporary states
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpAmount, setNewExpAmount] = useState<number>(0);
  const [newExpCategory, setNewExpCategory] = useState<'gov_fees'|'salaries'|'rent'|'marketing'|'office_supplies'|'other'>('gov_fees');
  const [newExpSubmitter, setNewExpSubmitter] = useState('أحمد سعيد المنصور');

  // Interactive Live Saudi Gov Fee Calculator State
  const [calcEmployeesExpat, setCalcEmployeesExpat] = useState<number>(8);
  const [calcEmployeesSaudi, setCalcEmployeesSaudi] = useState<number>(4);
  const [calcSelectedBaladySize, setCalcSelectedBaladySize] = useState<number>(120); // square meters
  const [calcBaladyZoneType, setCalcBaladyZoneType] = useState<number>(10); // 10 SAR per sq meter (Zone category)
  const [calcShowSijilBranch, setCalcShowSijilBranch] = useState<boolean>(true);
  const [calcGosiTotalSaudiSalaries, setCalcGosiTotalSaudiSalaries] = useState<number>(34500);

  // Calculated Results
  const totalExpatLevyYearly = calcEmployeesExpat * 9600; // 800 per expat per month = 9600
  const totalResidentCardYearly = calcEmployeesExpat * 650;
  const workPermitYearly = calcEmployeesExpat * 100;
  const gosiMonthlyBill = Math.round((calcGosiTotalSaudiSalaries * 0.22) + (calcEmployeesExpat * 50)); // 22% for saudis, 2% (approx 50 SAR minimum) for expats per month
  const baladyLicenseFee = calcSelectedBaladySize * calcBaladyZoneType;
  const sijilAnnualFee = 200 + (calcShowSijilBranch ? 100 : 0);

  const totalCalculatedOperationalCostSAR = totalExpatLevyYearly + totalResidentCardYearly + workPermitYearly + (gosiMonthlyBill * 12) + baladyLicenseFee + sijilAnnualFee;

  // -----------------------------------------------------------------------------
  // API Calls
  // -----------------------------------------------------------------------------

  // Core Gemini Document Extraction and Immersive Analysis Check
  const handleAnalyzeDocument = async (customConfig?: {
    title: string;
    type: DocumentType;
    docNumber: string;
    expiryDate: string;
    textContent: string;
  }) => {
    setActiveAnalysisReport(null);
    setErrorMessage('');
    setAnalyzingDocId('loading');

    const payload = customConfig || {
      title: customDocTitle || 'مستند مجهول التفاصيل',
      type: customDocType,
      docNumber: customDocNumber,
      expiryDate: customDocExpiry,
      textContent: customDocText,
      originalFileName: 'scanned_attachment_' + customDocType + '.pdf'
    };

    try {
      const response = await fetch('/api/gemini/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (data.success && data.analysis) {
        setActiveAnalysisReport(data.analysis);
        
        // Calculate daysLeft correctly
        const expDate = new Date(payload.expiryDate);
        const today = new Date('2026-05-31');
        const diffTime = expDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        const newlyScannedDoc: GovDocument = {
          id: 'doc-' + Date.now(),
          type: payload.type,
          title: payload.title,
          docNumber: data.analysis.extracted?.docNumber || payload.docNumber || 'موثق رقمياً',
          issueDate: data.analysis.extracted?.issueDate || '2026-01-01',
          expiryDate: payload.expiryDate,
          status: diffDays < 0 ? 'expired' : diffDays <= 30 ? 'warning' : 'active',
          daysLeft: isNaN(diffDays) ? 120 : diffDays,
          extractedData: {
            entityName: data.analysis.extracted?.entityName || 'مؤسسة الحلول السعودية',
            ownerName: data.analysis.extracted?.ownerName || 'عبد العزيز المطيري',
            capital: data.analysis.extracted?.capital || '100,000 ريال',
            saudizationRate: metrics.saudizationRate + '%',
            gosiCount: metrics.totalEmployees + ' موظفين',
            notes: data.analysis.generalAdvice || 'مستند مراجع بنجاح'
          }
        };

        // Add newly scanned document to current list as verified persistence
        setDocuments(prev => [newlyScannedDoc, ...prev]);
        if (firebaseUser) {
          setDoc(doc(db, 'documents', newlyScannedDoc.id), { ...newlyScannedDoc, ownerId: firebaseUser.uid })
            .catch(err => handleFirestoreError(err, OperationType.CREATE, `/documents/${newlyScannedDoc.id}`));
        }

        // Show notification or alert
      } else {
        setErrorMessage('تعذر على محرك الذكاء الاصطناعي معالجة السجل. يرجى مراجعة الخادم.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage('خطأ بالشبكة أثناء محاولة استخراج الوثيقة، ولكننا قمنا بتجهيز واجهة البيانات النموذجية بالأسفل.');
    } finally {
      setAnalyzingDocId(null);
    }
  };

  // Helper to load presets into custom inputs
  const loadPresetIntoInputs = (presetId: string) => {
    setSelectedPresetId(presetId);
    const p = PRESET_MOCK_DOCS.find(x => x.id === presetId);
    if (p) {
      setCustomDocTitle(p.title);
      setCustomDocType(p.type);
      setCustomDocNumber(p.docNumber);
      setCustomDocExpiry(p.expiryDate);
      setCustomDocText(p.textContent);
    }
  };

  // Preset quick analysis shortcut trigger
  const handlePresetInstantAnalyze = (idx: number) => {
    const p = PRESET_MOCK_DOCS[idx];
    if (p) {
      handleAnalyzeDocument({
        title: p.title,
        type: p.type,
        docNumber: p.docNumber,
        expiryDate: p.expiryDate,
        textContent: p.textContent
      });
    }
  };

  // Team Copilot Chat Advisor Endpoint
  const handleSendChatMessage = async (presetText?: string) => {
    const textToSend = presetText || chatInput;
    if (!textToSend.trim()) return;

    const updatedHistory = [...chatMessages, { role: 'user' as const, content: textToSend }];
    setChatMessages(updatedHistory);
    setChatInput('');
    setIsSendingChat(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory,
          companyContext: {
            saudizationRate: metrics.saudizationRate,
            nitaqatStatus: metrics.nitaqatStatus,
            totalEmployees: metrics.totalEmployees,
            saudiCount: metrics.saudiCount,
            expatCount: metrics.expatCount,
            expiringDocsCount: metrics.expiringDocsCount
          }
        })
      });
      const data = await response.json();

      if (data.success && data.reply) {
        setChatMessages(prev => [...prev, { role: 'model', content: data.reply }]);
      } else {
        setChatMessages(prev => [...prev, { role: 'model', content: 'المعذرة، واجهت مشكلة في معالجة طلبك حالياً. يرجى التجربة مرة أخرى.' }]);
      }
    } catch (error) {
      console.error(error);
      setChatMessages(prev => [...prev, { role: 'model', content: 'تعذر الاتصال بالمستشار الذكي، الخادم متأثر أو لا يحمل مفتاح للذكاء الاصطناعي.' }]);
    } finally {
      setIsSendingChat(false);
    }
  };

  // Auto-fill preset inputs initially on component mount
  useEffect(() => {
    loadPresetIntoInputs('preset-1');
  }, []);

  // Quick Chat trigger from Dashboard
  const openAskQuestion = (text: string) => {
    setActiveTab('advisor');
    handleSendChatMessage(text);
  };

  // Toggle snoozing alerts for a specific document
  const handleToggleSnoozeDoc = (docId: string, titleAr: string, titleEn: string) => {
    const isSnoozed = snoozedDocIds.includes(docId);
    let newSnoozed = [...snoozedDocIds];
    const isAr = language === 'ar';
    
    if (isSnoozed) {
      newSnoozed = newSnoozed.filter(id => id !== docId);
      setActiveToast({
        message: isAr 
          ? `تم إعادة تفعيل منبهات التنبيه لكل من: ${titleAr}` 
          : `Alarms re-enabled for: ${titleEn}`,
        type: 'success'
      });
    } else {
      newSnoozed.push(docId);
      setActiveToast({
        message: isAr 
          ? `تم إخماد منبهات الوثيقة مؤقتاً لمدة 7 أيام: ${titleAr}` 
          : `Alarms snoozed for 7 days: ${titleEn}`,
        type: 'info'
      });
    }
    setSnoozedDocIds(newSnoozed);
  };

  // Push immediate manual alert simulation for specific document
  const handleTriggerDocPushReminder = (doc: GovDocument) => {
    const isAr = language === 'ar';
    const channelsList: string[] = [];
    if (alertChannels.sms) channelsList.push('SMS');
    if (alertChannels.email) channelsList.push('Email');
    if (alertChannels.whatsapp) channelsList.push('WhatsApp');
    if (alertChannels.system) channelsList.push('System Alert');

    if (channelsList.length === 0) {
      setActiveToast({
        message: isAr 
          ? 'عذراً، يجب عليك تحديد قناة تذكير واحدة على الأقل من لوحة الإعدادات!' 
          : 'Please select at least one notification channel first!',
        type: 'warning'
      });
      return;
    }

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 16);
    const expiredLabel = doc.daysLeft < 0 
      ? (isAr ? `منتهية منذ ${Math.abs(doc.daysLeft)} يوم` : `expired ${Math.abs(doc.daysLeft)} days ago`)
      : (isAr ? `ينتهي خلال ${doc.daysLeft} يوم` : `expires in ${doc.daysLeft} days`);

    const msg = isAr 
      ? `🚨 [تنبيه موارد] وثيقة "${doc.title}" رقم (${doc.docNumber}) ${expiredLabel} (تاريخ الانتهاء: ${doc.expiryDate}). يرجى اتخاذ اللازم للتجديد.`
      : `🚨 [Mawared Alert] Document "${doc.title}" (CR/Lic: ${doc.docNumber}) is ${expiredLabel} (Expiry: ${doc.expiryDate}). Please renew immediately.`;

    const newLogItem = {
      id: 'log-' + Date.now(),
      docId: doc.id,
      docTitle: doc.title,
      channel: channelsList.join(' & '),
      timestamp,
      status: 'delivered' as const,
      msg
    };

    setAlertNotificationLogs(prev => [newLogItem, ...prev]);
    setActiveToast({
      message: isAr 
        ? `🚀 تم إرسال تنبيه تجريبي لـ (${doc.title}) بمسار ${channelsList.join(' و ')}!` 
        : `🚀 Test notification triggered for (${doc.title}) via ${channelsList.join(' & ')}!`,
      type: 'success'
    });
  };

  // Send test broadcast for all critical docs
  const handleTriggerGlobalTestBroadcast = () => {
    const isAr = language === 'ar';
    const criticalDocs = documents.filter(d => (d.daysLeft <= reminderThresholdDays || d.daysLeft < 0) && !snoozedDocIds.includes(d.id));
    
    if (criticalDocs.length === 0) {
      setActiveToast({
        message: isAr 
          ? 'لا توجد مستندات حرجة تقع ضمن نطاق التذكير المختار حالياً.' 
          : 'No critical documents within the selected alert threshold.',
        type: 'info'
      });
      return;
    }

    criticalDocs.forEach((doc, index) => {
      setTimeout(() => {
        handleTriggerDocPushReminder(doc);
      }, index * 400); // staggered sending simulation
    });
  };

  // Add standard new employee
  const handleAddEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpName || !newEmpRole || !newEmpId) {
      alert(language === 'ar' ? 'الرجاء تعبئة الحقول الأساسية لملف الموظف (الاسم، المسمى، الهوية)' : 'Please fill all required employee details');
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
    if (firebaseUser) {
      setDoc(doc(db, 'employees', emp.id), { ...emp, ownerId: firebaseUser.uid })
        .catch(err => handleFirestoreError(err, OperationType.CREATE, `/employees/${emp.id}`));
    }

    // Reset fields
    setNewEmpName('');
    setNewEmpRole('');
    setNewEmpId('');
    setNewEmpSalary(6000);
    setNewEmpGosi(true);
  };

  // Remove helper
  const handleRemoveEmployee = (id: string) => {
    if (confirm(language === 'ar' ? 'هل أنت متأكد من استبعاد هذا الموظف من سجلات التأمينات والتوطين؟' : 'Are you sure you want to offboard this employee?')) {
      setEmployees(prev => prev.filter(e => e.id !== id));
      if (firebaseUser) {
        deleteDoc(doc(db, 'employees', id))
          .catch(err => handleFirestoreError(err, OperationType.DELETE, `/employees/${id}`));
      }
    }
  };

  // Add standard expense claim
  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpTitle || newExpAmount <= 0) {
      alert(language === 'ar' ? 'يرجى تحديد تفاصيل ومبلغ المصروفات الفعلي للمنشأة' : 'Please specify valid expense title and amount');
      return;
    }

    const exp: ExpenseRequest = {
      id: 'exp-' + Date.now(),
      title: newExpTitle,
      amount: Number(newExpAmount),
      date: '2026-05-31',
      category: newExpCategory,
      status: 'approved', // auto-approve for demonstration purposes
      submittedBy: newExpSubmitter
    };

    setExpenses(prev => [exp, ...prev]);
    if (firebaseUser) {
      setDoc(doc(db, 'expenses', exp.id), { ...exp, ownerId: firebaseUser.uid })
        .catch(err => handleFirestoreError(err, OperationType.CREATE, `/expenses/${exp.id}`));
    }
    
    setNewExpTitle('');
    setNewExpAmount(0);
  };

  // Remove document
  const handleRemoveDoc = (id: string) => {
    if (confirm(language === 'ar' ? 'هل تود حذف هذه الوثيقة من السجلات؟' : 'Are you sure you want to delete this document?')) {
      setDocuments(prev => prev.filter(d => d.id !== id));
      if (firebaseUser) {
        deleteDoc(doc(db, 'documents', id))
          .catch(err => handleFirestoreError(err, OperationType.DELETE, `/documents/${id}`));
      }
    }
  };

  const filteredDocs = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.docNumber.includes(searchTerm) ||
    doc.extractedData?.entityName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50 text-slate-800 font-sans" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* =============================================================================
          SIDEBAR NAVIGATION (Slate 900 Professional Theme Accented with Teal)
          ============================================================================= */}
      <aside className="w-full md:w-72 bg-slate-900 text-slate-100 flex flex-col border-r border-l border-slate-800 shrink-0 shadow-xl">
        <div className="p-5 flex flex-col h-full justify-between gap-5">
          <div className="space-y-6">
            {/* Branding Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center font-black text-white text-xl shadow-lg shadow-teal-900/30 font-serif">
                M
              </div>
              <div>
                <h1 className="text-base font-bold text-white tracking-tight">
                  {language === 'ar' ? 'موارد الذكي' : 'Mawared ERP'}
                </h1>
                <p className="text-[10px] text-teal-400 font-bold bg-teal-950/40 px-2 py-0.5 rounded-md inline-block">
                  {language === 'ar' ? 'بوابة الامتثال المنشأة 🇸🇦' : 'Saudi Compliance Portal 🇸🇦'}
                </p>
              </div>
            </div>

            {/* Quick overview widget - Saudi Saudization Tracker */}
            <div className="p-3 bg-slate-850 rounded-xl border border-slate-800">
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5 font-bold">
                <span>{language === 'ar' ? 'توطين المنشأة' : 'Company Saudization'}</span>
                <span className="font-bold text-teal-400 font-mono">نطاقات</span>
              </div>
              <div className="flex justify-between items-baseline">
                <span className="text-lg font-black font-mono">{metrics.saudizationRate}%</span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded">
                  {metrics.nitaqatStatus === 'platinum' ? (language === 'ar' ? 'بلاتيني' : 'Platinum') : 
                   metrics.nitaqatStatus === 'high_green' ? (language === 'ar' ? 'أخضر مرتفع' : 'High Green') : 
                   metrics.nitaqatStatus === 'mid_green' ? (language === 'ar' ? 'أخضر متوسط' : 'Mid Green') : (language === 'ar' ? 'أخضر' : 'Green')}
                </span>
              </div>
              <div className="w-full bg-slate-705 h-1.5 rounded-full mt-2 overflow-hidden bg-slate-700">
                <div className="bg-teal-450 h-full rounded bg-teal-400" style={{ width: `${metrics.saudizationRate}%` }} />
              </div>
            </div>

            {/* Navigation Menu */}
            <nav className="space-y-1 overflow-y-auto max-h-[440px] pr-1 scrollbar-thin">
              
              <button 
                onClick={() => setActiveTab('dashboard')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'dashboard' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs">{language === 'ar' ? 'لوحة التحكم الرئيسية' : 'Quick Dashboard'}</span>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-40 shrink-0" />
              </button>

              <button 
                onClick={() => setActiveTab('docs')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'docs' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs">{language === 'ar' ? 'وثائق المنشأة والمسح الآلي' : 'Docs & AI Scanner'}</span>
                </div>
                <span className="bg-amber-600 text-[9px] text-white px-1.5 py-0.5 rounded-full font-bold">
                  {metrics.expiringDocsCount}
                </span>
              </button>

              <button 
                onClick={() => setActiveTab('operations')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'operations' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs">{language === 'ar' ? 'الملفات الوظيفية والرواتب' : 'HR & Employees'}</span>
                </div>
                <span className="bg-slate-700 text-[9px] text-slate-300 px-1.5 py-0.5 rounded-full font-mono">
                  {metrics.totalEmployees}
                </span>
              </button>

              <button 
                onClick={() => setActiveTab('advisor')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'advisor' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-400 shrink-0 animate-pulse" />
                  <span className="text-xs font-bold">{language === 'ar' ? 'مستشار العمل وصانع العقود' : 'AI Labor Advisor'}</span>
                </div>
              </button>

              {/* NEW MODULE: Financial Ledger Module */}
              <button 
                onClick={() => setActiveTab('finance')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'finance' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs italic">{language === 'ar' ? 'الحسابات والدفتر العام' : 'Finance General Ledger'}</span>
                </div>
                <span className="bg-teal-950 text-teal-300 text-[8px] px-1.5 py-0.5 rounded font-bold">جديد</span>
              </button>

              {/* NEW MODULE: Inventory Management */}
              <button 
                onClick={() => setActiveTab('inventory')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'inventory' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs italic">{language === 'ar' ? 'مستودعات وعهد المخزون' : 'Stock & Inventory'}</span>
                </div>
              </button>

              {/* NEW MODULE: Project Management */}
              <button 
                onClick={() => setActiveTab('projects')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'projects' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs italic">{language === 'ar' ? 'سير المشاريع والأداء' : 'Enterprise Projects'}</span>
                </div>
              </button>

              {/* NEW MODULE: CRM */}
              <button 
                onClick={() => setActiveTab('crm')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'crm' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs italic">{language === 'ar' ? 'إدارة العملاء والمبيعات' : 'CRM Client Funnel'}</span>
                </div>
              </button>

              {/* NEW MODULE: PRODUCTS & SERVICES */}
              <button 
                onClick={() => setActiveTab('products_services')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'products_services' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs italic">{language === 'ar' ? 'قائمة المنتجات والخدمات' : 'Products & Services'}</span>
                </div>
              </button>

              {/* GOOGLE TASKS MODULE */}
              <button 
                onClick={() => setActiveTab('google_tasks')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'google_tasks' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <CheckSquare className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-xs font-bold">{language === 'ar' ? 'سحابة Google Tasks' : 'Google Tasks Suite'}</span>
                </div>
                <span className="bg-blue-950 text-blue-300 text-[8px] px-1.5 py-0.5 rounded font-bold">LIVE</span>
              </button>

              {/* GOOGLE DRIVE MODULE */}
              <button 
                onClick={() => setActiveTab('google_drive')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'google_drive' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <HardDrive className="w-4 h-4 text-amber-500 shrink-0" />
                  <span className="text-xs font-bold">{language === 'ar' ? 'سحابة Google Drive' : 'Google Drive Storage'}</span>
                </div>
                <span className="bg-amber-950 text-amber-300 text-[8px] px-1.5 py-0.5 rounded font-bold">LIVE</span>
              </button>

              {/* GOOGLE SHEETS MODULE */}
              <button 
                onClick={() => setActiveTab('google_sheets')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'google_sheets' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-bold">{language === 'ar' ? 'سحابة Google Sheets' : 'Google Sheets Workspace'}</span>
                </div>
                <span className="bg-emerald-950 text-emerald-300 text-[8px] px-1.5 py-0.5 rounded font-bold">LIVE</span>
              </button>

              <button 
                onClick={() => setActiveTab('expenses')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl transition text-right ${activeTab === 'expenses' ? 'bg-teal-600 text-white font-bold' : 'text-slate-300 hover:bg-slate-800'}`}
                style={{ flexDirection: language === 'ar' ? 'row' : 'row-reverse' }}
              >
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="text-xs">{language === 'ar' ? 'حاسبة المحاكاة للرسوم' : 'Fees Simulation'}</span>
                </div>
              </button>
            </nav>
          </div>

          {/* System Status Tracker */}
          <div className="mt-8 pt-6 border-t border-slate-800 space-y-4">
            <div className="p-3.5 bg-slate-800 rounded-xl border border-slate-700/50">
              <div className="text-[11px] text-slate-400 font-medium mb-1.5">مدير الموارد النشط:</div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-teal-500/10 border border-teal-500/30 flex items-center justify-center font-bold text-teal-400">أم</div>
                <div>
                  <div className="text-xs font-bold text-white leading-tight">أحمد سعيد المنصور</div>
                  <div className="text-[10px] text-slate-500 font-mono">مدير العمليات اليومية</div>
                </div>
              </div>
            </div>

            {/* Firebase Cloud Sync Status */}
            <div className="p-3 bg-slate-800 rounded-xl border border-slate-700/50 flex flex-col gap-2">
              <div className="text-[10px] text-slate-400 font-medium">
                {language === 'ar' ? 'سحابة قواعد Firestore:' : 'Firestore Cloud Sync:'}
              </div>
              {firebaseUser ? (
                <div className="flex flex-col gap-1.5 font-sans">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
                    <span className="text-xs text-white font-bold truncate block max-w-[170px]">{firebaseUser.email}</span>
                  </div>
                  <button 
                    onClick={async () => {
                      await googleLogout();
                      setActiveToast({
                        message: language === 'ar' ? 'تم تسجيل الخروج وإلغاء مزامنة السحابة' : 'Signed out & cloud sync suspended',
                        type: 'info'
                      });
                    }}
                    className="text-[10px] bg-red-950 hover:bg-red-900 border border-red-900 text-red-300 py-1 px-2 rounded-lg font-bold w-full transition text-center cursor-pointer"
                  >
                    {language === 'ar' ? 'قطع اتصال السحابة' : 'Disconnect Cloud'}
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-1.5 font-sans">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-rose-500 inline-block"></span>
                    <span className="text-[10px] text-rose-300 leading-tight">{language === 'ar' ? 'اتصال محلي (غير مغطى بالسحابة)' : 'Offline (Unsynced Mode)'}</span>
                  </div>
                  <button 
                    onClick={async () => {
                      setIsLoggingIn(true);
                      try {
                        const res = await googleSignIn();
                        if (res) {
                          setActiveToast({
                            message: language === 'ar' ? 'مرحباً! تم تمكين مزامنة السحابة وقواعد البيانات' : 'Welcome! Cloud sync enabled successfully',
                            type: 'success'
                          });
                        }
                      } catch (e) {
                        console.error(e);
                      } finally {
                        setIsLoggingIn(false);
                      }
                    }}
                    disabled={isLoggingIn}
                    className="text-[10px] bg-teal-600 hover:bg-teal-500 text-white font-bold py-1 px-2 rounded-lg transition disabled:opacity-50 text-center cursor-pointer"
                  >
                    {isLoggingIn ? (language === 'ar' ? 'جار الاتصال...' : 'Connecting...') : (language === 'ar' ? 'تفعيل السحابة بقواعد Firestore' : 'Enable Firestore Cloud')}
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
                <span>{language === 'ar' ? 'النظام متصـل وآمـن' : 'System Secure & Active'}</span>
              </div>
              <span className="font-mono text-[10px] text-slate-500">v2.4.0</span>
            </div>
          </div>
        </div>
      </aside>

      {/* =============================================================================
          MAIN CONTENT VIEWPORT
          ============================================================================= */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        
        {/* TOP STATUS HEADER WITH SEARCH, PERMISSIONS, AND BILINGUAL CONTROLS */}
        <header className="h-auto min-h-16 py-3 md:py-0 bg-white border-b border-slate-100 flex flex-col md:flex-row items-center justify-between px-6 shrink-0 z-10 gap-3">
          <div className="flex items-center bg-slate-100 hover:bg-slate-200/70 border border-slate-200/50 rounded-xl px-4 py-1.5 w-full md:w-80 transition-colors">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text" 
              placeholder={language === 'ar' ? "بحث في الوثائق، الموظفين، الأنشطة..." : "Search documents, employees, operations..."} 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-slate-700 w-full pr-2 placeholder-slate-400 font-medium"
              style={{ textAlign: language === 'ar' ? 'right' : 'left' }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between w-full md:w-auto gap-4">
            
            {/* Multi-level Privilege Switcher (Live Testing Panel) */}
            <div className="flex items-center gap-1 bg-slate-150 p-1 rounded-xl border border-slate-250 shadow-3xs text-xs">
              <span className="text-[9px] font-black text-slate-500 px-1" title="تغيير صلاحيات النظام حياً">
                🔑 {language === 'ar' ? 'الصلاحية:' : 'Role:'}
              </span>
              <button 
                onClick={() => setRole('admin')}
                className={`px-2 py-0.5 text-[10px] font-bold rounded-lg transition-all ${role === 'admin' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-transparent'}`}
              >
                {language === 'ar' ? 'مدير' : 'Admin'}
              </button>
              <button 
                onClick={() => setRole('ops')}
                className={`px-2 py-0.5 text-[10px] font-bold rounded-lg transition-all ${role === 'ops' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-transparent'}`}
              >
                {language === 'ar' ? 'تشغيل' : 'Ops'}
              </button>
              <button 
                onClick={() => setRole('observer')}
                className={`px-2 py-0.5 text-[10px] font-bold rounded-lg transition-all ${role === 'observer' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-transparent'}`}
              >
                {language === 'ar' ? 'مدقق' : 'Auditor'}
              </button>
            </div>

            {/* Bilingual Language Selector */}
            <button
              onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 text-[10px] font-bold rounded-lg flex items-center gap-1 transition duration-200"
            >
              <Globe className="w-3.5 h-3.5 text-teal-600" />
              <span>{language === 'ar' ? 'English' : 'عربي'}</span>
            </button>

            <div className="h-8 w-[1px] bg-slate-200 hidden md:block"></div>

            {/* Current Calendar Widget (Bilingual) */}
            <div className="hidden lg:flex flex-col text-right">
              <span className="text-[9px] font-bold text-slate-400">
                {language === 'ar' ? 'تاريخ السداد والمطابقة:' : 'Fiscal Settlement Date:'}
              </span>
              <span className="text-[11px] text-slate-600 font-mono font-medium">
                {language === 'ar' ? '٣١ مايو ٢٠٢٦ م (١٤ ذي الحجة ١٤٤٧ هـ)' : 'May 31, 2026 (14 Dhu al-Hijjah 1447 H)'}
              </span>
            </div>

            <div className="h-8 w-[1px] bg-slate-200 hidden sm:block"></div>

            {/* User details */}
            <div className="flex items-center gap-2">
              <div className="text-right">
                <span className="text-xs font-bold text-slate-800 block">
                  {language === 'ar' ? 'شركة النواة وحلول الأعمال' : 'Al-Nawah Business Solutions Ltd.'}
                </span>
                <span className="text-[9px] text-slate-400 block font-mono">
                  {language === 'ar' ? 'سجل: ١٠١٠٤٨٨٩٥٠' : 'CR: 1010488950'}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-600 font-mono shadow-sm text-xs">AN</div>
            </div>
          </div>
        </header>

        {/* CONTAINER FOR VIEWS */}
        <div className="p-6 md:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6">
          
          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <Dashboard 
              metrics={metrics} 
              expiringDocs={documents} 
              setActiveTab={setActiveTab} 
              openAskQuestion={openAskQuestion} 
            />
          )}

          {/* TAB 2: GOVERNMENT DOCUMENTS & AI LAUNCHER */}
          {activeTab === 'docs' && (
            <div className="space-y-6">
              
              {/* Top Banner */}
              <div className="p-6 bg-gradient-to-r from-teal-900 to-slate-900 rounded-2xl text-white shadow-md relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 opacity-10 pointer-events-none">
                  <FileText className="w-60 h-60 -rotate-12 transform" />
                </div>
                <div className="max-w-2xl">
                  <h2 className="text-xl font-bold">حوكمة وثائق المنشأة والمسح الحكومي المتقدم</h2>
                  <p className="text-xs text-slate-300 mt-2 leading-relaxed">
                    استخدم محرك الذكاء الاصطناعي لاستخراج ومطابقة الكشوفات من وزارة التجارة، الغرفة التجارية، البلديات والتأمينات ومقيم. يقوم النظام تلقائياً برصد الفجوات ومطابقة السجلات الحكومية.
                  </p>
                </div>
              </div>

              {/* Grid: Document Scanner tool and List of Documents */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Right Side: Scanner configuration & File select */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* Preset Presets launcher for Testing ease */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                    <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-teal-600" />
                      <span>اختر مستنداً جاهزاً لفحص محاكي الذكاء الاصطناعي</span>
                    </h3>
                    <p className="text-xs text-slate-400 mb-4 leading-normal">
                      لتسهيل مراجعة الامتثال، حدد أحد النماذج المرفوعة مسبقاً بالمؤسسة لتلقيم البيانات لـ Gemini:
                    </p>
                    
                    <div className="space-y-2">
                      {PRESET_MOCK_DOCS.map((presets) => (
                        <button
                          key={presets.id}
                          onClick={() => loadPresetIntoInputs(presets.id)}
                          className={`w-full text-right p-3 rounded-xl border text-xs transition flex items-center justify-between ${selectedPresetId === presets.id ? 'border-teal-500 bg-teal-50/40 text-teal-900 font-bold' : 'border-slate-100 hover:bg-slate-50 text-slate-700'}`}
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-lg">📁</span>
                            <span className="line-clamp-1">{presets.title}</span>
                          </div>
                          <span className="text-[9px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-mono font-medium">سحب تلقائي</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual / Preset editor and Submit */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                      <h3 className="text-sm font-bold text-slate-800">بيانات السحب والاستخراج</h3>
                      <p className="text-[11px] text-slate-400 mt-0.5">يمكنك تعديل حقول المستند قبل الفحص والمطابقة</p>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">اسم/عنوان الوثيقة</label>
                        <input 
                          type="text" 
                          value={customDocTitle}
                          onChange={(e) => setCustomDocTitle(e.target.value)}
                          placeholder="مثلاً: سجل فرعي لمركز الاتصالات"
                          className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right font-medium"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-bold text-slate-600 block mb-1">نوع الوثيقة الحكومية</label>
                          <select 
                            value={customDocType}
                            onChange={(e) => setCustomDocType(e.target.value as DocumentType)}
                            className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                          >
                            <option value="commercial_registration">السجل التجاري</option>
                            <option value="chamber_of_commerce">الغرفة التجارية</option>
                            <option value="gosi">التأمينات الاجتماعية</option>
                            <option value="balady_license">رخصة بلدي</option>
                            <option value="saudization">شهادة التوطين</option>
                            <option value="civil_defense">الدفاع المدني</option>
                            <option value="muqeem">إقامات الموظفين</option>
                            <option value="zakat_tax">الزكاة والدخل</option>
                            <option value="other">وثيقة أخرى</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-600 block mb-1">تاريخ الانتهاء</label>
                          <input 
                            type="date" 
                            value={customDocExpiry}
                            onChange={(e) => setCustomDocExpiry(e.target.value)}
                            className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 font-mono text-center"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">رقم المستند/الرخصة</label>
                        <input 
                          type="text" 
                          value={customDocNumber}
                          onChange={(e) => setCustomDocNumber(e.target.value)}
                          placeholder="رقم المستند الرقمي بوزارة الداخلية أو التجارة"
                          className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right font-mono"
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-slate-600 block mb-1">محتوى المستند النصي (لإكمال التحليل بـ Gemini)</label>
                        <textarea 
                          rows={4}
                          value={customDocText}
                          onChange={(e) => setCustomDocText(e.target.value)}
                          placeholder="البيانات المستخرجة بالقارئ الآلي..."
                          className="w-full text-[11px] leading-relaxed text-slate-700 bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                        />
                      </div>
                    </div>

                    <button
                      onClick={() => handleAnalyzeDocument()}
                      disabled={analyzingDocId === 'loading'}
                      className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
                    >
                      {analyzingDocId === 'loading' ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>جاري قراءة وتحليل الوثيقة بـ Gemini...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>استخراج وفحص الوثيقة بالذكاء الاصطناعي</span>
                        </>
                      )}
                    </button>
                    
                    <p className="text-[10px] text-slate-400 text-center">
                      يتم الاستخراج والربط بالعمليات مباشرة بموجب تصاريح الحساب الموحد.
                    </p>
                  </div>

                </div>

                {/* Left Side: Document status cards and Table list */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* Live Report card if analyzing results found */}
                  {activeAnalysisReport && (
                    <div className="bg-emerald-50/50 p-6 rounded-2xl border border-emerald-200 slide-in text-right">
                      <div className="flex items-center justify-between mb-4 pb-2 border-b border-emerald-200">
                        <div className="flex items-center gap-2 text-emerald-800">
                          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                          <h3 className="font-bold text-sm">تم الفحص والمطابقة: {activeAnalysisReport.extracted?.entityName || 'مؤسسة التقنية العالية'}</h3>
                        </div>
                        <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold">تأكيد فوري</span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                        <div className="bg-white p-3 rounded-xl border border-emerald-100">
                          <span className="text-[10px] text-slate-400 block">اسم المالك/المدير</span>
                          <span className="text-xs font-bold text-slate-800">{activeAnalysisReport.extracted?.ownerName || 'عبدالعزيز السبهان'}</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-emerald-100">
                          <span className="text-[10px] text-slate-400 block">رأس المال المسجل</span>
                          <span className="text-xs font-bold text-slate-800">{activeAnalysisReport.extracted?.capital || '500,000 ريال'}</span>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-emerald-100">
                          <span className="text-[10px] text-slate-400 block">تاريخ الانتهاء</span>
                          <span className="text-xs font-bold text-rose-700 font-mono">{activeAnalysisReport.extracted?.expiryDate || '2026-06-20'}</span>
                        </div>
                      </div>

                      <div className="space-y-2 mb-4">
                        <h4 className="text-xs font-bold text-slate-700">نقاط الامتثال والتحقق للأنظمة السعودية:</h4>
                        {activeAnalysisReport.complianceCheck?.map((step: any, idx: number) => (
                          <div key={idx} className="flex items-start gap-2 bg-white/70 p-2.5 rounded-lg border border-slate-100 text-xs">
                            {step.passed ? (
                              <span className="text-emerald-600 font-bold">✓</span>
                            ) : (
                              <span className="text-amber-600 font-bold">⚠</span>
                            )}
                            <div>
                              <strong className={step.passed ? 'text-emerald-900' : 'text-amber-900'}>{step.title}</strong>
                              <p className="text-[11px] text-slate-500 mt-0.5">{step.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {activeAnalysisReport.criticalWarnings && activeAnalysisReport.criticalWarnings.length > 0 && (
                        <div className="mb-4 bg-red-50 border border-red-200/60 p-3 rounded-xl">
                          <h4 className="text-xs font-bold text-red-800 mb-1 flex items-center gap-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>تنبيهات الغرامات والبلدية ومقيم:</span>
                          </h4>
                          <ul className="list-disc list-inside text-[11px] text-red-700 space-y-1">
                            {activeAnalysisReport.criticalWarnings.map((w: string, idx: number) => (
                              <li key={idx}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      <div className="mb-4">
                        <h4 className="text-xs font-bold text-slate-700 mb-1.5">خطوات التجديد المعتمدة بالمنصات:</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {activeAnalysisReport.renewalGuide?.map((guide: any, idx: number) => (
                            <div key={idx} className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 text-right">
                              <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold">{guide.stepName}</span>
                              <p className="text-[11px] text-slate-600 mt-1 leading-normal">{guide.stepDescription}</p>
                              {guide.platformUrl && (
                                <span className="text-[9px] text-teal-600 font-mono block mt-1">الرابط: {guide.platformUrl}</span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="p-3 bg-white/90 border border-emerald-150 rounded-xl text-xs text-slate-700 leading-normal">
                        <strong>💡 نصيحة امتثال موارد:</strong> {activeAnalysisReport.generalAdvice}
                      </div>

                    </div>
                  )}

                  {/* ⏰ COMPLIANCE ALARMS & EXPIRATION REMINDERS */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-slate-100 pb-3.5 gap-2">
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <Bell className="w-5 h-5 text-teal-600 animate-swing" />
                          <span className="absolute top-0 right-0 w-2 h-2 bg-rose-500 rounded-full animate-ping" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-slate-800 text-right">
                            {language === 'ar' ? 'منبهات الامتثال والتحذير المائي' : 'Compliance Alarms & Early Warnings'}
                          </h3>
                          <p className="text-[11px] text-slate-400 text-right">
                            {language === 'ar' ? 'قم بتهيئة مواعيد تحذير السجلات ورصد قنوات الإشعار التلقائي' : 'Configure early alert thresholds and live notification channels'}
                          </p>
                        </div>
                      </div>
                      
                      <button
                        onClick={handleTriggerGlobalTestBroadcast}
                        className="px-2.5 py-1 text-[10px] sm:text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-lg flex items-center gap-1.5 transition ml-auto sm:ml-0"
                      >
                        <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                        <span>{language === 'ar' ? 'اختبار الإشعار الجماعي' : 'Test Global Broadcast'}</span>
                      </button>
                    </div>

                    {/* Top Row: Configurations */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-150">
                      
                      {/* Configuration A: Early Threshold Selection */}
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-700 block text-right">
                          ⏰ {language === 'ar' ? 'إخطار مبكر قبل الانتهاء بمدة:' : 'Early Alarm Sensitivity Threshold:'}
                        </label>
                        <div className="flex flex-wrap gap-1 bg-white p-1 rounded-lg border border-slate-200" dir="ltr">
                          {[15, 30, 60, 90].map((days) => (
                            <button
                              key={days}
                              onClick={() => {
                                setReminderThresholdDays(days);
                                setActiveToast({
                                  message: language === 'ar' 
                                    ? `تم ترقية حد التنبيه إلى ${days} يوماً لجميع الرخص` 
                                    : `Alert sensitivity updated to ${days} days prior`,
                                  type: 'success'
                                });
                              }}
                              className={`flex-1 min-w-[50px] text-center py-1 text-[10px] md:text-xs font-bold rounded-md transition ${reminderThresholdDays === days ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'}`}
                            >
                              {days} {language === 'ar' ? 'يوم' : 'Days'}
                            </button>
                          ))}
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal text-right">
                          {language === 'ar' ? 'سيتم تنشيط حالة التحذير لكل وثيقة يتبقى لانتظامها أقل من هذه الفترة.' : 'Determines when doc status highlights as amber/critical alarm.'}
                        </p>
                      </div>

                      {/* Configuration B: Live Notification Channels */}
                      <div className="space-y-2 text-right">
                        <label className="text-xs font-bold text-slate-700 block text-right">
                          📢 {language === 'ar' ? 'قنوات رصد الإخطارات الفعالة:' : 'Active Outbound Reminder Channels:'}
                        </label>
                        <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                          
                          <button
                            onClick={() => setAlertChannels(prev => ({ ...prev, sms: !prev.sms }))}
                            className={`p-2 rounded-lg border flex items-center justify-between text-right transition ${alertChannels.sms ? 'border-teal-500 bg-teal-50/20 text-teal-950 font-bold' : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'}`}
                          >
                            <span>💬 {language === 'ar' ? 'رسائل سريعة SMS' : 'SMS Gateway'}</span>
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] ${alertChannels.sms ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300'}`}>
                              {alertChannels.sms ? '✓' : ''}
                            </span>
                          </button>

                          <button
                            onClick={() => setAlertChannels(prev => ({ ...prev, email: !prev.email }))}
                            className={`p-2 rounded-lg border flex items-center justify-between text-right transition ${alertChannels.email ? 'border-teal-500 bg-teal-50/20 text-teal-950 font-bold' : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'}`}
                          >
                            <span>✉ {language === 'ar' ? 'بريد إلكتروني' : 'Email Alerts'}</span>
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] ${alertChannels.email ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300'}`}>
                              {alertChannels.email ? '✓' : ''}
                            </span>
                          </button>

                          <button
                            onClick={() => setAlertChannels(prev => ({ ...prev, whatsapp: !prev.whatsapp }))}
                            className={`p-2 rounded-lg border flex items-center justify-between text-right transition ${alertChannels.whatsapp ? 'border-teal-500 bg-teal-50/20 text-teal-950 font-bold' : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'}`}
                          >
                            <span>📱 {language === 'ar' ? 'واتساب موارد' : 'WhatsApp API'}</span>
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] ${alertChannels.whatsapp ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300'}`}>
                              {alertChannels.whatsapp ? '✓' : ''}
                            </span>
                          </button>

                          <button
                            onClick={() => setAlertChannels(prev => ({ ...prev, system: !prev.system }))}
                            className={`p-2 rounded-lg border flex items-center justify-between text-right transition ${alertChannels.system ? 'border-teal-500 bg-teal-50/20 text-teal-950 font-bold' : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'}`}
                          >
                            <span>🔔 {language === 'ar' ? 'إشعار النظام' : 'User Notifications'}</span>
                            <span className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] ${alertChannels.system ? 'bg-teal-600 border-teal-600 text-white' : 'border-slate-300'}`}>
                              {alertChannels.system ? '✓' : ''}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Middle Block: List of documents requiring attention under settings */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 text-right w-full">
                          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
                          <span className="text-right">{language === 'ar' ? 'الوثائق المسجلة بقائمة الإنذار المبكر ومخمدات الرصد البديل:' : 'Reminders Active & Needing Action:'}</span>
                        </h4>
                        <span className="text-[10px] text-slate-400 shrink-0 select-none">
                          {language === 'ar' 
                            ? `(أقل من ${reminderThresholdDays} يوماً)` 
                            : `(< ${reminderThresholdDays} days left)`}
                        </span>
                      </div>

                      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {documents.filter(doc => (doc.daysLeft <= reminderThresholdDays || doc.daysLeft < 0)).map((doc) => {
                          const isSnoozed = snoozedDocIds.includes(doc.id);
                          const isExpired = doc.daysLeft < 0;
                          return (
                            <div 
                              key={doc.id}
                              className={`p-3 rounded-xl border text-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3 transition ${
                                isSnoozed ? 'bg-slate-100/50 border-slate-200 opacity-60' :
                                isExpired ? 'bg-red-50/40 border-red-200' : 'bg-amber-50/30 border-amber-200'
                              }`}
                            >
                              <div className="space-y-0.5 text-right w-full md:w-auto">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="font-bold text-slate-800">{doc.title}</span>
                                  {isSnoozed && (
                                    <span className="text-[8px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold">
                                      {language === 'ar' ? 'مخمد (مؤقت)' : 'Snoozed'}
                                    </span>
                                  )}
                                  {isExpired && (
                                    <span className="text-[8px] bg-rose-200 text-rose-800 px-1.5 py-0.5 rounded font-bold animate-pulse">
                                      {language === 'ar' ? 'منتهى!' : 'Expired!'}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-400 flex items-center gap-2">
                                  <span>{language === 'ar' ? 'رقم:' : 'No:'} <strong className="font-mono">{doc.docNumber}</strong></span>
                                  <span>•</span>
                                  <span className="font-semibold text-rose-600 font-mono">
                                    {language === 'ar' ? `تاريخ الانتهاء: ${doc.expiryDate}` : `Expiry: ${doc.expiryDate}`}
                                  </span>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto justify-end">
                                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                                  isExpired ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {doc.daysLeft < 0 ? (language === 'ar' ? `منته منذ ${Math.abs(doc.daysLeft)} يوم` : `Expired ${Math.abs(doc.daysLeft)}d ago`) : (language === 'ar' ? `متبقي ${doc.daysLeft} يوم` : `${doc.daysLeft}d left`)}
                                </span>

                                <button
                                  onClick={() => handleToggleSnoozeDoc(doc.id, doc.title, doc.title)}
                                  className={`px-2 py-1 text-[10px] font-bold rounded-lg transition border ${
                                    isSnoozed 
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100' 
                                      : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                                  }`}
                                  title={isSnoozed ? 'إلغاء الإخماد المؤقت' : 'إخماد المنبه مؤقتاً لـ 7 أيام'}
                                >
                                  {isSnoozed ? (language === 'ar' ? 'إعادة التنبيه' : 'Un-Snooze') : (language === 'ar' ? 'إخماد 🔕' : 'Snooze 🔕')}
                                </button>

                                <button
                                  onClick={() => handleTriggerDocPushReminder(doc)}
                                  disabled={isSnoozed}
                                  className={`px-2.5 py-1 text-[10px] font-bold rounded-lg transition text-white ${
                                    isSnoozed ? 'bg-slate-200 text-slate-400 cursor-not-allowed' :
                                    isExpired ? 'bg-rose-600 hover:bg-rose-700 shadow-sm shadow-rose-900/25' : 'bg-teal-600 hover:bg-teal-700 shadow-sm shadow-teal-900/25'
                                  }`}
                                >
                                  ⚡ {language === 'ar' ? 'إشعار فوري تجريبي' : 'Simulate Outbound Gov Reminder'}
                                </button>
                              </div>
                            </div>
                          );
                        })}

                        {documents.filter(doc => (doc.daysLeft <= reminderThresholdDays || doc.daysLeft < 0)).length === 0 && (
                          <div className="text-center py-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-slate-400 text-xs">
                            {language === 'ar' ? '👍 لا توجد وثائق تقترب من التجديد أو الانتهاء حالياً بموجب حد التنبيه الحالي.' : '👍 All documents are secure and well within expiration limits.'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Bottom Block: Notification Log Registry simulation */}
                    <div className="space-y-1.5 pt-3.5 border-t border-slate-100">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-700 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{language === 'ar' ? 'تاريخ وسجل تسليم التنبيهات المجدولة ومحاكي المطابقة' : 'Scheduled Alarms Delivery & Simulator Logs'}</span>
                        </span>
                        <button
                          onClick={() => {
                            setAlertNotificationLogs([]);
                            setActiveToast({
                              message: language === 'ar' ? 'تم تصفير سجلات الإشعار بنجاح' : 'Simulated notification logs cleared',
                              type: 'info'
                            });
                          }}
                          className="text-[10px] text-slate-400 hover:text-rose-600 cursor-pointer transition font-medium"
                        >
                          {language === 'ar' ? 'مسح السجل' : 'Clear logs'}
                        </button>
                      </div>

                      <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                        {alertNotificationLogs.map((log) => (
                          <div key={log.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 text-[10px] leading-relaxed relative hover:bg-slate-100 transition text-right">
                            <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1 gap-2">
                              <span className="font-mono text-slate-500">{log.timestamp}</span>
                              <div className="flex items-center gap-1.5">
                                <span className="bg-teal-950 text-teal-300 px-1 rounded font-bold font-mono text-[8px]">
                                  {log.channel}
                                </span>
                                <span className="text-emerald-600 font-bold font-sans">
                                  ● {log.status === 'delivered' ? (language === 'ar' ? 'تم التسليم والتبليغ' : 'Delivered') : (language === 'ar' ? 'معلق' : 'Pending')}
                                </span>
                              </div>
                            </div>
                            <p className="text-slate-700 font-medium whitespace-pre-wrap">{log.msg}</p>
                          </div>
                        ))}

                        {alertNotificationLogs.length === 0 && (
                          <div className="text-center py-4 text-slate-400 text-[10px]">
                            {language === 'ar' ? 'السجل فارغ. اضغط على زر "إشعار فوري تجريبي" بالأعلى لتوليد إشعار محاكي لقنوات أبشر/قوى.' : 'Logs empty. Click "Simulate Outbound Gov Reminder" above to generate a log entry.'}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Documents Database Table */}
                  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                    <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                      <div>
                        <h3 className="font-bold text-sm text-slate-800">أرشيف تراخيص المنشأة الفاعلة</h3>
                        <p className="text-xs text-slate-400">تنبيهات الرخص والسجلات والمطابقة الفورية</p>
                      </div>
                      <span className="text-xs font-mono font-bold bg-slate-200 text-slate-700 px-2.5 py-1 rounded-full">
                        الإجمالي: {filteredDocs.length} مستندات
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-right text-xs">
                        <thead className="bg-slate-50 text-slate-400 font-bold border-b border-slate-100">
                          <tr>
                            <th className="p-4">عنوان المستند</th>
                            <th className="p-4">نوع الوثيقة</th>
                            <th className="p-4">رقم السجل</th>
                            <th className="p-4">الانتهاء</th>
                            <th className="p-4 text-center">أيام متبقية</th>
                            <th className="p-4 text-center">الإجراء</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredDocs.map((doc) => {
                            let statusPill = "";
                            let daysColor = "";

                            if (doc.daysLeft < 0) {
                              statusPill = "bg-rose-50 text-rose-700 border-rose-200";
                              daysColor = "text-rose-700 font-bold";
                            } else if (doc.daysLeft <= 15) {
                              statusPill = "bg-red-50 text-red-700 border-red-200";
                              daysColor = "text-red-600 font-bold";
                            } else if (doc.daysLeft <= 45) {
                              statusPill = "bg-amber-50 text-amber-700 border-amber-200";
                              daysColor = "text-amber-600 font-bold";
                            } else {
                              statusPill = "bg-emerald-50 text-emerald-700 border-emerald-200";
                              daysColor = "text-emerald-600 font-semibold";
                            }

                            return (
                              <tr key={doc.id} className="hover:bg-slate-50/70 transition">
                                <td className="p-4">
                                  <div className="font-bold text-slate-800">{doc.title}</div>
                                  {doc.extractedData?.entityName && (
                                    <div className="text-[10px] text-slate-400 mt-0.5">{doc.extractedData.entityName}</div>
                                  )}
                                </td>
                                <td className="p-4">
                                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[10px] text-slate-600 font-medium">
                                    {doc.type === 'commercial_registration' ? 'سجل تجاري' :
                                     doc.type === 'chamber_of_commerce' ? 'غرفة تجارية' :
                                     doc.type === 'gosi' ? 'تأمينات اجتماعية' :
                                     doc.type === 'balady_license' ? 'رخصة بلدي' :
                                     doc.type === 'saudization' ? 'شهادة توطين' :
                                     doc.type === 'civil_defense' ? 'دفاع مدني' :
                                     doc.type === 'muqeem' ? 'إقامة مقيم' :
                                     doc.type === 'zakat_tax' ? 'زكاة ودخل' : 'تراخيص أخرى'}
                                  </span>
                                </td>
                                <td className="p-4 font-mono text-slate-500 font-medium">
                                  {doc.docNumber}
                                </td>
                                <td className="p-4 font-mono text-slate-500">
                                  {doc.expiryDate}
                                </td>
                                <td className="p-4 text-center">
                                  <span className={`px-2 py-1 rounded text-[10px] font-mono ${statusPill}`}>
                                    {doc.daysLeft < 0 ? `منتهى منذ ${Math.abs(doc.daysLeft)}` : `${doc.daysLeft} يوم`}
                                  </span>
                                </td>
                                <td className="p-4 text-center">
                                  <div className="flex items-center justify-center gap-2">
                                    <button 
                                      onClick={() => handleRemoveDoc(doc.id)}
                                      className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-md transition"
                                      title="حذف المستند"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {filteredDocs.length === 0 && (
                      <div className="text-center py-12 text-slate-400 text-xs">
                        لا توجد وثائق تطابق بحثك حالياً.
                      </div>
                    )}
                  </div>

                </div>

              </div>
              
            </div>
          )}

          {/* TAB 3: HUMAN RESOURCES & OPERATIONS (Saudization engine & Nitaqat calculations) */}
          {activeTab === 'operations' && (
            <div className="space-y-6">
              
              {/* saudization info headers */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">نسبة التوطين المحسوبة برمجياً</span>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight">تكامل السعودة (مكتب العمل)</h3>
                  </div>
                  <div className="my-4 flex items-baseline gap-2.5">
                    <span className="text-4xl font-black text-slate-900 font-mono">{metrics.saudizationRate}%</span>
                    <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded font-bold">نظام قوى فاعل</span>
                  </div>
                  <div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded" style={{ width: `${metrics.saudizationRate}%` }} />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-2 block">السعوديون: {metrics.saudiCount} موظف من أصل {metrics.totalEmployees}</span>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">الرتب واللون المعتمد بوزارة العمل</span>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight">تصنيف نطاقات (Nitaqat Status)</h3>
                  </div>
                  <div className="my-4 flex items-center gap-3">
                    <span className="h-4 w-4 rounded-full bg-teal-500 animate-pulse inline-block"></span>
                    <span className="text-2xl font-bold text-teal-800">الأخضر الشامل</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-150 text-[11px] text-slate-500 leading-normal">
                    منشأتك مؤهلة فورا لإصدار ونقل كفالة الموظفين والوافدين وتجديد رخص العمل دون قيود صعبة.
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold block mb-1">حماية الأجور والاشتراكات العمالية</span>
                    <h3 className="text-xl font-bold text-slate-800 leading-tight">ربط التأمينات الاجتماعية GOSI</h3>
                  </div>
                  <div className="my-4">
                    <div className="flex justify-between text-xs text-slate-600 mb-2">
                      <span>إجمالي الأجور الخاضعة للتأمين:</span>
                      <strong className="font-mono text-slate-800">
                        {employees.reduce((sum, e) => sum + e.salary, 0).toLocaleString('ar-SA')} ر.س
                      </strong>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-500">
                      <span>متوسط الرواتب الشهري:</span>
                      <span className="font-mono">{Math.round(employees.reduce((sum, e) => sum + e.salary, 0) / (employees.length || 1))} ريال</span>
                    </div>
                  </div>
                  <div className="text-[10px] text-amber-700 bg-amber-50 p-2 border border-amber-100 rounded-lg">
                    يرجى سحب واعتماد ملف مدد شهرياً بحلول اليوم 5 كحد أقصى لتلافي غرامات وزارة العمل.
                  </div>
                </div>

              </div>

              {/* Add employee and Employee table */}
              <HRModule 
                role={role} 
                language={language} 
                employees={employees} 
                setEmployees={setEmployees} 
              />
            </div>
          )}

          {/* TAB 4: LABOR LAW CO-PILOT & CONTRACTS WRITER (Workspace) */}
          {activeTab === 'advisor' && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Left Side (Chat Advisor Desk) */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col h-[650px] shadow-xs">
                  <div className="border-b border-slate-100 pb-3 mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                        <Sparkles className="w-4.5 h-4.5 text-teal-600 shrink-0" />
                        <span>مستشار العمل ونظام العقود السعودي التفاعلي</span>
                      </h3>
                      <p className="text-xs text-slate-400">إجابات حاسمة، مراجعة أنظمة مدد ونطاقات وتثبيت الصيغ بوزارة الموارد</p>
                    </div>
                    <span className="text-[10px] bg-teal-50 border border-teal-100 text-teal-800 px-2 py-1 rounded font-bold">Gemini 3.5 Flash Active</span>
                  </div>

                  {/* Chat messages viewport */}
                  <div className="flex-1 overflow-y-auto space-y-4 p-3.5 bg-slate-50 rounded-xl border border-slate-100 mb-4 text-xs">
                    {chatMessages.map((msg, idx) => (
                      <div 
                        key={idx} 
                        className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'mr-auto items-end' : 'ml-auto items-start'}`}
                      >
                        <span className="text-[9px] text-slate-400 mb-0.5 block px-1.5">
                          {msg.role === 'user' ? 'أنت (مدير العمليات)' : 'مستشار الموارد الذكي (Mawared API)'}
                        </span>
                        <div 
                          className={`p-3.5 rounded-2xl leading-relaxed whitespace-pre-wrap ${msg.role === 'user' ? 'bg-teal-600 text-white rounded-br-none' : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-none shadow-xs'}`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    ))}

                    {isSendingChat && (
                      <div className="flex items-center gap-2 text-slate-400 p-2 text-xs">
                        <RefreshCw className="w-4.5 h-4.5 animate-spin text-teal-600" />
                        <span>جاري صياغة الاستشارة القانونية بـ Gemini...</span>
                      </div>
                    )}
                  </div>

                  {/* Input form */}
                  <div className="flex items-center gap-3">
                    <input 
                      type="text" 
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSendChatMessage();
                      }}
                      placeholder="اسأل بخصوص: غرامة انتهاء السجل، صيغة عقد لمدير تسويق، أو آلية قيد الموظفين..."
                      className="flex-1 text-xs text-slate-700 bg-slate-50 border border-slate-150 rounded-xl p-3.5 outline-none focus:border-teal-500 text-right font-medium"
                    />
                    <button
                      onClick={() => handleSendChatMessage()}
                      disabled={isSendingChat || !chatInput.trim()}
                      className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-100 disabled:text-slate-400 text-white p-3.5 rounded-xl transition inline-flex items-center justify-center shrink-0"
                    >
                      <Send className="w-4.5 h-4.5 transform rotate-180" />
                    </button>
                  </div>
                </div>

                {/* Right Side (Standard Forms & Contract templates builder) */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Ready templates draft center */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="border-b border-slate-100 pb-3 mb-4">
                      <h3 className="font-bold text-sm text-slate-800">محرر العقود والمخاطبات الفورية</h3>
                      <p className="text-xs text-slate-400">توليد وصياغة وثائق بلمسة زر واحدة للعمالة</p>
                    </div>

                    <div className="space-y-3">
                      <button 
                        onClick={() => openAskQuestion('صياغة عقد عمل سعودي موحد بكافة أركانه والحدود الإجرائية')}
                        className="w-full text-right p-3 bg-slate-50 hover:bg-teal-50/50 border border-slate-150 rounded-xl transition flex items-center justify-between"
                      >
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-700 block">عقد عمل موحد (قوى)</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">صياغة سريعة بالتزامات الطرفين والأجور فورا</span>
                        </div>
                        <FileDown className="w-4 h-4 text-teal-600" />
                      </button>

                      <button 
                        onClick={() => openAskQuestion('صياغة نموذج مخالصة نهاية خدمة عمالية متوافقة مع المادة 84 من نظام العمل السعودي')}
                        className="w-full text-right p-3 bg-slate-50 hover:bg-teal-50/50 border border-slate-150 rounded-xl transition flex items-center justify-between"
                      >
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-700 block">مخالصة نهاية الخدمة (مادة 84)</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">تسوية الحقوق والإجازات ومكافأة التعويض</span>
                        </div>
                        <FileDown className="w-4 h-4 text-teal-600" />
                      </button>

                      <button 
                        onClick={() => openAskQuestion('خطاب تكليف بمهمة عمل تخصصية خارج جغرافية المنشأة')}
                        className="w-full text-right p-3 bg-slate-50 hover:bg-teal-50/50 border border-slate-150 rounded-xl transition flex items-center justify-between"
                      >
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-700 block">تفويض ومهمة عمل خارجية</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">صيغة رسمية للموظفين لتقديمها للجهات الأمنية</span>
                        </div>
                        <FileDown className="w-4 h-4 text-teal-600" />
                      </button>

                      <button 
                        onClick={() => openAskQuestion('كيف أسرد قرار إنذار رسمي بسبب الغياب المتكرر وفق ثقافة العمل')}
                        className="w-full text-right p-3 bg-slate-50 hover:bg-teal-50/50 border border-slate-150 rounded-xl transition flex items-center justify-between"
                      >
                        <div className="text-right">
                          <span className="text-xs font-bold text-slate-700 block">خطاب إنذار غياب رسمي</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">لحفظ حقوق المالك عند اللجوء للمحكمة العمالية</span>
                        </div>
                        <FileDown className="w-4 h-4 text-teal-600" />
                      </button>
                    </div>

                    <div className="mt-5 p-4 bg-amber-50 rounded-xl border border-amber-100 flex items-start gap-3">
                      <div className="text-lg">⚖️</div>
                      <div className="text-[11px] text-amber-950 leading-relaxed">
                        <strong>ملاحظة نظامية:</strong> يجب مطابقة النسخ الناتجة مع شروط العقد المسجل بمنصة "قوى" لتكون نافذة قانونياً لدى لجان الفصل العمالية كحجة قاطعة بالنزاع.
                      </div>
                    </div>
                  </div>

                  {/* Integration links shortcut widget */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                    <h3 className="text-xs font-bold text-slate-400 mb-3 block">الروابط السريعة للمنصات الحكومية 🇸🇦</h3>
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-bold text-slate-600">
                      <a href="https://qiwa.sa" target="_blank" rel="noreferrer" className="p-2 bg-slate-50 hover:bg-teal-50 border border-slate-100 rounded-lg text-center transition">منصة قوى (Qiwa)</a>
                      <a href="https://mudad.com.sa" target="_blank" rel="noreferrer" className="p-2 bg-slate-50 hover:bg-teal-50 border border-slate-100 rounded-lg text-center transition">منصة مدد (الأجور)</a>
                      <a href="https://gosi.gov.sa" target="_blank" rel="noreferrer" className="p-2 bg-slate-50 hover:bg-teal-50 border border-slate-100 rounded-lg text-center transition">التأمينات (GOSI)</a>
                      <a href="https://balady.gov.sa" target="_blank" rel="noreferrer" className="p-2 bg-slate-50 hover:bg-teal-50 border border-slate-100 rounded-lg text-center transition">بوابة بلدي (البلديات)</a>
                    </div>
                  </div>

                </div>

              </div>
              
            </div>
          )}

          {/* TAB 5: FINANCIALS & ESTIMATOR (Operating Taxes and Fee Calculator) */}
          {activeTab === 'expenses' && (
            <div className="space-y-6">
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Right Side: Expense requests and Claim input */}
                <div className="lg:col-span-4 space-y-6">
                  
                  {/* Expense Form */}
                  <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="border-b border-slate-100 pb-3 mb-4">
                      <h3 className="font-bold text-sm text-slate-800">قيد وتسجيل مصروفات تشغيلية</h3>
                      <p className="text-xs text-slate-400">تحديث ميزانية فواتير الرخص، الرواتب والعهد اليومية</p>
                    </div>

                    <form onSubmit={handleAddExpense} className="space-y-4 text-xs font-medium text-slate-600">
                      <div>
                        <label className="block mb-1 font-bold">بند/عنوان المصروفات</label>
                        <input 
                          type="text" 
                          value={newExpTitle}
                          onChange={(e) => setNewExpTitle(e.target.value)}
                          placeholder="مثلاً: تجديد سجل تجاري الموحد"
                          className="w-full text-xs bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block mb-1 font-bold">قيمة الفاتورة (SAR)</label>
                          <input 
                            type="number" 
                            value={newExpAmount || ''}
                            onChange={(e) => setNewExpAmount(Number(e.target.value))}
                            placeholder="المبلغ بالريال"
                            className="w-full text-xs bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-center font-mono"
                          />
                        </div>
                        <div>
                          <label className="block mb-1 font-bold">التصنيف المحاسبي</label>
                          <select 
                            value={newExpCategory}
                            onChange={(e) => setNewExpCategory(e.target.value as any)}
                            className="w-full text-xs bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                          >
                            <option value="gov_fees">رسوم وتراخيص حكومية</option>
                            <option value="salaries">أجور ومكافآت مدد</option>
                            <option value="rent">إيجارات مكاتب وعقارات</option>
                            <option value="marketing">تسويق وإشهار</option>
                            <option value="office_supplies">مكتب وأدوات تشغيل</option>
                            <option value="other">مصاريف عامة أخرى</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block mb-1 font-bold">الشخص المسؤول (مقدم الطلب)</label>
                        <input 
                          type="text" 
                          value={newExpSubmitter}
                          onChange={(e) => setNewExpSubmitter(e.target.value)}
                          className="w-full text-xs bg-slate-50 border border-slate-150 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                        />
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>تقييد في كشوف الحسابات</span>
                      </button>
                    </form>
                  </div>

                  {/* Expenses List */}
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs">
                    <h3 className="font-bold text-sm text-slate-800 mb-3">سجل المصروفات المعتمدة</h3>
                    
                    <div className="space-y-3 max-h-60 overflow-y-auto">
                      {expenses.map((exp) => (
                        <div key={exp.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-slate-800">{exp.title}</div>
                            <div className="text-[10px] text-slate-400 mt-0.5">التاريخ: {exp.date} • بواسطة: {exp.submittedBy}</div>
                          </div>
                          <span className="font-mono font-bold text-teal-700">{exp.amount.toLocaleString('ar-SA')} ر.س</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Left Side: Interactive Operational Saudi Gov Fee Simulator */}
                <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-6">
                  
                  <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 flex items-center gap-2">
                        <Calculator className="w-4.5 h-4.5 text-teal-600" />
                        <span>حاسبة التكاليف والرسوم الحكومية للمنشأة (Mawared Calc)</span>
                      </h3>
                      <p className="text-xs text-slate-400">إحصاء ومحاكاة رسوم رخص العمل، التأمينات والبلدي بوزارة العمل السعودية</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">١٠٠٪ دقيق ومتطابق</span>
                  </div>

                  <p className="text-xs text-slate-500 leading-relaxed">
                    من خلال هذا النموذج المتقدم، يمكنك معرفة التكاليف الدورية الإلزامية المطلوبة لتشغيل منشأتك لتفادي التجميد أو إيقاف الخدمات، والتحقق مسبقاً من الأعباء التشغيلية للعمالة الوافدة والمحلية:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-xl border border-slate-150">
                    
                    <div className="space-y-3 text-xs">
                      <h4 className="font-bold text-slate-700 border-b border-slate-200 pb-1 flex items-center gap-1">
                        <span>⚙</span>
                        <span>محددات المنشأة والعمالة</span>
                      </h4>
                      
                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">عدد الوافدين/المقيمين بالمنشأة</label>
                        <div className="flex items-center gap-2">
                          <input 
                            type="range" 
                            min="0" 
                            max="50" 
                            value={calcEmployeesExpat} 
                            onChange={(e) => setCalcEmployeesExpat(Number(e.target.value))}
                            className="flex-1 accent-teal-600"
                          />
                          <span className="font-mono bg-white border border-slate-200 px-3 py-1 rounded font-bold text-slate-800">{calcEmployeesExpat} عمال</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">إجمالي رواتب السعوديين (لحساب التأمينات 22%)</label>
                        <input 
                          type="number" 
                          value={calcGosiTotalSaudiSalaries} 
                          onChange={(e) => setCalcGosiTotalSaudiSalaries(Number(e.target.value))}
                          className="w-full text-xs p-2 bg-white border border-slate-200 rounded text-center font-mono font-bold"
                        />
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <h4 className="font-bold text-slate-700 border-b border-slate-200 pb-1 flex items-center gap-1">
                        <span>🏢</span>
                        <span>محددات المواقع الجغرافية والرخص</span>
                      </h4>

                      <div>
                        <label className="text-[11px] font-bold text-slate-600 block mb-1">رخصة بلدي - مساحة المحل/المستودع (متر مربع)</label>
                        <div className="flex items-center gap-2">
                          <input 
                            type="range" 
                            min="10" 
                            max="500" 
                            value={calcSelectedBaladySize} 
                            onChange={(e) => setCalcSelectedBaladySize(Number(e.target.value))}
                            className="flex-1 accent-teal-600"
                          />
                          <span className="font-mono bg-white border border-slate-200 px-3 py-1 rounded font-bold text-slate-800">{calcSelectedBaladySize} م²</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">نوع الشارع/النشاط (بلدي)</label>
                          <select 
                            value={calcBaladyZoneType}
                            onChange={(e) => setCalcBaladyZoneType(Number(e.target.value))}
                            className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded"
                          >
                            <option value="5">شارع فرعي (5 ر.س)</option>
                            <option value="10">شارع تجاري (10 ر.س)</option>
                            <option value="20">شارع شرياني رئيسي (20 ر.س)</option>
                          </select>
                        </div>
                        <div className="flex flex-col justify-end">
                          <label className="flex items-center gap-1.5 p-2 bg-white border border-slate-200 rounded cursor-pointer text-[10px]">
                            <input 
                              type="checkbox" 
                              checked={calcShowSijilBranch}
                              onChange={(e) => setCalcShowSijilBranch(e.target.checked)}
                              className="rounded text-teal-600"
                            />
                            <strong>لدي سجلات فرعية نشطة</strong>
                          </label>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Operational breakdown cost list */}
                  <div className="space-y-3.5">
                    <h3 className="text-xs font-bold text-slate-700 mb-1 block">جدول المحاكاة السنوي للرسوم:</h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      
                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl relative overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold block mb-1">المقابل المالي للوافدين (وزارة العمل)</span>
                        <div className="text-sm font-black text-slate-800 font-mono">{(totalExpatLevyYearly).toLocaleString('ar-SA')} ر.س <span className="text-[10px] text-slate-400 font-normal">/سنوياً</span></div>
                        <div className="text-[9px] text-amber-700 bg-amber-50 rounded p-1 mt-2">بواقع {calcEmployeesExpat * 800} ريال شهرياً كرسوم تشغيل</div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl relative overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold block mb-1">مؤسسة التأمينات GOSI (22% للسعوديين)</span>
                        <div className="text-sm font-black text-slate-800 font-mono">{(gosiMonthlyBill * 12).toLocaleString('ar-SA')} ر.س <span className="text-[10px] text-slate-400 font-normal">/سنوياً</span></div>
                        <div className="text-[9px] text-teal-700 bg-teal-50 rounded p-1 mt-2">يعزز حماية الأجور بمدد والمستحقات العمالية</div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl relative overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold block mb-1">رسوم إقامات عمالة (مقيم + وزارة الداخلية)</span>
                        <div className="text-sm font-black text-slate-800 font-mono">{(totalResidentCardYearly).toLocaleString('ar-SA')} ر.س <span className="text-[10px] text-slate-400 font-normal">/سنوياً</span></div>
                        <div className="text-[9px] text-slate-400 mt-2 block">رسوم مقيم متبخرة للعمالة الوافدة (650 ر.س للمشترك)</div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl relative overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold block mb-1">كروت العمل بوزارة الموارد</span>
                        <div className="text-sm font-black text-slate-800 font-mono">{(workPermitYearly).toLocaleString('ar-SA')} ر.س <span className="text-[10px] text-slate-400 font-normal">/سنوياً</span></div>
                        <div className="text-[9px] text-slate-400 mt-2 block">100 ريال لكل رخصة عمل لمقيم سنوياً</div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl relative overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold block mb-1">رسوم تراخيص بوابة بلدي</span>
                        <div className="text-sm font-black text-slate-800 font-mono">{(baladyLicenseFee).toLocaleString('ar-SA')} ر.س <span className="text-[10px] text-slate-400 font-normal">/سنوياً</span></div>
                        <div className="text-[9px] text-slate-400 mt-2 block">تطابق الحساب والمساحة الجغرافية للشارع التجاري</div>
                      </div>

                      <div className="p-4 bg-slate-50 border border-slate-150 rounded-xl relative overflow-hidden">
                        <span className="text-[10px] text-slate-400 font-bold block mb-1">سجل وبوابة وزارة التجارة</span>
                        <div className="text-sm font-black text-slate-800 font-mono">{(sijilAnnualFee).toLocaleString('ar-SA')} ر.س <span className="text-[10px] text-slate-400 font-normal">/سنوياً</span></div>
                        <div className="text-[9px] text-slate-400 mt-2 block">شاملة رسوم اشتراك الغرفة التجارية الفرعية</div>
                      </div>

                    </div>

                    {/* Total operational fee calculations result widget */}
                    <div className="p-5 bg-gradient-to-br from-teal-900 to-emerald-900 text-white rounded-2xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h4 className="text-xs text-teal-300 font-bold">مجموع التزامات المنشأة السنوية المحتسبة:</h4>
                        <p className="text-xs text-slate-300 mt-1">التقديرات لا تشمل الضرائب أو الغرامات الناتجة عن تأخير الامتثال</p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl md:text-3xl font-black font-mono">{totalCalculatedOperationalCostSAR.toLocaleString('ar-SA')} ر.س</div>
                        <span className="text-[10px] text-teal-400 font-bold tracking-wider">ما يقابل تقريباً {Math.round(totalCalculatedOperationalCostSAR / 12).toLocaleString('ar-SA')} ريال شهرياً</span>
                      </div>
                    </div>

                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 5: FINANCE MODULE */}
          {activeTab === 'finance' && (
            <FinanceModule role={role} language={language} />
          )}

          {/* TAB 6: INVENTORY MODULE */}
          {activeTab === 'inventory' && (
            <InventoryModule role={role} language={language} />
          )}

          {/* TAB 7: PROJECTS MODULE */}
          {activeTab === 'projects' && (
            <ProjectModule role={role} language={language} />
          )}

          {/* TAB 8: CRM MODULE */}
          {activeTab === 'crm' && (
            <CRMModule role={role} language={language} />
          )}

          {/* TAB 9: PRODUCTS & SERVICES CATALOG MODULE */}
          {activeTab === 'products_services' && (
            <ProductsServicesModule role={role} language={language} />
          )}

          {/* TAB 10: GOOGLE TASKS CLOUD WORKSPACE */}
          {activeTab === 'google_tasks' && (
            <GoogleTasksModule 
              role={role} 
              language={language} 
              documents={documents}
              crmClients={JSON.parse(localStorage.getItem('mawared_crm') || '[]')}
              employees={employees}
            />
          )}

          {/* TAB 11: GOOGLE DRIVE CLOUD STORAGE */}
          {activeTab === 'google_drive' && (
            <GoogleDriveModule 
              role={role} 
              language={language} 
              documents={documents}
              crmClients={JSON.parse(localStorage.getItem('mawared_crm') || '[]')}
              employees={employees}
            />
          )}

          {/* TAB 12: GOOGLE SHEETS CLOUD WORKSPACE */}
          {activeTab === 'google_sheets' && (
            <GoogleSheetsModule 
              role={role} 
              language={language} 
              documents={documents}
              crmClients={JSON.parse(localStorage.getItem('mawared_crm') || '[]')}
              employees={employees}
            />
          )}

        </div>

      </main>

      {/* Floating Global Compliance Toast Reminders */}
      {activeToast && (
        <div className={`fixed bottom-5 left-5 z-50 p-4 rounded-xl shadow-xl border flex items-center gap-3 animate-bounce max-w-sm ${
          activeToast.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' :
          activeToast.type === 'warning' ? 'bg-rose-50 border-rose-100 text-rose-900' :
          'bg-teal-50 border-teal-100 text-teal-900'
        }`} dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <div className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse shrink-0" />
          <div className="text-xs font-bold leading-normal">{activeToast.message}</div>
          <button 
            onClick={() => setActiveToast(null)} 
            className="text-slate-400 hover:text-slate-600 text-xs font-bold font-mono px-1.5 py-0.5 hover:bg-slate-100 rounded transition shrink-0"
          >
            ×
          </button>
        </div>
      )}

    </div>
  );
}
