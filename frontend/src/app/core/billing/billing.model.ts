export type PaymentOption = 'MONTHLY' | 'UPFRONT';
export type PlanNature = 'SUBSCRIPTION' | 'SINGLE' | 'SERVICE' | 'ADMIN_FREE';

export interface SubscriptionPlan {
  code: string;
  name: string;
  description: string;
  nature: PlanNature;
  durationMonths: number;
  monthlyPriceCentimes: number | null;
  upfrontPriceCentimes: number | null;
  onRequest: boolean;
}

export interface Subscription {
  id: number;
  planCode: string;
  planName: string;
  paymentOption: PaymentOption;
  priceCentimes: number;
  startDate: string;
  endDate: string;
  active: boolean;
  daysRemaining: number;
  progressPercent: number;
}

export interface MySubscriptions {
  current: Subscription | null;
  upcoming: Subscription[];
  history: Subscription[];
}

export interface SubscribeRequest {
  planCode: string;
  paymentOption: PaymentOption;
}

export interface SubscriptionPurchaseResult {
  subscription: Subscription | null;
  invoiceId: number;
}

export interface Invoice {
  id: number;
  invoiceNumber: string;
  planName: string;
  priceCentimes: number;
  status: 'ISSUED' | 'PAID' | 'CANCELLED';
  issuedAt: string;
  dueDate: string;
  paidAt: string | null;
}

export interface CheckoutSession {
  url: string;
}

export interface PaymentStatus {
  enabled: boolean;
}
