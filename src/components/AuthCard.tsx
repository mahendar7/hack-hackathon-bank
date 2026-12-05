import type { ReactNode } from 'react';
import { BankIcon } from './ui/Icons';
import { cardStyles } from './ui/styles';

export function AuthCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-6">
      <div className={`${cardStyles} w-full max-w-md p-8 shadow-lg`}>
        <BankIcon className="mx-auto mb-3 size-12 text-brand-600" />
        <h1 className="mb-6 text-center text-3xl font-bold text-brand-900">{title}</h1>
        {children}
      </div>
    </main>
  );
}
