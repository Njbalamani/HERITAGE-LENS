import React from 'react';

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6 mb-8">
      <div>
        <h1 className="font-serif text-4xl text-charcoal tracking-tight">{title}</h1>
        {subtitle && <p className="text-stone mt-2 max-w-3xl">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className='' }: { children: React.ReactNode; className?: string }) {
  return <div className={`bg-paper border border-line rounded-xl shadow-soft ${className}`}>{children}</div>;
}

export function StatCard({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-sm text-stone">{label}</div>
          <div className="mt-2 text-3xl font-serif text-charcoal">{value}</div>
        </div>
        {icon && <div className="w-10 h-10 rounded-lg bg-gold/10 text-gold flex items-center justify-center">{icon}</div>}
      </div>
    </Card>
  );
}

export function Badge({ children, tone='neutral' }: { children: React.ReactNode; tone?: 'neutral'|'gold'|'green'|'red' }) {
  const tones: any = {
    neutral: 'bg-[#EFE8DA] text-[#5C564D]',
    gold: 'bg-gold/15 text-goldDark',
    green: 'bg-[#E7EFE6] text-[#4F6A57]',
    red: 'bg-[#F5E8E6] text-[#A14A3A]',
  };
  return <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`w-full px-3 py-2.5 rounded-md border border-line bg-white/70 focus:outline-none focus:ring-2 focus:ring-gold/30 ${props.className||''}`} />;
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`w-full px-3 py-2.5 rounded-md border border-line bg-white/70 focus:outline-none focus:ring-2 focus:ring-gold/30 ${props.className||''}`} />;
}
export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`w-full px-3 py-2.5 rounded-md border border-line bg-white/70 focus:outline-none focus:ring-2 focus:ring-gold/30 ${props.className||''}`} />;
}
export function Button({ children, variant='primary', className='', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & {variant?:'primary'|'secondary'|'ghost'}) {
  const styles = {
    primary: 'bg-charcoal text-ivory hover:bg-black',
    secondary: 'bg-gold/15 text-goldDark hover:bg-gold/25 border border-gold/30',
    ghost: 'bg-transparent text-charcoal hover:bg-black/5 border border-line',
  }[variant];
  return <button {...props} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition disabled:opacity-50 ${styles} ${className}`}>{children}</button>;
}
