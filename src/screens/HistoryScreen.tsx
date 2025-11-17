import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Card, Text, Divider, Chip, IconButton, Dialog, Portal, Button } from 'react-native-paper';
import { useDiary } from '../contexts/DiaryContext';
import { DiaryEntry } from '../storage/diaryStorage';

const sentimentEmoji = (sentiment: DiaryEntry['sentiment']): string => {
  switch (sentiment) {
    case 'positive':
      return '😊';
    case 'negative':
      return '😔';
    case 'neutral':
    default:
      return '😐';
  }
};

const HistoryScreen: React.FC = () => {
  const { entries, deleteEntry } = useDiary();
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const lastWeekEntries = useMemo(() => entries.filter(e => new Date(e.dateISO) >= sevenDaysAgo), [entries]);
  const positives = useMemo(() => lastWeekEntries.filter(e => e.sentiment === 'positive').length, [lastWeekEntries]);
  const neutrals = useMemo(() => lastWeekEntries.filter(e => e.sentiment === 'neutral').length, [lastWeekEntries]);
  const negatives = useMemo(() => lastWeekEntries.filter(e => e.sentiment === 'negative').length, [lastWeekEntries]);

  const renderItem = ({ item }: { item: DiaryEntry }) => {
    return (
      <Card style={styles.cardItem}>
        <Card.Title
          title={new Date(item.dateISO).toLocaleDateString()}
          subtitle={item.text}
          titleNumberOfLines={1}
          subtitleNumberOfLines={2}
          left={() => (
            <View style={styles.emojiWrap} accessible accessibilityLabel="Duygu">
              <Text style={styles.emoji}>{sentimentEmoji(item.sentiment)}</Text>
            </View>
          )}
          right={() => (
            <IconButton
              icon="delete"
              onPress={() => setConfirmId(item.id)}
              iconColor="#EF4444"
              accessibilityLabel="Sil"
            />
          )}
        />
        <Card.Content>
          <Text style={styles.itemSummary}>{item.summary}</Text>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Card>
        <Card.Title title="Son 7 Gün Özeti" />
        <Card.Content>
          {lastWeekEntries.length === 0 ? (
            <Text>Son 7 günde kayıt bulunmuyor.</Text>
          ) : (
            <View style={styles.row}>
              <Chip style={styles.statChip} compact>😊 {positives}</Chip>
              <Chip style={[styles.statChip, { backgroundColor: '#E5E7EB' }]} compact>😐 {neutrals}</Chip>
              <Chip style={[styles.statChip, { backgroundColor: '#FEE2E2' }]} compact>😔 {negatives}</Chip>
            </View>
          )}
        </Card.Content>
      </Card>
      <Divider style={{ marginVertical: 12 }} />
      <FlatList
        data={entries}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={entries.length === 0 && styles.emptyListContainer}
        ListEmptyComponent={<Text style={styles.emptyText}>Henüz bir kayıt yok. Ana ekrandan ilk günlüğünü ekleyebilirsin.</Text>}
      />

      <Portal>
        <Dialog visible={!!confirmId} onDismiss={() => setConfirmId(null)}>
          <Dialog.Title>Kaydı sil</Dialog.Title>
          <Dialog.Content>
            <Text>Bu özeti silmek istediğine emin misin?</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setConfirmId(null)}>Vazgeç</Button>
            <Button
              textColor="#EF4444"
              onPress={async () => {
                if (confirmId) {
                  await deleteEntry(confirmId);
                }
                setConfirmId(null);
              }}
            >Sil</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  row: { flexDirection: 'row', gap: 8 },
  statChip: { marginRight: 8 },
  cardItem: { marginBottom: 12 },
  emojiWrap: { width: 40, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 24 },
  itemHeader: {
    fontSize: 14,
  },
  itemText: {
    fontSize: 14,
    color: '#444',
  },
  itemSummary: {
    fontSize: 13,
    color: '#111',
  },
  emptyListContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#666',
  },
});

export default HistoryScreen;
