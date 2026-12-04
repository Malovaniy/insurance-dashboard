import { type HttpErrorResponse } from '@angular/common/http';

/** Maps an HTTP failure to a short, user-friendly sentence. */
export function httpErrorMessage(error: HttpErrorResponse): string {
  const serverMessage = readServerMessage(error.error);

  switch (true) {
    case error.status === 0:
      return 'You appear to be offline. Check your connection and try again.';
    case error.status === 401:
      return 'Your session has expired. Please sign in again.';
    case error.status === 403:
      return serverMessage ?? 'You do not have permission to perform this action.';
    case error.status === 404:
      return 'The requested record could not be found.';
    case error.status === 409:
      return 'This record was changed by someone else. Refresh and try again.';
    case error.status === 422 || error.status === 400:
      return serverMessage ?? 'Some of the submitted data is invalid.';
    case error.status >= 500:
      return 'Something went wrong on our side. Your changes were not saved — please try again.';
    default:
      return 'Unexpected error. Please try again.';
  }
}

function readServerMessage(body: unknown): string | null {
  if (typeof body === 'object' && body !== null && 'message' in body) {
    const { message } = body;
    return typeof message === 'string' && message.trim() ? message : null;
  }
  return null;
}
