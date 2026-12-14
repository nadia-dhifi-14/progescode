export type Role = 'ADMIN' | 'ACCOUNTANT';
export type FiscalRegime = 'REAL' | 'FLAT_RATE';
export type DeclarationType = 'VAT' | 'CORPORATE_TAX' | 'INCOME_TAX' | 'SOCIAL_SECURITY' | 'ADVANCE_PAYMENT';
export type DeclarationStatus = 'TO_PREPARE' | 'FILED' | 'PAID';

export interface AuthResponse {
  token: string;
  expiresIn: number;
  email: string;
  fullName: string;
  role: Role;
}

export interface Client {
  id: number;
  companyName: string;
  taxId: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  fiscalRegime: FiscalRegime;
  createdAt: string;
}

export type ClientRequest = Omit<Client, 'id' | 'createdAt'>;

export interface Declaration {
  id: number;
  clientId: number;
  clientName: string;
  type: DeclarationType;
  period: string;
  dueDate: string;
  amount: number | null;
  status: DeclarationStatus;
  notes: string | null;
  overdue: boolean;
}

export interface DeclarationRequest {
  clientId: number;
  type: DeclarationType;
  period: string;
  dueDate: string;
  amount: number | null;
  status: DeclarationStatus;
  notes: string | null;
}

export interface Dashboard {
  clientCount: number;
  toPrepareCount: number;
  overdueCount: number;
  dueThisWeekCount: number;
  upcoming: Declaration[];
}

export interface ApiError {
  status: number;
  message: string;
  fieldErrors: Record<string, string>;
}
