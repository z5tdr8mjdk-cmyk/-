import { useState, FormEvent } from 'react';
import { X, UserCheck, Compass } from 'lucide-react';
import { AuthState } from '../types/game';

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
  onAuth: (auth: AuthState, startImmediately?: boolean) => void;
}

export function LoginModal({ open, onClose, onAuth }: LoginModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName) {
      setError('გთხოვთ შეიყვანოთ თქვენი სახელი.');
      return;
    }
    setError('');
    onAuth(
      {
        mode: 'USER',
        displayName: trimmedName,
        email: trimmedEmail || undefined,
      },
      false
    );
    setName('');
    setEmail('');
    onClose();
  };

  const handleGuest = () => {
    setError('');
    onAuth(
      {
        mode: 'GUEST',
        displayName: 'სტუმარი ჟიური',
      },
      false
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="w-full max-w-md rounded-xl border border-outline-variant bg-surface-container-low p-6 animate-stage-enter">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="login-modal-title"
              className="font-headline text-2xl font-bold tracking-tight text-on-surface"
            >
              შესვლა ჰაიკიდეში
            </h2>
            <p className="mt-1 text-sm text-on-surface-variant">
              შეიყვანეთ სახელი შედეგების შესანახად ან შედით პირდაპირ სტუმრის რეჟიმით.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ფანჯრის დახურვა"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-outline-variant bg-surface-container-low text-on-surface transition-colors hover:bg-surface-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="judge-name" className="text-sm font-semibold text-on-surface">
              თქვენი სახელი
            </label>
            <input
              id="judge-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="მაგ. ნინო ბერიძე"
              className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="judge-email" className="text-sm font-semibold text-on-surface">
              ელფოსტა (არასავალდებულო)
            </label>
            <input
              id="judge-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@organization.ge"
              className="rounded-md border border-outline-variant bg-surface px-3.5 py-2.5 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {error && (
            <p className="text-sm font-medium text-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-1 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-on-primary transition-opacity hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>შესვლა</span>
          </button>
        </form>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-outline-variant" />
          <span className="text-xs font-medium text-on-surface-variant">ან</span>
          <div className="h-px flex-1 bg-outline-variant" />
        </div>

        <button
          type="button"
          onClick={handleGuest}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-outline-variant bg-surface-container px-5 py-3 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <Compass className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>სტუმრის რეჟიმით გაგრძელება</span>
        </button>

        <p className="mt-4 text-center text-xs text-on-surface-variant">
          ლოკალური დემო სესია. პაროლი ან რეგისტრაცია არ არის საჭირო.
        </p>
      </div>
    </div>
  );
}
