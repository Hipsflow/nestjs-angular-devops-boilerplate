import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApiService } from '../../core/services/api.service';
import { ApiHealth, ApiVersion } from '../../shared/models/api.models';

@Component({
  selector: 'app-status',
  template: `
    <h1>API status</h1>
    <p>Live connectivity check against the backend operational endpoints.</p>
    @if (loading) {
      <p class="panel">Checking the API...</p>
    }
    @if (error) {
      <p class="panel error" role="alert">{{ error }}</p>
    }
    @if (health && version) {
      <dl class="panel">
        <div>
          <dt>Status</dt>
          <dd class="ok">{{ health.status }}</dd>
        </div>
        <div>
          <dt>Version</dt>
          <dd>{{ version.version }}</dd>
        </div>
        <div>
          <dt>Environment</dt>
          <dd>{{ version.environment }}</dd>
        </div>
        <div>
          <dt>Checked</dt>
          <dd>{{ health.timestamp }}</dd>
        </div>
      </dl>
    }
  `,
  styles: [
    `
      .panel {
        border: 1px solid #eaecf0;
        border-radius: 0.75rem;
        margin-top: 2rem;
        padding: 1.5rem;
      }
      dl div {
        display: flex;
        justify-content: space-between;
        padding: 0.7rem 0;
      }
      dt {
        color: #667085;
      }
      dd {
        font-weight: 600;
      }
      .ok {
        color: #067647;
      }
      .error {
        background: #fef3f2;
        color: #b42318;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Status implements OnInit {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  health?: ApiHealth;
  version?: ApiVersion;
  loading = true;
  error = '';

  ngOnInit(): void {
    forkJoin({ health: this.api.health(), version: this.api.version() }).subscribe({
      next: ({ health, version }) => {
        this.health = health;
        this.version = version;
        this.loading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'API is unavailable. Verify that the backend is running.';
        this.loading = false;
        this.changeDetector.markForCheck();
      },
    });
  }
}
