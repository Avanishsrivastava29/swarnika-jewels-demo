import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Segmented, TextField } from '@/components/Inputs';
import { Note, RateChange } from '@/components/Misc';
import { RateChart } from '@/components/RateChart';
import { Divider, SectionHeader } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, space } from '@/config/theme';
import { gramsToRupees, rupeesToGrams } from '@/lib/calculations';
import { formatTime } from '@/lib/dates';
import { formatChange, formatGrams, formatINR, formatRate } from '@/lib/format';
import type { GoldPurity } from '@/lib/types';
import { GOLD_PURITIES, PURITIES, purityLabel, useRateHistory, useRates } from '@/services/rates';

type Mode = 'rupees' | 'grams';

export default function Rates() {
  const [purity, setPurity] = useState<GoldPurity>('22K');
  const history = useRateHistory(purity);
  const rates = useRates();

  const rateValues = history.map((p) => p.rate);
  const high = Math.max(...rateValues);
  const low = Math.min(...rateValues);
  const firstRate = history[0]?.rate ?? 0;
  const lastRate = history[history.length - 1]?.rate ?? 0;

  return (
    <Screen>
      <Segmented
        options={GOLD_PURITIES.map((p) => ({ value: p, label: p }))}
        value={purity}
        onChange={setPurity}
      />

      <Card style={styles.chartCard}>
        <AppText variant="label">{purityLabel(purity)} · last 30 days</AppText>
        <RateChart points={history} />
        <AppText variant="small" align="center" style={styles.tip}>
          Tap or drag on the chart to see any day’s rate
        </AppText>
        <Divider />
        <View style={styles.stats}>
          <Stat label="30-day high" value={formatINR(high)} />
          <Stat label="30-day low" value={formatINR(low)} />
          <Stat label="30-day change" value={formatChange(lastRate - firstRate)} color={lastRate >= firstRate ? colors.success : colors.danger} />
        </View>
      </Card>

      <SectionHeader title="Today’s rates" />
      <Card>
        {PURITIES.map((p, i) => (
          <View key={p}>
            {i > 0 ? <Divider /> : null}
            <View style={styles.rateRow}>
              <View style={styles.flex}>
                <AppText variant="bodyStrong">{purityLabel(p)}</AppText>
                <AppText variant="small">Yesterday {formatINR(rates.yesterday[p])}</AppText>
              </View>
              <View style={styles.rateRight}>
                <AppText variant="numberSmall">{formatRate(rates.today[p])}</AppText>
                <RateChange amount={rates.change[p].amount} percent={rates.change[p].percent} showPercent />
              </View>
            </View>
          </View>
        ))}
        <View style={styles.updated}>
          <Ionicons name="time-outline" size={16} color={colors.textMuted} />
          <AppText variant="small">Updated today, {formatTime(rates.updatedAt)}</AppText>
        </View>
      </Card>

      <SectionHeader title="Gold calculator" />
      <Calculator />
    </Screen>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="small">{label}</AppText>
      <AppText variant="bodyStrong" color={color}>
        {value}
      </AppText>
    </View>
  );
}

function Calculator() {
  const rates = useRates();
  const [mode, setMode] = useState<Mode>('rupees');
  const [purity, setPurity] = useState<GoldPurity>('22K');
  const [input, setInput] = useState('10000');
  const rate = rates.today[purity];

  const result = useMemo(() => {
    const value = Number(input);
    if (!input || !Number.isFinite(value) || value <= 0) return null;
    return mode === 'rupees' ? formatGrams(rupeesToGrams(value, rate)) : formatINR(gramsToRupees(value, rate));
  }, [input, mode, rate]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setInput(next === 'rupees' ? '10000' : '1');
  };

  const onChangeInput = (text: string) => {
    if (mode === 'rupees') setInput(text.replace(/\D/g, '').slice(0, 8));
    else {
      const cleaned = text.replace(/[^\d.]/g, '');
      const [whole = '', decimals] = cleaned.split('.');
      setInput(decimals !== undefined ? `${whole.slice(0, 4)}.${decimals.slice(0, 3)}` : whole.slice(0, 4));
    }
  };

  return (
    <Card>
      <View style={styles.calc}>
        <Segmented
          options={[
            { value: 'rupees', label: '₹ to grams' },
            { value: 'grams', label: 'Grams to ₹' },
          ]}
          value={mode}
          onChange={switchMode}
        />
        <View style={styles.chips}>
          {GOLD_PURITIES.map((p) => (
            <Chip key={p} label={p} selected={purity === p} onPress={() => setPurity(p)} />
          ))}
        </View>
        <TextField
          label={mode === 'rupees' ? 'Amount in rupees' : 'Weight in grams'}
          prefix={mode === 'rupees' ? '₹' : undefined}
          right={mode === 'grams' ? <AppText variant="bodyStrong">g</AppText> : undefined}
          value={input}
          onChangeText={onChangeInput}
          keyboardType={mode === 'rupees' ? 'number-pad' : 'decimal-pad'}
          placeholder={mode === 'rupees' ? '10000' : '1.000'}
        />
        <View style={styles.result} accessibilityLiveRegion="polite">
          <AppText variant="small">{mode === 'rupees' ? 'You get about' : 'Gold value'}</AppText>
          <AppText variant="number" color={colors.primary}>
            {result ?? '—'}
          </AppText>
          <AppText variant="small">
            at {formatRate(rate)} ({purity})
          </AppText>
        </View>
        <Note>Gold value only. Making charges and GST are added when you buy jewellery.</Note>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chartCard: { marginTop: space.lg, gap: space.sm },
  tip: { marginVertical: space.xs },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, paddingTop: space.sm },
  stat: { flexGrow: 1, flexBasis: 90, gap: 2 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, flexWrap: 'wrap' },
  rateRight: { alignItems: 'flex-end', gap: 2 },
  updated: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.sm },
  calc: { gap: space.lg },
  chips: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  result: { backgroundColor: colors.accentSoft, borderRadius: 12, padding: space.lg, gap: 2 },
});
