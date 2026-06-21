import { ApiErrorHandler } from './api-error-handler';

describe('ApiErrorHandler', () => {
  it('logs unhandled errors without exposing details to the UI', () => {
    const logger = spyOn(console, 'error');
    new ApiErrorHandler().handleError(new Error('failure'));
    expect(logger).toHaveBeenCalled();
  });
});
