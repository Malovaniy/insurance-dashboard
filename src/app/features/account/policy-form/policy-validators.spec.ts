import { FormControl, FormGroup } from '@angular/forms';
import { of } from 'rxjs';
import { policyDates, policyNumberFormat, policyNumberUnique } from './policy-validators';

describe('policy validators', () => {
  afterEach(() => vi.useRealTimers());

  it('accepts policy numbers in any case and rejects other shapes', () => {
    const control = new FormControl('mc-2026-0212 ', {
      nonNullable: true,
      validators: policyNumberFormat,
    });
    expect(control.valid).toBe(true);

    control.setValue('MC2026');
    expect(control.hasError('policyNumberFormat')).toBe(true);
  });

  it('debounces the uniqueness check and only asks about the last value', async () => {
    vi.useFakeTimers();
    const isUnique = vi.fn((_policyNo: string) => of(false));
    const control = new FormControl('', {
      nonNullable: true,
      asyncValidators: policyNumberUnique(isUnique),
    });

    control.setValue('MC-2026-0001');
    control.setValue('MC-2026-0002');
    control.setValue('mc-2026-0212');
    expect(control.pending).toBe(true);

    await vi.advanceTimersByTimeAsync(400);

    expect(isUnique).toHaveBeenCalledTimes(1);
    expect(isUnique).toHaveBeenCalledWith('MC-2026-0212');
    expect(control.hasError('policyNumberTaken')).toBe(true);
  });

  it('does not check the policy number the edited policy already has', () => {
    const isUnique = vi.fn(() => of(false));
    const control = new FormControl('MC-2026-0212', {
      nonNullable: true,
      asyncValidators: policyNumberUnique(isUnique, { initialValue: 'MC-2026-0212' }),
    });

    expect(control.valid).toBe(true);
    expect(isUnique).not.toHaveBeenCalled();
  });

  it('requires ordered dates unless the policy is still pending', () => {
    const group = new FormGroup(
      {
        status: new FormControl<'Active' | 'Pending'>('Active', { nonNullable: true }),
        effective: new FormControl('2026-07-01', { nonNullable: true }),
        expiration: new FormControl('', { nonNullable: true }),
      },
      { validators: policyDates },
    );
    expect(group.errors).toEqual({ expirationRequired: true });

    group.controls.expiration.setValue('2026-06-01');
    expect(group.errors).toEqual({ dateOrder: true });

    group.patchValue({ status: 'Pending', effective: '', expiration: '' });
    expect(group.valid).toBe(true);
  });
});
