import { HttpContextToken } from '@angular/common/http';

/** Opt a request out of the global error toast (the caller renders its own error UI). */
export const SKIP_ERROR_TOAST = new HttpContextToken<boolean>(() => false);
