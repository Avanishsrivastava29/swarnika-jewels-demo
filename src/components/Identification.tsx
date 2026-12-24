import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, space } from '@/config/theme';
import { formatDate } from '@/lib/dates';
import type { DocumentType } from '@/lib/types';
import { addDocument, DOCUMENT_TYPES, ProfileError, removeDocument, useProfile } from '@/services/profile';

import { AppText } from './AppText';
import { Button } from './Button';
import { confirmAction } from './dialogs';
import { TextField } from './Inputs';

/** One row per identity document: "No Document Added  [Add Document]", with an inline form to add it */
export function IdentificationList() {
  const profile = useProfile();
  const [open, setOpen] = useState<DocumentType | null>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const start = (type: DocumentType) => {
    setOpen(type);
    setValue('');
    setError(null);
  };

  const save = async (type: DocumentType) => {
    setError(null);
    setSaving(true);
    try {
      await addDocument(type, value);
      setOpen(null);
    } catch (e) {
      setError(e instanceof ProfileError ? e.message : 'Could not add the document. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (type: DocumentType, label: string) => {
    const ok = await confirmAction({
      title: `Remove ${label}?`,
      message: 'You need at least one document to join a new plan.',
      confirmLabel: 'Remove',
      destructive: true,
    });
    if (ok) await removeDocument(type);
  };

  return (
    <View style={styles.list}>
      {DOCUMENT_TYPES.map((d) => {
        const doc = profile.documents[d.type];
        const editing = open === d.type;
        return (
          <View key={d.type} style={styles.item}>
            <View style={styles.labelRow}>
              <AppText variant="subheading">{d.label}</AppText>
              <View style={styles.line} />
            </View>
            <View style={styles.row}>
              {doc ? (
                <View style={styles.added}>
                  <View style={styles.addedTop}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                    <AppText variant="bodyStrong">{doc.masked}</AppText>
                  </View>
                  <AppText variant="small">Added {formatDate(doc.addedOn)}</AppText>
                </View>
              ) : (
                <AppText variant="body" color={colors.textMuted} style={styles.flex}>
                  No Document Added
                </AppText>
              )}
              {doc ? (
                <Button title="Remove" variant="ghost" small onPress={() => remove(d.type, d.label)} />
              ) : editing ? null : (
                <Button title="Add Document" small onPress={() => start(d.type)} />
              )}
            </View>
            {editing ? (
              <View style={styles.form}>
                <TextField
                  label={`${d.label} number`}
                  value={value}
                  onChangeText={(t) => {
                    setError(null);
                    setValue(d.keyboard === 'number-pad' ? t.replace(/[^\d ]/g, '').slice(0, 14) : t.toUpperCase().slice(0, 16));
                  }}
                  keyboardType={d.keyboard}
                  autoCapitalize="characters"
                  placeholder={d.placeholder}
                  hint={`${d.hint}. Only the last 4 characters are kept.`}
                  error={error}
                  autoFocus
                />
                <View style={styles.formActions}>
                  <Button title="Cancel" variant="secondary" compact style={styles.flex} onPress={() => setOpen(null)} />
                  <Button title="Save" compact style={styles.flex} loading={saving} onPress={() => save(d.type)} />
                </View>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { gap: space.xl },
  item: { gap: space.md },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, minHeight: 44 },
  added: { flex: 1, gap: 2 },
  addedTop: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  form: { gap: space.md },
  formActions: { flexDirection: 'row', gap: space.md },
});
