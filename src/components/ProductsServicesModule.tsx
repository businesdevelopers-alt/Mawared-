import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  Plus, 
  Trash2, 
  Tag, 
  DollarSign, 
  CheckCircle, 
  XCircle, 
  FileLock2, 
  Wrench, 
  Activity, 
  Layers, 
  FolderOpen, 
  Edit3, 
  Award,
  Sparkles,
  Percent,
  TrendingUp,
  Boxes,
  Printer,
  Download,
  Building,
  Phone,
  Mail,
  ArrowLeft,
  Check,
  CheckSquare,
  Square
} from 'lucide-react';
import { ProductOrService, UserRole, AppLanguage, CRMClient } from '../types';

interface ProductsServicesModuleProps {
  role: UserRole;
  language: AppLanguage;
}

export default function ProductsServicesModule({ role, language }: ProductsServicesModuleProps) {
  const isAr = language === 'ar';
  const [searchTerm, setSearchTerm] = useState('');
  
  // Tab within products: 'all' | 'product' | 'service'
  const [typeFilter, setTypeFilter] = useState<'all' | 'product' | 'service'>('all');
  
  // Dialog state for adding or modifying items
  const [showAddForm, setShowAddForm] = useState(false);

  // --- Proposal Builder States ---
  const [showProposalBuilder, setShowProposalBuilder] = useState(false);
  const [isPrintingMode, setIsPrintingMode] = useState(false);
  
  // Client selection & details
  const [proposalClient, setProposalClient] = useState('');
  const [proposalClientContact, setProposalClientContact] = useState('');
  const [proposalTitle, setProposalTitle] = useState('عرض سعر فني ومالي لربط الأنظمة السحابية والامتثال');
  const [proposalTitleEn, setProposalTitleEn] = useState('Technical & Financial Proposal for Cloud Integration and Compliance');
  const [proposalNumber, setProposalNumber] = useState('');
  const [proposalDate, setProposalDate] = useState('2026-06-01');
  const [proposalValidity, setProposalValidity] = useState(30);
  const [proposalDiscount, setProposalDiscount] = useState<number>(0);
  const [includeVat, setIncludeVat] = useState(true);
  const [proposalLang, setProposalLang] = useState<'ar' | 'en' | 'bilingual'>('ar');
  
  // Custom Scope Notes
  const [scopeIntroAr, setScopeIntroAr] = useState('يرتبط هذا العرض بتقديم خدمات وحلول موارد لتمكين التحول الرقمي تماشياً مع رؤية السعودية ٢٠٣٠ ومتطلبات الامتثال الحكومية (قوى، مدد، التأمينات، الزكاة والجمارك).');
  const [scopeIntroEn, setScopeIntroEn] = useState('This proposal specifies digital solutions and services to enable institutional compliance under Saudi labor laws and cloud regulations.');

  // Core Products & Services Local State with initial templates
  const [items, setItems] = useState<ProductOrService[]>(() => {
    const cached = localStorage.getItem('mawared_products_services');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'ps-1',
        name_ar: 'نظام الفوترة الإلكترونية المتطابق مع هيئة الزكاة (المرحلة الثانية)',
        name_en: 'E-Invoicing SaaS Integration SDK (ZATCA Phase 2)',
        type: 'product',
        code: 'PRD-ZATCA-02',
        price: 18500,
        category_ar: 'الأنظمة المالية والامتثال',
        category_en: 'financial_compliance',
        description_ar: 'ربط برمجي فوري ومباشر مع فواتير (ZATCA) لإصدار وحفظ الفواتير الإلكترونية المشفرة وتبادلها وتوقيعها رقمياً.',
        description_en: 'Direct APIs and cryptographic signer matching Phase 2 clearance requirements for business transactions in Saudi Arabia.',
        status: 'active'
      },
      {
        id: 'ps-2',
        name_ar: 'باقة تدريب ومطابقة أنظمة قوى وتوطين النطاقات',
        name_en: 'Qiwa Compliance & Nitaqat Optimization Program',
        type: 'service',
        code: 'SVC-QIWA-COMP',
        price: 9500,
        category_ar: 'استشارات وتحليلات الموارد',
        category_en: 'hr_consultancy',
        description_ar: 'تهيئة ومحاكاة نسب التوطين السنوية، تدريب مدراء الموارد على رصد المعاملات، حماية الأجور، وتفادي المخالفات العمالية.',
        description_en: 'Continuous consultancy, dashboard simulation, workforce audits, and active recruitment guidance for local HR teams.',
        status: 'active'
      },
      {
        id: 'ps-3',
        name_ar: 'بوابة إدارة أصول الموظفين وعقود مَدَد التقنية',
        name_en: 'Mudad API Connector & WPS Automation Engine',
        type: 'product',
        code: 'PRD-MUDAD-CONN',
        price: 12000,
        category_ar: 'الأنظمة المالية والامتثال',
        category_en: 'financial_compliance',
        description_ar: 'ربط آلي مع منصة مدد لإرسال ملفات حماية الأجور WPS، الاستعلام عن نسب الالتزام، وتسوية البدلات والحسومات المتكررة.',
        description_en: 'Enterprise microservice allowing automated sync of payroll logs and GOSI variables directly from cloud records.',
        status: 'active'
      },
      {
        id: 'ps-4',
        name_ar: 'استشارات أمن وتقييم حماية السحابة الرقمية',
        name_en: 'Enterprise Cybersecurity Assessment & Cloud Audit',
        type: 'service',
        code: 'SVC-CYBER-AUD',
        price: 32000,
        category_ar: 'الدعم التقني والصيانة',
        category_en: 'it_engineering',
        description_ar: 'مراجعة أمنية شاملة للبنية التحتية، فحص منافذ جدار الحماية، كتابة سياسات التخزين، وحماية خوادم قواعد البيانات.',
        description_en: 'In-depth firewall audits, vulnerability mapping, and government compliance security checklist generation.',
        status: 'active'
      },
      {
        id: 'ps-5',
        name_ar: 'خادم مصفوفة سحابي مخصص (باقة التوطين التقنية)',
        name_en: 'Dedicated Localized Cloud Space - SaaS Node',
        type: 'product',
        code: 'PRD-CLD-NODE',
        price: 4800,
        category_ar: 'تعدين وتخزين الأصول',
        category_en: 'cloud_hosting',
        description_ar: 'خوادم سحابية افتراضية مستضافة داخل المملكة بموثوقية فائقة ومطابقة لتشريعات الأمن السيبراني ولائحة حماية البيانات الشخصية.',
        description_en: 'High-speed VPS instances hosted locally in Riyadh with redundant backups compliant with Saudi Personal Data Protection Law.',
        status: 'active'
      },
      {
        id: 'ps-6',
        name_ar: 'خدمة تهيئة وصياغة اللائحة الداخلية لمنصة قوى ورأس مال الموارد',
        name_en: 'Custom Saudi Labor Law Internal Policy Drafting',
        type: 'service',
        code: 'SVC-LBR-POLICY',
        price: 15000,
        category_ar: 'استشارات وتحليلات الموارد',
        category_en: 'hr_consultancy',
        description_ar: 'صياغة واعتماد اللوائح التنظيمية الداخلية للمنشأة لتأهيل الموظفين والموقعين والبدلات بما يتوافق مع تعديلات مكتب العمل السعودي.',
        description_en: 'Legal formulation and certification of corporate handbook policies optimized for Saudi labor law regulations.',
        status: 'inactive'
      }
    ];
  });

  // Selected item IDs checklist
  const [selectedItemIds, setSelectedItemIds] = useState<Record<string, boolean>>({});

  // Auto-generate proposal number and filter items on mount or change
  React.useEffect(() => {
    if (!proposalNumber) {
      setProposalNumber('MWR-26-' + Math.floor(1000 + Math.random() * 9000));
    }
  }, [proposalNumber]);

  // Pre-load CRM Clients from localStorage to integrate proposals with active clients
  const crmClientsList = React.useMemo<CRMClient[]>(() => {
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

  // Set default selected items as all active elements in current load
  React.useEffect(() => {
    if (Object.keys(selectedItemIds).length === 0 && items.length > 0) {
      const activeMap: Record<string, boolean> = {};
      items.forEach(it => {
        if (it.status === 'active') {
          activeMap[it.id] = true;
        }
      });
      setSelectedItemIds(activeMap);
    }
  }, [items]);

  // Inputs Form States
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [type, setType] = useState<'product' | 'service'>('product');
  const [code, setCode] = useState('');
  const [price, setPrice] = useState<number>(5000);
  const [categoryAr, setCategoryAr] = useState('الأنظمة المالية والامتثال');
  const [categoryEn, setCategoryEn] = useState('financial_compliance');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');

  const saveToLocal = (updatedList: ProductOrService[]) => {
    setItems(updatedList);
    localStorage.setItem('mawared_products_services', JSON.stringify(updatedList));
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'observer') {
      alert(isAr ? 'عذراً، بصفتك مراقب لا يمكنك إضافة عناصر إلى الدليل!' : 'Observer permission level restrains creation of products or services.');
      return;
    }
    if (!nameAr || !nameEn || !code || price <= 0) {
      alert(isAr ? 'برجاء التحقق من المدخلات وملء التفاصيل باللغتين!' : 'Please check input fields and provide names in both languages.');
      return;
    }

    const newItem: ProductOrService = {
      id: 'ps-' + Date.now(),
      name_ar: nameAr,
      name_en: nameEn,
      type,
      code: code.toUpperCase(),
      price: Number(price),
      category_ar: categoryAr,
      category_en: categoryEn,
      description_ar: descriptionAr,
      description_en: descriptionEn,
      status
    };

    saveToLocal([newItem, ...items]);
    
    // Reset Form & Dialog
    setNameAr('');
    setNameEn('');
    setCode('');
    setPrice(5000);
    setDescriptionAr('');
    setDescriptionEn('');
    setShowAddForm(false);
  };

  const handleDeleteItem = (id: string, name: string) => {
    if (role !== 'admin') {
      alert(isAr ? 'صلاحية حذف أو شطب الخدمات والمنتجات مقتصرة على المدير العام!' : 'Fiduciary rules restrict product catalog deletions to Administrative roles.');
      return;
    }
    if (confirm(isAr ? `هل أنت متأكد من شطب (${name}) وفصله عن خدمات الاستعلام الفعالة؟` : `Are you sure you want to delete ${name}?`)) {
      const filtered = items.filter(it => it.id !== id);
      saveToLocal(filtered);
    }
  };

  const toggleStatus = (id: string) => {
    if (role === 'observer') return;
    const updated = items.map(it => {
      if (it.id === id) {
        return {
          ...it,
          status: it.status === 'active' ? 'inactive' : 'active' as 'active' | 'inactive'
        };
      }
      return it;
    });
    saveToLocal(updated);
  };

  // Calculations for analytical summary metrics
  const totalProducts = items.filter(it => it.type === 'product').length;
  const totalServices = items.filter(it => it.type === 'service').length;
  
  const activeItemsCount = items.filter(it => it.status === 'active').length;
  const avgPrice = items.length ? Math.round(items.reduce((acc, it) => acc + it.price, 0) / items.length) : 0;
  
  // Highest evaluated offering
  const maxValuedItem = items.length ? [...items].sort((a,b) => b.price - a.price)[0] : null;

  // Filter lists based on Search & tabs
  const filteredList = items.filter(it => {
    const title = isAr ? it.name_ar : it.name_en;
    const cat = isAr ? it.category_ar : it.category_en;
    const desc = isAr ? it.description_ar : it.description_en;
    
    const matchesSearch = title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          it.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          cat.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          desc.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = typeFilter === 'all' || it.type === typeFilter;

    return matchesSearch && matchesType;
  });

  // Calculations and formatting for the active catalog proposal PDF generator
  const selectedItemsList = React.useMemo(() => {
    return items.filter(it => it.status === 'active' && !!selectedItemIds[it.id]);
  }, [items, selectedItemIds]);

  const subtotal = React.useMemo(() => {
    return selectedItemsList.reduce((sum, it) => sum + it.price, 0);
  }, [selectedItemsList]);

  const discountAmount = React.useMemo(() => {
    return Math.round((subtotal * proposalDiscount) / 100);
  }, [subtotal, proposalDiscount]);

  const subtotalAfterDiscount = subtotal - discountAmount;

  const vatAmount = React.useMemo(() => {
    return includeVat ? Math.round(subtotalAfterDiscount * 0.15) : 0;
  }, [includeVat, subtotalAfterDiscount]);

  const grandTotal = subtotalAfterDiscount + vatAmount;

  // --- HTML Official Proposal Layout Builder Render ---
  const renderProposalBuilder = () => {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-800 p-4 md:p-6 select-none" dir="rtl">
        {/* Floating Editor Header Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs mb-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowProposalBuilder(false)}
              className="p-2 bg-slate-50 hover:bg-slate-100 rounded-xl transition border border-slate-200 text-slate-600 cursor-pointer"
              title="الرجوع إلى الفهرس"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="text-right">
              <h2 className="text-sm font-black text-slate-900 flex items-center gap-1.5 leading-none">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>مصمم عروض الأسعار والاتفاقيات الفنية المعتمدة</span>
              </h2>
              <p className="text-[10px] text-slate-400 mt-1 font-sans">
                صمم وراجع عروض أسعار متكاملة مستوحاة من أسعار الدليل ثم صدرها كملفات PDF رسمية متوافقة مع متطلبات الامتثال.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 pl-1">لغة الوثيقة:</span>
            <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
              <button
                type="button"
                onClick={() => setProposalLang('ar')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${proposalLang === 'ar' ? 'bg-white text-slate-800 shadow-2xs border border-slate-200/10' : 'text-slate-400'}`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setProposalLang('en')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${proposalLang === 'en' ? 'bg-white text-slate-800 shadow-2xs border border-slate-200/10' : 'text-slate-400'}`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setProposalLang('bilingual')}
                className={`px-2.5 py-1 rounded-md text-[10px] font-bold transition cursor-pointer ${proposalLang === 'bilingual' ? 'bg-white text-slate-800 shadow-2xs border border-slate-200/10' : 'text-slate-400'}`}
              >
                ثنائي اللغة
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                if (selectedItemsList.length === 0) {
                  alert('الرجاء اختيار بند واحد على الأقل لتضمينه في عرض السعر المولد!');
                  return;
                }
                setIsPrintingMode(true);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 shadow-sm shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>معاينة وتصدير PDF</span>
            </button>
          </div>
        </div>

        {/* Builder Work Area Split screen */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Controls Sidebar (35% columns) */}
          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-5 max-h-[calc(100vh-140px)] overflow-y-auto text-right">
            
            {/* Quick Prefill from CRM Client */}
            <div className="space-y-1.5">
              <label className="block text-[10px] font-extrabold text-slate-400 uppercase tracking-wide">الدمج والربط التلقائي مع عملاء CRM:</label>
              <select
                onChange={(e) => {
                  const targetId = e.target.value;
                  if (!targetId) return;
                  const c = crmClientsList.find(client => client.id === targetId);
                  if (c) {
                    setProposalClient(c.name);
                    setProposalClientContact(c.phone || c.email);
                    setProposalTitle(`عرض سعر متكامل ومخصص لحلول جهة: ${c.name}`);
                  }
                }}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 font-bold text-right"
              >
                <option value="">-- اختر عميل CRM لاستيراد تفاصيله آلياً --</option>
                {crmClientsList.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.stage === 'won' ? 'مكسب' : c.stage === 'proposal' ? 'تقديم عرض' : 'محتمل'})
                  </option>
                ))}
              </select>
              <p className="text-[9px] text-slate-400 block pb-1 border-b border-slate-100">💡 يسحب هذا النظام معلومات العروض المعتمدة والاتصال لربطها بملفات العملاء النشطة.</p>
            </div>

            {/* Target Client Details */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-slate-800">بيانات العميل المستهدف</h3>
              
              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1">اسم المنشأة أو العميل الجديد:</label>
                <input
                  type="text"
                  value={proposalClient}
                  onChange={(e) => setProposalClient(e.target.value)}
                  placeholder="مثال: المجلس التنسيقي لشركات حجاج الداخل"
                  className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 font-bold text-right"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1">بيانات التواصل والبريد/الهاتف:</label>
                <input
                  type="text"
                  value={proposalClientContact}
                  onChange={(e) => setProposalClientContact(e.target.value)}
                  placeholder="info@mci-partner.sa / 920005432"
                  className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 font-mono text-left"
                />
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Proposal Config Details */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-slate-800">تفاصيل ومقاييس الوثيقة</h3>
              
              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1">موضوع العرض (بالعربية):</label>
                <input
                  type="text"
                  value={proposalTitle}
                  onChange={(e) => setProposalTitle(e.target.value)}
                  className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 font-bold text-right"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1">Proposal Subject (English):</label>
                <input
                  type="text"
                  value={proposalTitleEn}
                  onChange={(e) => setProposalTitleEn(e.target.value)}
                  className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-left font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1">رقم العرض الصادر:</label>
                  <input
                    type="text"
                    value={proposalNumber}
                    onChange={(e) => setProposalNumber(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1">تاريخ العرض:</label>
                  <input
                    type="date"
                    value={proposalDate}
                    onChange={(e) => setProposalDate(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1">منح خصم تجاري (%):</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={proposalDiscount}
                    onChange={(e) => setProposalDiscount(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-center font-bold font-mono text-emerald-700"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-bold mb-1">صلاحية العرض (أيام):</label>
                  <input
                    type="number"
                    value={proposalValidity}
                    onChange={(e) => setProposalValidity(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-1.5 text-center font-bold"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="includeVat"
                  checked={includeVat}
                  onChange={(e) => setIncludeVat(e.target.checked)}
                  className="rounded text-teal-605 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                />
                <label htmlFor="includeVat" className="text-[11px] font-bold text-slate-700 select-none cursor-pointer">
                  تطبيق ضريبة القيمة المضافة (15% VAT)
                </label>
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Custom Intro Scope */}
            <div className="space-y-3">
              <h3 className="text-xs font-black text-slate-800">مقدمة نطاق العمل والاتفاقية</h3>
              
              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1">نص المقدمة (عربي):</label>
                <textarea
                  value={scopeIntroAr}
                  onChange={(e) => setScopeIntroAr(e.target.value)}
                  className="w-full h-16 text-[10px] bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-right"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-bold mb-1">Intro Policy (English):</label>
                <textarea
                  value={scopeIntroEn}
                  onChange={(e) => setScopeIntroEn(e.target.value)}
                  className="w-full h-16 text-[10px] bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:border-teal-500 text-left font-sans"
                />
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Selector Checklist */}
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black text-slate-800 text-right">المنتجات النشطة لتضمينها بالعرض</h3>
                <span className="text-[10px] font-mono font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full">المضمّنة ({selectedItemsList.length})</span>
              </div>

              <div className="space-y-2 max-h-60 overflow-y-auto p-1.5 bg-slate-50 rounded-lg border border-slate-150">
                {items.filter(it => it.status === 'active').map(it => {
                  const isChecked = !!selectedItemIds[it.id];
                  return (
                    <div 
                      key={it.id}
                      onClick={() => {
                        setSelectedItemIds(prev => ({
                          ...prev,
                          [it.id]: !prev[it.id]
                        }));
                      }}
                      className={`p-2.5 rounded-lg border transition text-right cursor-pointer flex items-center justify-between select-none ${
                        isChecked 
                          ? 'bg-white border-teal-500/80 shadow-3xs' 
                          : 'bg-slate-50/50 hover:bg-white border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 max-w-[80%] flex-row-reverse text-right">
                        <div className="shrink-0 pl-1.5">
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-teal-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] block font-black text-slate-800 truncate">
                            {isAr ? it.name_ar : it.name_en}
                          </span>
                          <span className="text-[8px] font-bold font-mono text-slate-400 block">
                            {it.code} • {it.price.toLocaleString()} ر.س
                          </span>
                        </div>
                      </div>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${it.type === 'product' ? 'bg-emerald-50 text-emerald-800' : 'bg-sky-50 text-sky-800'}`}>
                        {it.type === 'product' ? 'منتج' : 'عمل استشاري'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Right Live Preview Sheet Container (65% columns) */}
          <div className="lg:col-span-8 flex flex-col items-center">
            
            {/* Sheet layout styling a typical premium A4 report letterhead */}
            <div className="w-full bg-white border border-slate-350 shadow-lg p-6 md:p-12 rounded-2xl text-slate-950 text-right leading-relaxed" style={{ minHeight: '850px', maxWidth: '820px' }}>
              
              {/* Official Header */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5 mb-5 select-text">
                <div>
                  <div className="flex items-center gap-1.5 justify-start">
                    <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white font-black font-mono shadow-inner text-sm">
                      M
                    </div>
                    <div className="text-right">
                      <h1 className="text-xs font-black text-slate-950 tracking-tight leading-none">أنظمة موارد السحابية والحلول الرقمية المتكاملة</h1>
                      <span className="text-[8px] uppercase font-bold text-slate-400 block tracking-widest font-sans mt-1">Mawared Cloud Solutions</span>
                    </div>
                  </div>
                  <div className="mt-3 text-[9px]/tight text-slate-500 space-y-0.5 font-sans font-bold">
                    <p>صادر عن إدارة تقنية المعلومات والامتثال لتراخيص النظم والبرمجيات</p>
                    <p>المملكة العربية السعودية، الرياض • هاتف موحد: ٩٢٠٠٠٥٤٣٢</p>
                    <p>الرقم الضريبي الموحد للمنشأة: ٣١١٢٥٦٤٢١١٠٠٠٠٣</p>
                  </div>
                </div>

                <div className="text-left space-y-0.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200 font-mono" style={{ direction: 'ltr' }}>
                  <div className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">PROPOSAL MEMORANDUM</div>
                  <div className="text-[10px] font-bold text-slate-900">REF: <span className="text-teal-700">{proposalNumber || '---'}</span></div>
                  <div className="text-[8px] text-slate-500">DATE: {proposalDate}</div>
                  <div className="text-[8px] text-slate-500">VALID: {proposalValidity} Days</div>
                </div>
              </div>

              {/* Title / Header banner */}
              <div className="bg-slate-900 text-white rounded-xl p-4 mb-5 text-center shadow-xs">
                {proposalLang !== 'en' && (
                  <h2 className="text-xs md:text-sm font-black tracking-wide leading-relaxed">
                    {proposalTitle}
                  </h2>
                )}
                {proposalLang !== 'ar' && (
                  <h2 className="text-[10px] md:text-xs font-sans font-bold tracking-tight mt-0.5 leading-relaxed text-slate-205">
                    {proposalTitleEn}
                  </h2>
                )}
              </div>

              {/* Client & Target Section */}
              <div className="grid grid-cols-2 gap-4 mb-5 text-[10px] leading-snug select-text text-right">
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                  <span className="font-extrabold text-[8px] text-teal-850 uppercase block mb-1">السادة الجهة المستهدفة بالدراسة / Client Entity:</span>
                  <div className="font-black text-slate-900 text-xs">{proposalClient || '---'}</div>
                  <div className="font-sans font-bold text-slate-500 p-0.5">{proposalClientContact || '---'}</div>
                </div>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-left" style={{ direction: 'ltr' }}>
                  <span className="font-extrabold text-[8px] text-teal-850 uppercase block mb-1">Issuer Representative Details:</span>
                  <div className="font-black text-slate-900 text-xs">عمّار بن عبدالعزيز</div>
                  <div className="font-sans font-bold text-slate-500 text-left">digital-ops@mawared-tech.sa</div>
                </div>
              </div>

              {/* Scope Introduction */}
              <div className="p-3.5 rounded-xl border border-dashed border-slate-300 space-y-1 mb-5 text-right bg-teal-50/5 select-text">
                {proposalLang !== 'en' && (
                  <p className="text-[10px] text-slate-800 leading-relaxed">
                    📝 <strong>مقدمة العرض ونطاق العمل:</strong> {scopeIntroAr}
                  </p>
                )}
                {proposalLang !== 'ar' && (
                  <p className="text-[9px] text-slate-800 font-sans leading-relaxed text-left">
                    📝 <strong>Scope Intro:</strong> {scopeIntroEn}
                  </p>
                )}
              </div>

              {/* Dynamic Items Table */}
              <div className="border border-slate-250 rounded-xl overflow-hidden mb-5 select-text">
                <table className="w-full text-[9px] text-right border-collapse text-slate-950">
                  <thead>
                    <tr className="bg-slate-50 text-slate-800 border-b border-slate-250">
                      <th className="p-2 font-bold w-10 text-center">م</th>
                      <th className="p-2 font-bold text-slate-900">الكود / SKU</th>
                      <th className="p-2 font-bold text-slate-900">تفاصيل المنتج والحلول السحابية</th>
                      <th className="p-2 font-bold text-slate-900 text-left">القيمة المرجعية</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedItemsList.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="p-8 text-center text-slate-400 font-bold bg-slate-50/30">
                          [ لم يتم اختيار أي عناصر. يرجى تحديد الخيارات في القائمة الجانبية ]
                        </td>
                      </tr>
                    ) : (
                      selectedItemsList.map((it, idx) => (
                        <tr key={it.id} className="border-b border-slate-150 last:border-0 hover:bg-slate-50/20 text-slate-950">
                          <td className="p-2 text-center font-mono text-slate-550 font-bold">{idx + 1}</td>
                          <td className="p-2 font-mono text-[8.5px] text-slate-600 font-extrabold">{it.code}</td>
                          <td className="p-2 text-slate-950 font-sans text-right">
                            {proposalLang !== 'en' && <div className="font-extrabold text-slate-950 text-[9.5px]/tight">{it.name_ar}</div>}
                            {proposalLang !== 'ar' && <div className="font-sans font-bold text-slate-850 text-[9px]/tight">{it.name_en}</div>}
                            {proposalLang === 'bilingual' && (
                              <div className="text-[8.5px] text-slate-500 pt-0.5 font-normal">
                                {it.description_en}
                              </div>
                            )}
                            {proposalLang !== 'bilingual' && (
                              <div className="text-[8.5px] text-slate-500 pt-0.5 font-normal">
                                {proposalLang === 'ar' ? it.description_ar : it.description_en}
                              </div>
                            )}
                          </td>
                          <td className="p-2 text-left font-mono font-black text-slate-900 whitespace-nowrap">{it.price.toLocaleString('en-US')} ر.س</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Calculations module */}
              <div className="flex justify-end mb-5 select-text">
                <div className="w-80 bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-[10px] space-y-2 leading-none text-right">
                  <div className="flex justify-between items-center text-slate-550">
                    <span>المجموع الفرعي لعروض الأسعار:</span>
                    <span className="font-mono font-bold">{subtotal.toLocaleString('en-US')} ر.س</span>
                  </div>
                  
                  {proposalDiscount > 0 && (
                    <div className="flex justify-between items-center text-emerald-700 font-medium">
                      <span>الخصم الاستثنائي الخاص ({proposalDiscount}%):</span>
                      <span className="font-mono font-bold font-sans">-{discountAmount.toLocaleString('en-US')} ر.س</span>
                    </div>
                  )}

                  {includeVat && (
                    <div className="flex justify-between items-center text-slate-550 border-b border-slate-200 pb-2">
                      <span>ضريبة القيمة المضافة الإضافية (15%):</span>
                      <span className="font-mono font-bold">{vatAmount.toLocaleString('en-US')} ر.س</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center text-slate-950 font-black text-[11px] pt-1">
                    <span>الصافي الإجمالي المستحق:</span>
                    <span className="font-mono text-teal-800 text-[12px]">{grandTotal.toLocaleString('en-US')} ريال سعودي</span>
                  </div>
                </div>
              </div>

              {/* Rules and Official Signatures */}
              <div className="grid grid-cols-2 gap-5 pt-5 border-t border-slate-300 text-[8.5px] text-slate-500 leading-relaxed border-collapse text-right select-text">
                <div>
                  <h4 className="font-black text-slate-800 border-b border-slate-200 pb-1 mb-1">الشروط والأحكام والامتثال</h4>
                  <p>• هذا العرض سارٍ لمدة {proposalValidity} يوماً من تاريخ التحرير المكتوب في أعلى الوثيقة.</p>
                  <p>• يُقدم العرض التقني وفقاً لمعايير منصات القوى ومنظومة مُدد السعودية وقواعد الامتثال المعمول بها.</p>
                  <p>• يخضع سداد الفواتير وعروض الأكواد للمرحلة الثانية من الزكاة والجمارك (فاتورة).</p>
                </div>
                <div className="flex flex-col justify-between items-end text-left" style={{ direction: 'rtl' }}>
                  <div className="w-full text-center border border-slate-200 p-2.5 rounded-xl bg-slate-50/30 relative min-h-[90px] flex flex-col justify-between select-none">
                    <span className="text-[7.5px] font-black text-slate-400">ختم واعتماد مجموعة موارد لحماية تراخيص الأنظمة</span>
                    
                    {/* Visual Stamp emulation */}
                    <div className="absolute right-5 bottom-1.5 w-[50px] h-[50px] rounded-full border border-dashed border-teal-600/35 flex items-center justify-center text-[7px] text-teal-600 font-extrabold p-1.5 translate-x-1 rotate-12 bg-white/20 select-none">
                      <div className="border border-teal-600/15 rounded-full p-1 text-center scale-90 leading-none">
                        خاتم موارد
                        <br />Mawared
                      </div>
                    </div>

                    <div className="text-[10px] font-extrabold text-slate-850 mt-4 leading-none">عمر ناصر القحطاني</div>
                    <div className="text-[8px] text-slate-400 leading-none mt-1">المدير العام والتنفيذي للتكامل الفني والامتثال</div>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    );
  };

  // Render pure print layout page triggered by window.print()
  const renderPrintView = () => {
    return (
      <div className="min-h-screen bg-white text-slate-950 p-0 md:p-8" dir="rtl">
        {/* Floating print menu action panel (completely hidden during physical page output via print:hidden) */}
        <div className="print:hidden bg-slate-900 border border-slate-800 text-white p-3.5 rounded-2xl mb-6 flex items-center justify-between shadow-lg max-w-[820px] mx-auto text-xs font-bold select-none">
          <div className="flex items-center gap-2 text-right">
            <button
              type="button"
              onClick={() => setIsPrintingMode(false)}
              className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700/80 rounded-xl transition border border-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>الرجوع للوحة التعديل</span>
            </button>
            <span className="text-[10px] text-slate-400 font-medium">🔬 المعاينة النهائية للصفحة قبل تصدير PDF وحفظ العرض المالي للتراخيص والأكواد.</span>
          </div>

          <button
            type="button"
            onClick={() => {
              window.print();
            }}
            className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-sm text-xs font-black text-white"
          >
            <Printer className="w-4.5 h-4.5" />
            <span>طباعة وتصدير PDF الآن</span>
          </button>
        </div>

        {/* Pure standard A4 Sheet structure printed seamlessly */}
        <div className="print:shadow-none print:border-0 print:p-0 bg-white border border-slate-300 p-8 md:p-12 mx-auto max-w-[820px] text-xs font-medium leading-normal text-slate-950 print:max-w-full print:bg-white select-text text-right">
          
          {/* Header */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5 mb-5 select-text">
            <div>
              <div className="flex items-center gap-1.5 justify-start">
                <div className="w-8 h-8 rounded-lg bg-teal-600 flex items-center justify-center text-white font-black font-mono shadow-inner text-sm">
                  M
                </div>
                <div className="text-right">
                  <h1 className="text-xs font-black text-slate-950 tracking-tight leading-none">أنظمة موارد السحابية والحلول الرقمية المتكاملة</h1>
                  <span className="text-[8px] uppercase font-bold text-slate-400 block tracking-widest font-sans mt-1">Mawared Cloud Solutions</span>
                </div>
              </div>
              <div className="mt-3 text-[9px]/tight text-slate-500 space-y-0.5 font-sans font-bold">
                <p>صادر عن إدارة تقنية المعلومات والامتثال لتراخيص النظم والبرمجيات</p>
                <p>المملكة العربية السعودية، الرياض • هاتف موحد: ٩٢٠٠٠٥٤٣٢</p>
                <p>الرقم الضريبي الموحد للمنشأة: ٣١١٢٥٦٤٢١١٠٠٠٠٣</p>
              </div>
            </div>

            <div className="text-left space-y-0.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200 font-mono" style={{ direction: 'ltr' }}>
              <div className="text-[7px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">PROPOSAL MEMORANDUM</div>
              <div className="text-[10px] font-bold text-slate-900">REF: <span className="text-teal-700">{proposalNumber || '---'}</span></div>
              <div className="text-[8px] text-slate-500">DATE: {proposalDate}</div>
              <div className="text-[8px] text-slate-500">VALID: {proposalValidity} Days</div>
            </div>
          </div>

          {/* Title banner */}
          <div className="bg-slate-900 text-white rounded-xl p-4 mb-5 text-center">
            {proposalLang !== 'en' && (
              <h2 className="text-xs md:text-sm font-black tracking-wide leading-relaxed">
                {proposalTitle}
              </h2>
            )}
            {proposalLang !== 'ar' && (
              <h2 className="text-[10px] md:text-xs font-sans font-bold tracking-tight mt-0.5 leading-relaxed text-slate-200">
                {proposalTitleEn}
              </h2>
            )}
          </div>

          {/* Client & Target Section */}
          <div className="grid grid-cols-2 gap-4 mb-5 text-[10px] leading-snug select-text text-right">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <span className="font-extrabold text-[8px] text-teal-850 uppercase block mb-1">السادة الجهة المستهدفة بالدراسة / Client Entity:</span>
              <div className="font-black text-slate-900 text-xs">{proposalClient || '---'}</div>
              <div className="font-sans font-bold text-slate-500 p-0.5">{proposalClientContact || '---'}</div>
            </div>
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-left" style={{ direction: 'ltr' }}>
              <span className="font-extrabold text-[8px] text-teal-850 uppercase block mb-1">Issuer Representative Details:</span>
              <div className="font-black text-slate-900 text-xs">عمّار بن عبدالعزيز</div>
              <div className="font-sans font-bold text-slate-500 text-left">digital-ops@mawared-tech.sa</div>
            </div>
          </div>

          {/* Scope Intro */}
          <div className="p-3.5 rounded-xl border border-dashed border-slate-350 space-y-1 mb-5 select-text">
            {proposalLang !== 'en' && (
              <p className="text-[9.5px] text-slate-900 leading-relaxed">
                📝 <strong>مقدمة العرض ونطاق العمل:</strong> {scopeIntroAr}
              </p>
            )}
            {proposalLang !== 'ar' && (
              <p className="text-[9px] text-slate-900 font-sans leading-relaxed text-left">
                📝 <strong>Scope Intro:</strong> {scopeIntroEn}
              </p>
            )}
          </div>

          {/* Items Table */}
          <div className="border border-slate-300 rounded-xl overflow-hidden mb-5 select-text">
            <table className="w-full text-[9px] text-right border-collapse text-slate-950">
              <thead>
                <tr className="bg-slate-50 text-slate-800 border-b border-slate-300">
                  <th className="p-2 font-bold w-10 text-center">م</th>
                  <th className="p-2 font-bold text-slate-900 font-sans">الكود / SKU</th>
                  <th className="p-2 font-bold text-slate-900">تفاصيل الباقة والمميزات البرمجية</th>
                  <th className="p-2 font-bold text-slate-900 text-left">القيمة المرجعية</th>
                </tr>
              </thead>
              <tbody>
                {selectedItemsList.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-400 font-bold bg-slate-50/20">
                      [ لم يتم إرفاق أي بنود ]
                    </td>
                  </tr>
                ) : (
                  selectedItemsList.map((it, idx) => (
                    <tr key={it.id} className="border-b border-slate-200 last:border-0 text-slate-950">
                      <td className="p-2 text-center font-mono text-slate-550 font-bold">{idx + 1}</td>
                      <td className="p-2 font-mono text-[8.5px] text-slate-600 font-extrabold">{it.code}</td>
                      <td className="p-2 text-slate-950 font-sans text-right">
                        {proposalLang !== 'en' && <div className="font-extrabold text-[10px] text-slate-950">{it.name_ar}</div>}
                        {proposalLang !== 'ar' && <div className="font-sans font-bold text-slate-850 text-[9px]/tight">{it.name_en}</div>}
                        {proposalLang === 'bilingual' && (
                          <div className="text-[8.5px] text-slate-500 pt-0.5">
                            {it.description_en}
                          </div>
                        )}
                        {proposalLang !== 'bilingual' && (
                          <div className="text-[8.5px] text-slate-500 pt-0.5">
                            {proposalLang === 'ar' ? it.description_ar : it.description_en}
                          </div>
                        )}
                      </td>
                      <td className="p-2 text-left font-mono font-bold text-slate-905 whitespace-nowrap">{it.price.toLocaleString('en-US')} ر.س</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Calculations */}
          <div className="flex justify-end mb-5 select-text">
            <div className="w-80 bg-slate-50 p-3 rounded-xl border border-slate-200 text-[9px] space-y-1.5 leading-none">
              <div className="flex justify-between items-center text-slate-550">
                <span>المجموع الفرعي لعروض الأسعار:</span>
                <span className="font-mono font-bold">{subtotal.toLocaleString('en-US')} ر.س</span>
              </div>
              
              {proposalDiscount > 0 && (
                <div className="flex justify-between items-center text-emerald-700 font-medium">
                  <span>الخصم الاستثنائي الخاص ({proposalDiscount}%):</span>
                  <span className="font-mono font-bold">-{discountAmount.toLocaleString('en-US')} ر.س</span>
                </div>
              )}

              {includeVat && (
                <div className="flex justify-between items-center text-slate-550 border-b border-slate-200 pb-1.5">
                  <span>ضريبة القيمة المضافة الإجمالية (15%):</span>
                  <span className="font-mono font-bold">{vatAmount.toLocaleString('en-US')} ر.س</span>
                </div>
              )}

              <div className="flex justify-between items-center text-slate-905 font-black text-[10.5px] pt-1 mt-1 border-t border-slate-200">
                <span>الصافي الإجمالي المستحق:</span>
                <span className="font-mono text-teal-800 text-[11.5px]">{grandTotal.toLocaleString('en-US')} ريال سعودي</span>
              </div>
            </div>
          </div>

          {/* Signatures and stamps */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-300 text-[8px] text-slate-500 leading-relaxed border-collapse text-right select-text">
            <div>
              <h4 className="font-black text-slate-800 border-b border-slate-200 pb-1 mb-1">الشروط والأحكام والامتثال</h4>
              <p>• هذا العرض سارٍ لمدة {proposalValidity} يوماً من تاريخ التحرير المكتوب في أعلى الوثيقة.</p>
              <p>• يُقدم العرض التقني وفقاً لمعايير منصات القوى ومنظومة مُدد السعودية وقواعد الامتثال المعمول بها.</p>
              <p>• يخضع سداد الفواتير وعروض الأكواد للمرحلة الثانية من الزكاة والجمارك (فاتورة).</p>
            </div>
            <div className="flex flex-col justify-between items-end text-left" style={{ direction: 'rtl' }}>
              <div className="w-full text-center border border-slate-250 p-2 rounded-xl bg-slate-50/10 relative min-h-[85px] flex flex-col justify-between select-none">
                <span className="text-[7.5px] font-black text-slate-400">ختم واعتماد مجموعة موارد لحماية تراخيص الأنظمة</span>
                
                {/* Stamp visual symbol */}
                <div className="absolute right-4 bottom-1 w-[45px] h-[45px] rounded-full border border-dashed border-teal-600/35 flex items-center justify-center text-[6px] text-teal-600 font-extrabold p-1 translate-x-1 rotate-12 bg-white/10 select-none">
                  <div className="border border-teal-600/15 rounded-full p-0.5 text-center scale-90 leading-none">
                    خاتم موارد
                    <br />Mawared
                  </div>
                </div>

                <div className="text-[9.5px] font-extrabold text-slate-800 mt-4 leading-none animate-pulse">عمر ناصر القحطاني</div>
                <div className="text-[7.5px] text-slate-405 leading-none mt-1">المدير العام والتنفيذي للتكامل الفني والامتثال</div>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  };

  // Switch Intercept: If showProposalBuilder is active, swap standard catalog page for the custom views
  if (showProposalBuilder) {
    if (isPrintingMode) {
      return renderPrintView();
    }
    return renderProposalBuilder();
  }

  return (
    <div className="space-y-6 text-right" dir={isAr ? 'rtl' : 'ltr'}>
      
      {/* 🌟 MODULE DASHBOARD HEADER */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-base md:text-lg font-black text-slate-900 flex items-center gap-2 justify-end md:justify-start">
            <ShoppingBag className="w-5 h-5 text-teal-600" />
            <span>{isAr ? 'قائمة المنتجات والخدمات الاستباقية' : 'Enterprise Product & Service Catalog'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {isAr 
              ? 'إدارة عروض المنشأة وحلول الدعم التقني والسحابة وبرمجيات الامتثال لمطابقة متطلبات العملاء وتسهيل تسجيل فواتير المبيعات.'
              : 'Classify and catalog SaaS products, APIs, and advisory packages to streamline legal sales & billing workflows.'}
          </p>
        </div>

        {/* Actions layout for creation & proposals */}
        <div className="flex flex-wrap gap-2 self-end md:self-auto shrink-0">
          <button
            onClick={() => setShowProposalBuilder(true)}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 border border-slate-705 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
          >
            <Printer className="w-4 h-4 text-emerald-400" />
            <span>{isAr ? 'صياغة وتصدير عرض سعر (PDF)' : 'Build Proposal (PDF)'}</span>
          </button>

          {role !== 'observer' && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isAr ? 'إدراج منتج أو خدمة جديدة' : 'Add Product or Service'}</span>
            </button>
          )}
        </div>
      </div>

      {/* 📊 SUMMARY CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Products Card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'إجمالي المنتجات البرمجية والرخص' : 'SaaS & Digital Products'}
            </span>
            <span className="text-lg font-black text-slate-800 font-mono mt-1 block">
              {totalProducts} {isAr ? 'منتج معتمد' : 'Items'}
            </span>
          </div>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        {/* Total Services Card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'باقات الاستشارات والخدمات الفعالة' : 'Consultancies & Support'}
            </span>
            <span className="text-lg font-black text-slate-800 font-mono mt-1 block">
              {totalServices} {isAr ? 'أبواب خدمية' : 'Offerings'}
            </span>
          </div>
          <div className="p-2.5 bg-sky-50 text-sky-600 rounded-xl">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        {/* Average Pricing Card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'متوسط سعر الباقات والعروض' : 'Average Catalog Unit Price'}
            </span>
            <span className="text-lg font-black text-slate-800 font-mono mt-1 block">
              {avgPrice.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
            </span>
          </div>
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-xl">
            <Tag className="w-5 h-5" />
          </div>
        </div>

        {/* Premier/Top Pack Card */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/85 shadow-2xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {isAr ? 'الباقة الأعلى قيمة حالياً' : 'Top Tier Offering'}
            </span>
            <span className="text-xs font-black text-teal-700 truncate max-w-[150px] mt-1 block">
              {maxValuedItem ? (isAr ? maxValuedItem.name_ar : maxValuedItem.name_en) : '---'}
            </span>
          </div>
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 📝 FORM PANEL CONTAINER (FADES IN/COLLAPSIBLE ON CLICK) */}
      {showAddForm && (
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-md transition-all">
          <div className="border-b border-slate-100 pb-3 mb-4 flex justify-between items-center">
            <button 
              onClick={() => setShowAddForm(false)}
              className="text-xs text-slate-400 hover:text-slate-600 font-bold"
            >
              ✕ {isAr ? 'إغلاق النافذة' : 'Close'}
            </button>
            <h3 className="font-bold text-sm text-slate-800">
              {isAr ? 'تعبئة معلومات بند الدليل (منتج / خدمة)' : 'Catalog Entry Formulation Form'}
            </h3>
          </div>

          <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-medium text-slate-600">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              
              {/* Left Form: Basic IDs */}
              <div className="md:col-span-4 space-y-3">
                
                {/* Type Selection */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'نوع البند الرئيسي:' : 'Offer Group CLassifier:'}</label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1.5 rounded-lg border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setType('product')}
                      className={`py-1.5 text-center font-bold rounded-md transition ${type === 'product' ? 'bg-white text-emerald-700 shadow-2xs border border-emerald-100' : 'text-slate-400'}`}
                    >
                      {isAr ? '📦 منتج تجاري' : 'Product'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setType('service')}
                      className={`py-1.5 text-center font-bold rounded-md transition ${type === 'service' ? 'bg-white text-sky-700 shadow-2xs border border-sky-100' : 'text-slate-400'}`}
                    >
                      {isAr ? '🛠️ خدمة نوعية' : 'Service'}
                    </button>
                  </div>
                </div>

                {/* SKU Code */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'الرقم التسلسلي للباقة (SKU / Code):' : 'Bespoke Serial SKU / Code:'}</label>
                  <input 
                    type="text" 
                    value={code} 
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="E.g. PRD-SAAS-V2" 
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 font-mono text-center"
                    required
                  />
                </div>

                {/* Fee Rate */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'القيمة المقدرة للباقة (ر.س):' : 'Catalog Evaluation Fee (SAR):'}</label>
                  <input 
                    type="number" 
                    value={price} 
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 font-mono text-center font-bold"
                    required
                  />
                </div>

                {/* Categories classification selection */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'القسم التجاري:' : 'Functional Department:'}</label>
                  <select
                    value={categoryAr}
                    onChange={(e) => {
                      setCategoryAr(e.target.value);
                      if (e.target.value === 'الأنظمة المالية والامتثال') setCategoryEn('financial_compliance');
                      else if (e.target.value === 'استشارات وتحليلات الموارد') setCategoryEn('hr_consultancy');
                      else if (e.target.value === 'تعدين وتخزين الأصول') setCategoryEn('cloud_hosting');
                      else if (e.target.value === 'الدعم التقني والصيانة') setCategoryEn('it_engineering');
                    }}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                  >
                    <option value="الأنظمة المالية والامتثال">{isAr ? 'الأنظمة المالية والامتثال' : 'Financial Integration'}</option>
                    <option value="استشارات وتحليلات الموارد">{isAr ? 'استشارات وتحليلات الموارد والعمل' : 'HR compliance'}</option>
                    <option value="تعدين وتخزين الأصول">{isAr ? 'تعدين وتخزين الأصول والتوطين السحابي' : 'Cloud Hosting'}</option>
                    <option value="الدعم التقني والصيانة">{isAr ? 'الدعم الفني والتدريب الفائق' : 'Tech Support'}</option>
                  </select>
                </div>

              </div>

              {/* Right Form: Dual language titles and descriptions representation */}
              <div className="md:col-span-8 space-y-3">
                
                {/* Arabic Name */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'مسمى الخدمة أو المنتج (بالعربية):' : 'Offer Label (Arabic):'}</label>
                  <input 
                    type="text" 
                    value={nameAr}
                    onChange={(e) => setNameAr(e.target.value)}
                    placeholder="مثال: ترخيص الربط والتحقق GOSI الفوري"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right font-bold"
                    required
                  />
                </div>

                {/* English Name */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'المسمى بالإنجليزية:' : 'Offer Label (English):'}</label>
                  <input 
                    type="text" 
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="E.g. Real-time GOSI Integration Connector"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-left"
                    required
                  />
                </div>

                {/* Arabic detailed description */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'وصف تفصيلي للباقة (عربي):' : 'Bespoke Package Description (Arabic):'}</label>
                  <textarea 
                    value={descriptionAr}
                    onChange={(e) => setDescriptionAr(e.target.value)}
                    placeholder="شرح موجز لأهداف المنتج الفنية ومكاسب الامتثال التي تجنيها المنشأة..."
                    className="w-full h-16 text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500"
                  />
                </div>

                {/* English Description */}
                <div>
                  <label className="block mb-1 font-bold">{isAr ? 'الوصف الإنجليزي للمنتج:' : 'Bespoke Package Description (English):'}</label>
                  <textarea 
                    value={descriptionEn}
                    onChange={(e) => setDescriptionEn(e.target.value)}
                    placeholder="Brief explanation on target audience, API endpoints, SLAs or training hours..."
                    className="w-full h-16 text-xs bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-left font-sans"
                  />
                </div>

              </div>

            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="submit"
                className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg transition"
              >
                {isAr ? 'حفظ وتثبيت بالدليل' : 'Insert and Post Catalog Entry'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 🔍 FILTER & SEARCH MODULE GRID */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex flex-col md:flex-row items-center justify-between gap-3 text-xs font-medium">
        
        {/* Search input logic */}
        <div className="flex items-center gap-2 flex-1 w-full md:max-w-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input 
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={isAr ? 'البحث عن خدمات أو منتجات برمجية باسم البند، الرمز التجاري...' : 'Seek catalog offerings by SKU or title...'}
            className="w-full text-xs text-slate-700 outline-none bg-transparent"
            style={{ textAlign: isAr ? 'right' : 'left' }}
          />
        </div>

        {/* Categories Tab selectors */}
        <div className="flex items-center gap-1.5 self-end md:self-auto select-none">
          <span className="text-[10px] font-black text-slate-400 pl-2">
            {isAr ? 'تصنيف العرض:' : 'Filter Group:'}
          </span>
          
          <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200/50">
            <button
              onClick={() => setTypeFilter('all')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition ${typeFilter === 'all' ? 'bg-white text-slate-800 shadow-2xs border border-slate-200/20' : 'text-slate-500 hover:text-slate-800'}`}
            >
              {isAr ? 'الجميع' : 'All Offerings'}
            </button>
            <button
              onClick={() => setTypeFilter('product')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition ${typeFilter === 'product' ? 'bg-white text-emerald-700 shadow-2xs border border-slate-200/20' : 'text-slate-500 hover:text-emerald-700'}`}
            >
              {isAr ? 'المنتجات فقط' : 'Products (SaaS)'}
            </button>
            <button
              onClick={() => setTypeFilter('service')}
              className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition ${typeFilter === 'service' ? 'bg-white text-sky-700 shadow-2xs border border-slate-200/20' : 'text-slate-500 hover:text-sky-700'}`}
            >
              {isAr ? 'الخدمات فقط' : 'Consulting / Services'}
            </button>
          </div>
        </div>

      </div>

      {/* 🗄️ CATALOG CARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredList.length === 0 ? (
          <div className="col-span-full bg-slate-50 border border-slate-200 rounded-2xl py-12 text-center text-slate-400">
            <FolderOpen className="w-12 h-12 text-slate-300 mx-auto mb-2" />
            <span className="text-xs font-bold">{isAr ? 'لم يعثر على منتجات أو خدمات مطابقة لمعايير التصفية الحالية' : 'No items match your catalog query parameters.'}</span>
          </div>
        ) : (
          filteredList.map((it) => {
            const isActive = it.status === 'active';
            
            return (
              <div 
                key={it.id} 
                className={`bg-white rounded-2xl border transition-all relative overflow-hidden flex flex-col justify-between ${
                  isActive 
                    ? 'border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-xs' 
                    : 'border-slate-100 opacity-65 bg-slate-50/50'
                }`}
              >
                
                {/* Visual Accent Bar indicating Product vs Service */}
                <div className={`h-1.5 w-full ${it.type === 'product' ? 'bg-emerald-500' : 'bg-sky-500'}`} />

                {/* Main Body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  
                  {/* Top row: Code, category & type badge */}
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold font-mono tracking-wide px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200/40">
                      {it.code}
                    </span>

                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      it.type === 'product' 
                        ? 'bg-emerald-50 text-emerald-800' 
                        : 'bg-sky-50 text-sky-800'
                    }`}>
                      {it.type === 'product' ? (isAr ? 'SaaSمنتج' : 'Software Product') : (isAr ? 'استشارات /خدمة' : 'Advisory Service')}
                    </span>
                  </div>

                  {/* Product Title and Details */}
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm text-slate-800 leading-snug">
                      {isAr ? it.name_ar : it.name_en}
                    </h4>
                    
                    <span className="text-[10px]/tight text-slate-400 font-bold block">
                      {isAr ? `القسم التجاري: ${it.category_ar}` : `Dept: ${it.category_en.replace('_', ' ')}`}
                    </span>

                    <p className="text-[11px] text-slate-500 line-clamp-3 leading-relaxed pt-2 border-t border-slate-100/70">
                      {isAr ? it.description_ar : it.description_en}
                    </p>
                  </div>

                  {/* Status indicator and quick active triggers */}
                  <div className="flex justify-between items-center py-2 bg-slate-50 px-3 rounded-xl border border-slate-150">
                    <div>
                      <span className="text-[9px] text-slate-400 font-bold block">{isAr ? 'التسعير المرجعي' : 'Standard Pricing'}</span>
                      <span className="text-sm font-black text-slate-800 font-mono">
                        {it.price.toLocaleString(isAr ? 'ar-SA' : 'en-US')} ر.س
                      </span>
                    </div>

                    <button
                      disabled={role === 'observer'}
                      onClick={() => toggleStatus(it.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition ${
                        isActive 
                          ? 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100/80' 
                          : 'bg-slate-150 text-slate-650 hover:bg-slate-200'
                      }`}
                      title={isAr ? 'تحديث حالة توفر الخدمة للمبيعات' : 'Click to change operational availability status'}
                    >
                      {isActive ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{isAr ? 'فعالة ومتاحة' : 'Active'}</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5 text-slate-400" />
                          <span>{isAr ? 'موقوفة الخدمة' : 'Suspended'}</span>
                        </>
                      )}
                    </button>
                  </div>

                </div>

                {/* Bottom line with controls */}
                {role === 'admin' && (
                  <div className="border-t border-slate-100 px-5 py-2 flex justify-between items-center bg-slate-50/30">
                    <span className="text-[9px] text-slate-400 font-bold font-mono">
                      GUID: {it.id}
                    </span>
                    
                    <button
                      onClick={() => handleDeleteItem(it.id, isAr ? it.name_ar : it.name_en)}
                      className="p-1 hover:bg-rose-50 text-rose-500 hover:text-rose-600 rounded transition"
                      title={isAr ? 'مسح البند نهائياً' : 'Erase Catalog Record'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

      {/* FOOTER TIPS */}
      <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-500 leading-normal">
        📌 <strong>{isAr ? 'ربط الأسعار والفواتير:' : 'Integration Guidelines:'}</strong>{' '}
        {isAr 
          ? 'المبالغ المدخلة بالدليل مرجعية وتقدم مؤشرات مباشرة لتسعير صفقات وعقود العملاء في شاشة إدارة علاقات العملاء (CRM).' 
          : 'Values documented in this ledger constitute starting baselines when formulating proposals and estimating budgets in CRM clients funnels.'}
      </div>

    </div>
  );
}
