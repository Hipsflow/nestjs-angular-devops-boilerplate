import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <p class="eyebrow">NESTJS + ANGULAR + AWS</p>
      <h1>A production-oriented fullstack foundation</h1>
      <p>
        Strict TypeScript, tested containers, GitHub OIDC, and reviewable infrastructure as code.
      </p>
      <div>
        <a class="button" routerLink="/status">Check API status</a
        ><a class="secondary" routerLink="/examples">Open example CRUD</a>
      </div>
    </section>
    <section class="grid" aria-label="Project capabilities">
      <article>
        <h2>Observable</h2>
        <p>JSON logs, correlation IDs, health probes, and centralized failures.</p>
      </article>
      <article>
        <h2>Automated</h2>
        <p>Independent CI, image security, Terraform, and deployment workflows.</p>
      </article>
      <article>
        <h2>Secure by default</h2>
        <p>
          Non-root containers, private origins, short-lived OIDC credentials, and least privilege
          IAM.
        </p>
      </article>
    </section>
  `,
  styles: [
    `
      .hero {
        padding: 3rem 0 4rem;
      }
      .eyebrow {
        color: #175cd3;
        font-weight: 700;
        letter-spacing: 0.08em;
      }
      h1 {
        font-size: clamp(2.4rem, 7vw, 4.5rem);
        letter-spacing: -0.04em;
        line-height: 1;
        margin: 1rem 0;
        max-width: 850px;
      }
      .hero > p:not(.eyebrow) {
        color: #475467;
        font-size: 1.25rem;
        max-width: 700px;
      }
      .button,
      .secondary {
        border-radius: 0.5rem;
        display: inline-block;
        font-weight: 600;
        margin: 1rem 1rem 0 0;
        padding: 0.8rem 1rem;
        text-decoration: none;
      }
      .button {
        background: #175cd3;
        color: white;
      }
      .secondary {
        border: 1px solid #d0d5dd;
        color: #344054;
      }
      .grid {
        display: grid;
        gap: 1rem;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      }
      article {
        border: 1px solid #eaecf0;
        border-radius: 0.75rem;
        padding: 1.25rem;
      }
      article p {
        color: #667085;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Home {}
