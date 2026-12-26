import { useEffect, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent } from 'react';
import { Popover } from 'radix-ui';
import { FieldMessage } from './FieldMessage';
import { useFieldIds } from './useFieldIds';
import field from './ui.module.css';
import styles from './datepicker.module.css';
import overlay from './extended.module.css';
import { OVERLAY_CONFIG } from './overlay-config';

export interface DatePickerLabels {
  openCalendar: string;
  previousMonth: string;
  nextMonth: string;
  invalidDate: string;
  outOfRange: string;
}

export interface DatePickerProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'pattern' | 'size' | 'children'> {
  label: string;
  labels: DatePickerLabels;
  locale?: string;
  hint?: string;
  error?: string;
  /** Calendar date in YYYY-MM-DD format, or a draft while typing. */
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
  onValueChange?: (value: string) => void;
}

const formatISO = (date: Date) => [
  String(date.getUTCFullYear()).padStart(4, '0'),
  String(date.getUTCMonth() + 1).padStart(2, '0'),
  String(date.getUTCDate()).padStart(2, '0'),
].join('-');

const readDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isNaN(date.getTime()) || formatISO(date) !== value ? null : date;
};

const shiftDays = (date: Date, count: number) => {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + count);
  return result;
};

const shiftMonths = (date: Date, count: number) => {
  const result = new Date(date);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + count);
  const last = new Date(result);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  result.setUTCDate(Math.min(date.getUTCDate(), last.getUTCDate()));
  return result;
};

const firstOfMonth = (date: Date) => shiftDays(date, 1 - date.getUTCDate());

const localToday = () => {
  const now = new Date();
  const date = new Date(0);
  date.setUTCFullYear(now.getFullYear(), now.getMonth(), now.getDate());
  return date;
};

export const DatePicker = ({
  label, labels, locale = 'en-US', hint, error, id, className, value, defaultValue = '',
  min, max, onValueChange, disabled, readOnly, required, 'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid, ...inputProps
}: DatePickerProps) => {
  const [draft, setDraft] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(localToday);
  const [mode, setMode] = useState<'day' | 'month' | 'year'>('day');
  const [yearPage, setYearPage] = useState(1);
  const periodRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const focusDay = useRef(false);
  const restoreInput = useRef(false);
  const dayRefs = useRef(new Map<string, HTMLButtonElement>());
  const current = value ?? draft;
  const lower = readDate(min ?? '') ?? readDate('0001-01-01')!;
  const upper = readDate(max ?? '') ?? readDate('9999-12-31')!;
  const validRange = lower <= upper;
  const inRange = (date: Date) => validRange && date >= lower && date <= upper;
  const clamp = (date: Date) => date < lower ? lower : date > upper ? upper : date;
  const parsed = readDate(current);
  const issue = current && (!parsed ? labels.invalidDate : !inRange(parsed) ? labels.outOfRange : '');
  const displayedError = error || issue || undefined;
  const ids = useFieldIds({ id, hint, error: displayedError, describedBy });
  const update = (next: string) => {
    if (value === undefined) setDraft(next);
    onValueChange?.(next);
  };

  useEffect(() => {
    inputRef.current?.setCustomValidity(issue || (error ?? ''));
  }, [issue, error]);
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form || value !== undefined) return;
    const reset = () => setDraft(defaultValue);
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [defaultValue, value]);
  useEffect(() => {
    if (!open) return;
    if (mode === 'day' && focusDay.current) dayRefs.current.get(formatISO(active))?.focus();
    if (mode !== 'day') {
      const preferred = periodRef.current?.querySelector<HTMLButtonElement>('[data-current="true"]:not(:disabled)');
      (preferred ?? periodRef.current?.querySelector<HTMLButtonElement>('button:not(:disabled)'))?.focus();
    }
  }, [open, active, mode, yearPage]);

  const month = firstOfMonth(active);
  const nextMonth = firstOfMonth(shiftMonths(month, 1));
  const start = shiftDays(month, -month.getUTCDay());
  const weeks = Math.ceil((nextMonth.getTime() - start.getTime()) / (7 * 86400000));
  const weekFormat = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC' });
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC', calendar: 'gregory' });
  const monthFormat = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC', calendar: 'gregory' });
  const yearFormat = new Intl.DateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
  const monthOnlyFormat = new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC', calendar: 'gregory' });
  const firstYear = lower.getUTCFullYear();
  const lastYear = upper.getUTCFullYear();
  const year = active.getUTCFullYear();
  const monthIndex = active.getUTCMonth();
  const pageStart = (target: number) => firstYear + Math.floor((target - firstYear) / 12) * 12;
  const rangeLabel = (startYear: number) => `${startYear}–${Math.min(startYear + 11, lastYear)}`;
  const showYears = () => { setYearPage(pageStart(year)); setMode('year'); };
  const showMonths = () => setMode('month');
  const chooseYear = (nextYear: number) => {
    setActive(clamp(shiftMonths(active, (nextYear - year) * 12)));
    setMode('month');
  };
  const chooseMonth = (targetMonth: number) => {
    focusDay.current = true;
    setActive(clamp(shiftMonths(active, targetMonth - monthIndex)));
    setMode('day');
  };
  const monthOption = (targetMonth: number) => firstOfMonth(shiftMonths(active, targetMonth - monthIndex));
  const monthAvailable = (targetMonth: number) => {
    const startDate = monthOption(targetMonth);
    return startDate <= upper && shiftDays(shiftMonths(startDate, 1), -1) >= lower;
  };
  const periodKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const buttons = [...(periodRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [])];
    const index = buttons.indexOf(event.currentTarget);
    const jumps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 };
    const jump = jumps[event.key];
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : jump === undefined ? undefined : index + jump;
    if (next === undefined) return;
    event.preventDefault();
    buttons[Math.min(buttons.length - 1, Math.max(0, next))]?.focus();
  };
  const openCalendar = (moveFocus: boolean) => {
    if (disabled || readOnly || !validRange) return;
    restoreInput.current = true;
    focusDay.current = moveFocus;
    if (!open) { setMode('day'); setActive(clamp(parsed ?? localToday())); }
    else if (moveFocus && mode !== 'day') setMode('day');
    setOpen(true);
    if (open && moveFocus) dayRefs.current.get(formatISO(active))?.focus();
  };
  const changeOpen = (next: boolean) => {
    if (next) openCalendar(true);
    else setOpen(false);
  };
  const select = (date: Date) => {
    if (disabled || readOnly || !inRange(date)) return;
    update(formatISO(date));
    setOpen(false);
  };
  const onDayKey = (event: KeyboardEvent<HTMLButtonElement>, date: Date) => {
    const movements: Record<string, () => Date> = {
      ArrowLeft: () => shiftDays(date, -1),
      ArrowRight: () => shiftDays(date, 1),
      ArrowUp: () => shiftDays(date, -7),
      ArrowDown: () => shiftDays(date, 7),
      Home: () => shiftDays(date, -date.getUTCDay()),
      End: () => shiftDays(date, 6 - date.getUTCDay()),
      PageUp: () => shiftMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => shiftMonths(date, event.shiftKey ? 12 : 1),
    };
    const move = movements[event.key];
    if (!move) return;
    event.preventDefault();
    focusDay.current = true;
    setActive(clamp(move()));
  };

  return <div className={[field.field, className].filter(Boolean).join(' ')}>
    <label htmlFor={ids.inputId} className={field.fieldLabel}>{label}{required && <span className={field.required} aria-hidden="true"> *</span>}</label>
    <Popover.Root open={open && !disabled && !readOnly && validRange} onOpenChange={changeOpen}>
      <Popover.Anchor asChild>
        <div className={styles.controls} data-open={open || undefined}>
          <input {...inputProps} ref={inputRef} id={ids.inputId} type="text" value={current} disabled={disabled} readOnly={readOnly} required={required}
            placeholder={inputProps.placeholder ?? 'YYYY-MM-DD'} className={[field.input, styles.input].join(' ')} aria-describedby={ids.descriptionIds}
            role="combobox" aria-expanded={open && !disabled && !readOnly && validRange} aria-haspopup="dialog" aria-autocomplete="none" aria-controls={open ? `${ids.inputId}-calendar` : undefined}
            aria-invalid={Boolean(error || issue) || ariaInvalid}
            onClick={event => {
              inputProps.onClick?.(event);
              if (!event.defaultPrevented) openCalendar(false);
            }}
            onKeyDown={event => {
              inputProps.onKeyDown?.(event);
              if (event.defaultPrevented) return;
              if (event.key === 'ArrowDown' && !disabled && !readOnly) {
                event.preventDefault();
                openCalendar(true);
              }
            }}
            onChange={event => {
              const next = event.target.value;
              update(next);
              const date = readDate(next);
              if (open && date && inRange(date)) {
                focusDay.current = false;
                setMode('day');
                setActive(date);
              }
            }} />
          <svg className={styles.icon} width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></svg>
        </div>
      </Popover.Anchor>
      <Popover.Portal><Popover.Content id={`${ids.inputId}-calendar`} className={[styles.calendar, overlay.calendarMotion].join(' ')} align="start" sideOffset={OVERLAY_CONFIG.sideOffset} collisionPadding={OVERLAY_CONFIG.sideOffset}
        aria-label={labels.openCalendar} onOpenAutoFocus={event => {
          event.preventDefault();
          if (focusDay.current) dayRefs.current.get(formatISO(active))?.focus();
        }} onInteractOutside={event => {
          if (event.target === inputRef.current) {
            event.preventDefault();
            focusDay.current = false;
            restoreInput.current = true;
          } else {
            restoreInput.current = false;
          }
        }} onCloseAutoFocus={event => {
          if (restoreInput.current) {
            event.preventDefault();
            inputRef.current?.focus();
          }
        }}>
        {mode === 'year' ? <>
          <div className={styles.header}>
            <button type="button" disabled={yearPage <= firstYear} aria-label={rangeLabel(Math.max(firstYear, yearPage - 12))} onClick={() => setYearPage(Math.max(firstYear, yearPage - 12))}>‹</button>
            <strong aria-live="polite">{rangeLabel(yearPage)}</strong>
            <button type="button" disabled={yearPage + 12 > lastYear} aria-label={rangeLabel(Math.min(lastYear, yearPage + 12))} onClick={() => setYearPage(yearPage + 12)}>›</button>
          </div>
          <div className={styles.periods} ref={periodRef} role="group" aria-label={rangeLabel(yearPage)}>
            {Array.from({ length: Math.min(12, lastYear - yearPage + 1) }, (_, index) => {
              const option = yearPage + index;
              return <button type="button" key={option} data-current={option === year} aria-pressed={option === year} onKeyDown={periodKey} onClick={() => chooseYear(option)}>{yearFormat.format(shiftMonths(active, (option - year) * 12))}</button>;
            })}
          </div>
        </> : mode === 'month' ? <>
          <div className={styles.header}><button className={styles.periodHeading} type="button" onClick={showYears}>{yearFormat.format(active)}</button></div>
          <div className={styles.periods} ref={periodRef} role="group" aria-label={yearFormat.format(active)}>
            {Array.from({ length: 12 }, (_, index) => <button type="button" key={index} data-current={index === monthIndex} aria-pressed={index === monthIndex}
              disabled={!monthAvailable(index)} onKeyDown={periodKey} onClick={() => chooseMonth(index)}>{monthOnlyFormat.format(monthOption(index))}</button>)}
          </div>
        </> : <>
        <div className={styles.header}>
          <button type="button" aria-label={labels.previousMonth} disabled={month <= lower} onClick={() => { focusDay.current = true; setActive(clamp(shiftMonths(active, -1))); }}>‹</button>
          <div className={styles.heading} aria-live="polite">
            {monthFormat.formatToParts(month).findIndex(part => part.type === 'year') < monthFormat.formatToParts(month).findIndex(part => part.type === 'month') ?
              <><button type="button" className={styles.periodHeading} onClick={showYears}>{yearFormat.format(active)}</button><button type="button" className={styles.periodHeading} onClick={showMonths}>{monthOnlyFormat.format(active)}</button></> :
              <><button type="button" className={styles.periodHeading} onClick={showMonths}>{monthOnlyFormat.format(active)}</button><button type="button" className={styles.periodHeading} onClick={showYears}>{yearFormat.format(active)}</button></>}
          </div>
          <button type="button" aria-label={labels.nextMonth} disabled={nextMonth > upper} onClick={() => { focusDay.current = true; setActive(clamp(shiftMonths(active, 1))); }}>›</button>
        </div>
        <table role="grid" aria-label={monthFormat.format(month)} className={styles.days}>
          <thead><tr>{Array.from({ length: 7 }, (_, index) => <th scope="col" key={index}>{weekFormat.format(shiftDays(start, index))}</th>)}</tr></thead>
          <tbody>{Array.from({ length: weeks }, (_, row) => <tr key={row}>{Array.from({ length: 7 }, (_, column) => {
            const date = shiftDays(start, row * 7 + column);
            const iso = formatISO(date);
            const sameMonth = date >= month && date < nextMonth;
            const selected = iso === current;
            return <td key={column} aria-selected={sameMonth && selected}>{sameMonth && <button type="button"
              ref={node => { if (node) dayRefs.current.set(iso, node); else dayRefs.current.delete(iso); }}
              disabled={!inRange(date)} tabIndex={iso === formatISO(active) ? 0 : -1} aria-label={dateFormat.format(date)}
              aria-current={iso === formatISO(localToday()) ? 'date' : undefined} data-selected={selected || undefined}
              onKeyDown={event => onDayKey(event, date)} onClick={() => select(date)}>
              {date.getUTCDate()}
            </button>}</td>;
          })}</tr>)}</tbody>
        </table></>}
      </Popover.Content></Popover.Portal>
    </Popover.Root>
    <FieldMessage hint={hint} error={displayedError} hintId={ids.hintId} errorId={ids.errorId} />
  </div>;
};
