export type PaymentOption = 'MONTHLY' | 'UPFRONT';

export interface SubscriptionPlan {
  code: string;
  name: string;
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
