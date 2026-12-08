'use client';
import { ChevronDown, ChevronUp, Copy, Trash2 } from 'lucide-react';

export const inpCls = 'w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10';

export function Field({ label, hint, children, count }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-[13px] font-medium text-slate-700">{label}{count}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  );
}

export function Text({ label, hint, value, onChange, multi, max, ...rest }) {
  const count = max ? <span className={`text-xs ${String(value || '').length > max ? 'text-rose-600' : 'text-slate-400'}`}>{String(value || '').length}/{max}</span> : null;
  return (
    <Field label={label} hint={hint} count={count}>
      {multi
        ? <textarea rows={multi === true ? 3 : multi} className={inpCls + ' resize-y'} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
        : <input className={inpCls} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />}
    </Field>
  );
}

export function Toggle({ label, hint, checked, onChange }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-start justify-between gap-4 py-1 text-left">
      <span><span className="block text-sm font-medium text-slate-800">{label}</span>{hint && <span className="block text-xs text-slate-500">{hint}</span>}</span>
      <span className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition ${checked ? 'bg-indigo-600' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

export function Segmented({ value, onChange, options }) {
  return (
    <div className="grid rounded-lg bg-slate-100 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
      {options.map(([v, l]) => (
        <button key={v} type="button" onClick={() => onChange(v)} className={`rounded-md px-2 py-1.5 text-xs font-semibold transition ${value === v ? 'bg-white text-slate-900 shadow' : 'text-slate-500 hover:text-slate-800'}`}>{l}</button>
      ))}
    </div>
  );
}

export function RowActions({ onUp, onDown, onCopy, onDelete }) {
  const b = 'rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-30';
  return (
    <span className="flex items-center">
      {onUp !== undefined && <button type="button" className={b} disabled={!onUp} onClick={onUp} aria-label="Subir"><ChevronUp size={15} /></button>}
      {onDown !== undefined && <button type="button" className={b} disabled={!onDown} onClick={onDown} aria-label="Descer"><ChevronDown size={15} /></button>}
      {onCopy && <button type="button" className={b} onClick={onCopy} aria-label="Duplicar"><Copy size={15} /></button>}
      {onDelete && <button type="button" className={b + ' hover:!text-rose-600'} onClick={onDelete} aria-label="Excluir"><Trash2 size={15} /></button>}
    </span>
  );
}

export const move = (arr, i, d) => { const a = [...arr]; const j = i + d; if (j < 0 || j >= a.length) return a; [a[i], a[j]] = [a[j], a[i]]; return a; };

export function Section({ title, children, desc }) {
  return (
    <div className="space-y-3.5 border-b border-slate-100 px-5 py-5 last:border-0">
      {title && <div><p className="text-xs font-bold uppercase tracking-wider text-slate-400">{title}</p>{desc && <p className="mt-1 text-xs text-slate-500">{desc}</p>}</div>}
      {children}
    </div>
  );
}

// Redimensiona a imagem no navegador antes de guardar (logo leve, fundo nítido).
export function fileToDataUrl(file, max = 1600) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onerror = reject;
    r.onload = () => {
      if (file.type === 'image/svg+xml') return resolve(r.result);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(file.type === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
