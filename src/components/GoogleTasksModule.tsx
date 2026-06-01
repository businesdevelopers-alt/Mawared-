import React, { useState, useEffect } from 'react';
import { 
  CheckSquare, 
  Plus, 
  Trash2, 
  Calendar, 
  FolderPlus, 
  LogOut, 
  User as UserIcon, 
  RefreshCw, 
  AlertCircle, 
  Check, 
  Sparkles,
  ArrowRightLeft,
  ChevronRight,
  ClipboardList,
  CheckCircle2
} from 'lucide-react';
import { User } from 'firebase/auth';
import { initAuth, googleSignIn, logout as googleLogout } from '../lib/googleAuth';
import { AppLanguage, UserRole, GovDocument, CRMClient, Employee } from '../types';

interface GoogleTasksModuleProps {
  language: AppLanguage;
  role: UserRole;
  documents: GovDocument[];
  crmClients: CRMClient[];
  employees: Employee[];
}

interface TaskList {
  id: string;
  title: string;
}

interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  status: 'needsAction' | 'completed';
  due?: string;
  completed?: string;
}

export default function GoogleTasksModule({ language, role, documents, crmClients, employees }: GoogleTasksModuleProps) {
  const [needsAuth, setNeedsAuth] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isLoadingLists, setIsLoadingLists] = useState(false);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [taskLists, setTaskLists] = useState<TaskList[]>([]);
  const [selectedListId, setSelectedListId] = useState<string>('');
  const [tasks, setTasks] = useState<GoogleTask[]>([]);
  
  // Create / Update Forms State
  const [newListName, setNewListName] = useState('');
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskNotes, setNewTaskNotes] = useState('');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');
  const [isCreatingTask, setIsCreatingTask] = useState(false);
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

  // Fetch Task Lists once authenticated
  useEffect(() => {
    if (token) {
      fetchTaskLists();
    }
  }, [token]);

  // Fetch Tasks when selected list changes
  useEffect(() => {
    if (token && selectedListId) {
      fetchTasks(selectedListId);
    }
  }, [selectedListId, token]);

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
      setErrorMsg(isAr ? 'لم نتمكن من إكمال تسجيل الدخول عبر Google. تفقد اتصال الإنترنت أو الصلاحيات.' : 'Sign-in failed. Please check your internet connection or permissions.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    const confirmLogout = window.confirm(
      isAr ? 'هل أنت متأكد من تسجيل خروجك من حسابك في قوقل؟' : 'Are you sure you want to sign out from your Google Account?'
    );
    if (!confirmLogout) return;
    
    try {
      await googleLogout();
      setToken(null);
      setUser(null);
      setNeedsAuth(true);
      setTaskLists([]);
      setTasks([]);
      setSelectedListId('');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // Google Tasks API calls
  const fetchTaskLists = async () => {
    if (!token) return;
    setIsLoadingLists(true);
    setErrorMsg(null);
    try {
      const res = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        if (res.status === 401) {
          // Token expired or invalid, trigger re-auth
          setNeedsAuth(true);
          return;
        }
        throw new Error('Failed to fetch lists');
      }
      const data = await res.json();
      const lists: TaskList[] = data.items || [];
      setTaskLists(lists);
      if (lists.length > 0 && !selectedListId) {
        setSelectedListId(lists[0].id);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل تحميل قوائم المهام من قوقل.' : 'Could not fetch tasks list from Google.');
    } finally {
      setIsLoadingLists(false);
    }
  };

  const fetchTasks = async (listId: string) => {
    if (!token || !listId) return;
    setIsLoadingTasks(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks?showCompleted=true&showHidden=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to fetch tasks');
      const data = await res.json();
      setTasks(data.items || []);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'عذراً، تعذر تنزيل المهام لهذه القائمة.' : 'Failed to download tasks for this list.');
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim() || !token) return;

    if (role === 'observer') {
      alert(isAr ? 'وضع المراقب لا يسمح بإنشاء قوائم جديدة!' : 'Observer mode is read-only. Cannot create newer task lists.');
      return;
    }

    setIsCreatingList(true);
    try {
      const res = await fetch('https://tasks.googleapis.com/tasks/v1/users/@me/lists', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ title: newListName })
      });
      if (!res.ok) throw new Error('Failed to create list');
      const newList = await res.json();
      setTaskLists(prev => [...prev, newList]);
      setSelectedListId(newList.id);
      setNewListName('');
      setIsCreatingList(false);
      triggerNotification(isAr ? `تم إنشاء قائمة "${newList.title}" بنجاح!` : `Task list "${newList.title}" successfully created!`);
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل إنشاء قائمة مهام جديدة.' : 'Failed to create new task list.');
    } finally {
      setIsCreatingList(false);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !selectedListId || !token) return;

    if (role === 'observer') {
      alert(isAr ? 'وضع المراقب لا يسمح بإضافة مهام!' : 'Observer mode is read-only. Cannot add items.');
      return;
    }

    setIsCreatingTask(true);
    try {
      // Due dates in Google Tasks must be RFC 3339 formatted timestamps
      const formattedDue = newTaskDueDate ? new Date(newTaskDueDate).toISOString() : undefined;

      const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${selectedListId}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title: newTaskTitle,
          notes: newTaskNotes,
          due: formattedDue
        })
      });

      if (!res.ok) throw new Error('Failed to create task');
      const newTask = await res.json();
      setTasks(prev => [newTask, ...prev]);
      setNewTaskTitle('');
      setNewTaskNotes('');
      setNewTaskDueDate('');
      setIsCreatingTask(false);
      triggerNotification(isAr ? 'تمت إضافة المهمة بنجاح لحسابك!' : 'Task successfully added on your account!');
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل إضافة المهمة المحددة.' : 'Failed to add the specified task.');
    } finally {
      setIsCreatingTask(false);
    }
  };

  // ERP Export Directly to Google Tasks
  const handleSyncERPItem = async (title: string, notes: string, date: string) => {
    if (!selectedListId || !token) {
      alert(isAr ? 'يرجى اختيار قائمة مهام قوقل النشطة أولاً!' : 'Please select an active Google Tasks list first!');
      return;
    }
    
    if (role === 'observer') {
      alert(isAr ? 'حساب المراقب لا يدعم عمليات التصدير والترحيل!' : 'Observer accounts cannot trigger synchronizations.');
      return;
    }

    const confirmSync = window.confirm(
      isAr 
        ? `هل تريد تصدير هذه التنبيهات من نظام موارد إلى قائمة قوقل النشطة؟\nالعنوان: ${title}`
        : `Do you want to export this alert from Mawared system to Google Tasks?\nTitle: ${title}`
    );
    if (!confirmSync) return;

    try {
      const formattedDue = date ? new Date(date).toISOString() : undefined;
      const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${selectedListId}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          notes: notes + '\n[Mawared ERP Automated Sync]',
          due: formattedDue
        })
      });

      if (!res.ok) throw new Error('ERP sync failed');
      const syncedTask = await res.json();
      setTasks(prev => [syncedTask, ...prev]);
      triggerNotification(isAr ? '🎉 تم تدوين وترحيل تذكير الموارد بنجاح لحسابك في Google Tasks!' : '🎉 Successfully exported Mawared reminder to your Google Tasks account!');
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل إتمام ترحيل البيانات وحفظ التذكير.' : 'Failed to export ERP item to Google.');
    }
  };

  const handleToggleTaskStatus = async (task: GoogleTask) => {
    if (!token || !selectedListId) return;

    if (role === 'observer') {
      alert(isAr ? 'غير مسموح بتعديل المهام للمراقبين.' : 'Modification is restricted for observers.');
      return;
    }

    const nextStatus = task.status === 'completed' ? 'needsAction' : 'completed';
    const actionLabel = nextStatus === 'completed' 
      ? (isAr ? 'إنجاز المهمة' : 'Complete Task') 
      : (isAr ? 'إعادة فتح المهمة' : 'Reopen Task');

    const confirmed = window.confirm(
      isAr 
        ? `هل أنت متأكد من تغيير حالة المهمة "${task.title}" إلى (${nextStatus === 'completed' ? 'مكتملة' : 'بحاجة لتنفيذ'})؟`
        : `Are you sure you want to change task "${task.title}" status to (${nextStatus === 'completed' ? 'completed' : 'pending'})?`
    );
    if (!confirmed) return;

    // Optimistic Update
    const prevTasks = [...tasks];
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: nextStatus } : t));

    try {
      const updatedBody: any = {
        id: task.id,
        title: task.title,
        status: nextStatus
      };
      
      if (task.notes) updatedBody.notes = task.notes;
      if (task.due) updatedBody.due = task.due;

      const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${selectedListId}/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(updatedBody)
      });

      if (!res.ok) throw new Error('Failed to update task status');
      const updatedTask = await res.json();
      
      setTasks(prev => prev.map(t => t.id === task.id ? updatedTask : t));
      triggerNotification(isAr ? 'تم تحديث حالة المهمة بنجاح.' : 'Task status updated successfully.');
    } catch (err) {
      console.error(err);
      setTasks(prevTasks); // Revert state
      setErrorMsg(isAr ? 'فشل تغيير حالة المهمة.' : 'Could not change task status.');
    }
  };

  const handleDeleteTask = async (taskId: string, taskTitle: string) => {
    if (!token || !selectedListId) return;

    if (role === 'observer') {
      alert(isAr ? 'حساب المراقب لا يملك صلاحية حذف المهام.' : 'Observers are not allowed to delete tasks.');
      return;
    }

    const confirmed = window.confirm(
      isAr 
        ? `تنبيه: هل أنت متأكد تماماً من رغبتك في حذف المهمة "${taskTitle}" نهائياً من حسابك في قوقل؟ لا يمكن التراجع عن هذا الإجراء.`
        : `Warning: Are you absolutely sure you want to permanently delete task "${taskTitle}" from your Google Account? This action is irreversible.`
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`https://tasks.googleapis.com/tasks/v1/lists/${selectedListId}/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('Failed to delete task');
      setTasks(prev => prev.filter(t => t.id !== taskId));
      triggerNotification(isAr ? 'تم حذف المهمة نهائياً بنجاح.' : 'Task deleted permanently from your account.');
    } catch (err) {
      console.error(err);
      setErrorMsg(isAr ? 'فشل حذف المهمة من دفاتر قوقل.' : 'Could not delete the task from Google account.');
    }
  };

  const triggerNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  // Derive interesting actual events from ERP components
  const criticalERPAlerts = [
    ...documents
      .filter(doc => doc.daysLeft <= 45)
      .map(doc => ({
        id: 'sync-doc-' + doc.id,
        title: isAr ? `مراجعة وتجديد: ${doc.title}` : `Review & Renew: ${doc.title}`,
        notes: isAr 
          ? `الرقم: ${doc.docNumber}\nصاحب المنشأة: ${doc.extractedData?.ownerName || 'موارد'}\nالأيام المتبقية: ${doc.daysLeft} أيام.`
          : `Doc #: ${doc.docNumber}\nOwner: ${doc.extractedData?.ownerName || 'Mawared'}\nDays left: ${doc.daysLeft} days.`,
        date: doc.expiryDate,
        type: 'doc'
      })),
    ...crmClients
      .filter(c => c.stage === 'proposal' || c.stage === 'contacted')
      .map(c => ({
        id: 'sync-crm-' + c.id,
        title: isAr ? `سير صفقة مبيعات: ${c.name}` : `Follow-up Sales Deal: ${c.name}`,
        notes: isAr
          ? `التواصل مع العميل: الهاتف ${c.phone} / البريد الإلكتروني ${c.email}.\nملاحظات المبيعات: ${c.notes_ar}`
          : `Client contact: Phone ${c.phone} / Email ${c.email}.\nSales notes: ${c.notes_en}`,
        date: new Date().toISOString().split('T')[0],
        type: 'crm'
      }))
  ];

  return (
    <div className="p-6 space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="p-1 px-2.5 rounded bg-blue-100 text-blue-800 text-xs font-bold leading-none select-none">Google Integration</span>
            <span className="text-xs text-slate-400 font-mono">Workspace Suite</span>
          </div>
          <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
            {isAr ? 'مكتب مهام Google Tasks السحابي' : 'Google Tasks Cloud Sync Hub'}
          </h2>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            {isAr 
              ? 'توطيد العمل وربط جدول مهام المنشأة الفعلي مباشرة بحسابك في خدمات جوجل لإدارة ومتابعة تحديثات الامتثال والعملاء في هاتف المحمول وحيثما كنت.'
              : 'Unify workspaces by connecting company routines, Saudi labor alerts, and customer workflows directly to your Google Account.'}
          </p>
        </div>

        {/* Global actions/user profile */}
        {!needsAuth && user && (
          <div className="flex items-center gap-3 bg-slate-100 p-2.5 px-4 rounded-xl border border-slate-200 shadow-3xs max-w-sm self-start md:self-auto">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-slate-300 shadow-inner" referrerPolicy="no-referrer" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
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
              title={isAr ? 'تسجيل الخروج من حساب قوقل' : 'Sign out Google'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* SUCCESS / ERROR NOTIFICATIONS */}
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

      {/* OAUTH UNCONNECTED STATE */}
      {needsAuth ? (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm max-w-2xl mx-auto my-6">
          <div className="p-8 text-center space-y-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 mb-2">
              <CheckSquare className="w-8 h-8 text-blue-600 animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-800">
                {isAr ? 'يرجى ربط حساب Google الخاص بك' : 'Connect Google Workspace Account'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                {isAr 
                  ? 'يرجى تسجيل الدخول بحساب قوقل لتشغيل بوابة ربط المهام. سنتمكن من الاطلاع وإضافة المهام نيابة عنك وقراءة قوائم المهام الحالية بإذن مسبق منك في لوحات الحماية.'
                  : 'Allows this Mawared ERP system to view, create, and modify your tasks with permission from you to enable cross-platform compliance management.'}
              </p>
            </div>

            {/* GS Button styling precisely as requested */}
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
                <span className="font-bold">{isLoggingIn ? (isAr ? 'جاري التحقق...' : 'Signing in...') : (isAr ? 'تسجيل الدخول باستخدام Google' : 'Sign in with Google')}</span>
              </button>
            </div>
            
            <div className="text-[10px] text-slate-400">
              {isAr 
                ? 'يخضع هذا التطبيق لسياسة أمان وخصوصية قوقل الصارمة ولا يتم تمرير بيانات المهام لأطراف خارجية.' 
                : 'This system implements standard Google API secure protocols. No personal elements are shared outside your session.'}
            </div>
          </div>
        </div>
      ) : (
        
        /* CONNECTED LIVE ERP WORKSPACE GATEWAY */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT AREA: TASK LISTS BAR (3 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Task Lists selector card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-blue-600" />
                  <span>{isAr ? 'مجموعة قوائم المهام' : 'Google Task Lists'}</span>
                </h3>
                <button 
                  onClick={fetchTaskLists}
                  disabled={isLoadingLists}
                  className="p-1 text-slate-400 hover:text-blue-600 rounded-full hover:bg-slate-50 transition"
                  title={isAr ? 'مزامنة القوائم' : 'Fetch Task Lists'}
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLists ? 'animate-spin text-blue-600' : ''}`} />
                </button>
              </div>

              {isLoadingLists ? (
                <div className="space-y-2 py-4">
                  <div className="h-9 bg-slate-100 rounded-lg animate-pulse"></div>
                  <div className="h-9 bg-slate-100 rounded-lg animate-pulse"></div>
                  <div className="h-9 bg-slate-100 rounded-lg animate-pulse"></div>
                </div>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
                  {taskLists.map(list => (
                    <button
                      key={list.id}
                      onClick={() => setSelectedListId(list.id)}
                      className={`w-full text-right px-3 py-2.5 rounded-xl text-xs transition flex items-center justify-between font-medium ${selectedListId === list.id ? 'bg-blue-600 text-white shadow-xs font-bold' : 'bg-slate-50 hover:bg-slate-150 text-slate-700'}`}
                      style={{ flexDirection: isAr ? 'row' : 'row-reverse' }}
                    >
                      <span>{list.title}</span>
                      <ChevronRight className={`w-4 h-4 transition ${selectedListId === list.id ? 'opacity-100 scale-110' : 'opacity-20'}`} />
                    </button>
                  ))}
                  {taskLists.length === 0 && (
                    <p className="text-center text-xs text-slate-400 py-6">{isAr ? 'لا توجد أي قوائم حالياً.' : 'No lists found on Google.'}</p>
                  )}
                </div>
              )}

              {/* Create new task list popup form inline */}
              <form onSubmit={handleCreateList} className="pt-3 border-t border-slate-100 flex gap-2">
                <input
                  type="text"
                  placeholder={isAr ? 'قائمة مهام جديدة...' : 'New list title...'}
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white outline-none"
                  disabled={isCreatingList}
                />
                <button
                  type="submit"
                  disabled={!newListName.trim() || isCreatingList || role === 'observer'}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-30 disabled:hover:bg-blue-600 text-white p-2 rounded-lg transition"
                >
                  <FolderPlus className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* INTEGRATION PANEL: ERP EXPORT DRAWER */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span>{isAr ? 'ترحيل ملفات ERP لقوقل' : 'Mawared to Google Sync'}</span>
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">
                  {isAr 
                    ? 'رحل السجلات المنتهية أو الصفقات المعلقة تلقائياً إلى ذراع مهام الهاتف الذكي.' 
                    : 'Export expiring documents or CRM leads directly to task reminders.'}
                </p>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {criticalERPAlerts.map(alertItem => (
                  <div key={alertItem.id} className="p-3 bg-slate-50 rounded-xl border border-slate-150 relative overflow-hidden flex flex-col justify-between hover:bg-slate-100 transition duration-150">
                    <span className={`absolute top-0 right-0 left-0 h-0.5 ${alertItem.type === 'doc' ? 'bg-amber-500' : 'bg-teal-500'}`} />
                    <div className="flex items-start justify-between gap-1.5 pb-2">
                      <div>
                        <h4 className="text-xs font-black text-slate-800 line-clamp-1">{alertItem.title}</h4>
                        <p className="text-[10px] text-slate-500 line-clamp-2 mt-0.5 whitespace-pre-line leading-tight">{alertItem.notes}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between border-t border-slate-200/50 pt-2" style={{ flexDirection: isAr ? 'row' : 'row-reverse' }}>
                      <span className="text-[9px] font-mono text-slate-400 bg-slate-150 px-1.5 py-0.5 rounded leading-none">
                        {alertItem.date}
                      </span>
                      <button
                        onClick={() => handleSyncERPItem(alertItem.title, alertItem.notes, alertItem.date)}
                        className="p-1 px-2.5 rounded-lg bg-blue-50 text-blue-800 text-[10px] font-bold border border-blue-100 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition flex items-center gap-1"
                      >
                        <ArrowRightLeft className="w-3 h-3" />
                        <span>{isAr ? 'ترحيل الموعد' : 'Sync Task'}</span>
                      </button>
                    </div>
                  </div>
                ))}

                {criticalERPAlerts.length === 0 && (
                  <div className="text-center py-6">
                    <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2 opacity-50" />
                    <p className="text-[11px] text-slate-400 font-bold">{isAr ? 'لا توجد ملفات معلقة للترحيل.' : 'All clear. No outstanding records.'}</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* RIGHT AREA: ACTIVE TASKS BOARD (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Header displaying name of current Selected List */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-900 border border-blue-500 text-blue-300 rounded-xl flex items-center justify-center font-bold">
                  <CheckSquare className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-300">{isAr ? 'القائمة الحالية المحددة' : 'Active Google Task List'}</h3>
                  <h4 className="text-lg font-black text-white tracking-tight">
                    {taskLists.find(l => l.id === selectedListId)?.title || (isAr ? 'جاري التحميل...' : 'Loading list...')}
                  </h4>
                </div>
              </div>

              <button 
                onClick={() => selectedListId && fetchTasks(selectedListId)}
                className="p-2 border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition cursor-pointer"
                title={isAr ? 'مزامنة المهام الحالية' : 'Reload Tasks'}
                disabled={isLoadingTasks}
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingTasks ? 'animate-spin text-blue-400' : ''}`} />
              </button>
            </div>

            {/* CREATE TASK FORM IN ACTIVE LIST */}
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-3xs">
              <h3 className="text-xs uppercase tracking-wider font-extrabold text-slate-400 mb-4 border-b border-slate-100 pb-2">
                {isAr ? 'أضف مهمة جديدة إلى قوقل' : 'Add New Task to Active Google List'}
              </h3>
              
              <form onSubmit={handleCreateTask} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                <div className="md:col-span-5 space-y-1">
                  <label className="text-[10.5px] font-bold text-slate-500 block">{isAr ? 'عنوان المهمة *' : 'Task Title *'}</label>
                  <input
                    type="text"
                    required
                    placeholder={isAr ? 'تحصيل الرسوم، مراجعة مدد...' : 'Follow up chamber fee, renew GOSI...'}
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white outline-none"
                    disabled={isCreatingTask}
                  />
                </div>

                <div className="md:col-span-4 space-y-1">
                  <label className="text-[10.5px] font-bold text-slate-500 block">{isAr ? 'ملاحظات وتفاصيل' : 'Description & Notes'}</label>
                  <input
                    type="text"
                    placeholder={isAr ? 'شرح إضافي لتسهيل العمل' : 'Add details or context...'}
                    value={newTaskNotes}
                    onChange={(e) => setNewTaskNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white outline-none"
                    disabled={isCreatingTask}
                  />
                </div>

                <div className="md:col-span-2 space-y-1">
                  <label className="text-[10.5px] font-bold text-slate-500 block">{isAr ? 'تاريخ الاستحقاق' : 'Due Date'}</label>
                  <input
                    type="date"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-500 focus:bg-white outline-none"
                    disabled={isCreatingTask}
                  />
                </div>

                <div className="md:col-span-1">
                  <button
                    type="submit"
                    disabled={!newTaskTitle.trim() || isCreatingTask || role === 'observer'}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-30 disabled:hover:bg-blue-600 text-white p-2.5 rounded-xl transition font-bold flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-5 h-5 shrink-0" />
                  </button>
                </div>
              </form>
            </div>

            {/* LIVE TASKS TABLE BOARD LIST */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-3xs">
              
              {isLoadingTasks ? (
                <div className="p-12 text-center text-slate-400 space-y-3">
                  <RefreshCw className="w-8 h-8 animate-spin mx-auto text-blue-600" />
                  <p className="text-xs">{isAr ? 'جاري قراءة وتوليف المهام البعيدة التابعة لحسابك...' : 'Syncing cloud tasks on Google Server...'}</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto scrollbar-thin">
                  
                  {tasks.map(task => {
                    const isCompleted = task.status === 'completed';
                    const isDueSoon = task.due && new Date(task.due).getTime() - new Date('2026-05-31').getTime() <= 86400000 * 3;
                    
                    return (
                      <div 
                        key={task.id} 
                        className={`p-4 flex items-start gap-4 transition duration-150- ${isCompleted ? 'bg-slate-50/50' : 'hover:bg-slate-50'}`}
                      >
                        {/* Interactive Task Status Checkbox (with confirmation warning) */}
                        <button
                          onClick={() => handleToggleTaskStatus(task)}
                          className={`mt-1 h-5 w-5 shrink-0 rounded-md border flex items-center justify-center transition cursor-pointer ${isCompleted ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 hover:border-blue-600 hover:bg-blue-50'}`}
                          title={isCompleted ? (isAr ? 'إعادة التعيين كغير مكتملة' : 'Re-mark as pending') : (isAr ? 'وضع علامة كمكتملة' : 'Mark as complete')}
                        >
                          {isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </button>

                        {/* Task Title & Details */}
                        <div className="flex-1 min-w-0">
                          <h4 className={`text-sm font-bold text-slate-800 ${isCompleted ? 'line-through text-slate-400' : ''}`}>
                            {task.title}
                          </h4>
                          {task.notes && (
                            <p className={`text-[11px] text-slate-500 mt-0.5 ${isCompleted ? 'line-through text-slate-400' : ''}`}>
                              {task.notes}
                            </p>
                          )}
                          
                          {/* Metadata alerts */}
                          <div className="flex flex-wrap gap-2 mt-2">
                            {task.due && (
                              <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded font-mono font-medium ${isCompleted ? 'bg-slate-100 text-slate-400' : isDueSoon ? 'bg-rose-50 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                                <Calendar className="w-3 h-3" />
                                <span>{new Date(task.due).toISOString().split('T')[0]}</span>
                              </span>
                            )}
                            {isCompleted && (
                              <span className="inline-flex items-center gap-0.5 text-[9.5px] px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-100 font-mono">
                                {isAr ? 'منجز' : 'Done'}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Actions (Delete Task permanently) */}
                        <button
                          onClick={() => handleDeleteTask(task.id, task.title)}
                          className="p-1 px-2 hover:bg-rose-50 text-slate-350 hover:text-red-600 rounded-lg transition"
                          title={isAr ? 'حذف من قوقل' : 'Delete Task'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}

                  {tasks.length === 0 && (
                    <div className="p-12 text-center text-slate-400">
                      <CheckSquare className="w-10 h-10 mx-auto text-slate-300 mb-2.5" />
                      <p className="text-xs font-medium">{isAr ? 'رائع، لا توجد مهام معلقة في هذه قائمة قوقل المهام!' : 'Well done! All tasks completed or clear under this list!'}</p>
                    </div>
                  )}

                </div>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
