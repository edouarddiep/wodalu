import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminInvoice,
  BillingSummary,
  CheckoutSession,
  Invoice,
  MemberSubscriptionSummary,
  MySubscriptions,
  PaymentStatus,
  SubscribeRequest,
  Subscription,
  SubscriptionPlan,
  SubscriptionPurchaseResult,
} from './billing.model';

export interface AdminGrantRequest {
  startDate: string;
  endDate: string;
  reason: string;
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/billing`;

  plans(): Observable<SubscriptionPlan[]> {
    return this.http.get<SubscriptionPlan[]>(`${this.baseUrl}/plans`);
  }

  summary(): Observable<BillingSummary> {
    return this.http.get<BillingSummary>(`${this.baseUrl}/summary`);
  }

  membersSummary(): Observable<MemberSubscriptionSummary[]> {
    return this.http.get<MemberSubscriptionSummary[]>(`${this.baseUrl}/members-summary`);
  }

  allInvoices(): Observable<AdminInvoice[]> {
    return this.http.get<AdminInvoice[]>(`${this.baseUrl}/invoices`);
  }

  mySubscriptions(): Observable<MySubscriptions> {
    return this.http.get<MySubscriptions>(`${this.baseUrl}/subscriptions/me`);
  }

  memberSubscriptions(userId: number): Observable<MySubscriptions> {
    return this.http.get<MySubscriptions>(`${this.baseUrl}/members/${userId}/subscriptions`);
  }

  subscribe(userId: number, request: SubscribeRequest): Observable<SubscriptionPurchaseResult> {
    return this.http.post<SubscriptionPurchaseResult>(`${this.baseUrl}/members/${userId}/subscriptions`, request);
  }

  subscribeMe(request: SubscribeRequest): Observable<SubscriptionPurchaseResult> {
    return this.http.post<SubscriptionPurchaseResult>(`${this.baseUrl}/me/subscriptions`, request);
  }

  adminGrant(userId: number, request: AdminGrantRequest): Observable<Subscription> {
    return this.http.post<Subscription>(`${this.baseUrl}/members/${userId}/admin-grant`, request);
  }

  myInvoices(): Observable<Invoice[]> {
    return this.http.get<Invoice[]>(`${this.baseUrl}/invoices/me`);
  }

  downloadInvoicePdf(invoiceId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/invoices/${invoiceId}/pdf`, { responseType: 'blob' });
  }

  checkout(invoiceId: number): Observable<CheckoutSession> {
    return this.http.post<CheckoutSession>(`${this.baseUrl}/invoices/${invoiceId}/checkout`, {});
  }

  paymentStatus(): Observable<PaymentStatus> {
    return this.http.get<PaymentStatus>(`${this.baseUrl}/payment-status`);
  }
}
