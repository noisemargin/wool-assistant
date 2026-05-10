import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getCalendarMonthDays,
  getDateKey,
  getDayCompletionSummary,
  getDaySnapshot,
  getMonthLabel,
  getRecordsByDate
} from '../state/helpers';
import { useWoolApp } from '../state/WoolAppProvider';

export function WoolLogScreen() {
  const { state } = useWoolApp();
  const [selectedDateKey, setSelectedDateKey] = useState(getDateKey());
  const [monthCursor, setMonthCursor] = useState(() => new Date());

  const monthDays = useMemo(() => getCalendarMonthDays(monthCursor, getDateKey()), [monthCursor]);
  const selectedDateRecords = useMemo(() => getRecordsByDate(state.shoppingRecords, selectedDateKey), [selectedDateKey, state.shoppingRecords]);
  const dayBoard = useMemo(() => getDaySnapshot(state, selectedDateKey), [selectedDateKey, state]);
  const completionSummary = useMemo(() => getDayCompletionSummary(dayBoard), [dayBoard]);

  const previousMonth = () => {
    setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>羊毛日志</Text>
          <Text style={styles.heroSubtitle}>按日期回看任务完成情况，以及当天记录过的购物内容。</Text>
        </View>

        <View style={styles.calendarHeader}>
          <Pressable onPress={previousMonth} style={styles.monthNavButton}>
            <Text style={styles.monthNavText}>上月</Text>
          </Pressable>
          <Text style={styles.monthLabel}>{getMonthLabel(monthCursor)}</Text>
          <Pressable onPress={nextMonth} style={styles.monthNavButton}>
            <Text style={styles.monthNavText}>下月</Text>
          </Pressable>
        </View>

        <View style={styles.weekHeader}>
          {['日', '一', '二', '三', '四', '五', '六'].map((label) => (
            <Text key={label} style={styles.weekLabel}>{label}</Text>
          ))}
        </View>

        <View style={styles.grid}>
          {monthDays.map((day) => {
            const dayRecords = getRecordsByDate(state.shoppingRecords, day.dateKey);
            const daySummary = getDayCompletionSummary(getDaySnapshot(state, day.dateKey));
            const selected = day.dateKey === selectedDateKey;

            return (
              <Pressable
                key={day.dateKey}
                onPress={() => setSelectedDateKey(day.dateKey)}
                style={[styles.dayCell, !day.inCurrentMonth && styles.dayCellMuted, day.isToday && styles.dayToday, selected && styles.daySelected]}
              >
                <Text style={[styles.dayNumber, !day.inCurrentMonth && styles.dayTextMuted]}>{day.dayNumber}</Text>
                <Text style={styles.dayHint}>{daySummary.completedTasks}/{daySummary.totalTasks || 0}</Text>
                <Text style={styles.dayHint}>{dayRecords.length} 笔</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.detailCard}>
          <Text style={styles.detailTitle}>{selectedDateKey}</Text>
          <Text style={styles.detailMeta}>任务完成 {completionSummary.completedTasks}/{completionSummary.totalTasks || 0}</Text>
          <Text style={styles.detailMeta}>购物记录 {selectedDateRecords.length} 笔</Text>

          {selectedDateRecords.length === 0 ? (
            <Text style={styles.detailEmpty}>这一天还没有购物记录。</Text>
          ) : (
            selectedDateRecords.map((record) => (
              <View key={record.id} style={styles.detailRecordRow}>
                <Text style={styles.detailRecordTitle}>{record.productName}</Text>
                <Text style={styles.detailRecordMeta}>{record.accountName} · {record.dateKey}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F4F2'
  },
  content: {
    padding: 18,
    gap: 14,
    paddingBottom: 24
  },
  heroCard: {
    backgroundColor: '#FFFDFC',
    borderRadius: 24,
    padding: 20,
    gap: 10,
    borderWidth: 1,
    borderColor: '#F2E8E2'
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: '#8C817B'
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  monthNavButton: {
    backgroundColor: '#FFF1ED',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999
  },
  monthNavText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E85D5D'
  },
  monthLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  weekHeader: {
    flexDirection: 'row'
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: '#9A8F89'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  dayCell: {
    width: '13.2%',
    minHeight: 76,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0E6E0',
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 4
  },
  dayCellMuted: {
    opacity: 0.45
  },
  dayToday: {
    borderColor: '#E85D5D'
  },
  daySelected: {
    backgroundColor: '#FFF1ED'
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  dayTextMuted: {
    color: '#B8AFA8'
  },
  dayHint: {
    fontSize: 10,
    color: '#9A8F89'
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F0E6E0',
    gap: 8
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  detailMeta: {
    fontSize: 13,
    color: '#8C817B'
  },
  detailEmpty: {
    fontSize: 13,
    color: '#B8AFA8'
  },
  detailRecordRow: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F5ECE6',
    gap: 3
  },
  detailRecordTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2B2B2B'
  },
  detailRecordMeta: {
    fontSize: 12,
    color: '#8C817B'
  }
});
