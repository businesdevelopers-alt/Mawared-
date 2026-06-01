import React, { useState, useEffect } from 'react';
import { 
  FileSpreadsheet, 
  Plus, 
  ChevronRight, 
  Database,
  RefreshCw, 
  AlertCircle, 
  Check, 
  Upload, 
  Search,
  ArrowUpRight,
  Loader2,
  Table,
  Grid3X3,
  Edit,
  Trash2,
  Save,
  User as UserIcon,
  LogOut,
  Sparkles
} from 'lucide-react';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout as googleLogout } from '../lib/googleAuth';
import { AppLanguage, UserRole, GovDocument, CRMClient, Employee } from '../types';

interface GoogleSheetsModuleProps {
  language: AppLanguage;
  role: UserRole;
  documents: GovDocument[];
  crmClients: CRMClient[];
  employees: Employee[];
}

interface SpreadsheetItem {
  id: string;
  name: string;
  mimeType: string;
  createdTime?: string;
  webViewLink?: string;
}

interface SheetTab {
  title: string;
  index: number;
}

export default function GoogleSheetsModule({ language, role, documents, crmClients, employees }: GoogleSheetsModuleProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Loading States
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isSelectedLoading, setIsSelectedLoading] = useState(false);
  
  // Sheet Explorer States
  const [spreadsheets, setSpreadsheets] = useState<SpreadsheetItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Active Sheet States
  const [selectedSpreadsheet, setSelectedSpreadsheet] = useState<SpreadsheetItem | null>(null);
  const [sheetTabs, setSheetTabs] = useState<SheetTab[]>([]);
  const [activeTabName, setActiveTabName] = useState<string>('');
  const [sheetData, setSheetData] = useState<any[][]>([]);
  
  // Interactive additions
  const [newRowValues, setNewRowValues] = useState<string>('');
  const [newSheetTitle, setNewSheetTitle] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Grid Editing States
  const [editingCell, setEditingCell] = useState<{ r: number; c: number } | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [isSavingCell, setIsSavingCell] = useState(false);

  // Alerts
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isAr = language === 'ar';

  // Listen to Auth State on Mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
        setNeedsAuth(false);
      },
      () => {
        setNeedsAuth(true);
        setUser(null);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch lists when authenticated
  useEffect(() => {
    if (token) {
      fetchSpreadsheets();
    }
  }, [token]);

  // Load selected sheet contents when tab or selection changes
  useEffect(() => {
    if (token && selectedSpreadsheet && activeTabName) {
      loadSheetValues(selectedSpreadsheet.id, activeTabName);
    }
  }, [selectedSpreadsheet, activeTabName, token]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setToken(result.accessToken);
        setUser(result.user);
        setNeedsAuth(false);
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setErrorMsg(isAr ? 'تعذر الاتصال بخدمة Google Sheets. تأكد من إعطاء الصلاحية.' : 'Authentication with Google Sheets failed. Check permissions.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (!window.confirm(isAr ? 'تسجيل الخروج من خدمات Google؟' : 'Sign out of Google services?')) return;
    try {
      await googleLogout();
      setToken(null);
      setUser(null);
      setNeedsAuth(true);
      setSpreadsheets([]);
      setSelectedSpreadsheet(null);
      setSheetTabs([]);
      setSheetData([]);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // 1. Fetch spreadsheets from Google Drive
  const fetchSpreadsheets = async () => {
    if (!token) return;
    setIsLoadingSheets(true);
    setErrorMsg(null);
    
    // Query files of mimeType spreadsheet
    const query = "mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false";
    const fields = "files(id,name,mimeType,createdTime,webViewLink)";
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=${encodeURIComponent(fields)}&pageSize=30`;

    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to fetch spreadsheets');
      const data = await res.json();
      setSpreadsheets(data.files || []);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'عطل في جلب جداول البيانات السحابية.' : 'Unable to query Google sheets library.');
    } finally {
      setIsLoadingSheets(false);
    }
  };

  // 2. Open a Spreadsheet and load its sheets/tabs
  const handleOpenSpreadsheet = async (sheet: SpreadsheetItem) => {
    setSelectedSpreadsheet(sheet);
    setSheetData([]);
    setSheetTabs([]);
    setActiveTabName('');
    setIsSelectedLoading(true);
    setErrorMsg(null);

    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${sheet.id}`;
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to load spreadsheet details');
      const metadata = await res.json();
      
      const tabs: SheetTab[] = (metadata.sheets || []).map((s: any) => ({
        title: s.properties.title,
        index: s.properties.index
      }));

      setSheetTabs(tabs);
      if (tabs.length > 0) {
        setActiveTabName(tabs[0].title);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل تحميل هيكلية هذا الجدول السحابي.' : 'Could not decode spreadsheet structure.');
      setSelectedSpreadsheet(null);
    } finally {
      setIsSelectedLoading(false);
    }
  };

  // 3. Load values for the active sheet tab
  const loadSheetValues = async (spreadsheetId: string, sheetName: string) => {
    if (!token) return;
    setIsSelectedLoading(true);
    setErrorMsg(null);
    
    // A-Z structure, read first 100 rows
    const range = `${sheetName}!A1:Z100`;
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;

    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Failed to download sheet values');
      const data = await res.json();
      setSheetData(data.values || []);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'تعذر جلب خلايا وبيانات هذا التبويب.' : 'Failed to retrieve spreadsheet cell values.');
    } finally {
      setIsSelectedLoading(false);
    }
  };

  // 4. Create new blank Spreadsheet
  const handleCreateSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSheetTitle.trim() || !token) return;

    if (role === 'ops' || role === 'observer') {
      alert(isAr ? 'لا تملك الصلاحية الكافية لإنشاء جداول سحابية.' : 'Your ERP role restricts spreadsheet setup.');
      return;
    }

    setIsCreatingSheet(true);
    setErrorMsg(null);

    try {
      const res = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          properties: {
            title: newSheetTitle
          }
        })
      });

      if (!res.ok) throw new Error('Create Spreadsheet API error');
      const data = await res.json();

      const newItem: SpreadsheetItem = {
        id: data.spreadsheetId,
        name: data.properties.title,
        mimeType: 'application/vnd.google-apps.spreadsheet',
        createdTime: new Date().toISOString()
      };

      setSpreadsheets(prev => [newItem, ...prev]);
      setNewSheetTitle('');
      setShowCreateForm(false);
      triggerNotification(isAr 
        ? `🟢 تم تأسيس جدول السحابي الجديد "${newItem.name}" بنجاح!` 
        : `🟢 Spreadsheet "${newItem.name}" setup is complete!`
      );
      handleOpenSpreadsheet(newItem);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل إنشاء مصفوفة البيانات الجديدة.' : 'Could not create blank spreadsheet.');
    } finally {
      setIsCreatingSheet(false);
    }
  };

  // 5. Append Custom Row
  const handleAppendRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRowValues.trim() || !selectedSpreadsheet || !activeTabName || !token) return;

    if (role === 'observer') {
      alert(isAr ? 'حساب المراقب لا يدعم تحرير وتغيير خلايا سحابية برقم مميز!' : 'Observers have read-only access.');
      return;
    }

    const rowItems = newRowValues.split(',').map(item => item.trim());
    setIsSelectedLoading(true);
    setErrorMsg(null);

    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${selectedSpreadsheet.id}/values/${encodeURIComponent(activeTabName)}:append?valueInputOption=USER_ENTERED`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          values: [rowItems]
        })
      });

      if (!res.ok) throw new Error('Append values failed');

      setNewRowValues('');
      triggerNotification(isAr ? 'تمت إضافة صف البيانات بنجاح!' : 'Successfully appended data row!');
      
      // Reload values
      loadSheetValues(selectedSpreadsheet.id, activeTabName);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل كتابة الصف المطلوب في السحابة.' : 'Error writing transaction rows to Google Sheets.');
      setIsSelectedLoading(false);
    }
  };

  // 6. In-Grid Cell Editing
  const startEditing = (rIdx: number, cIdx: number, val: any) => {
    if (role === 'observer') return;
    setEditingCell({ r: rIdx, c: cIdx });
    setEditingValue(val || '');
  };

  const handleSaveCell = async (rIdx: number, cIdx: number) => {
    if (!selectedSpreadsheet || !activeTabName || !token) return;

    // Convert indices to coordinate (A1 notation)
    const colLetter = String.fromCharCode(65 + cIdx); // 0 -> A, 1 -> B, etc.
    const rowNum = rIdx + 1;
    const cellRange = `${activeTabName}!${colLetter}${rowNum}:${colLetter}${rowNum}`;

    setIsSavingCell(true);
    setErrorMsg(null);

    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${selectedSpreadsheet.id}/values/${encodeURIComponent(cellRange)}?valueInputOption=USER_ENTERED`;
      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          values: [[editingValue]]
        })
      });

      if (!res.ok) throw new Error('Cell update failed');

      // Update local state
      const nextData = [...sheetData];
      if (!nextData[rIdx]) nextData[rIdx] = [];
      nextData[rIdx][cIdx] = editingValue;
      setSheetData(nextData);

      setEditingCell(null);
      triggerNotification(isAr ? 'تم حفظ التعديل في الخلية بنجاح!' : 'Cell value modified in Google Sheets!');
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل تعديل قيمة الخلية.' : 'Could not save cell revision.');
    } finally {
      setIsSavingCell(false);
    }
  };

  // 7. Direct ERP Matrix Bulk Exports
  const handleERPBulkExport = async (type: 'docs' | 'crm' | 'employees') => {
    if (!token) return;

    if (role === 'observer') {
      alert(isAr ? 'المراقب المالي يمنع من تصدير سجلات تجارية!' : 'Operational permission needed for bulk sync.');
      return;
    }

    const confirmExport = window.confirm(
      isAr 
        ? 'هل ترغب في تصدير السجلات وتوليد جدول بيانات Google Sheets منسق بالتفاصيل فورياً؟'
        : 'Do you want to initialize a formatted Google Sheet and export the selected module data?'
    );
    if (!confirmExport) return;

    setIsExporting(true);
    setErrorMsg(null);

    try {
      let title = '';
      let headers: string[] = [];
      let rows: string[][] = [];

      if (type === 'docs') {
        title = `Mawared Government Documents - ${new Date().toISOString().split('T')[0]}`;
        headers = ['Document Level', 'Doc Number', 'Doc Type', 'Expiry date', 'Days Left', 'Scan Status', 'Extracted Authority', 'Extracted Owner'];
        rows = documents.map(doc => [
          doc.status.toUpperCase(),
          doc.docNumber,
          doc.type,
          doc.expiryDate,
          doc.daysLeft.toString(),
          doc.fileDetails ? 'SCANNED' : 'UNSCANNED',
          doc.extractedData?.entityName || 'Mawared Ministry',
          doc.extractedData?.ownerName || 'Mawared Corp'
        ]);
      } else if (type === 'crm') {
        title = `Mawared CRM Pipeline - ${new Date().toISOString().split('T')[0]}`;
        headers = ['Client Name', 'Deal Stage', 'Value (SAR)', 'Email', 'Phone', 'Client ID'];
        rows = crmClients.map(c => [
          c.name,
          c.stage.toUpperCase(),
          c.dealValue.toString(),
          c.email,
          c.phone,
          c.id || 'N/A'
        ]);
      } else {
        title = `Mawared Employees Master Ledger - ${new Date().toISOString().split('T')[0]}`;
        headers = ['Employee ID', 'Full Name', 'Department', 'Job Title', 'Basic Salary (SAR)', 'Join Date', 'Nationality & GOSI Status'];
        rows = employees.map(emp => [
          emp.id,
          emp.name,
          emp.department,
          emp.role,
          emp.salary.toString(),
          emp.joinDate,
          `${emp.nationality.toUpperCase()} / ${emp.gosiRegistered ? 'GOSI' : 'NON-GOSI'}`
        ]);
      }

      // Step A: Create blank spreadsheet
      const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ properties: { title } })
      });
      if (!createRes.ok) throw new Error('Bulk setup spreadsheet failed');
      const createData = await createRes.json();
      const spreadsheetId = createData.spreadsheetId;

      // Step B: Write values (headers + data rows)
      const range = 'Sheet1!A1:Z500';
      const writeUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;
      const writeRes = await fetch(writeUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          values: [headers, ...rows]
        })
      });

      if (!writeRes.ok) throw new Error('Bulk transmission failed');

      // Refresh list
      fetchSpreadsheets();

      // Instantly open the newly exported spreadsheet
      const docItem: SpreadsheetItem = {
        id: spreadsheetId,
        name: title,
        mimeType: 'application/vnd.google-apps.spreadsheet',
        webViewLink: `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`
      };

      setSelectedSpreadsheet(docItem);
      setSheetTabs([{ title: 'Sheet1', index: 0 }]);
      setActiveTabName('Sheet1');
      setSheetData([headers, ...rows]);

      triggerNotification(isAr 
        ? `🚀 تم توليد جدول "${title}" ونقل السجلات كاملة لمستجيب Google Sheets بنجاح!` 
        : `🚀 Bulk Export finalized! spreadsheet "${title}" created and compiled.`
      );
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'عذرًا، تعذر تأسيس مصفوفة التصدير السريع.' : 'Error performing bulk transfer operation.');
    } finally {
      setIsExporting(false);
    }
  };

  const triggerNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  const filteredSheets = spreadsheets.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 px-2.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold leading-none select-none">Sheets Workspace</span>
            <span className="text-xs text-slate-400 font-mono">Operations Integration</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
            {isAr ? 'سحابة جداول البيانات Google Sheets' : 'Google Sheets Cloud Workspace Hub'}
          </h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            {isAr 
              ? 'إنشاء ومزامنة جداول البيانات وتصدير ملفات التدقيق والعملاء والرواتب مباشرة إلى جداول Google Sheets وتوفير واجهة تفاعلية لتحريرها.'
              : 'Compile, map, and output data into formatted cloud spreadsheets. Sync active CRM records, compliance documents, or rosters.'}
          </p>
        </div>

        {/* User Badge */}
        {!needsAuth && user && (
          <div className="flex items-center gap-3 bg-slate-100 p-2.5 px-4 rounded-xl border border-slate-200 shadow-3xs max-w-sm self-start md:self-auto">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-slate-300 shadow-inner" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                <UserIcon className="w-4 h-4" />
              </div>
            )}
            <div className="text-right">
              <div className="text-[11px] font-bold text-slate-800 line-clamp-1">{user.displayName || 'Google ERP User'}</div>
              <div className="text-[9.5px] text-slate-500 line-clamp-1 font-mono">{user.email}</div>
            </div>
            <button 
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-200 rounded-lg transition"
              title={isAr ? 'تسجيل الخروج من قوقل' : 'Sign out Google'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* COMPLIANCE WARNINGS & SUCCESS NOTIFICATIONS */}
      {successMsg && (
        <div className="bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 animate-fade-in shadow-2xs">
          <div className="p-1.5 rounded-full bg-emerald-100">
            <Check className="w-4 h-4 text-emerald-700" />
          </div>
          <span className="text-xs md:text-sm font-medium">{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-amber-50 text-amber-900 border border-amber-200 rounded-xl p-4 flex items-center gap-3 animate-fade-in shadow-2xs">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <span className="text-xs md:text-sm font-medium">{errorMsg}</span>
        </div>
      )}

      {/* LOGIN VIEW GATEWAY */}
      {needsAuth ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm max-w-2xl mx-auto my-6">
          <div className="p-8 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-100 mb-2">
              <FileSpreadsheet className="w-8 h-8 text-emerald-600 animate-bounce" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-800">
                {isAr ? 'تسجيل الدخول لتشغيل بوابة Google Sheets' : 'Sync Google Sheets Workspace'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                {isAr 
                  ? 'يرجى تسجيل الدخول لتفعيل الاتصال بسحابة قوقل. سيتيح هذا لك ولإدارتك رفع التقارير، تحرير الخلايا، وتصدير مصفوفة التدقيق والعملاء بكل سهولة.'
                  : 'Connect with Google to map enterprise tables, export live documents, and revise spreadsheets inside unified interactive lists.'}
              </p>
            </div>

            {/* Google Sign-In Button */}
            <div className="flex justify-center pt-2">
              <button 
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button hover:shadow-md active:bg-slate-50 transition border border-slate-300 rounded-lg cursor-pointer"
                style={{
                  backgroundColor: 'white',
                  borderRadius: '4px',
                  boxSizing: 'border-box',
                  color: '#1f1f1f',
                  cursor: 'pointer',
                  fontFamily: '"Roboto", arial, sans-serif',
                  fontSize: '14px',
                  height: '40px',
                  letterSpacing: '0.25px',
                  outline: 'none',
                  overflow: 'hidden',
                  padding: '0 12px',
                  position: 'relative',
                  textAlign: 'center',
                  transition: 'background-color .218s, border-color .218s, box-shadow .218s',
                  userSelect: 'none',
                  width: 'auto',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block', width: '20px', height: '20px' }}>
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    <path fill="none" d="M0 0h48v48H0z"></path>
                  </svg>
                </div>
                <span className="font-bold">{isLoggingIn ? (isAr ? 'جاري الاتصال...' : 'Connecting...') : (isAr ? 'تشغيل واجهة جداول البيانات' : 'Enable Google Sheets Connection')}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        
        /* TWO COLUMNS HUB */
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          
          {/* LEFT: SETTINGS, CREATIONS, BULK EXPORTS (4 COLS) */}
          <div className="xl:col-span-4 space-y-6">
            
            {/* Quick Create Table Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-100 pb-2">
                {isAr ? 'إنشاء جدول بيانات سحابي جديد' : 'Workspace Operations'}
              </h3>

              <button
                type="button"
                onClick={() => setShowCreateForm(v => !v)}
                className={`w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-xs font-bold transition border cursor-pointer ${showCreateForm ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'}`}
              >
                <Plus className="w-4 h-4 text-emerald-500" />
                <span>{isAr ? 'تثبيت مصنف خلايا جديد' : 'Create Blank Spreadsheet'}</span>
              </button>

              {showCreateForm && (
                <form onSubmit={handleCreateSheet} className="p-3.5 bg-emerald-50/50 rounded-xl border border-emerald-200/60 text-right space-y-3 animate-fade-in">
                  <span className="text-[10px] font-bold text-emerald-800 block">{isAr ? 'اسم جدول البيانات الجديد' : 'Spreadsheet file name'}</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={isAr ? 'مثال: تقارير الرواتب 2026...' : 'Spreadsheet name (e.g. Q2 Sales Ledger)...'}
                      value={newSheetTitle}
                      onChange={(e) => setNewSheetTitle(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-emerald-500"
                      disabled={isCreatingSheet}
                      required
                    />
                    <button
                      type="submit"
                      disabled={!newSheetTitle.trim() || isCreatingSheet}
                      className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {isCreatingSheet ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>{isAr ? 'إنشاء' : 'Draft'}</span>}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* ERP COMPLIANCE BULK SYNC PANELS */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs relative overflow-hidden">
              <span className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-l from-emerald-500 to-emerald-750" />
              
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5 mb-1 text-emerald-800">
                  <Database className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-xs uppercase tracking-wider font-extrabold">{isAr ? 'تصدير ومزامنة سجلات ERP' : 'Mawared ERP Export Matrix'}</h3>
                </div>
                <p className="text-[10.5px] text-slate-400 leading-relaxed mt-1">
                  {isAr 
                    ? 'قم بتحويل البيانات المحلية بلمسة واحدة إلى ملفات منظمة بالكامل وبأحدث التحديثات على Google Sheets لمتابعتها.' 
                    : 'Force instant multi-row sync into brand new formatted corporate sheets directly in your Google workspace account.'}
                </p>
              </div>

              {/* Export selections */}
              <div className="space-y-2">
                {/* Export 1: Documents */}
                <button
                  type="button"
                  onClick={() => handleERPBulkExport('docs')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition text-right cursor-pointer group"
                  disabled={isExporting}
                >
                  <div className="flex items-center gap-2" style={{ flexDirection: isAr ? 'row' : 'row-reverse' }}>
                    <div className="p-1.5 bg-rose-50 text-rose-600 rounded-lg group-hover:bg-rose-100 transition">
                      <Table className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-705 block">{isAr ? 'تصدير المستندات الحكومية' : 'Sync Gov Documents Ledger'}</span>
                      <span className="text-[9.5px] text-slate-400 block font-mono">{documents.length} {isAr ? 'مستند نشط' : 'Active tracking items'}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500" />
                </button>

                {/* Export 2: CRM Lead and Pipelines */}
                <button
                  type="button"
                  onClick={() => handleERPBulkExport('crm')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition text-right cursor-pointer group"
                  disabled={isExporting}
                >
                  <div className="flex items-center gap-2" style={{ flexDirection: isAr ? 'row' : 'row-reverse' }}>
                    <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition">
                      <Grid3X3 className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-705 block">{isAr ? 'تصدير صفقات وعملاء CRM' : 'Sync CRM Sales Pipeline'}</span>
                      <span className="text-[9.5px] text-slate-400 block font-mono">{crmClients.length} {isAr ? 'عميل مسجل' : 'Registered Leads'}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500" />
                </button>

                {/* Export 3: Employee Registries */}
                <button
                  type="button"
                  onClick={() => handleERPBulkExport('employees')}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-100 hover:bg-slate-50 transition text-right cursor-pointer group"
                  disabled={isExporting}
                >
                  <div className="flex items-center gap-2" style={{ flexDirection: isAr ? 'row' : 'row-reverse' }}>
                    <div className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-100 transition">
                      <FileSpreadsheet className="w-4 h-4" />
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-705 block">{isAr ? 'تصدير ملفات الموظفين والرواتب' : 'Sync Employee Registries'}</span>
                      <span className="text-[9.5px] text-slate-400 block font-mono">{employees.length} {isAr ? 'كادر موظفين' : 'Staff profiles'}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500" />
                </button>
              </div>

              {isExporting && (
                <div className="text-center p-2.5 bg-slate-50 rounded-xl border border-slate-200/50 flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span className="text-[11px] text-slate-500">{isAr ? 'جاري صياغة وتهيئة الملفات السحابية الموحدة...' : 'Exporting, writing cells with raw coordinates...'}</span>
                </div>
              )}
            </div>

            {/* SPREADSHEETS ARCHIVE SELECTOR PANEL */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <button 
                  onClick={fetchSpreadsheets}
                  className="p-1 text-slate-400 hover:text-emerald-600 rounded-lg transition"
                  title={isAr ? 'تحديث' : 'Refresh'}
                  disabled={isLoadingSheets}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSheets ? 'animate-spin text-emerald-500' : ''}`} />
                </button>
                <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400">
                  {isAr ? 'تصفح الملفات والسجلات المتوفرة' : 'Browse Spreadsheets'}
                </h3>
              </div>

              <div className="relative">
                <Search className={`absolute w-3.5 h-3.5 text-slate-400 top-2.5 ${isAr ? 'left-2.5' : 'right-2.5'}`} />
                <input
                  type="text"
                  placeholder={isAr ? 'ابحث هنا...' : 'Search sheets...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-emerald-500"
                  style={{ paddingLeft: isAr ? '26px' : '12px', paddingRight: isAr ? '12px' : '26px' }}
                />
              </div>

              {isLoadingSheets ? (
                <div className="text-center p-8 text-slate-400">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-emerald-500 mb-1.5" />
                  <span className="text-[11px] block">{isAr ? 'جاري الفهرسة...' : 'Scanning cloud spreadsheets...'}</span>
                </div>
              ) : filteredSheets.length === 0 ? (
                <div className="text-center p-6 bg-slate-50 rounded-xl border border-slate-100 text-[11px] text-slate-500 font-medium">
                  {isAr ? 'لا توجد جداول بيانات مطابقة.' : 'No matching spreadsheets found.'}
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[280px] overflow-y-auto pr-0.5">
                  {filteredSheets.map(s => {
                    const isSelected = selectedSpreadsheet?.id === s.id;
                    return (
                      <button
                        key={s.id}
                        onClick={() => handleOpenSpreadsheet(s)}
                        className={`w-full flex items-center justify-between p-2.5 rounded-xl transition text-right cursor-pointer text-xs ${isSelected ? 'bg-emerald-550 text-white font-bold' : 'hover:bg-slate-50 border border-slate-100/50'}`}
                      >
                        <FileSpreadsheet className={`w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-emerald-600'}`} />
                        <span className="truncate flex-1 px-2 line-clamp-1 block text-right">{s.name}</span>
                        <ChevronRight className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-slate-300'}`} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

          {/* RIGHT: INTERACTIVE SPREADSHEET CELL GRID VIEWER (8 COLS) */}
          <div className="xl:col-span-8 space-y-6">
            
            {selectedSpreadsheet ? (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-3xs flex flex-col">
                
                {/* Active Sheet Banner */}
                <div className="bg-slate-900 text-white p-5 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-900/60 border border-emerald-500/85 text-emerald-300 rounded-xl flex items-center justify-center font-bold">
                      <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block">{isAr ? 'جدول المزامنة النشط' : 'Active Google Spreadsheet'}</span>
                      <h3 className="text-sm font-black text-slate-100 line-clamp-1 block">{selectedSpreadsheet.name}</h3>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {selectedSpreadsheet.webViewLink && (
                      <a
                        href={selectedSpreadsheet.webViewLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1.5 shadow-3xs"
                      >
                        <span>{isAr ? 'فتح في قوقل' : 'Open in Google'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenSpreadsheet(selectedSpreadsheet)}
                      className="p-2 border border-slate-700 bg-slate-800 hover:bg-slate-755 text-slate-350 hover:text-white rounded-xl transition cursor-pointer"
                      title={isAr ? 'تحديث البيانات' : 'Reload cell data'}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Sheet Tabs selectors if metadata loaded */}
                {sheetTabs.length > 1 && (
                  <div className="bg-slate-100/60 p-2.5 border-b border-slate-200 flex flex-wrap gap-1.5" style={{ flexDirection: isAr ? 'row-reverse' : 'row' }}>
                    {sheetTabs.map(tab => {
                      const isActive = activeTabName === tab.title;
                      return (
                        <button
                          key={tab.title}
                          onClick={() => setActiveTabName(tab.title)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${isActive ? 'bg-white text-emerald-850 shadow-3xs border border-slate-200' : 'text-slate-500 hover:text-slate-850 hover:bg-slate-200/50'}`}
                        >
                          {tab.title}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* SPREADSHEET CELL CONTENT MATRIX */}
                <div className="relative overflow-x-auto border-b border-slate-100 min-h-[350px]">
                  
                  {isSelectedLoading ? (
                    <div className="absolute inset-0 bg-white/70 flex flex-col items-center justify-center space-y-3 z-10 transition">
                      <RefreshCw className="w-8 h-8 animate-spin text-emerald-600" />
                      <span className="text-xs font-semibold text-slate-600">{isAr ? 'جاري جلب أحدث مصفوفة خلايا...' : 'Connecting coordinates and cells...'}</span>
                    </div>
                  ) : null}

                  {sheetData.length === 0 ? (
                    <div className="p-16 text-center text-slate-400 space-y-3">
                      <Table className="w-10 h-10 text-slate-300 mx-auto" />
                      <p className="text-xs">{isAr ? 'جدول البيانات فارغ تماماً أو لا يحتوي على خلايا قابلة للقراءة.' : 'Spreadsheet tab is currently devoid of rows or values.'}</p>
                    </div>
                  ) : (
                    <table className="w-full text-right border-collapse text-xs select-none">
                      <thead>
                        <tr className="bg-slate-50 text-slate-500 border-b border-slate-100 font-bold">
                          <th className="p-2 border-r border-slate-200 w-8 text-center font-mono">#</th>
                          {/* Top alphabetical column labels */}
                          {Array.from({ length: Math.max(...sheetData.map(r => r.length), 5) }).map((_, colIdx) => (
                            <th key={colIdx} className="p-2.5 border-r border-slate-200 text-center font-mono uppercase text-[10.5px]">
                              {String.fromCharCode(65 + colIdx)}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {sheetData.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-slate-50/50 transition duration-75 group">
                            {/* Line numbers column */}
                            <td className="p-2 bg-slate-50 border-r border-slate-200 font-bold text-slate-400 text-center font-mono text-[10px]">
                              {rIdx + 1}
                            </td>
                            
                            {/* Dynamic cell columns */}
                            {Array.from({ length: Math.max(...sheetData.map(r => r.length), 5) }).map((_, cIdx) => {
                              const cellValue = row[cIdx] || '';
                              const isEditing = editingCell?.r === rIdx && editingCell?.c === cIdx;
                              
                              return (
                                <td 
                                  key={cIdx} 
                                  className="p-2 border-r border-slate-100 relative min-w-[100px] truncate max-w-[200px]"
                                  onClick={() => startEditing(rIdx, cIdx, cellValue)}
                                >
                                  {isEditing ? (
                                    <div className="flex items-center gap-1 bg-white absolute inset-0.5 border border-emerald-500 rounded z-20 px-1 shadow-xs">
                                      <input
                                        type="text"
                                        value={editingValue}
                                        onChange={(e) => setEditingValue(e.target.value)}
                                        className="flex-1 text-xs outline-none bg-transparent font-medium border-0 focus:ring-0 p-0 text-right font-sans"
                                        autoFocus
                                        disabled={isSavingCell}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') handleSaveCell(rIdx, cIdx);
                                          if (e.key === 'Escape') setEditingCell(null);
                                        }}
                                      />
                                      <button 
                                        onClick={() => handleSaveCell(rIdx, cIdx)}
                                        disabled={isSavingCell}
                                        className="p-1 hover:bg-emerald-100 rounded text-emerald-800"
                                      >
                                        {isSavingCell ? <Loader2 className="w-3 h-3 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                                      </button>
                                    </div>
                                  ) : (
                                    <span className="font-medium text-slate-705 block h-full text-right">
                                      {cellValue || <span className="text-slate-300 italic font-mono">-</span>}
                                    </span>
                                  )}
                                  
                                  {/* Minimal edit icon to show interactiveness */}
                                  {!isEditing && role !== 'observer' && (
                                    <Edit className="w-3 h-3 text-slate-350 opacity-0 group-hover:opacity-100 absolute left-1 top-2.5 hover:text-emerald-600 transition cursor-pointer" />
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* BOTTOM OPERATIONS: APPEND DATA FORMS */}
                {role !== 'observer' && (
                  <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex flex-col md:flex-row items-stretch justify-between gap-4">
                    <form onSubmit={handleAppendRow} className="flex-1 flex flex-col md:flex-row items-stretch gap-2">
                      <input
                        type="text"
                        placeholder={isAr ? 'اضف صف (افصل بين الاعمدة بفاصلة , )...' : 'Append new values separated by comma (A, B, C)...'}
                        value={newRowValues}
                        onChange={(e) => setNewRowValues(e.target.value)}
                        className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:ring-1 focus:ring-emerald-555"
                        disabled={isSelectedLoading}
                        required
                      />
                      <button
                        type="submit"
                        disabled={!newRowValues.trim() || isSelectedLoading}
                        className="bg-slate-900 text-white font-bold hover:bg-slate-800 rounded-xl text-xs px-4 py-1.5 transition flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{isAr ? 'اضافة صف' : 'Push Append'}</span>
                      </button>
                    </form>
                    
                    <p className="text-[10px] text-slate-400 max-w-sm flex items-center gap-1 leading-tight md:text-left self-center" style={{ flexDirection: isAr ? 'row' : 'row-reverse' }}>
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      <span>{isAr ? 'تلميح: اضغط على أي خلية لتحريرها مباشرة وحفظ التعديلات بالسحابة.' : 'Tip: Select and click any cell directly to revise its content instantly.'}</span>
                    </p>
                  </div>
                )}

              </div>
            ) : (
              
              /* UNSELECTED PLACEHOLDER CARD */
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-400 space-y-4 shadow-3xs max-w-xl mx-auto my-6">
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl inline-block">
                  <Table className="w-10 h-10 text-emerald-600 animate-pulse" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-sm font-black text-slate-800">{isAr ? 'لم يتم تحديد جدول بيانات نشط' : 'Spreadsheet Screen Idle'}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-sm mx-auto">
                    {isAr 
                      ? 'الرجاء اختيار جدول من السجل الجانبي الأيمن لتصفح أعمدته وتحرير خلاياه، أو تصدير سجلات ERP لإرسالها كجدول مستقل.' 
                      : 'Please choose a spreadsheet file, or perform a Mawared ERP sync export to get an active, interactive cell playground.'}
                  </p>
                </div>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
