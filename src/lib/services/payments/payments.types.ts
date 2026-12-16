export interface PublicInvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  tax: number;
  lineTotal: number;
}

export interface PublicInvoicePayment {
  id: string;
  requestedAmount: number;
  currency: string;
  status: string;
  paidAt: string | null;
}

export interface PublicPaymentOption {
  mode: "full" | "upfront" | "partial";
  amount: number | null;
  minimumAmount: number | null;
}

export interface PublicInvoice {
  id: string;
  invoiceNumber: string;
  status: "CREATED" | "SENT" | "VIEWED" | "PARTIALLY_PAID" | "PAID" | "OVERDUE" | "CANCELLED";
  issueDate: string;
  dueDate: string;
  currency: string;
  customer: { name: string; email: string; companyName: string | null };
  lineItems: PublicInvoiceLineItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  amountPaid: number;
  amountDue: number;
  paymentTerms: string | null;
  installmentInstructions: string | null;
  allowFullPayment: boolean;
  allowPartialPayment: boolean;
  minimumPartialAmount: number | null;
  allowUpfrontPayment: boolean;
  upfrontType: "FIXED" | "PERCENTAGE";
  upfrontAmount: number | null;
  upfrontPercentage: number | null;
  paymentOptions: PublicPaymentOption[];
  payments: PublicInvoicePayment[];
  pdfUrl: string | null;
  payUrl: string | null;
}

export interface InitializePaymentResult {
  paymentId: string;
  reference: string;
  authorizationUrl: string;
  accessCode: string;
  publicKey: string;
  amount: number;
  currency: string;
  email: string;
  invoiceNumber: string;
}

export interface PublicPaymentStatus {
  payment: {
    id: string;
    provider: string;
    providerReference: string;
    requestedAmount: number;
    currency: string;
    status: "INITIATED" | "PENDING" | "SUCCESSFUL" | "FAILED" | "REVERSED";
    paidAt: string | null;
    createdAt: string;
  };
  invoice: { invoiceNumber: string | null; status: string | null } | null;
}
