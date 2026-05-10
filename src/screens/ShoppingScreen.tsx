import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SelectionModal } from '../components/SelectionModal';
import {
  getAllBoardAccountOptions,
  getCalendarMonthDays,
  getDateKey,
  getDayCompletionSummary,
  getDaySnapshot,
  getMonthLabel,
  getRecordsByDate
} from '../state/helpers';
import { useWoolApp } from '../state/WoolAppProvider';

type ViewMode = 'records' | 'calendar';
type PickerMode = 'account' | 'task' | null;

export function ShoppingScreen() {
  const { state, addShoppingRecord, isHydrated } = useWoolApp();
  const [viewMode, setViewMode] = useState<ViewMode>('records');
  const [pickerMode, setPickerMode] = useState<PickerMode>(null);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [selectedDateKey, setSelectedDateKey] = useState(getDateKey());
  const [monthCursor, setMonthCursor] = useState(() => new Date());
  const [productName, setProductName] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState('');

  const accountOptions = useMemo(() => getAllBoardAccountOptions(state.board), [state.board]);
  const selectedAccount = accountOptions.find((item) => item.accountId === selectedAccountId);
  const selectedTask = selectedAccount?.tasks.find((task) => task.id === selectedTaskId);
  const monthDays = useMemo(() => getCalendarMonthDays(monthCursor, getDateKey()), [monthCursor]);
  const selectedDateRecords = useMemo(() => getRecordsByDate(state.shoppingRecords, selectedDateKey), [selectedDateKey, state.shoppingRecords]);
  const dayBoard = useMemo(() => getDaySnapshot(state, selectedDateKey), [selectedDateKey, state]);
  const completionSummary = useMemo(() => getDayCompletionSummary(dayBoard), [dayBoard]);

  const pickerOptions = useMemo(() => {
    if (pickerMode === 'account') {
      return accountOptions.map((item) => ({
        id: item.accountId,
        title: item.accountName,
        subtitle: item.deviceGroupName
      }));
    }

    if (pickerMode === 'task' && selectedAccount) {
      return selectedAccount.tasks.map((task) => ({
        id: task.id,
        title: task.name,
        subtitle: task.tag,
        accentColor: task.color
      }));
    }

    return [];
  }, [accountOptions, pickerMode, selectedAccount]);

  const handleSelectPickerItem = (id: string) => {
    if (pickerMode === 'account') {
      setSelectedAccountId(id);
      setSelectedTaskId('');
    }

    if (pickerMode === 'task') {
      setSelectedTaskId(id);
    }
  };

  const handleAddRecord = () => {
    if (!productName.trim() || !selectedAccount || !selectedTask) {
      return;
    }

    addShoppingRecord({
      productName: productName.trim(),
      accountId: selectedAccount.accountId,
      accountName: selectedAccount.accountName,
      deviceGroupId: selectedAccount.deviceGroupId,
      deviceGroupName: selectedAccount.deviceGroupName,
      taskId: selectedTask.id,
      taskName: selectedTask.name,
      tag: selectedTask.tag,
      dateKey: selectedDateKey
    });

    setProductName('');
    setSelectedAccountId('');
    setSelectedTaskId('');
    setRecordModalVisible(false);
  };

  const previousMonth = () => {
    setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setMonthCursor((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
  };

  if (!isHydrated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>正在载入购物数据...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>购物战绩 / 羊毛日历</Text>
          <Text style={styles.heroSubtitle}>记录每一次下单成果，并按日期回看任务完成情况和购物记录。</Text>
        </View>

        <View style={styles.segmentRow}>
          <Pressable onPress={() => setViewMode('records')} style={[styles.segmentButton, viewMode === 'records' && styles.segmentButtonActive]}>
            <Text style={[styles.segmentText, viewMode === 'records' && styles.segmentTextActive]}>购物战绩</Text>
          </Pressable>
          <Pressable onPress={() => setViewMode('calendar')} style={[styles.segmentButton, viewMode === 'calendar' && styles.segmentButtonActive]}>
            <Text style={[styles.segmentText, viewMode === 'calendar' && styles.segmentTextActive]}>羊毛日历</Text>
          </Pressable>
        </View>

        {viewMode === 'records' ? (
          <View style={styles.recordsWrap}>
            <Pressable onPress={() => setRecordModalVisible(true)} style={styles.primaryButton}>
              <Text style={styles.primaryButtonText}>新增购物记录</Text>
            </Pressable>

            <FlatList
              contentContainerStyle={styles.recordsList}
              data={state.shoppingRecords}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <View style={styles.recordCard}>
                  <Text style={styles.recordTitle}>{item.productName}</Text>
                  <Text style={styles.recordMeta}>{item.accountName}</Text>
                  <Text style={styles.recordMeta}>{item.tag} · {item.dateKey}</Text>
                </View>
              )}
              ListEmptyComponent={
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyTitle}>还没有购物记录</Text>
                  <Text style={styles.emptySubtitle}>新增一条已购商品，后续日历也会同步显示。</Text>
                </View>
              }
              showsVerticalScrollIndicator={false}
            />
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.calendarContent} showsVerticalScrollIndicator={false}>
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
              <Text style={styles.detailTitle}>{selectedDateKey} 回溯</Text>
              <Text style={styles.detailMeta}>任务完成 {completionSummary.completedTasks}/{completionSummary.totalTasks || 0}</Text>
              <Text style={styles.detailMeta}>购物记录 {selectedDateRecords.length} 笔</Text>

              {selectedDateRecords.length === 0 ? (
                <Text style={styles.detailEmpty}>这一天还没有购物记录。</Text>
              ) : (
                selectedDateRecords.map((record) => (
                  <View key={record.id} style={styles.detailRecordRow}>
                    <Text style={styles.detailRecordTitle}>{record.productName}</Text>
                    <Text style={styles.detailRecordMeta}>{record.accountName} · {record.tag}</Text>
                  </View>
                ))
              )}
            </View>
          </ScrollView>
        )}
      </View>

      <Modal animationType="slide" transparent visible={recordModalVisible} onRequestClose={() => setRecordModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>新增购物记录</Text>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>商品名</Text>
              <TextInput placeholder="例如：抽纸 24 包" placeholderTextColor="#9CA3AF" style={styles.input} value={productName} onChangeText={setProductName} />
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>账号</Text>
              <Pressable onPress={() => setPickerMode('account')} style={styles.selectorField}>
                <Text style={selectedAccount ? styles.selectorValue : styles.selectorPlaceholder}>{selectedAccount ? `${selectedAccount.accountName} · ${selectedAccount.deviceGroupName}` : '请选择账号'}</Text>
              </Pressable>
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>任务标签</Text>
              <Pressable onPress={() => selectedAccount && setPickerMode('task')} style={styles.selectorField}>
                <Text style={selectedTask ? styles.selectorValue : styles.selectorPlaceholder}>{selectedTask ? `${selectedTask.name} · ${selectedTask.tag}` : '请选择任务'}</Text>
              </Pressable>
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>日期</Text>
              <View style={styles.selectorField}>
                <Text style={styles.selectorValue}>{selectedDateKey}</Text>
              </View>
            </View>

            <View style={styles.modalActions}>
              <Pressable onPress={() => setRecordModalVisible(false)} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>取消</Text>
              </Pressable>
              <Pressable onPress={handleAddRecord} style={styles.primaryButtonInline}>
                <Text style={styles.primaryButtonText}>保存</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <SelectionModal
        confirmLabel={pickerMode === 'account' ? '选择账号' : '选择任务'}
        description={pickerMode === 'account' ? '从任务看板现有账号里选择。' : '从所选账号的任务中选择。'}
        onClose={() => setPickerMode(null)}
        onConfirm={() => setPickerMode(null)}
        onToggle={handleSelectPickerItem}
        options={pickerOptions}
        selectedIds={pickerMode === 'account' ? (selectedAccountId ? [selectedAccountId] : []) : selectedTaskId ? [selectedTaskId] : []}
        title={pickerMode === 'account' ? '选择账号' : '选择任务'}
        visible={Boolean(pickerMode)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FB'
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#4B5563'
  },
  container: {
    flex: 1,
    padding: 18,
    gap: 14
  },
  heroCard: {
    backgroundColor: '#111827',
    borderRadius: 24,
    padding: 20,
    gap: 10
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: '#D1D5DB'
  },
  segmentRow: {
    flexDirection: 'row',
    gap: 10
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    backgroundColor: '#E5E7EB'
  },
  segmentButtonActive: {
    backgroundColor: '#4F46E5'
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#475569'
  },
  segmentTextActive: {
    color: '#FFFFFF'
  },
  recordsWrap: {
    flex: 1,
    gap: 12
  },
  primaryButton: {
    borderRadius: 18,
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    alignItems: 'center'
  },
  primaryButtonInline: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#4F46E5',
    paddingVertical: 14,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800'
  },
  recordsList: {
    gap: 12,
    paddingBottom: 16
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827'
  },
  recordMeta: {
    fontSize: 13,
    color: '#6B7280'
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#111827'
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6B7280'
  },
  calendarContent: {
    gap: 14,
    paddingBottom: 24
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  monthNavButton: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999
  },
  monthNavText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5'
  },
  monthLabel: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827'
  },
  weekHeader: {
    flexDirection: 'row'
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
    color: '#6B7280'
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
    borderColor: '#E5E7EB',
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 4
  },
  dayCellMuted: {
    opacity: 0.45
  },
  dayToday: {
    borderColor: '#4F46E5'
  },
  daySelected: {
    backgroundColor: '#EEF2FF'
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '800',
    color: '#111827'
  },
  dayTextMuted: {
    color: '#94A3B8'
  },
  dayHint: {
    fontSize: 10,
    color: '#6B7280'
  },
  detailCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827'
  },
  detailMeta: {
    fontSize: 13,
    color: '#6B7280'
  },
  detailEmpty: {
    fontSize: 13,
    color: '#9CA3AF'
  },
  detailRecordRow: {
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 3
  },
  detailRecordTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827'
  },
  detailRecordMeta: {
    fontSize: 12,
    color: '#6B7280'
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.42)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 16
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827'
  },
  fieldWrap: {
    gap: 8
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#374151'
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB'
  },
  selectorField: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#F9FAFB'
  },
  selectorPlaceholder: {
    fontSize: 14,
    color: '#9CA3AF'
  },
  selectorValue: {
    fontSize: 14,
    color: '#111827'
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#F3F4F6'
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151'
  }
});
