import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { type Policy } from '../../../core/models/policy.model';
import { AccountFacade } from '../data-access/account-facade';
import { type PolicyDialogData, PolicyFormDialog } from './policy-form-dialog';

const policy: Policy = {
  id: 5002,
  accountId: 103,
  policyNo: 'MC-2026-0212',
  lob: 'Marine Cargo',
  premium: 625_000,
  status: 'Active',
  effective: '2026-06-30',
  expiration: '2027-06-30',
  expiringTech: 587_500,
  expiringPremium: 605_000,
  renewalToTech: 610_000,
  renewalTech: 620_000,
  renewalPremium: 625_000,
  lossRatio: 22,
  excess: false,
};

function setup(data: PolicyDialogData, unique = true) {
  const close = vi.fn();
  const isPolicyNumberUnique = vi.fn(() => of(unique));
  TestBed.configureTestingModule({
    providers: [
      { provide: DIALOG_DATA, useValue: data },
      { provide: DialogRef, useValue: { close } },
      { provide: AccountFacade, useValue: { isPolicyNumberUnique } },
    ],
  });
  const fixture = TestBed.createComponent(PolicyFormDialog);
  const element: HTMLElement = fixture.nativeElement;
  const input = (id: string) => element.querySelector<HTMLInputElement>(`#policy-${id}`)!;
  const type = (id: string, value: string) => {
    input(id).value = value;
    input(id).dispatchEvent(new Event('input'));
  };
  const submit = () => element.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
  return { fixture, element, input, type, submit, close, isPolicyNumberUnique };
}

describe('PolicyFormDialog', () => {
  afterEach(() => vi.useRealTimers());

  it('shows linked inline errors and stays open when an empty form is submitted', async () => {
    const { fixture, element, input, submit, close } = setup({ policy: null, draft: null });
    await fixture.whenStable();

    submit();
    await fixture.whenStable();

    expect(close).not.toHaveBeenCalled();
    const policyNo = input('policyNo');
    expect(policyNo.getAttribute('aria-invalid')).toBe('true');
    expect(policyNo.getAttribute('aria-describedby')).toContain('policy-policyNo-error');
    expect(element.querySelector('#policy-policyNo-error')?.textContent).toContain(
      'Enter a policy number.',
    );
    expect(element.querySelector('.summary')?.textContent).toContain('7 fields need attention');
  });

  it('waits for the uniqueness check on submit and closes with a normalized draft', async () => {
    const { fixture, type, submit, close, isPolicyNumberUnique } = setup({
      policy,
      draft: null,
    });
    await fixture.whenStable();
    vi.useFakeTimers();

    type('policyNo', ' mc-2026-0999 ');
    type('renewalPremium', '700000');
    submit();
    expect(close).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(400);

    expect(isPolicyNumberUnique).toHaveBeenCalledWith('MC-2026-0999', policy.id);
    expect(close).toHaveBeenCalledWith(
      expect.objectContaining({
        policyNo: 'MC-2026-0999',
        renewalPremium: 700_000,
        lob: 'Marine Cargo',
      }),
    );
  });

  it('restores a rejected draft and explains what happened', async () => {
    const draft = { ...policy, policyNo: 'FAIL-2026-0001' };
    const { fixture, element, input } = setup({ policy: null, draft });
    await fixture.whenStable();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('did not go through');
    expect(input('policyNo').value).toBe('FAIL-2026-0001');
  });
});
