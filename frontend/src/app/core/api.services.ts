import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { API_URL } from './api.config';
import {
  Client,
  ClientRequest,
  Dashboard,
  Declaration,
  DeclarationRequest,
  DeclarationStatus,
} from './models';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/clients`;

  list(search = ''): Observable<Client[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<Client[]>(this.url, { params });
  }

  get(id: number): Observable<Client> {
    return this.http.get<Client>(`${this.url}/${id}`);
  }

  create(client: ClientRequest): Observable<Client> {
    return this.http.post<Client>(this.url, client);
  }

  update(id: number, client: ClientRequest): Observable<Client> {
    return this.http.put<Client>(`${this.url}/${id}`, client);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

export interface DeclarationFilters {
  status?: DeclarationStatus | '';
  clientId?: number | null;
  overdue?: boolean;
}

@Injectable({ providedIn: 'root' })
export class DeclarationService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/declarations`;

  list(filters: DeclarationFilters = {}): Observable<Declaration[]> {
    let params = new HttpParams();
    if (filters.status) params = params.set('status', filters.status);
    if (filters.clientId) params = params.set('clientId', filters.clientId);
    if (filters.overdue) params = params.set('overdue', true);
    return this.http.get<Declaration[]>(this.url, { params });
  }

  get(id: number): Observable<Declaration> {
    return this.http.get<Declaration>(`${this.url}/${id}`);
  }

  create(declaration: DeclarationRequest): Observable<Declaration> {
    return this.http.post<Declaration>(this.url, declaration);
  }

  update(id: number, declaration: DeclarationRequest): Observable<Declaration> {
    return this.http.put<Declaration>(`${this.url}/${id}`, declaration);
  }

  changeStatus(id: number, status: DeclarationStatus): Observable<Declaration> {
    return this.http.patch<Declaration>(`${this.url}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly http = inject(HttpClient);

  summary(): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${API_URL}/dashboard`);
  }
}
