import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Booking,
  ClassTemplate,
  CreateSlotRequest,
  MyBooking,
  SaveClassTemplateRequest,
  Slot,
  UpdateSlotRequest,
} from './planning.model';

@Injectable({ providedIn: 'root' })
export class PlanningService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  listSlots(from: string, to: string): Observable<Slot[]> {
    return this.http.get<Slot[]>(`${this.baseUrl}/planning/slots`, { params: { from, to } });
  }

  myBookings(): Observable<MyBooking[]> {
    return this.http.get<MyBooking[]>(`${this.baseUrl}/planning/slots/me`);
  }

  getSlot(id: number): Observable<Slot> {
    return this.http.get<Slot>(`${this.baseUrl}/planning/slots/${id}`);
  }

  book(slotId: number): Observable<Booking> {
    return this.http.post<Booking>(`${this.baseUrl}/planning/slots/${slotId}/book`, {});
  }

  cancelBooking(slotId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/planning/slots/${slotId}/book`);
  }

  bookMember(slotId: number, userId: number): Observable<Booking> {
    return this.http.post<Booking>(`${this.baseUrl}/planning/slots/${slotId}/book-member/${userId}`, {});
  }

  cancelMemberBooking(slotId: number, userId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/planning/slots/${slotId}/book-member/${userId}`);
  }

  addGuest(slotId: number, firstName: string, lastName: string): Observable<Booking> {
    return this.http.post<Booking>(`${this.baseUrl}/planning/slots/${slotId}/guests`, { firstName, lastName });
  }

  removeGuest(slotId: number, bookingId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/planning/slots/${slotId}/guests/${bookingId}`);
  }

  generate(from: string, to: string): Observable<Slot[]> {
    return this.http.post<Slot[]>(`${this.baseUrl}/planning/slots/generate`, null, { params: { from, to } });
  }

  createSlot(request: CreateSlotRequest): Observable<Slot> {
    return this.http.post<Slot>(`${this.baseUrl}/planning/slots`, request);
  }

  updateSlot(id: number, request: UpdateSlotRequest): Observable<Slot> {
    return this.http.put<Slot>(`${this.baseUrl}/planning/slots/${id}`, request);
  }

  cancelSlot(id: number): Observable<Slot> {
    return this.http.post<Slot>(`${this.baseUrl}/planning/slots/${id}/cancel`, {});
  }

  listTemplates(): Observable<ClassTemplate[]> {
    return this.http.get<ClassTemplate[]>(`${this.baseUrl}/planning/templates`);
  }

  createTemplate(request: SaveClassTemplateRequest): Observable<ClassTemplate> {
    return this.http.post<ClassTemplate>(`${this.baseUrl}/planning/templates`, request);
  }

  updateTemplate(id: number, request: SaveClassTemplateRequest): Observable<ClassTemplate> {
    return this.http.put<ClassTemplate>(`${this.baseUrl}/planning/templates/${id}`, request);
  }

  deleteTemplate(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/planning/templates/${id}`);
  }
}
