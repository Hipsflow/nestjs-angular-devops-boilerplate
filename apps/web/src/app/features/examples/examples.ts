import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../core/services/api.service';
import { Example } from '../../shared/models/api.models';

@Component({
  selector: 'app-examples',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Example CRUD</h1>
    <p>This intentionally small workflow proves browser, API, and database integration.</p>
    <form [formGroup]="form" (ngSubmit)="save()">
      <label>Title<input formControlName="title" maxlength="120" /></label>
      <label>Description<textarea formControlName="description" maxlength="1000"></textarea></label>
      <button type="submit" [disabled]="form.invalid || saving">
        {{ editingId ? 'Update' : 'Create' }} example
      </button>
      @if (editingId) {
        <button type="button" class="secondary" (click)="cancelEdit()">Cancel</button>
      }
    </form>
    @if (error) {
      <p class="error" role="alert">{{ error }}</p>
    }
    <section aria-label="Examples">
      @for (example of examples; track example.id) {
        <article>
          <div>
            <h2>{{ example.title }}</h2>
            <p>{{ example.description || 'No description' }}</p>
          </div>
          <div>
            <button class="secondary" type="button" (click)="edit(example)">Edit</button
            ><button class="danger" type="button" (click)="remove(example.id)">Delete</button>
          </div>
        </article>
      } @empty {
        <p class="empty">No examples yet. Create the first one above.</p>
      }
    </section>
  `,
  styles: [
    `
      form {
        background: #f9fafb;
        border: 1px solid #eaecf0;
        border-radius: 0.75rem;
        margin: 2rem 0;
        padding: 1.5rem;
      }
      label {
        display: block;
        font-weight: 600;
        margin-bottom: 1rem;
      }
      input,
      textarea {
        border: 1px solid #d0d5dd;
        border-radius: 0.4rem;
        box-sizing: border-box;
        display: block;
        margin-top: 0.4rem;
        padding: 0.7rem;
        width: 100%;
      }
      button {
        background: #175cd3;
        border: 0;
        border-radius: 0.4rem;
        color: white;
        cursor: pointer;
        margin-right: 0.5rem;
        padding: 0.65rem 0.9rem;
      }
      button:disabled {
        opacity: 0.5;
      }
      .secondary {
        background: white;
        border: 1px solid #d0d5dd;
        color: #344054;
      }
      .danger {
        background: #b42318;
      }
      article {
        align-items: center;
        border-bottom: 1px solid #eaecf0;
        display: flex;
        justify-content: space-between;
        padding: 1rem 0;
      }
      article h2 {
        margin-bottom: 0.25rem;
      }
      article p {
        color: #667085;
        margin: 0;
      }
      .error {
        color: #b42318;
      }
      .empty {
        color: #667085;
        text-align: center;
      }
      @media (max-width: 600px) {
        article {
          align-items: flex-start;
          flex-direction: column;
          gap: 1rem;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Examples implements OnInit {
  private readonly api = inject(ApiService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  readonly form = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.maxLength(1000)],
    }),
  });
  examples: Example[] = [];
  editingId?: string;
  saving = false;
  error = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.api.examples().subscribe({
      next: (examples) => {
        this.examples = examples;
        this.error = '';
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.error = 'Could not load examples.';
        this.changeDetector.markForCheck();
      },
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving = true;
    const request = this.editingId
      ? this.api.updateExample(this.editingId, this.form.getRawValue())
      : this.api.createExample(this.form.getRawValue());
    request.subscribe({
      next: () => {
        this.saving = false;
        this.cancelEdit();
        this.load();
      },
      error: () => {
        this.saving = false;
        this.error = 'Could not save the example.';
        this.changeDetector.markForCheck();
      },
    });
  }

  edit(example: Example): void {
    this.editingId = example.id;
    this.form.setValue({ title: example.title, description: example.description });
  }

  cancelEdit(): void {
    this.editingId = undefined;
    this.form.reset();
  }

  remove(id: string): void {
    this.api.deleteExample(id).subscribe({
      next: () => this.load(),
      error: () => {
        this.error = 'Could not delete the example.';
        this.changeDetector.markForCheck();
      },
    });
  }
}
