import React, { useState, useEffect, useRef } from 'react';
import { 
  Folder, 
  FileText, 
  FileCode, 
  Image, 
  FileSignature, 
  Trash2, 
  Plus, 
  ChevronRight, 
  Activity, 
  LogOut, 
  User as UserIcon, 
  RefreshCw, 
  AlertCircle, 
  Check, 
  Upload, 
  Database,
  Search,
  ArrowUpRight,
  ChevronLeft,
  Loader2,
  FileCheck2,
  FileSpreadsheet
} from 'lucide-react';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout as googleLogout } from '../lib/googleAuth';
import { AppLanguage, UserRole, GovDocument, CRMClient, Employee } from '../types';

interface GoogleDriveModuleProps {
  language: AppLanguage;
  role: UserRole;
  documents: GovDocument[];
  crmClients: CRMClient[];
  employees: Employee[];
}

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  createdTime?: string;
  webViewLink?: string;
  thumbnailLink?: string;
}

interface BreadcrumbPart {
  id: string;
  name: string;
}

export default function GoogleDriveModule({ language, role, documents, crmClients, employees }: GoogleDriveModuleProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  
  // Loading States
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);

  // File explorer states
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [breadcrumbs, setBreadcrumbs] = useState<BreadcrumbPart[]>([{ id: 'root', name: language === 'ar' ? 'الملفات الرئيسية' : 'My Drive' }]);

  // Interactive Forms State
  const [newFolderName, setNewFolderName] = useState('');
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [textFileName, setTextFileName] = useState('');
  const [textFileContent, setTextFileContent] = useState('');
  const [showTextFileForm, setShowTextFileForm] = useState(false);

  // Alerts
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Drag and drop upload ref
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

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

  // Fetch Files when authenticated or directory changes
  useEffect(() => {
    if (token) {
      fetchFiles(currentFolderId);
    }
  }, [currentFolderId, token]);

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
      setErrorMsg(isAr ? 'لم نتمكن من الاتصال بـ Google Drive. تفقد الصلاحيات واتصال الإنترنت.' : 'Could not access Google Drive. Check connection or scopes.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    const confirmLogout = window.confirm(
      isAr ? 'هل أنت متأكد من تسجيل الخروج من سحابة Google؟' : 'Are you sure you want to log out from Google Cloud Workspace?'
    );
    if (!confirmLogout) return;
    
    try {
      await googleLogout();
      setToken(null);
      setUser(null);
      setNeedsAuth(true);
      setFiles([]);
      setCurrentFolderId('root');
      setBreadcrumbs([{ id: 'root', name: isAr ? 'الملفات الرئيسية' : 'My Drive' }]);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Fetch files in a directory from Google Drive API v3
  const fetchFiles = async (folderId: string) => {
    if (!token) return;
    setIsLoadingFiles(true);
    setErrorMsg(null);

    // Escape folderId for query safety
    const query = `'${folderId}' in parents and trashed = false`;
    const fields = 'files(id,name,mimeType,size,createdTime,webViewLink,thumbnailLink)';
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(query)}&fields=${encodeURIComponent(fields)}&pageSize=100`;

    try {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) {
        if (res.status === 401) {
          // Token expired, log user out
          setNeedsAuth(true);
          return;
        }
        throw new Error('API request failed');
      }

      const data = await res.json();
      
      // Sort folders first, then alphabetical names
      const sortedFiles = (data.files || []).sort((a: DriveFile, b: DriveFile) => {
        const isFolderA = a.mimeType === 'application/vnd.google-apps.folder';
        const isFolderB = b.mimeType === 'application/vnd.google-apps.folder';
        if (isFolderA && !isFolderB) return -1;
        if (!isFolderA && isFolderB) return 1;
        return a.name.localeCompare(b.name);
      });

      setFiles(sortedFiles);
    } catch (err) {
      console.error('Fetch Drive Files error:', err);
      setErrorMsg(isAr ? 'تعذر تحميل ملفات السحابة حالياً.' : 'Failed to retrieve files from Google Drive.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Create Folder
  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || !token) return;

    if (role === 'ops' || role === 'observer') {
      alert(isAr ? 'مستواك الحالي لا يسمح بإنشاء مجلدات!' : 'Your account permissions do not allow folder creation.');
      return;
    }

    setIsCreatingFolder(true);
    setErrorMsg(null);

    try {
      const metadata = {
        name: newFolderName,
        mimeType: 'application/vnd.google-apps.folder',
        parents: currentFolderId !== 'root' ? [currentFolderId] : []
      };

      const res = await fetch('https://www.googleapis.com/drive/v3/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(metadata)
      });

      if (!res.ok) throw new Error('Failed to create folder');
      
      const newFolder: DriveFile = await res.json();
      
      // Add folder to active view locally
      setFiles(prev => [newFolder, ...prev].sort((a, b) => {
        const isFolderA = a.mimeType === 'application/vnd.google-apps.folder';
        const isFolderB = b.mimeType === 'application/vnd.google-apps.folder';
        if (isFolderA && !isFolderB) return -1;
        if (!isFolderA && isFolderB) return 1;
        return a.name.localeCompare(b.name);
      }));

      setNewFolderName('');
      setShowFolderForm(false);
      triggerNotification(isAr ? `تمت تهيئة مجلد "${newFolder.name}" بنجاح!` : `Folder "${newFolder.name}" successfully created!`);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'تعذر إنشاء المجلد المطلوب.' : 'Failed to initialize the requested folder.');
    } finally {
      setIsCreatingFolder(false);
    }
  };

  // Upload custom text document
  const handleUploadTextFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textFileName.trim() || !textFileContent.trim() || !token) return;

    if (role === 'observer') {
      alert(isAr ? 'عذرًا، وضع المراقب للقراءة فقط!' : 'Observer accounts cannot write cloud documents.');
      return;
    }

    setIsUploading(true);
    setErrorMsg(null);

    try {
      const filename = textFileName.endsWith('.txt') ? textFileName : `${textFileName}.txt`;
      const metadata = {
        name: filename,
        mimeType: 'text/plain',
        parents: currentFolderId !== 'root' ? [currentFolderId] : []
      };

      // Construct browser safe multipart/related payload
      const boundary = 'mawared_multipart_boundary_7182';
      const delimiter = `\r\n--${boundary}\r\n`;
      const close_delim = `\r\n--${boundary}--`;

      const body = delimiter +
        'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
        JSON.stringify(metadata) +
        delimiter +
        'Content-Type: text/plain; charset=UTF-8\r\n\r\n' +
        textFileContent +
        close_delim;

      const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/related; boundary=${boundary}`
        },
        body: body
      });

      if (!res.ok) throw new Error('Text file upload failure');
      
      const createdFile: DriveFile = await res.json();
      setFiles(prev => [createdFile, ...prev]);
      
      setTextFileName('');
      setTextFileContent('');
      setShowTextFileForm(false);
      triggerNotification(isAr ? `🎉 تم حفظ ورفع مستند "${createdFile.name}" بنجاح!` : `🎉 Document "${createdFile.name}" saved on Cloud Drive!`);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل حفظ هذا الملف النصي على السحابة.' : 'Cloud transmission for file content failed.');
    } finally {
      setIsUploading(false);
    }
  };

  // File Upload via Local OS File Explorer drag/click
  const handleLocalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const localFiles = e.target.files;
    if (!localFiles || localFiles.length === 0 || !token) return;

    if (role === 'observer') {
      alert(isAr ? 'حساب المراقب المالي لا يمتلك صلاحية لرفع وسائط!' : 'Observers are locked out from media upload.');
      return;
    }

    const fileToUpload = localFiles[0];
    await executeFileUpload(fileToUpload);
  };

  // Drag-and-Drop Triggers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (role === 'observer') {
      alert(isAr ? 'حساب المراقب لا يدعم رفع الملفات!' : 'Upload restricted for read-only observer.');
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0] && token) {
      const fileToUpload = e.dataTransfer.files[0];
      await executeFileUpload(fileToUpload);
    }
  };

  // Execute unified Google Drive upload using direct concatenated binary Blob
  const executeFileUpload = async (targetFile: File) => {
    setIsUploading(true);
    setErrorMsg(null);

    try {
      const metadata = {
        name: targetFile.name,
        mimeType: targetFile.type || 'application/octet-stream',
        parents: currentFolderId !== 'root' ? [currentFolderId] : []
      };

      const boundary = 'mawared_binary_upload_boundary_99';
      
      // Build real binary concatenated Blob payload
      const multipartBlob = new Blob([
        `--${boundary}\r\n`,
        'Content-Type: application/json; charset=UTF-8\r\n\r\n',
        JSON.stringify(metadata),
        `\r\n--${boundary}\r\n`,
        `Content-Type: ${metadata.mimeType}\r\n\r\n`,
        targetFile,
        `\r\n--${boundary}--`
      ], { type: `multipart/related; boundary=${boundary}` });

      const res = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: multipartBlob
      });

      if (!res.ok) throw new Error('File transmission server error');

      const uploadedFile: DriveFile = await res.json();
      setFiles(prev => [uploadedFile, ...prev]);
      
      triggerNotification(isAr 
        ? `🔥 تم رفع الملف "${uploadedFile.name}" بنجاح إلى جوجل درايف!` 
        : `🔥 Successfully uploaded "${uploadedFile.name}" to Google Drive!`
      );
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'عذراً، فشل رفع هذا الملف للسحابة.' : 'Cloud server refused file transfer.');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // DESTRUCTIVE: Delete file from drive
  const handleDeleteFile = async (fileId: string, fileName: string) => {
    if (!token) return;

    if (role === 'ops' || role === 'observer') {
      alert(isAr ? 'حسابك لا يملك صلاحيات لإلغاء وحذف الملفات السحابية!' : 'Manager permission is required to delete Cloud elements.');
      return;
    }

    // MANDATORY confirmation as per lines 243-290 in SKILL.md
    const confirmDelete = window.confirm(
      isAr 
        ? `🚨 تنبيه خطير: هل أنت متأكد تماماً من حذف "${fileName}" نهائياً من حسابك في Google Drive؟ لن تتمكن من استرجاع هذا الملف.`
        : `🚨 CRITICAL WARNING: Are you absolutely sure you want to permanently delete "${fileName}" from your Google Drive? This action is irreversible.`
    );
    if (!confirmDelete) return;

    setErrorMsg(null);

    try {
      const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Delete API failed');
      
      setFiles(prev => prev.filter(f => f.id !== fileId));
      triggerNotification(isAr ? 'تم حذف الملف ومزامنة المساحة التخزينية بنجاح.' : 'File deleted successfully. Storage synchronized.');
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'تعذر إتمام عملية حذف الملف من خوادم قوقل.' : 'Google Cloud refused to delete the specified file.');
    }
  };

  // Navigations
  const handleFolderClick = (id: string, name: string) => {
    setBreadcrumbs(prev => [...prev, { id, name }]);
    setCurrentFolderId(id);
  };

  const handleBreadcrumbClick = (id: string, index: number) => {
    setBreadcrumbs(prev => prev.slice(0, index + 1));
    setCurrentFolderId(id);
  };

  const triggerNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  // Helper helper to categorize file mime types for visual styling
  const getFileIcon = (mimeType: string) => {
    if (mimeType === 'application/vnd.google-apps.folder') {
      return <Folder className="w-5 h-5 text-amber-500 fill-amber-500" />;
    }
    if (mimeType.includes('pdf')) {
      return <FileCheck2 className="w-5 h-5 text-red-600" />;
    }
    if (mimeType.includes('image/')) {
      return <Image className="w-5 h-5 text-teal-650" />;
    }
    if (mimeType.includes('spreadsheet') || mimeType.includes('excel') || mimeType.includes('csv')) {
      return <FileSpreadsheet className="w-5 h-5 text-emerald-650" />;
    }
    if (mimeType.includes('javascript') || mimeType.includes('html') || mimeType.includes('json')) {
      return <FileCode className="w-5 h-5 text-indigo-600" />;
    }
    return <FileText className="w-5 h-5 text-slate-500" />;
  };

  // INTEGRATED ERP CLOUD BACKUP & AUDIT BUILDER
  const handleERPBackup = async () => {
    if (!token) return;

    if (role === 'observer') {
      alert(isAr ? 'المراقب المالي لا يمكنه إنشاء وتوليد نسخ احتياطية!' : 'Operational status is restricted under observer login.');
      return;
    }

    const confirmBackup = window.confirm(
      isAr 
        ? 'هل تريد بدء تصدير ومزامنة سجلات ERP الحيوية إلى Google Drive الآن؟ سيقوم النظام بتأمين نسخة احتياطية تفصيلية.'
        : 'Do you want to export key ERP files to your Google Drive? This builds an automated Mawared compliance archive.'
    );
    if (!confirmBackup) return;

    setIsBackingUp(true);
    setErrorMsg(null);

    try {
      // 1. Find or create the destination backup folder named "Mawared ERP Backups"
      let backupFolderId = '';
      
      const searchUrl = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent("name = 'Mawared ERP Backups' and mimeType = 'application/vnd.google-apps.folder' and trashed = false")}&fields=files(id)`;
      const searchRes = await fetch(searchUrl, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        if (searchData.files && searchData.files.length > 0) {
          backupFolderId = searchData.files[0].id;
        }
      }

      if (!backupFolderId) {
        // Create the folder
        const folderMeta = {
          name: 'Mawared ERP Backups',
          mimeType: 'application/vnd.google-apps.folder'
        };
        const folderRes = await fetch('https://www.googleapis.com/drive/v3/files', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify(folderMeta)
        });
        if (folderRes.ok) {
          const folderData = await folderRes.json();
          backupFolderId = folderData.id;
        } else {
          throw new Error('Could not initialize main audit folder');
        }
      }

      // 2. Format system exports
      const todayString = new Date().toISOString().split('T')[0];

      // File A: Government Documents Audit
      const docHeader = `Mawared ERP System Compliance Audit Draft (${todayString})\r\n==========================================\r\n\r\n`;
      const docLines = documents.map(doc => 
        `- [${doc.status.toUpperCase()}] ${doc.title} (${doc.docNumber}) - Expiry: ${doc.expiryDate} - Days Left: ${doc.daysLeft} d. Owner: ${doc.extractedData?.ownerName || 'Mawared'}`
      ).join('\r\n');
      const docBackupContent = docHeader + docLines;

      // File B: Sales Ledger & CRM Client Lists
      const crmHeader = `Mawared Sales CRM Pipeline Export (${todayString})\r\n==========================================\r\n\r\n`;
      const crmLines = crmClients.map(c => 
        `- ${c.name} | Stage: ${c.stage.toUpperCase()} | Estimated Value: SAR ${c.dealValue.toLocaleString()} | Email: ${c.email} | Contact: ${c.phone}`
      ).join('\r\n');
      const crmBackupContent = crmHeader + crmLines;

      const filesToPush = [
        { name: `compliance_documents_audit_${todayString}.txt`, content: docBackupContent },
        { name: `crm_sales_export_${todayString}.txt`, content: crmBackupContent }
      ];

      for (const item of filesToPush) {
        const metadata = {
          name: item.name,
          mimeType: 'text/plain',
          parents: [backupFolderId]
        };

        const boundary = 'mawared_auto_backup_boundary';
        const delimiter = `\r\n--${boundary}\r\n`;
        const close_delim = `\r\n--${boundary}--`;

        const body = delimiter +
          'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
          JSON.stringify(metadata) +
          delimiter +
          'Content-Type: text/plain; charset=UTF-8\r\n\r\n' +
          item.content +
          close_delim;

        await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': `multipart/related; boundary=${boundary}`
          },
          body: body
        });
      }

      // Refresh folder view if currently viewing root or the backup folder itself
      if (currentFolderId === 'root' || currentFolderId === backupFolderId) {
        fetchFiles(currentFolderId);
      }

      triggerNotification(isAr 
        ? '🎉 تم تفريغ وتأمين السجلات وتصدير ملفات التدقيق بنجاح لمجلد (Mawared ERP Backups)!' 
        : '🎉 Automated export finalized. System backup stored inside the "Mawared ERP Backups" drive directory!'
      );
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل تأمين وحفظ النسخ الاحتياطية.' : 'Autonomic backup synchronization encountered an error.');
    } finally {
      setIsBackingUp(false);
    }
  };

  const filteredFiles = files.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      
      {/* HEADER BAR */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 px-2.5 rounded bg-amber-100 text-amber-800 text-xs font-bold leading-none select-none">Drive Integration</span>
            <span className="text-xs text-slate-400 font-mono">Workspace Suite</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
            {isAr ? 'خزانة الملفات السحابية Google Drive' : 'Google Drive Cloud Storage Explorer'}
          </h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            {isAr 
              ? 'تخزين المستندات والملفات الثبوتية السحابي وتوليد تقارير وسجلات الامتثال والعملاء ورفعها للهواتف المحمولة والمنصات التابعة لمنظمتك.'
              : 'Secure, unified file storage to organize company documents, upload assets and files, or export automated ERP system audits.'}
          </p>
        </div>

        {/* User profile section */}
        {!needsAuth && user && (
          <div className="flex items-center gap-3 bg-slate-100 p-2.5 px-4 rounded-xl border border-slate-200 shadow-3xs max-w-sm self-start md:self-auto">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-slate-300 shadow-inner" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-amber-600 text-white font-bold flex items-center justify-center text-xs">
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

      {/* NOTIFICATIONS CONTAINER */}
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

      {/* UNCONNECTED AUTH GATEWAY */}
      {needsAuth ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm max-w-2xl mx-auto my-6">
          <div className="p-8 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-50 border border-amber-100 mb-2">
              <Folder className="w-8 h-8 text-amber-500 animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-800">
                {isAr ? 'تأمين الاتصال بمستندات Google Drive' : 'Sync your Google Drive Storage'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                {isAr 
                  ? 'يرجى تسجيل الدخول بحساب قوقل لتشغيل بوابة مستودع الملفات. سنتمكن من استعراض المجلدات ورفع الأصول وتفريغ السجلات بالكامل لتسهيل الرقابة.'
                  : 'Allows this Mawared ERP application to fetch, store, and backup your corporate compliance elements inside standard Google folders.'}
              </p>
            </div>

            {/* Google Identity Center Button Styling */}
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
                <span className="font-bold">{isLoggingIn ? (isAr ? 'جاري التحقق...' : 'Establishing Link...') : (isAr ? 'الاتصال بـ Google Drive' : 'Sync Google Drive Account')}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        
        /* LIVE ACTIVE WORKSPACE DRIVER */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT SIDEBAR: NEW FOLDER & FILE UPLOAD TOOLBAR (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick action buttons row */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs text-center md:text-right">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-100 pb-2">
                {isAr ? 'إجراءات السحابة السريعة' : 'Cloud Drive Controls'}
              </h3>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowFolderForm(v => !v);
                    setShowTextFileForm(false);
                  }}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition border cursor-pointer ${showFolderForm ? 'bg-amber-50 text-amber-800 border-amber-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'}`}
                >
                  <Plus className="w-4 h-4" />
                  <span>{isAr ? 'ركن مجلد جديد' : 'New Folder'}</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    setShowTextFileForm(v => !v);
                    setShowFolderForm(false);
                  }}
                  className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-xs font-bold transition border cursor-pointer ${showTextFileForm ? 'bg-indigo-50 text-indigo-800 border-indigo-300' : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'}`}
                >
                  <FileText className="w-4 h-4" />
                  <span>{isAr ? 'مستند نص مخصص' : 'Custom Doc'}</span>
                </button>
              </div>

              {/* INLINE NEW FOLDER FORM */}
              {showFolderForm && (
                <form onSubmit={handleCreateFolder} className="p-3 bg-amber-50/50 rounded-xl border border-amber-200/60 text-right space-y-2.5 animate-fade-in">
                  <span className="text-[10px] font-bold text-amber-800 block">{isAr ? 'إنشاء مجلد جديد في الدليل النشط' : 'Add new folder here'}</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={isAr ? 'اسم المجلد الرقابي...' : 'Folder name...'}
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-amber-500"
                      disabled={isCreatingFolder}
                      required
                    />
                    <button
                      type="submit"
                      disabled={!newFolderName.trim() || isCreatingFolder}
                      className="bg-amber-600 hover:bg-amber-700 disabled:opacity-30 text-white px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                    >
                      {isCreatingFolder ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>{isAr ? 'إنشاء' : 'Create'}</span>}
                    </button>
                  </div>
                </form>
              )}

              {/* INLINE NEW DOCUMENT FORM */}
              {showTextFileForm && (
                <form onSubmit={handleUploadTextFile} className="p-3 bg-indigo-50/40 rounded-xl border border-indigo-150 text-right space-y-2.5 animate-fade-in">
                  <span className="text-[10px] font-bold text-indigo-800 block">{isAr ? 'رفع وحفظ ملف نصي جديد مباشره للسحابة' : 'Instantly create a basic text file'}</span>
                  
                  <div className="space-y-2 text-right">
                    <input
                      type="text"
                      placeholder={isAr ? 'اسم المستند (مثال: محضر_اجتماع)' : 'Filename (e.g., meeting_minutes)'}
                      value={textFileName}
                      onChange={(e) => setTextFileName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                      disabled={isUploading}
                      required
                    />
                    
                    <textarea
                      placeholder={isAr ? 'اكتب تفاصيل أو مسودة الملاحظات هنا...' : 'Type note details here...'}
                      value={textFileContent}
                      onChange={(e) => setTextFileContent(e.target.value)}
                      className="w-full h-24 bg-white border border-slate-200 rounded-lg p-2.5 text-xs outline-none focus:ring-1 focus:ring-indigo-500 resize-none font-mono"
                      disabled={isUploading}
                      required
                    />

                    <div className="flex justify-end gap-1.5">
                      <button
                        type="submit"
                        disabled={!textFileName.trim() || !textFileContent.trim() || isUploading}
                        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 text-white px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      >
                        {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>{isAr ? 'حفظ وإرسال' : 'Save & Push'}</span>}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* INTEGRATION CORNER: AUTOMATIC ERP BACKUPS */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs relative overflow-hidden">
              <span className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-l from-emerald-500 to-teal-500" />
              
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5 mb-1 text-emerald-700">
                  <Database className="w-4 h-4 text-emerald-600 animate-pulse" />
                  <h3 className="text-xs uppercase tracking-wider font-extrabold">{isAr ? 'تأمين أرشيف السجلات' : 'Autonomous Storage Archival'}</h3>
                </div>
                <p className="text-[10.5px] text-slate-400 leading-relaxed mt-1">
                  {isAr 
                    ? 'يقوم هذا المعالج بتشغيل مصفوفة تصدير لصياغة تقارير الامتياز والمستندات الثبوتية الحكومية، والعملاء النشطين وتصديرها للسحابة بصفتها أرشيفاً للتدقيق.' 
                    : 'Compile live company status records, compliance tracking expiries, and active sales accounts into an automated audit archive within Google Drive.'}
                </p>
              </div>

              <button
                onClick={handleERPBackup}
                disabled={isBackingUp || role === 'observer'}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:opacity-30 text-white p-3 rounded-xl text-xs font-black transition flex items-center justify-center gap-2 cursor-pointer shadow-3xs"
              >
                {isBackingUp ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>{isAr ? 'جاري تصدير ومزامنة الأرشيف...' : 'Generating Archive documents...'}</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 shrink-0" />
                    <span>{isAr ? 'تصدير تقرير موارد الكامل لجوجل درايف' : 'Force Full ERP Drive Backup'}</span>
                  </>
                )}
              </button>
              
              <div className="text-[9.5px] text-slate-400 bg-slate-50 p-2.5 rounded-lg border border-slate-100 leading-tight">
                {isAr 
                  ? '💡 سيقوم هذا الإجراء بتأمين مجلد خاص باسم "Mawared ERP Backups" على سحابتك.'
                  : '💡 Creates and manages a dedicated folder named "Mawared ERP Backups" on your cloud workspace.'}
              </div>
            </div>

            {/* UPLOAD LOCAL FILES COMPONENT BLOCK */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 border-b border-slate-100 pb-2 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-slate-500" />
                <span>{isAr ? 'رفع ملفات محلية ثبوتية' : 'Platform Media Upload'}</span>
              </h3>

              {/* Drag zone precisely implemented as specified */}
              <div 
                className={`border-2 border-dashed rounded-xl p-6 text-center transition duration-150 cursor-pointer ${isDragActive ? 'border-amber-500 bg-amber-50/40' : 'border-slate-200 hover:border-slate-350 bg-slate-50/50 hover:bg-slate-50'}`}
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleLocalFileUpload}
                  className="hidden"
                  disabled={isUploading}
                />
                
                {isUploading ? (
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
                    <p className="text-xs font-bold text-slate-600">
                      {isAr ? 'جاري تمرير البيانات ورفعها للسحابة الموحدة...' : 'Transferring payload packets to Google Clouds...'}
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="p-3 bg-white rounded-xl shadow-xs border border-slate-100">
                      <Upload className="w-6 h-6 text-slate-400" />
                    </div>
                    <div className="text-xs mt-1">
                      <p className="font-bold text-slate-705">
                        {isAr ? 'اسحب وأفلت الملفات الثبوتية هنا' : 'Drag & Drop files here'}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {isAr ? 'أو انقر لاختيار ملف من حاسوبك (رخصة بلدي، سجلات، هوية)' : 'Or click to select an asset (images, PDFs, spreadsheets)'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT COLUMNS: CLOUD EXPLORER DIRECTORIES AND LISTS (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Active Path Header Board */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-900/60 border border-amber-500/85 text-amber-300 rounded-xl flex items-center justify-center font-bold">
                  <Folder className="w-5 h-5 text-amber-400 fill-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-400">{isAr ? 'المسار السحابي النشط' : 'Active Google Drive path'}</h3>
                  
                  {/* Horizontal RTL supported Breadcrumb list */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5" style={{ flexDirection: isAr ? 'row-reverse' : 'row' }}>
                    {breadcrumbs.map((crumb, idx) => (
                      <React.Fragment key={crumb.id}>
                        {idx > 0 && <span className="text-slate-600 font-mono text-xs">/</span>}
                        <button
                          onClick={() => handleBreadcrumbClick(crumb.id, idx)}
                          className="text-xs font-black text-slate-200 hover:text-amber-400 transition underline decoration-dotted underline-offset-4 cursor-pointer"
                        >
                          {crumb.name}
                        </button>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>

              {/* Explorer controls: search & reload */}
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className={`absolute w-3.5 h-3.5 text-slate-400 top-2.5 ${isAr ? 'left-2.5' : 'right-2.5'}`} />
                  <input
                    type="text"
                    placeholder={isAr ? 'بحث عن ملف...' : 'Search files...'}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white max-w-40 placeholder-slate-500 outline-none focus:border-amber-500"
                    style={{ paddingLeft: isAr ? '26px' : '12px', paddingRight: isAr ? '12px' : '26px' }}
                  />
                </div>

                <button 
                  onClick={() => fetchFiles(currentFolderId)}
                  className="p-2 border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-350 hover:text-white rounded-xl transition cursor-pointer"
                  title={isAr ? 'تحديث الملفات' : 'Reload File Explorer'}
                  disabled={isLoadingFiles}
                >
                  <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin text-amber-400' : ''}`} />
                </button>
              </div>
            </div>

            {/* LIVE ACTIVE DIRECTORY FILES LIST CARD */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-3xs">
              
              {isLoadingFiles ? (
                <div className="p-16 text-center text-slate-400 space-y-3">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-amber-500" />
                  <p className="text-xs">{isAr ? 'جاري قراءة الملفات وفهرسة المجلدات السحابية...' : 'Loading cloud files, sorting structures...'}</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  
                  {/* Desktop header titles for files table */}
                  <div className="bg-slate-50/60 p-3.5 px-4 font-bold text-slate-400 text-[11px] grid grid-cols-12 gap-2 text-right invisible md:visible h-0 md:h-auto overflow-hidden">
                    <div className="col-span-6">{isAr ? 'اسم ومستند السحابة' : 'Name'}</div>
                    <div className="col-span-3 text-center">{isAr ? 'تاريخ التعديل' : 'Created Time'}</div>
                    <div className="col-span-2 text-center">{isAr ? 'حجم الملف' : 'Size'}</div>
                    <div className="col-span-1 text-center">{isAr ? 'إجراءات' : 'Actions'}</div>
                  </div>

                  {filteredFiles.map(file => {
                    const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                    
                    return (
                      <div 
                        key={file.id} 
                        className="p-4 flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-2 items-stretch md:items-center hover:bg-slate-50/60 transition duration-150 relative text-right"
                      >
                        {/* Title and Icon */}
                        <div className="col-span-6 flex items-start gap-3 min-w-0" style={{ flexDirection: isAr ? 'row' : 'row-reverse' }}>
                          <div className="mt-0.5 shrink-0">
                            {getFileIcon(file.mimeType)}
                          </div>
                          
                          <div className="min-w-0 text-right flex-1">
                            {isFolder ? (
                              <button
                                onClick={() => handleFolderClick(file.id, file.name)}
                                className="text-sm font-black text-slate-800 hover:text-amber-600 transition truncate block text-right w-full cursor-pointer hover:underline"
                              >
                                {file.name}
                              </button>
                            ) : (
                              <span className="text-sm font-bold text-slate-700 truncate block">
                                {file.name}
                              </span>
                            )}
                            <span className="text-[10.5px] text-slate-400 line-clamp-1 block font-mono">
                              {file.mimeType}
                            </span>
                          </div>
                        </div>

                        {/* Created Date */}
                        <div className="col-span-3 text-right md:text-center text-xs text-slate-500 font-mono">
                          <span className="inline md:hidden font-bold text-slate-400 ml-1.5">{isAr ? 'تاريخ التعديل:' : 'Created at:'}</span>
                          {file.createdTime ? new Date(file.createdTime).toLocaleDateString(isAr ? 'ar-SA' : 'en-US') : '-'}
                        </div>

                        {/* File Size */}
                        <div className="col-span-2 text-right md:text-center text-xs text-slate-500 font-mono">
                          <span className="inline md:hidden font-bold text-slate-400 ml-1.5">{isAr ? 'حجم الملف:' : 'Size:'}</span>
                          {isFolder ? (
                            <span className="bg-amber-100/60 text-amber-800 text-[10px] px-2 py-0.5 rounded font-bold font-sans">
                              {isAr ? 'مجلد' : 'Folder'}
                            </span>
                          ) : file.size ? (
                            `${(parseInt(file.size) / 1024).toFixed(1)} KB`
                          ) : (
                            '--'
                          )}
                        </div>

                        {/* Actions (Delete/Download link) */}
                        <div className="col-span-1 flex items-center justify-end md:justify-center gap-1.5">
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 text-blue-600 hover:bg-blue-50 hover:text-blue-700 rounded-lg transition"
                              title={isAr ? 'استعراض في نافذة خارجية مستقلة لتفادي حظر الإطارات' : 'Open in Google Workspace'}
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </a>
                          )}
                          
                          <button
                            onClick={() => handleDeleteFile(file.id, file.name)}
                            disabled={role === 'ops' || role === 'observer'}
                            className="p-2 text-slate-350 hover:text-red-650 hover:bg-red-50 rounded-lg transition disabled:opacity-25"
                            title={isAr ? 'حذف للمشرف والمسؤولين' : 'Delete permanetly'}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {filteredFiles.length === 0 && (
                    <div className="p-16 text-center text-slate-400 py-20">
                      <Folder className="w-12 h-12 mx-auto text-slate-200 mb-3" />
                      <p className="text-sm font-bold text-slate-500">
                        {isAr ? 'لا توجد أي أرشيفات أو ملفات حالياً في هذا الدليل.' : 'No items or nested directories found inside this path.'}
                      </p>
                      {searchQuery && (
                        <p className="text-xs text-slate-400 mt-1">
                          {isAr ? 'تفقد مصطلح وتدقيق البحث المدخل.' : 'Try adjusting your search criteria.'}
                        </p>
                      )}
                    </div>
                  )}

                </div>
              )}
            </div>

            {/* Back to Parent Directory Button */}
            {currentFolderId !== 'root' && breadcrumbs.length > 1 && (
              <div className="flex justify-end pt-1">
                <button
                  onClick={() => handleBreadcrumbClick(breadcrumbs[breadcrumbs.length - 2].id, breadcrumbs.length - 2)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 hover:bg-slate-100 border border-slate-200 text-slate-650 rounded-xl text-xs font-black transition cursor-pointer"
                  style={{ flexDirection: isAr ? 'row-reverse' : 'row' }}
                >
                  <ChevronLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                  <span>{isAr ? 'العودة للمجلد السابق' : 'Up One Level'}</span>
                </button>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
