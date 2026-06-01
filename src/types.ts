export type DocumentType =
  | 'commercial_registration' // السجل التجاري
  | 'chamber_of_commerce'     // الغرفة التجارية
  | 'gosi'                    // التأمينات الاجتماعية
  | 'balady_license'          // رخصة بلدي
  | 'saudization'              // شهادة التوطين
  | 'civil_defense'           // الدفاع المدني
  | 'muqeem'                  // إقامات الموظفين
  | 'zakat_tax'               // الزكاة والدخل
  | 'lease_agreement'         // عقود الإيجار
  | 'other';                  // وثيقة أخرى

export type UserRole = 'admin' | 'ops' | 'observer';
export type AppLanguage = 'ar' | 'en';

export interface GovDocument {
  id: string;
  type: DocumentType;
  title: string;
  docNumber: string;
  issueDate: string;
  expiryDate: string;
  status: 'active' | 'warning' | 'expired';
  daysLeft: number;
  extractedData?: {
    entityName?: string;
    ownerName?: string;
    capital?: string;
    saudizationRate?: string;
    gosiCount?: string;
    notes?: string;
  };
  fileDetails?: {
    name: string;
    size: string;
    type: string;
  };
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  salary: number;
  joinDate: string;
  nationality: 'saudi' | 'expat';
  idNumber: string;
  gosiRegistered: boolean;
  insuranceExpiry: string;
}

export interface Task {
  id: string;
  title: string;
  assignedTo: string; // Employee ID or Name
  dueDate: string;
  priority: 'low' | 'medium' | 'high';
  status: 'todo' | 'inprogress' | 'done';
  department: string;
}

export interface ExpenseRequest {
  id: string;
  title: string;
  amount: number;
  date: string;
  category: 'gov_fees' | 'salaries' | 'rent' | 'marketing' | 'office_supplies' | 'other';
  status: 'pending' | 'approved' | 'rejected';
  submittedBy: string;
}

export interface InventoryItem {
  id: string;
  name_ar: string;
  name_en: string;
  sku: string;
  quantity: number;
  minThreshold: number;
  category_ar: string;
  category_en: string;
  supplier: string;
}

export interface ProjectTask {
  id: string;
  title_ar: string;
  title_en: string;
  completed: boolean;
}

export interface Project {
  id: string;
  name_ar: string;
  name_en: string;
  status: 'planning' | 'active' | 'completed';
  progress: number; // 0 to 100
  budget: number;
  spent: number;
  manager_ar: string;
  manager_en: string;
  dueDate: string;
  tasks?: ProjectTask[];
  currentStage?: 'initiation' | 'planning' | 'execution' | 'compliance' | 'handover';
}

export interface CRMClient {
  id: string;
  name: string;
  email: string;
  phone: string;
  stage: 'lead' | 'contacted' | 'proposal' | 'won' | 'lost';
  dealValue: number;
  notes_ar: string;
  notes_en: string;
}

export interface LedgerTransaction {
  id: string;
  title_ar: string;
  title_en: string;
  type: 'income' | 'expense';
  amount: number;
  date: string;
  category_ar: string;
  category_en: string;
  notes_ar?: string;
  notes_en?: string;
  account_group?: 'sales' | 'expense' | 'loan' | 'capital' | 'funding';
}

export interface SystemMetrics {
  saudizationRate: number; // e.g. 35%
  nitaqatStatus: 'platinum' | 'high_green' | 'mid_green' | 'low_green' | 'yellow' | 'red';
  totalEmployees: number;
  saudiCount: number;
  expatCount: number;
  expiringDocsCount: number;
  monthlyExpenses: number;
  activeTasks: number;
}

export interface ProductOrService {
  id: string;
  name_ar: string;
  name_en: string;
  type: 'product' | 'service';
  code: string; // SKU or SVC Code
  price: number; // in SAR
  category_ar: string;
  category_en: string;
  description_ar: string;
  description_en: string;
  status: 'active' | 'inactive';
}

