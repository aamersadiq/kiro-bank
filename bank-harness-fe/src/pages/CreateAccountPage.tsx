import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { accountSchema, type AccountFormValues } from '../lib/validation';
import { useCreateAccount } from '../hooks/useAccounts';
import { Field } from '../components/Field';
import { ErrorBanner } from '../components/Banner';

export function CreateAccountPage() {
  const navigate = useNavigate();
  const createAccount = useCreateAccount();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const account = await createAccount.mutateAsync(values.name);
      navigate(`/accounts/${account.id}`);
    } catch {
      // Surfaced via the error banner.
    }
  });

  return (
    <section className="page page--narrow">
      <div className="breadcrumbs">
        <Link to="/" className="link">
          Accounts
        </Link>
        <span aria-hidden="true"> / </span>
        <span>New account</span>
      </div>

      <h1>New account</h1>
      <p className="page__subtitle">Accounts open with a zero balance.</p>

      <div className="card">
        <form className="form" noValidate onSubmit={onSubmit}>
          {createAccount.isError && <ErrorBanner error={createAccount.error} />}
          <Field
            label="Account name"
            htmlFor="name"
            error={errors.name?.message}
            hint="3–50 characters"
          >
            <input id="name" type="text" autoFocus placeholder="e.g. Alice Smith" {...register('name')} />
          </Field>
          <div className="form__actions">
            <Link to="/" className="btn btn--ghost">
              Cancel
            </Link>
            <button type="submit" className="btn btn--primary" disabled={createAccount.isPending}>
              {createAccount.isPending ? 'Creating…' : 'Create account'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
