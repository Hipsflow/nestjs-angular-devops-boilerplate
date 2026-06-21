import { ErrorHandler, Injectable } from '@angular/core';

@Injectable()
export class ApiErrorHandler implements ErrorHandler {
  readonly message = 'The request could not be completed. Check the API and try again.';

  handleError(error: unknown): void {
    console.error('Unhandled application error', error);
  }
}
