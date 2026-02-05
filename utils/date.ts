export const normalizeDateToIsoYmd = (value: string): string => {
  if (!value) return '';
  const s = String(value).trim();
  if (!s) return '';

  // Already ISO local-date
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // ISO date-time
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return s.slice(0, 10);

  // Backend formats like yyyy/mm/dd or yyyy/mm/ddd (e.g. 2026/02/016)
  const m = s.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,3})$/);
  if (m) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    const dayRaw = m[3];
    const dayOrDoy = Number(dayRaw);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(dayOrDoy)) return '';

    // If 3 digits, treat as day-of-year (001..366).
    if (dayRaw.length === 3) {
      const start = new Date(Date.UTC(year, 0, 1));
      start.setUTCDate(start.getUTCDate() + Math.max(0, dayOrDoy - 1));
      const yyyy = String(start.getUTCFullYear());
      const mm = String(start.getUTCMonth() + 1).padStart(2, '0');
      const dd = String(start.getUTCDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    }

    // Otherwise treat as yyyy/mm/dd.
    const mm = String(month).padStart(2, '0');
    const dd = String(dayOrDoy).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  }

  return s;
};

export const parseLocalDate = (value: string): Date | null => {
  const iso = normalizeDateToIsoYmd(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map((n) => Number(n));
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  // Use UTC to avoid timezone shifts when formatting parts.
  return new Date(Date.UTC(y, m - 1, d));
};
