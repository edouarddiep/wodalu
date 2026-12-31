import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MySubscriptions, Subscription, SubscribeRequest, SubscriptionPlan } from './billing.model';

@Injectable({ providedIn: 'root' })
export class BillingService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/billing`;

  plans(): Observable<SubscriptionPlan[]> {
    return this.http.get<SubscriptionPlan[]>(`${this.baseUrl}/plans`);
  }

  mySubscriptions(): Observable<MySubscriptions> {
    return this.http.get<MySubscriptions>(`${this.baseUrl}/subscriptions/me`);
  }

  memberSubscriptions(userId: number): Observable<MySubscriptions> {
    return this.http.get<MySubscriptions>(`${this.baseUrl}/members/${userId}/subscriptions`);
  }

  subscribe(userId: number, request: SubscribeRequest): Observable<Subscription> {
    return this.http.post<Subscription>(`${this.baseUrl}/members/${userId}/subscriptions`, request);
  }
}
