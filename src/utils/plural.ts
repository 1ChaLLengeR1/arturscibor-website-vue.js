import type { SupportedLocale } from "./workDuration";

/** Forma liczby mnogiej dla klucza tłumaczenia (`one` / `few` / `many` / `other`). */
export function pluralForm(count: number, locale: SupportedLocale): Intl.LDMLPluralRule {
  return new Intl.PluralRules(locale).select(count);
}
