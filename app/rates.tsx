import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chip } from '@/components/Chip';
import { Segmented, TextField } from '@/components/Inputs';
import { Note, RateChange } from '@/components/Misc';
import { dashDate, RateChart } from '@/components/RateChart';
import { Divider, SectionHeader } from '@/components/Rows';
import { Screen } from '@/components/Screen';
import { colors, fonts, radius, space } from '@/config/theme';
import { gramsToRupees, rupeesToGrams } from '@/lib/calculations';
import { formatDate, formatTime } from '@/lib/dates';
import { formatChange, formatGrams, formatINR, formatRate } from '@/lib/format';
import type { GoldPurity } from '@/lib/types';
import { GOLD_PURITIES, PURITIES, purityLabel, RATE_RANGES, useRateHistory, useRates, type RateRange } from '@/services/rates';

type Mode = 'rupees' | 'grams';

export default function Rates() {
  const [purity, setPurity] = useState<GoldPurity>('22K');
  const [range, setRange] = useState<RateRange>('3M');
  const [rows, setRows] = useState(10);
  const history = useRateHistory(purity, range);
  const rates = useRates();

  const rateValues = history.map((p) => p.rate);
  const high = Math.max(...rateValues);
  const low = Math.min(...rateValues);
  const firstRate = history[0]?.rate ?? 0;
  const lastRate = history[history.length - 1]?.rate ?? 0;
  const table = [...history].reverse();

  return (
    <Screen padded={false}>
      <Stack.Screen
        options={{
          headerRight: () => (
            <View style={styles.updatedRow}>
              <View style={styles.dot} />
              <AppText variant="label" color={colors.text} maxFontSizeMultiplier={1.1}>
                Updated at {formatTime(rates.updatedAt)} on {formatDate(rates.updatedAt)}
              </AppText>
            </View>
          ),
        }}
      />
      <View style={styles.pad}>
        <View style={styles.titleRow}>
          <AppText variant="title" accessibilityRole="header">
            Gold Rate
          </AppText>
          <Segmented
            options={RATE_RANGES}
            value={range}
            onChange={(r) => {
              setRange(r);
              setRows(10);
            }}
            stretch={false}
          />
        </View>
        <View style={styles.purities}>
          {GOLD_PURITIES.map((p) => (
            <Chip key={p} label={p} selected={purity === p} onPress={() => setPurity(p)} />
          ))}
        </View>
      </View>

      <RateChart points={history} />

      <View style={styles.pad}>
        <View style={styles.bigRates}>
          <View style={styles.bigRate}>
            <AppText style={styles.bigNumber}>{formatINR(rates.today['22K'])}</AppText>
            <AppText variant="small">(22K)</AppText>
          </View>
          <View style={styles.bigDivider} />
          <View style={styles.bigRate}>
            <AppText style={styles.bigNumber}>{formatINR(rates.today['18K'])}</AppText>
            <AppText variant="small">(18K)</AppText>
          </View>
        </View>

        <View style={styles.stats}>
          <Stat label={`${range} high`} value={formatINR(high)} />
          <Stat label={`${range} low`} value={formatINR(low)} />
          <Stat
            label={`${range} change`}
            value={formatChange(lastRate - firstRate)}
            color={lastRate >= firstRate ? colors.success : colors.danger}
          />
        </View>

        <View style={styles.table}>
          <View style={[styles.tableRow, styles.tableHead]}>
            <AppText variant="bodyStrong" align="center" style={styles.flex}>
              Date
            </AppText>
            <AppText variant="bodyStrong" align="center" style={styles.flex}>
              Rate ({purity})
            </AppText>
          </View>
          {table.slice(0, rows).map((p, i) => (
            <View key={p.day} style={[styles.tableRow, i % 2 === 1 ? styles.tableAlt : null]}>
              <AppText variant="body" align="center" style={styles.flex}>
                {dashDate(p.day)}
              </AppText>
              <AppText variant="body" align="center" style={styles.flex}>
                {formatINR(p.rate)}
              </AppText>
            </View>
          ))}
        </View>
        {rows < table.length ? (
          <Button title="Show more days" variant="ghost" compact onPress={() => setRows((r) => r + 20)} />
        ) : null}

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
        </Card>

        <SectionHeader title="Gold calculator" />
        <Calculator />
      </View>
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
  pad: { paddingHorizontal: space.xl },
  updatedRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.danger },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: space.sm,
    marginTop: space.md,
  },
  purities: { flexDirection: 'row', gap: space.sm, marginTop: space.md, marginBottom: space.sm },
  bigRates: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.lg, marginTop: space.lg },
  bigRate: { alignItems: 'center' },
  bigNumber: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, color: colors.primary },
  bigDivider: { width: 1, height: 36, backgroundColor: colors.border },
  table: { marginTop: space.xl, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceAlt },
  tableRow: { flexDirection: 'row', paddingVertical: space.md, backgroundColor: colors.surface },
  tableHead: { backgroundColor: colors.surfaceAlt },
  tableAlt: { backgroundColor: '#FAFAFA' },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.lg },
  stat: { flexGrow: 1, flexBasis: 90, gap: 2 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, flexWrap: 'wrap' },
  rateRight: { alignItems: 'flex-end', gap: 2 },
  updated: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: space.sm },
  calc: { gap: space.lg },
  chips: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  result: { backgroundColor: colors.primarySoft, borderRadius: 12, padding: space.lg, gap: 2 },
});
