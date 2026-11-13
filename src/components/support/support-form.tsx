'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { CheckCircle2, Send } from 'lucide-react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Link } from '@/i18n/navigation';
import { siteConfig } from '@/config/site';

/** Схема формы поддержки. Имя необязательно, согласие — обязательно. */
const supportSchema = z.object({
  name: z.string().trim().max(120).optional(),
  email: z.email('email'),
  topic: z.string().trim().min(3, 'topic'),
  message: z.string().trim().min(10, 'message'),
  consent: z.boolean().refine((value) => value === true, { message: 'consent' }),
});

type SupportValues = z.infer<typeof supportSchema>;
type FieldName = keyof SupportValues;

const EMPTY_VALUES: SupportValues = {
  name: '',
  email: '',
  topic: '',
  message: '',
  consent: false,
};

/**
 * Форма обращения в поддержку.
 *
 * Серверной отправки нет: по кнопке готовится письмо и открывается почтовый
 * клиент. Данные не покидают браузер, пока пользователь сам не отправит письмо.
 */
export function SupportForm() {
  const t = useTranslations('support');
  const tErrors = useTranslations('support.errors');
  const tCommon = useTranslations('common');
  const reduce = useReducedMotion();

  const [values, setValues] = useState<SupportValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [prepared, setPrepared] = useState(false);

  const setField = <K extends FieldName>(field: K, value: SupportValues[K]) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setPrepared(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = supportSchema.safeParse(values);
    if (!result.success) {
      const fieldErrors: Partial<Record<FieldName, string>> = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as FieldName | undefined;
        if (field && !fieldErrors[field]) fieldErrors[field] = tErrors(issue.message);
      }
      setErrors(fieldErrors);
      return;
    }

    const name = values.name?.trim();
    const body = [
      name ? `${t('name')}: ${name}` : null,
      `${t('email')}: ${values.email.trim()}`,
      `${t('topic')}: ${values.topic.trim()}`,
      '',
      values.message.trim(),
    ]
      .filter((line) => line !== null)
      .join('\n');

    const mailto = `mailto:${siteConfig.CONTACTS.email}?subject=${encodeURIComponent(
      `[MacFlow] ${values.topic.trim()}`,
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    setPrepared(true);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <p className="text-muted-foreground text-xs">{t('requiredHint')}</p>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          id="name"
          label={t('nameOptional')}
          hint={tCommon('optional')}
          error={errors.name}
          placeholder={t('namePlaceholder')}
          value={values.name ?? ''}
          onChange={(value) => setField('name', value)}
        />

        <Field
          id="email"
          type="email"
          label={t('email')}
          hint={tCommon('required')}
          required
          error={errors.email}
          placeholder={t('emailPlaceholder')}
          value={values.email}
          onChange={(value) => setField('email', value)}
        />
      </div>

      <Field
        id="topic"
        label={t('topic')}
        hint={tCommon('required')}
        required
        error={errors.topic}
        placeholder={t('topicPlaceholder')}
        value={values.topic}
        onChange={(value) => setField('topic', value)}
      />

      <Field
        id="message"
        label={t('message')}
        hint={tCommon('required')}
        required
        error={errors.message}
        placeholder={t('messagePlaceholder')}
        value={values.message}
        onChange={(value) => setField('message', value)}
        multiline
      />

      <div className="space-y-2">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            id="consent"
            name="consent"
            className="accent-brand mt-0.5 size-4 shrink-0"
            checked={values.consent === true}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'consent-error' : undefined}
            onChange={(event) => setField('consent', event.target.checked)}
          />
          <span className="text-muted-foreground text-sm leading-relaxed">
            {t('consentLabel')}:{' '}
            <Link
              href="/legal/consent"
              className="text-brand-foreground underline underline-offset-2"
            >
              {t('consentLink')}
            </Link>{' '}
            {t('privacyPrefix')}{' '}
            <Link
              href="/legal/privacy"
              className="text-brand-foreground underline underline-offset-2"
            >
              {t('privacyLink')}
            </Link>
            .
          </span>
        </label>
        {errors.consent && (
          <p id="consent-error" className="text-destructive text-xs">
            {errors.consent}
          </p>
        )}
      </div>

      <AnimatePresence initial={false}>
        {prepared && (
          <motion.div
            key="support-prepared"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: reduce ? 0.12 : 0.3, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="border-brand/25 bg-brand/8 flex items-start gap-3 rounded-2xl border p-4"
          >
            <CheckCircle2
              className="text-brand-foreground mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="text-foreground text-sm font-semibold">{t('success')}</p>
              <p className="text-muted-foreground mt-0.5 text-sm">{t('successBody')}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        whileHover={reduce ? undefined : { scale: 1.02 }}
        whileTap={reduce ? undefined : { scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className="w-full sm:w-auto"
      >
        <Button type="submit" variant="gradient" size="lg" className="w-full">
          <Send className="size-4" aria-hidden="true" />
          {t('send')}
        </Button>
      </motion.div>

      <p className="text-muted-foreground text-xs">{t('mailtoNote')}</p>
    </form>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  placeholder,
  value,
  onChange,
  type = 'text',
  multiline = false,
  required = false,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  multiline?: boolean;
  required?: boolean;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {hint && <span className="text-muted-foreground ml-1.5 text-xs font-normal">({hint})</span>}
        {required && <span aria-hidden="true"> *</span>}
      </Label>

      {multiline ? (
        <Textarea
          id={id}
          name={id}
          placeholder={placeholder}
          value={value}
          required={required}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
      ) : (
        <Input
          id={id}
          name={id}
          type={type}
          placeholder={placeholder}
          value={value}
          required={required}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
      )}

      {error && (
        <p id={errorId} className="text-destructive text-xs">
          {error}
        </p>
      )}
    </div>
  );
}
