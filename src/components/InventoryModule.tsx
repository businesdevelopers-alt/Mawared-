import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Plus, 
  Trash2, 
  AlertTriangle, 
  TrendingDown, 
  FileLock2, 
  CheckCircle,
  Factory
} from 'lucide-react';
import { InventoryItem, UserRole, AppLanguage } from '../types';

interface InventoryModuleProps {
  role: UserRole;
  language: AppLanguage;
}

export default function InventoryModule({ role, language }: InventoryModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  
  // Initial Mock State with persistence
  const [items, setItems] = useState<InventoryItem[]>(() => {
    const cached = localStorage.getItem('mawared_inventory');
    if (cached) return JSON.parse(cached);
    return [
      {
        id: 'inv-1',
        name_ar: 'خادم مصفوفة سحابي عالي الأداء',
        name_en: 'High-Performance Cloud Rack Server',
        sku: 'SRV-CLD-99X',
        quantity: 12,
        minThreshold: 5,
        category_ar: 'الخوادم والشبكات',
        category_en: 'Servers & Networking',
        supplier: 'Saudi Tech Distribution Ltd.'
      },
      {
        id: 'inv-2',
        name_ar: 'شاشة مراقبة العمليات 27 بوصة IPS',
        name_en: 'Operations Monitoring Screen 27" IPS',
        sku: 'MON-IPS-27B',
        quantity: 3,
        minThreshold: 8, // Trigger warning since quantity (3) < minThreshold (8)
        category_ar: 'أجهزة العرض والمكاتب',
        category_en: 'Displays & Office Hardware',
        supplier: 'العبيكان للمعدات التقنية'
      },
      {
        id: 'inv-3',
        name_ar: 'كابل ألياف ضوئية فئة 7A طول 50م',
        name_en: 'Fiber Optic Cable Cat7A 50m',
        sku: 'CBL-FIB-7A',
        quantity: 45,
        minThreshold: 10,
        category_ar: 'توصيلات وبنية تحتية',
        category_en: 'Cables & Infrastructure',
        supplier: 'بينونة للحلول الرقمية'
      },
      {
        id: 'inv-4',
        name_ar: 'بطاقة ترخيص برمجيات جدار ناري سنوي',
        name_en: 'Annual Firewall Software Licensing Card',
        sku: 'LIC-FW-1YR',
        quantity: 2,
        minThreshold: 4, // Trigger warning since quantity (2) < minThreshold (4)
        category_ar: 'التراخيص الرقمية',
        category_en: 'Digital Licenses',
        supplier: 'CyberShield Arabia'
      }
    ];
  });

  // Temporarily added form state
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [sku, setSku] = useState('');
  const [qty, setQty] = useState<number>(10);
  const [minT, setMinT] = useState<number>(3);
  const [catAr, setCatAr] = useState('أجهزة مكتبية');
  const [catEn, setCatEn] = useState('Office Hardware');
  const [supplier, setSupplier] = useState('');

  const saveToLocal = (newItems: InventoryItem[]) => {
    setItems(newItems);
    localStorage.setItem('mawared_inventory', JSON.stringify(newItems));
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'observer') {
      alert(language === 'ar' ? 'عذراً، لا تمتلك صلاحية لإجراء تعديلات (أنت بوضع المراقب)' : 'Sorry, you do not have permission to make changes (Observer Mode)');
      return;
    }
    if (!nameAr || !nameEn || !sku) {
      alert(language === 'ar' ? 'الرجاء تعبئة الاسم باللغتين والرمز الفرعي SKU' : 'Please fill in names in both languages and SKU');
      return;
    }

    const newItem: InventoryItem = {
      id: 'inv-' + Date.now(),
      name_ar: nameAr,
      name_en: nameEn,
      sku: sku.toUpperCase(),
      quantity: Number(qty),
      minThreshold: Number(minT),
      category_ar: catAr,
      category_en: catEn,
      supplier: supplier || (language === 'ar' ? 'مورد محلي' : 'Local Supplier')
    };

    const updated = [newItem, ...items];
    saveToLocal(updated);

    // Reset Form
    setNameAr('');
    setNameEn('');
    setSku('');
    setQty(10);
    setMinT(3);
    setSupplier('');
  };

  const handleDeleteItem = (id: string) => {
    if (role !== 'admin') {
      alert(language === 'ar' ? 'صلاحية حذف الأصناف محصورة على المدير العام فقط' : 'Only General Manager has permission to delete inventory items');
      return;
    }
    if (confirm(language === 'ar' ? 'هل أنت متأكد من حذف هذا الصنف من المستودعات؟' : 'Are you sure you want to delete this inventory item?')) {
      const filtered = items.filter(x => x.id !== id);
      saveToLocal(filtered);
    }
  };

  const handleAdjustQuantity = (id: string, delta: number) => {
    if (role === 'observer') {
      alert(language === 'ar' ? 'المراقب لا يمكنه تعديل كميات المخزون' : 'Observer cannot modify inventory quantities');
      return;
    }
    const updated = items.map(it => {
      if (it.id === id) {
        const newQ = Math.max(0, it.quantity + delta);
        return { ...it, quantity: newQ };
      }
      return it;
    });
    saveToLocal(updated);
  };

  // Filter items
  const filteredItems = items.filter(it => {
    const text = language === 'ar' ? it.name_ar : it.name_en;
    const cat = language === 'ar' ? it.category_ar : it.category_en;
    return text.toLowerCase().includes(searchTerm.toLowerCase()) || 
           it.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
           cat.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const lowStockCount = items.filter(it => it.quantity <= it.minThreshold).length;

  return (
    <div className="space-y-6" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      {/* Header Panel */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            <Package className="w-5 h-5 text-teal-600" />
            <span>{language === 'ar' ? 'إعادة مطابقة ومتابعة مستودعات المخزون' : 'Inventory & Stock Reconciliation'}</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            {language === 'ar' ? 'رصد المواد الخام، الأجهزة المكتبية والتراخيص السحابية في الوقت الفعلي مدمجاً للتسليم التشغيلي.' : 'Track hardware assets, office equipment, and cloud license inventory linked with operations.'}
          </p>
        </div>

        {/* Warning Indicator */}
        {lowStockCount > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-bold animate-pulse">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{language === 'ar' ? `تنبيه: يوجد ${lowStockCount} أصول قاربت على النفاد!` : `Warning: ${lowStockCount} items low in stock!`}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Form panel to add asset - Disabled for observers */}
        <div className="lg:col-span-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs relative overflow-hidden">
            
            {/* Privilege blocker mask for Observers */}
            {role === 'observer' && (
              <div className="absolute inset-0 bg-slate-100/90 backdrop-blur-xs flex flex-col items-center justify-center text-center p-6 z-10">
                <FileLock2 className="w-10 h-10 text-slate-400 mb-2" />
                <h4 className="text-xs font-bold text-slate-800">
                  {language === 'ar' ? 'وضع المراقب مفعل (للقراءة فقط)' : 'Auditor Mode Active (Read Only)'}
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 max-w-[200px]">
                  {language === 'ar' ? 'المراقب المالي والمدقق لا يمكنه إدخال سلع جديدة للعهدة.' : 'Auditors and observers are restricted from adding new items to custodian records.'}
                </p>
              </div>
            )}

            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">
              {language === 'ar' ? 'تهيئة وإضافة عهدة مخزنية' : 'Provision New Inventory Asset'}
            </h3>

            <form onSubmit={handleAddItem} className="space-y-3">
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {language === 'ar' ? 'اسم الصنف (بالعربية)' : 'Item name (Arabic)'}
                </label>
                <input 
                  type="text"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder="مثال: لوحة مفاتيح لاسلكية مضيئة"
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-right"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  {language === 'ar' ? 'اسم الصنف (بالإنجليزية)' : 'Item name (English)'}
                </label>
                <input 
                  type="text"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Wireless Backlit Keyboard"
                  className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-left"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">رقم القطعة SKU</label>
                  <input 
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="KB-WRL-MX"
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 text-center font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {language === 'ar' ? 'اسم المورد الرئيسي' : 'Main Supplier'}
                  </label>
                  <input 
                    type="text"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    placeholder={language === 'ar' ? 'شركة توريد الخليج' : 'Gulf Tech Supplies'}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {language === 'ar' ? 'الكمية الأولية' : 'Initial Quantity'}
                  </label>
                  <input 
                    type="number"
                    min="0"
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value))}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 font-mono text-center"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">
                    {language === 'ar' ? 'الحد الأدنى للتنبيه' : 'Minimum Warning level'}
                  </label>
                  <input 
                    type="number"
                    min="1"
                    value={minT}
                    onChange={(e) => setMinT(Number(e.target.value))}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2.5 outline-none focus:border-teal-500 font-mono text-center"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">الفئة (عربي)</label>
                  <select 
                    value={catAr} 
                    onChange={(e) => setCatAr(e.target.value)}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none"
                  >
                    <option value="الخوادم والشبكات">الخوادم والشبكات</option>
                    <option value="أجهزة العرض والمكاتب">أجهزة العرض والمكاتب</option>
                    <option value="أجهزة مكتبية">أجهزة مكتبية</option>
                    <option value="التراخيص البرمجية">التراخيص البرمجية</option>
                    <option value="أخرى">أخرى</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-bold text-slate-600 block mb-1">Category (EN)</label>
                  <select 
                    value={catEn} 
                    onChange={(e) => setCatEn(e.target.value)}
                    className="w-full text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none"
                  >
                    <option value="Servers & Networking">Servers & Networking</option>
                    <option value="Displays & Office Hardware">Displays & Office Hardware</option>
                    <option value="Office Hardware">Office Hardware</option>
                    <option value="Software Licenses">Software Licenses</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-3 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{language === 'ar' ? 'تأكيد وإضافة للمستودع' : 'Confirm Asset Provisioning'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Real-time Inventory list */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* Seek Filter and status summary */}
          <div className="bg-white p-4 rounded-xl border border-slate-200/80 flex items-center gap-3">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input 
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={language === 'ar' ? 'البحث عن أصول المخزون باسم الصنف، SKU أو الفئة...' : 'Search inventory assets by SKU, name, or category...'}
              className="w-full text-xs text-slate-700 outline-none text-right placeholder-slate-400 bg-transparent"
              style={{ textAlign: language === 'ar' ? 'right' : 'left' }}
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                <tr>
                  <th className="p-4">{language === 'ar' ? 'السلعة / الرمز' : 'Item / SKU'}</th>
                  <th className="p-4">{language === 'ar' ? 'الفئة والمورد' : 'Category & Supplier'}</th>
                  <th className="p-4 text-center">{language === 'ar' ? 'الكمية رصيد الحساب' : 'In-Stock Balance'}</th>
                  <th className="p-4 text-center">{language === 'ar' ? 'الحالة' : 'Status'}</th>
                  <th className="p-4 text-center">{language === 'ar' ? 'خيارات الصلاحية' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredItems.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-400">
                      {language === 'ar' ? 'لا توجد أصول مطابقة للبحث حالياً' : 'No matching items found in the warehouse.'}
                    </td>
                  </tr>
                ) : (
                  filteredItems.map(it => {
                    const isLow = it.quantity <= it.minThreshold;
                    return (
                      <tr key={it.id} className="hover:bg-slate-50/40 transition">
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                              <Package className="w-4 h-4 text-teal-600" />
                            </div>
                            <div>
                              <div className="font-bold text-slate-800">
                                {language === 'ar' ? it.name_ar : it.name_en}
                              </div>
                              <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                                {it.sku}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-slate-600">
                          <div className="text-[11px]">
                            {language === 'ar' ? it.category_ar : it.category_en}
                          </div>
                          <div className="text-[9px] text-slate-400 flex items-center gap-0.5 mt-0.5">
                            <Factory className="w-3 h-3 text-slate-300" />
                            <span>{it.supplier}</span>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleAdjustQuantity(it.id, -1)}
                              disabled={role === 'observer'}
                              className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] rounded flex items-center justify-center font-bold font-mono border border-slate-200 hover:border-slate-300 disabled:opacity-40"
                            >
                              -
                            </button>
                            <span className="font-bold text-slate-800 font-mono w-8 block text-center">
                              {it.quantity}
                            </span>
                            <button
                              onClick={() => handleAdjustQuantity(it.id, 1)}
                              disabled={role === 'observer'}
                              className="w-5 h-5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] rounded flex items-center justify-center font-bold font-mono border border-slate-200 hover:border-slate-300 disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          {isLow ? (
                            <span className="px-2 py-0.5 bg-red-50 text-red-700 text-[10px] font-bold rounded-full inline-flex items-center gap-1">
                              <TrendingDown className="w-3 h-3" />
                              <span>{language === 'ar' ? 'نفدت/منخفض' : 'Low Stock'}</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full inline-flex items-center gap-1">
                              <CheckCircle className="w-3 h-3 text-emerald-600" />
                              <span>{language === 'ar' ? 'آمن' : 'Healthy'}</span>
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDeleteItem(it.id)}
                            disabled={role !== 'admin'}
                            className="p-1.5 text-slate-400 hover:text-red-650 rounded hover:bg-red-50 transition cursor-pointer disabled:opacity-30 disabled:hover:bg-transparent"
                            title={language === 'ar' ? 'حذف للمسؤول فقط' : 'Delete for admin only'}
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

          <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl text-[11px] text-slate-500 leading-normal">
            💡 <strong>{language === 'ar' ? 'نظام العهدة وحمايتك:' : 'Custodian Safety Rules:'}</strong>{' '}
            {language === 'ar' ? 'تحسب مستويات التنبيه تلقائياً بناءً على فترات استيراد المعدات التقنية لتفادي فجوات تسيير العقد الرقمي.' : 'Alert notifications calculate automatically to prevent operational supply disruptions.'}
          </div>

        </div>

      </div>
    </div>
  );
}
