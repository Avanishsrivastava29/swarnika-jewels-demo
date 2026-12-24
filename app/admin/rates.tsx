import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { TextField } from '@/components/Inputs';
import { Note } from '@/components/Misc';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { formatChange, formatRate } from '@/lib/format';
import type { Purity, Rates } from '@/lib/types';
import { PURITIES, purityLabel, rateUpdateError, suggestRatesFrom22k, updateTodayRates, useRates } from '@/services/rates';

type Draft = Record<Purity, string>;

function toDraft(rates: Rates): Draft {
  return { '24K': String(rates['24K']), '22K': String(rates['22K']), '18K': String(rates['18K']), Silver: String(rates.Silver) };
}

function fromDraft(draft: Draft): Rates {
  const n = (s: string) => (s.trim() === '' ? NaN : Number(s));
  return { '24K': n(draft['24K']), '22K': n(draft['22K']), '18K': n(draft['18K']), Silver: n(draft.Silver) };
}

/** The jeweller sets today's rates. Customers see them at once; past instalments keep the rate they were bought at. */
export default function AdminRates() {
  const rates = useRates();
  const [draft, setDraft] = useState<Draft>(() => toDraft(rates.today));
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const set = (p: Purity, text: string) => {
    setError(null);
    setDraft((d) => ({ ...d, [p]: text.replace(/\D/g, '').slice(0, 6) }));
  };

  const fillFrom22k = () => {
    const r22 = Number(draft['22K']);
    if (!r22) {
      setError('Enter the 22K rate first.');
      return;
    }
    const s = suggestRatesFrom22k(r22);
    setDraft((d) => ({ ...d, '24K': String(s['24K']), '18K': String(s['18K']) }));
    setError(null);
  };

  const save = async () => {
    const next = fromDraft(draft);
    const problem = rateUpdateError(next);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    try {
      await updateTodayRates(next);
      router.back();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the rates.');
      setSaving(false);
    }
  };

  return (
    <Screen
      title="Today’s rate"
      footer={<Button title="Publish today’s rate" icon="checkmark" onPress={save} loading={saving} />}
    >
      <AppText variant="body" color={colors.textMuted} style={styles.intro}>
        Price per gram, in rupees. Yesterday’s rate is shown under each box.
      </AppText>
      <View style={styles.form}>
        {PURITIES.map((p) => {
          const value = Number(draft[p]);
          const diff = value ? value - rates.yesterday[p] : 0;
          return (
            <View key={p}>
              <TextField
                label={`${purityLabel(p)} per gram`}
                prefix="₹"
                value={draft[p]}
                onChangeText={(t) => set(p, t)}
                keyboardType="number-pad"
                hint={`Yesterday ${formatRate(rates.yesterday[p])}${diff ? ` · ${formatChange(diff)} today` : ''}`}
              />
              {p === '22K' ? (
                <Button
                  title="Fill 24K and 18K from 22K"
                  variant="ghost"
                  icon="calculator-outline"
                  compact
                  onPress={fillFrom22k}
                  style={styles.fill}
                />
              ) : null}
            </View>
          );
        })}
      </View>
      {error ? (
        <View style={styles.error}>
          <Note icon="alert-circle-outline" tone="danger">
            {error}
          </Note>
        </View>
      ) : null}
      <View style={styles.note}>
        <Note>
          Customers see the new rate on Home, in the shop prices and for their next payment. Instalments already paid keep the
          rate they were bought at.
        </Note>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: space.lg },
  form: { gap: space.lg },
  fill: { alignSelf: 'flex-start', marginTop: space.xs, marginLeft: -space.lg },
  error: { marginTop: space.lg },
  note: { marginTop: space.lg },
});
