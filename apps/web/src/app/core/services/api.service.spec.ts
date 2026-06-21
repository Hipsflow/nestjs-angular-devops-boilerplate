import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { correlationIdInterceptor } from '../interceptors/correlation-id.interceptor';
import { ApiService } from './api.service';

describe('ApiService integration', () => {
  let service: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([correlationIdInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('queries health and attaches a correlation ID', () => {
    service.health().subscribe((response) => expect(response.status).toBe('ok'));
    const request = http.expectOne('/api/health');
    expect(request.request.headers.has('x-correlation-id')).toBeTrue();
    request.flush({ status: 'ok', timestamp: '2026-01-01T00:00:00Z' });
  });

  it('supports the version and examples contract', () => {
    expect(service).toBeTruthy();
    service.version().subscribe();
    http.expectOne('/api/version').flush({ version: '1.0.0', environment: 'test' });
    service.examples().subscribe();
    http.expectOne('/api/examples').flush([]);
    service.createExample({ title: 'One', description: '' }).subscribe();
    http.expectOne('/api/examples').flush({});
    service.updateExample('id', { title: 'Two' }).subscribe();
    http.expectOne('/api/examples/id').flush({});
    service.deleteExample('id').subscribe();
    http.expectOne('/api/examples/id').flush(null);
  });
});
