import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiHealth, ApiVersion, Example, ExampleInput } from '../../shared/models/api.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/api`;

  health(): Observable<ApiHealth> {
    return this.http.get<ApiHealth>(`${this.baseUrl}/health`);
  }
  version(): Observable<ApiVersion> {
    return this.http.get<ApiVersion>(`${this.baseUrl}/version`);
  }
  examples(): Observable<Example[]> {
    return this.http.get<Example[]>(`${this.baseUrl}/examples`);
  }
  createExample(input: ExampleInput): Observable<Example> {
    return this.http.post<Example>(`${this.baseUrl}/examples`, input);
  }
  updateExample(id: string, input: Partial<ExampleInput>): Observable<Example> {
    return this.http.patch<Example>(`${this.baseUrl}/examples/${id}`, input);
  }
  deleteExample(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/examples/${id}`);
  }
}
