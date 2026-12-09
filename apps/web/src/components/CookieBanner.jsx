import React, { useEffect, useState } from 'react';
import { acceptAllCookies, rejectOptionalCookies, saveConsent, hasConsentDecision, isConsentGranted, CookieConsentCategory, onCookiePreferencesRequested } from '@/lib/cookieConsent';

export default function CookieBanner() {
  const [open, setOpen] = useState(() => !hasConsentDecision());
  const [custom, setCustom] = useState(false);
  const [choices, setChoices] = useState({ analytics: false, marketing: false, platformAnalytics: false });
  useEffect(() => onCookiePreferencesRequested(() => {
    setChoices({ analytics: isConsentGranted(CookieConsentCategory.Analytics), marketing: isConsentGranted(CookieConsentCategory.Marketing), platformAnalytics: isConsentGranted(CookieConsentCategory.PlatformAnalytics) });
    setCustom(true);
    setOpen(true);
  }), []);
  if (!open) return null;
  const decide = fn => { fn(); setOpen(false); };
  return (
    <section role="dialog" aria-label="Persetujuan cookie" className="fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-2xl rounded-xl border border-border bg-background p-5 text-foreground shadow-lg">
      <h2 className="font-semibold">Pengaturan cookie</h2>
      <p className="my-3 text-sm text-muted-foreground">Cookie wajib mendukung fungsi situs. Cookie opsional hanya digunakan dengan izin Anda.</p>
      {custom && <fieldset className="mb-4 space-y-3">{[
        ['analytics', 'Analitik', 'Statistik kunjungan situs.'],
        ['marketing', 'Pemasaran', 'Pengukuran iklan dan iklan yang dipersonalisasi.'],
        ['platformAnalytics', 'Analitik platform', 'Hostinger menggunakan Amplitude untuk memahami dan meningkatkan pengalaman platform tanpa mengidentifikasi Anda secara langsung.']
      ].map(([key, label, description]) => <label key={key} className="flex gap-3 text-sm"><input type="checkbox" className="mt-1" checked={choices[key]} onChange={e => setChoices({ ...choices, [key]: e.target.checked })} /><span><strong>{label}</strong><span className="block text-muted-foreground">{description}</span></span></label>)}</fieldset>}
      <div className="flex flex-wrap gap-2">
        <button className="min-h-11 rounded-lg border border-border px-4 text-sm" onClick={() => decide(rejectOptionalCookies)}>Tolak opsional</button>
        <button className="min-h-11 rounded-lg border border-border px-4 text-sm" onClick={() => custom ? decide(() => saveConsent(choices)) : setCustom(true)}>{custom ? 'Simpan pilihan' : 'Sesuaikan'}</button>
        <button className="min-h-11 rounded-lg bg-primary px-4 text-sm text-primary-foreground" onClick={() => decide(acceptAllCookies)}>Terima semua</button>
      </div>
    </section>
  );
}
