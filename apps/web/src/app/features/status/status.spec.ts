import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { Status } from './status';

describe('Status', () => {
  const api = {
    health: (): Observable<{ status: string; timestamp: string }> =>
      of({ status: 'ok', timestamp: 'now' }),
    version: (): Observable<{ version: string; environment: string }> =>
      of({ version: '1', environment: 'test' }),
  };

  it('loads API status', () => {
    TestBed.configureTestingModule({
      imports: [Status],
      providers: [{ provide: ApiService, useValue: api }],
    });
    const fixture = TestBed.createComponent(Status);
    fixture.detectChanges();
    expect(fixture.componentInstance.health?.status).toBe('ok');
  });

  it('handles API errors', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Status],
      providers: [
        {
          provide: ApiService,
          useValue: {
            ...api,
            health: (): Observable<never> => throwError(() => new Error()),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(Status);
    fixture.detectChanges();
    expect(fixture.componentInstance.error).toContain('unavailable');
  });
});
