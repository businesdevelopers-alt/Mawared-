import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Plus, 
  Trash2, 
  Mail, 
  Phone, 
  CheckCircle2, 
  Coins, 
  ChevronRight, 
  ChevronLeft,
  FileLock2
} from 'lucide-react';
import { CRMClient, UserRole, AppLanguage } from '../types';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { User } from 'firebase/auth';

interface CRMModuleProps {
  role: UserRole;
  language: AppLanguage;
}

export default function CRMModule({ role, language }: CRMModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [firebaseUser, setFirebaseUser] = useState<User | null>(auth.currentUser);
  
  // State for CRM Contacts with Persistence in localStorage
  const [clients, setClients] = useState<CRMClient[]>(() => {
    const cached = localStorage.getItem('mawared_crm');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'crm-1',
        name: 'شركة سابك للصناعات الأساسية',
        email: 'procurement@sabic.com',
        phone: '011-225-8000',
        stage: 'proposal',
        dealValue: 280000,
        notes_ar: 'طلبوا عرض سعر لتوريد أجهزة الخوادم السحابية المتكاملة مع وزارة التجارة',
        notes_en: 'Requested detailed proposal for enterprise cloud servers integrated with MCI'
      },
      {
        id: 'crm-2',
        name: 'مجموعة الطيار القابضة للسياحة',
        email: 'info@altayyargroup.com',
        phone: '012-669-1555',
        stage: 'won',
        dealValue: 125000,
        notes_ar: 'تم توقيع الاتفاقية وبداية صيانة وتأهيل الغرف السحابية والشبكة',
        notes_en: 'Signed contract. Implementation team launched network migration work.'
      },
      {
        id: 'crm-3',
        name: 'شركة التعدين العربية السعودية (معادن)',
        email: 'hr-systems@maaden.com.sa',
        phone: '011-874-7000',
        stage: 'contacted',
        dealValue: 490000,
        notes_ar: 'تواصلنا مع قسم الموارد البشرية لمطابقة التأمينات GOSI وملف توطينهم الموحد',
        notes_en: 'Discussed Saudi GOSI compliance with HR systems director.'
      },
      {
        id: 'crm-4',
        name: 'مؤسسة الرياض للتطوير العقاري',
        email: 'sales@riyadh-realstate.com',
        phone: '056-321-9988',
        stage: 'lead',
        dealValue: 75000,
        notes_ar: 'مرشح محتمل للتدريب البرمجي واللائحة التنظيمية لوزارة العمل وقوى',
        notes_en: 'Interested in training sessions for Qiwa framework'
      }
    ];
  });

  // Track Firebase authorization state
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setFirebaseUser(user);
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore sync
  useEffect(() => {
    if (!firebaseUser) return;

    const q = query(collection(db, 'crm'), where('ownerId', '==', firebaseUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: CRMClient[] = [];
      snapshot.forEach((snapDoc) => {
        const data = snapDoc.data();
        list.push({
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          stage: data.stage,
          dealValue: data.dealValue,
          notes_ar: data.notes_ar || '',
          notes_en: data.notes_en || ''
        });
      });

      if (list.length > 0) {
        setClients(list);
      } else {
        // Seeding empty database for the user with default templates
        const seedCRM = async () => {
          try {
            const batch = writeBatch(db);
            const defaultClients = [
              {
                id: 'crm-1',
                name: 'شركة سابك للصناعات الأساسية',
                email: 'procurement@sabic.com',
                phone: '011-225-8000',
                stage: 'proposal' as const,
                dealValue: 280000,
                notes_ar: 'طلبوا عرض سعر لتوريد أجهزة الخوادم السحابية المتكاملة مع وزارة التجارة',
                notes_en: 'Requested detailed proposal for enterprise cloud servers integrated with MCI'
              },
              {
                id: 'crm-2',
                name: 'مجموعة الطيار القابضة للسياحة',
                email: 'info@altayyargroup.com',
                phone: '012-669-1555',
                stage: 'won' as const,
                dealValue: 125000,
                notes_ar: 'تم توقيع الاتفاقية وبداية صيانة وتأهيل الغرف السحابية والشبكة',
                notes_en: 'Signed contract. Implementation team launched network migration work.'
              },
              {
                id: 'crm-3',
                name: 'شركة التعدين العربية السعودية (معادن)',
                email: 'hr-systems@maaden.com.sa',
                phone: '011-874-7000',
                stage: 'contacted' as const,
                dealValue: 490000,
                notes_ar: 'تواصلنا مع قسم الموارد البشرية لمطابقة التأمينات GOSI وملف توطينهم الموحد',
                notes_en: 'Discussed Saudi GOSI compliance with HR systems director.'
              },
              {
                id: 'crm-4',
                name: 'مؤسسة الرياض للتطوير العقاري',
                email: 'sales@riyadh-realstate.com',
                phone: '056-321-9988',
                stage: 'lead' as const,
                dealValue: 75000,
                notes_ar: 'مرشح محتمل للتدريب البرمجي واللائحة التنظيمية لوزارة العمل وقوى',
                notes_en: 'Interested in training sessions for Qiwa framework'
              }
            ];
            defaultClients.forEach(c => {
              const docRef = doc(db, 'crm', c.id);
              batch.set(docRef, { ...c, ownerId: firebaseUser.uid });
            });
            await batch.commit();
          } catch (e) {
            handleFirestoreError(e, OperationType.CREATE, '/crm/seed');
          }
        };
        seedCRM();
      }
    }, (error) => {
      console.error("CRM snapshot stream error:", error);
    });

    return () => unsubscribe();
  }, [firebaseUser]);

  // Client addition states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [stage, setStage] = useState<'lead'|'contacted'|'proposal'|'won'|'lost'>('lead');
  const [dealValue, setDealValue] = useState<number>(50000);
  const [notesAr, setNotesAr] = useState('');
  const [notesEn, setNotesEn] = useState('');

  // State to track which deal IDs have already been posted to the finance ledger
  const [postedDealIds, setPostedDealIds] = useState<string[]>(() => {
    try {
      const rawLedger = localStorage.getItem('mawared_finance_ledger');
      if (!rawLedger) return [];
      const ledger: any[] = JSON.parse(rawLedger);
      return ledger
        .filter((tx: any) => tx.notes_en?.includes('[CRM-DEAL-ID:'))
        .map((tx: any) => {
          const match = tx.notes_en.match(/\[CRM-DEAL-ID:(crm-[0-9a-zA-Z-]+)\]/);
          return match ? match[1] : '';
        })
        .filter(Boolean);
    } catch (e) {
      return [];
    }
  });

  const handlePostToFinance = (client: CRMClient) => {
    if (role === 'observer') {
      alert(language === 'ar' ? 'وضع المراقب لا يسمح بترحيل القيود والمبالغ لدفاتر الحسابات!' : 'Observer mode is read-only. Cannot post financial records.');
      return;
    }

    try {
      const rawLedger = localStorage.getItem('mawared_finance_ledger');
      let ledger: any[] = [];
      if (rawLedger) {
        ledger = JSON.parse(rawLedger);
      }
      
      const token = `[CRM-DEAL-ID:${client.id}]`;
      if (ledger.some(tx => tx.notes_en?.includes(token))) {
        alert(language === 'ar' ? 'تم ترحيل هذه الصفقة مسبقاً للدفاتر المحاسبية!' : 'This deal has already been posted to finance!');
        return;
      }

      const todayDate = new Date().toISOString().split('T')[0];
      const newTx = {
        id: 'tx-crm-' + Date.now(),
        title_ar: `إيرادات مبيعات صفقة: ${client.name}`,
        title_en: `Sales Revenue - Deal: ${client.name}`,
        type: 'income',
        amount: client.dealValue,
        date: todayDate,
        category_ar: 'إيرادات مبيعات وتدريب',
        category_en: 'Project Revenue & Training',
        notes_ar: `رحلت آلياً من نظام إدارة علاقات العملاء CRM لصفقة #${client.id}`,
        notes_en: `Automatically posted from CRM. [CRM-DEAL-ID:${client.id}]`,
        account_group: 'sales'
      };

      const updatedLedger = [newTx, ...ledger];
      localStorage.setItem('mawared_finance_ledger', JSON.stringify(updatedLedger));
      
      setPostedDealIds(prev => [...prev, client.id]);

      alert(language === 'ar' 
        ? `🎉 تم تدوين وترحيل قيد الإيراد بنجاح!\nالقيمة: ${client.dealValue.toLocaleString()} ر.س لحساب المبيعات.`
        : `🎉 Successfully posted revenue to finance ledger!\nValue: SAR ${client.dealValue.toLocaleString()} recorded in Sales.`
      );
    } catch (e) {
      console.error(e);
      alert(language === 'ar' ? 'حدث خطأ أثناء الاتصال بالدفتر المحاسبي المالي' : 'Failed to connect with finance database');
    }
  };

  const saveToLocal = async (newClients: CRMClient[], affectedClient?: { id: string; action: 'set' | 'delete'; data?: CRMClient }) => {
    setClients(newClients);
    localStorage.setItem('mawared_crm', JSON.stringify(newClients));

    if (firebaseUser && affectedClient) {
      try {
        if (affectedClient.action === 'set' && affectedClient.data) {
          const docRef = doc(db, 'crm', affectedClient.id);
          await setDoc(docRef, { ...affectedClient.data, ownerId: firebaseUser.uid });
        } else if (affectedClient.action === 'delete') {
          const docRef = doc(db, 'crm', affectedClient.id);
          await deleteDoc(docRef);
        }
      } catch (err) {
        handleFirestoreError(err, affectedClient.action === 'set' ? OperationType.CREATE : OperationType.DELETE, `/crm/${affectedClient.id}`);
      }
    }
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'observer') {
      alert(language === 'ar' ? 'وضع المراقب لا يسمح بإدراج عملاء محتملين!' : 'Observer mode is read-only. Cannot insert leads.');
      return;
    }
    if (!name || !email) {
      alert(language === 'ar' ? 'الرجاء كتابة اسم المنشأة العميل وبريدهم الرئيسي' : 'Please provide client entity name and email');
      return;
    }

    const newClient: CRMClient = {
      id: 'crm-' + Date.now(),
      name,
      email,
      phone: phone || 'غير متوفر',
      stage,
      dealValue: Number(dealValue),
      notes_ar: notesAr || 'لا يوجد ملاحظات',
      notes_en: notesEn || 'No notes'
    };

    const updated = [newClient, ...clients];
    saveToLocal(updated, { id: newClient.id, action: 'set', data: newClient });

    // Reset Form
    setName('');
    setEmail('');
    setPhone('');
    setNotesAr('');
    setNotesEn('');
    setDealValue(50000);
  };

  const handleDeleteClient = (id: string) => {
    if (role !== 'admin') {
      alert(language === 'ar' ? 'صلاحية حذف حسابات وقنوات الاتصال بالعملاء مقتصرة على الإدارة' : 'Only admins have privilege to delete CRM profiles');
      return;
    }
    if (confirm(language === 'ar' ? 'هل ترغب بحذف ملف العميل هذا تماماً؟' : 'Are you sure you want to delete this CRM client?')) {
      const filtered = clients.filter(c => c.id !== id);
      saveToLocal(filtered, { id, action: 'delete' });
    }
  };

  const handleCycleStage = (id: string, dir: 'next' | 'prev') => {
    if (role === 'observer') return;
    const stages: Array<'lead'|'contacted'|'proposal'|'won'|'lost'> = ['lead', 'contacted', 'proposal', 'won', 'lost'];
    let affected: CRMClient | undefined;
    const updated = clients.map(c => {
      if (c.id === id) {
        const currIdx = stages.indexOf(c.stage);
        let nextIdx = currIdx + (dir === 'next' ? 1 : -1);
        if (nextIdx >= stages.length) nextIdx = 0;
        if (nextIdx < 0) nextIdx = stages.length - 1;
        affected = { ...c, stage: stages[nextIdx] };
        return affected;
      }
      return c;
    });
    saveToLocal(updated, affected ? { id, action: 'set', data: affected } : undefined);
  };

  const filteredClients = clients.filter(c => {
    return c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
           c.phone.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // Calculate Metrics for CRM pipeline stats
  const totalPipelineValue = clients.reduce((acc, c) => acc + (c.stage !== 'lost' ? c.dealValue : 0), 0);
  const salesCompletedCount = clients.filter(c => c.stage === 'won').length;

  return (
    <div className="space-y-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-205/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {language === 'ar' ? 'إجمالي قيمة صفقات القناة النشطة' : 'Total Active Pipeline Value'}
            </span>
            <span className="text-xl font-black text-slate-800 font-mono mt-1 block">
              {totalPipelineValue.toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US')} ر.س
            </span>
          </div>
          <div className="p-3 bg-teal-50 text-teal-600 rounded-xl">
            <Coins className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-205/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {language === 'ar' ? 'الصفقات الرابحة المعتمدة' : 'Closed Won Contracts'}
            </span>
            <span className="text-xl font-black text-slate-850 font-mono mt-1 block">
              {salesCompletedCount} {language === 'ar' ? 'منشأة' : 'Deals'}
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-205/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
              {language === 'ar' ? 'إجمالي العملاء المتواصل معهم' : 'Total Pipeline Accounts'}
            </span>
            <span className="text-xl font-black text-slate-800 font-mono mt-1 block">
              {clients.length} {language === 'ar' ? 'جهة تجارية' : 'Leads'}
            </span>
          </div>
          <div className="p-3 bg-slate-50 text-slate-600 rounded-xl">
            <Users className="w-6 h-6" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Creation section */}
        <div className="lg:col-span-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
            
            {/* Observer dynamic overlay */}
            {role === 'observer' && (
              <div className="absolute inset-0 bg-slate-100/90 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 z-10">
                <FileLock2 className="w-10 h-10 text-slate-400 mb-2" />
                <h4 className="text-xs font-bold text-slate-800">
                  {language === 'ar' ? 'صلاحيات مدقق الحسابات المالي' : 'Financial Auditor Shield'}
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
                  {language === 'ar' ? 'لا يمكن صياغة عملاء أو صفقات تجارية دون تخويل إداري.' : 'Auditors are locked out of sales funnel inputs for fiduciary tracking.'}
                </p>
              </div>
            )}

            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
              {language === 'ar' ? 'تسجيل منشأة أو جهة عميل جديدة' : 'Insert CRM Opportunity'}
            </h3>

            <form onSubmit={handleAddClient} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {language === 'ar' ? 'اسم العميل / الشركة' : 'Entity / Client Name'}
                </label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: شركة القدية للاستثمار المالي"
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                  </label>
                  <input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="sales@qiddiya.sa"
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {language === 'ar' ? 'رقم الجوال' : 'Phone Number'}
                  </label>
                  <input 
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05xxxxxxx"
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {language === 'ar' ? 'قيمة الصفقة ر.س' : 'Contract Value SAR'}
                  </label>
                  <input 
                    type="number"
                    value={dealValue}
                    min="1000"
                    onChange={(e) => setDealValue(Number(e.target.value))}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-center font-mono"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {language === 'ar' ? 'الوضعية الأولى' : 'Funnel Stage'}
                  </label>
                  <select 
                    value={stage}
                    onChange={(e) => setStage(e.target.value as any)}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none"
                  >
                    <option value="lead">{language === 'ar' ? 'عميل مرشح (Lead)' : 'Lead'}</option>
                    <option value="contacted">{language === 'ar' ? 'تم التواصل المباشر' : 'Contacted'}</option>
                    <option value="proposal">{language === 'ar' ? 'تقديم عرض السعر' : 'Proposal Submitted'}</option>
                    <option value="won">{language === 'ar' ? 'كسب الصفقة (Won)' : 'Closed Won'}</option>
                    <option value="lost">{language === 'ar' ? 'خسارة الاتصال (Lost)' : 'Closed Lost'}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {language === 'ar' ? 'ملاحظات الفرصة (عربي)' : 'Opportunity Details (Arabic)'}
                </label>
                <textarea 
                  value={notesAr}
                  onChange={(e) => setNotesAr(e.target.value)}
                  placeholder="ملاحظات حول المتطلبات الفنية أو رغبات مطابقة السعودة..."
                  className="w-full h-16 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {language === 'ar' ? 'ملاحظات الفرصة (EN)' : 'Opportunity Details (English)'}
                </label>
                <textarea 
                  value={notesEn}
                  onChange={(e) => setNotesEn(e.target.value)}
                  placeholder="Notes about specific compliance requirements or contract sizes..."
                  className="w-full h-16 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none resize-none text-left"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{language === 'ar' ? 'حفظ وإرسال لخط المبيعات' : 'Publish Opportunity to pipeline'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Dynamic Funnel View/Table */}
        <div className="lg:col-span-8 space-y-4">
          
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={language === 'ar' ? 'ابحث باسم الشركة، البريد الإلكتروني أو الجوال...' : 'Search CRM pipeline accounts by company, contact or details...'}
              className="w-full text-xs text-slate-700 outline-none placeholder-slate-400 bg-transparent"
              style={{ textAlign: language === 'ar' ? 'right' : 'left' }}
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="p-4">{language === 'ar' ? 'العميل المستهدف' : 'Company profile'}</th>
                  <th className="p-4 text-center">{language === 'ar' ? 'حالة القناة' : 'Funnel Stage'}</th>
                  <th className="p-4">{language === 'ar' ? 'مبلغ الصفقة المحتملة' : 'Est. Deal Value'}</th>
                  <th className="p-4 text-center">{language === 'ar' ? 'الخيارات المتاحة' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-400">
                      {language === 'ar' ? 'لا يوجد عملاء يعادلون البحث الحالي' : 'No pipeline opportunities to display.'}
                    </td>
                  </tr>
                ) : (
                  filteredClients.map(c => {
                    return (
                      <tr key={c.id} className="hover:bg-slate-50/40 transition">
                        <td className="p-4">
                          <div>
                            <span className="font-bold text-slate-800 block text-sm">{c.name}</span>
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mt-1.5 text-[10px] text-slate-400">
                              <span className="flex items-center gap-1">
                                <Mail className="w-3.5 h-3.5 text-slate-300" />
                                <span>{c.email}</span>
                              </span>
                              <span className="hidden sm:inline text-slate-300">|</span>
                              <span className="flex items-center gap-1">
                                <Phone className="w-3.5 h-3.5 text-slate-300" />
                                <span>{c.phone}</span>
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 mt-2 italic">
                              {language === 'ar' ? c.notes_ar : c.notes_en}
                            </p>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex flex-col items-center justify-center gap-1.5">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold capitalize ${
                              c.stage === 'won' ? 'bg-emerald-50 text-emerald-750 border border-emerald-100' :
                              c.stage === 'lost' ? 'bg-red-50 text-red-750' :
                              c.stage === 'proposal' ? 'bg-teal-50 text-teal-750' :
                              c.stage === 'contacted' ? 'bg-blue-50 text-blue-750' : 'bg-slate-100 text-slate-650'
                            }`}>
                              {c.stage === 'won' ? (language === 'ar' ? 'كسبت' : 'Closed Won') :
                               c.stage === 'lost' ? (language === 'ar' ? 'خسرت' : 'Closed Lost') :
                               c.stage === 'proposal' ? (language === 'ar' ? 'عرض السعر' : 'Proposal') :
                               c.stage === 'contacted' ? (language === 'ar' ? 'تم التواصل' : 'Contacted') : (language === 'ar' ? 'مرشح' : 'Lead')}
                            </span>
                            
                            {role !== 'observer' && (
                              <div className="flex gap-1">
                                <button 
                                  onClick={() => handleCycleStage(c.id, 'prev')}
                                  className="p-1 bg-slate-100 hover:bg-slate-200 border rounded text-[10px]"
                                  title="السابق"
                                >
                                  <ChevronRight className="w-3 h-3 text-slate-500" />
                                </button>
                                <button 
                                  onClick={() => handleCycleStage(c.id, 'next')}
                                  className="p-1 bg-slate-100 hover:bg-slate-200 border rounded text-[10px]"
                                  title="التالي"
                                >
                                  <ChevronLeft className="w-3 h-3 text-slate-500" />
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="p-4 font-mono font-bold text-slate-700">
                          {c.dealValue.toLocaleString(language === 'ar' ? 'ar-SA' : 'en-US')} ر.س
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {c.stage === 'won' && (
                              postedDealIds.includes(c.id) ? (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-650 shrink-0" />
                                  <span>{language === 'ar' ? 'تم الترحيل' : 'Posted'}</span>
                                </span>
                              ) : (
                                <button
                                  onClick={() => handlePostToFinance(c)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold shadow-xs hover:shadow-sm border border-emerald-500 transition cursor-pointer"
                                  title={language === 'ar' ? 'ترحيل مبلغ الصفقة لدفاتر الحسابات والمالية تلقائياً' : 'Automatically post contract value to financial ledger'}
                                >
                                  <Coins className="w-3.5 h-3.5" />
                                  <span>{language === 'ar' ? 'ترحيل للمالية' : 'Post to Finance'}</span>
                                </button>
                              )
                            )}
                            <button
                              onClick={() => handleDeleteClient(c.id)}
                              disabled={role !== 'admin'}
                              className="p-2 text-slate-400 hover:text-red-550 hover:bg-red-50 rounded transition disabled:opacity-20 cursor-pointer"
                              title={language === 'ar' ? 'حذف للمسؤول فقط' : 'Erase record'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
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
