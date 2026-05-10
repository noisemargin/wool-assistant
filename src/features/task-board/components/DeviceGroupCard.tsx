import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getAccountIsComplete, getGroupIsComplete, getTaskBoardSummary } from '../../../state/helpers';
import type { DeviceGroupInstance } from '../../../state/types';
import { TaskTagChip } from './TaskTagChip';

type DeviceGroupCardProps = {
  group: DeviceGroupInstance;
  onToggleTask: (taskId: string) => void;
  onToggleAccount: (accountId: string) => void;
  onAddAccount: (deviceGroupId: string) => void;
  onAddTasks: (accountId: string) => void;
};

export function DeviceGroupCard({ group, onToggleTask, onToggleAccount, onAddAccount, onAddTasks }: DeviceGroupCardProps) {
  const groupComplete = getGroupIsComplete(group);
  const summary = getTaskBoardSummary(group);

  return (
    <View style={[styles.card, groupComplete && styles.cardMuted]}>
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.title, groupComplete && styles.mutedText]}>{group.name}</Text>
          <Text style={styles.subtitle}>{summary}</Text>
        </View>
        <View style={[styles.dot, { backgroundColor: groupComplete ? '#9CA3AF' : group.accentColor }]} />
      </View>

      {group.accounts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>这个设备组还没有账号</Text>
          <Text style={styles.emptySubtitle}>从组件库里勾选一个账号，马上开始分配任务。</Text>
        </View>
      ) : null}

      {group.accounts.map((account, index) => {
        const accountComplete = getAccountIsComplete(account.tasks);

        return (
          <View key={account.id} style={[styles.accountSection, index < group.accounts.length - 1 && styles.accountBorder]}>
            <View style={styles.accountRow}>
              <View style={styles.accountHeader}>
                <Text style={[styles.accountName, accountComplete && styles.mutedText]}>{account.name}</Text>
                <Text style={styles.accountSummary}>
                  {account.tasks.length === 0 ? '暂无任务' : accountComplete ? '本账号任务已全灭' : `${account.tasks.length} 个任务待处理`}
                </Text>
              </View>

              <Pressable onPress={() => onToggleAccount(account.id)} style={[styles.masterToggle, accountComplete && styles.masterToggleMuted]}>
                <Ionicons color={accountComplete ? '#6B7280' : '#4F46E5'} name={accountComplete ? 'ellipse' : 'checkmark-circle'} size={22} />
              </Pressable>
            </View>

            <View style={styles.tasksWrap}>
              {account.tasks.map((task) => (
                <TaskTagChip
                  key={task.id}
                  color={task.color}
                  isDimmed={!task.isActive}
                  label={task.name}
                  tag={task.tag}
                  onPress={() => onToggleTask(task.id)}
                />
              ))}
            </View>

            <Pressable onPress={() => onAddTasks(account.id)} style={styles.inlineAddButton}>
              <Ionicons color="#4F46E5" name="add-circle-outline" size={16} />
              <Text style={styles.inlineAddText}>添加任务</Text>
            </Pressable>
          </View>
        );
      })}

      <Pressable onPress={() => onAddAccount(group.id)} style={styles.footerButton}>
        <Ionicons color="#4F46E5" name="person-add-outline" size={18} />
        <Text style={styles.footerButtonText}>从组件库添加账号</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#111827',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
    gap: 16
  },
  cardMuted: {
    backgroundColor: '#F3F4F6',
    borderColor: '#D1D5DB'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  headerTextWrap: {
    flex: 1,
    gap: 4
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827'
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280'
  },
  mutedText: {
    color: '#6B7280'
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 999
  },
  emptyState: {
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    padding: 14,
    gap: 4
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827'
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#6B7280'
  },
  accountSection: {
    gap: 12,
    paddingTop: 2,
    paddingBottom: 2
  },
  accountBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 16
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  accountHeader: {
    flex: 1,
    gap: 4
  },
  accountName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F2937'
  },
  accountSummary: {
    fontSize: 13,
    color: '#9CA3AF'
  },
  masterToggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF2FF'
  },
  masterToggleMuted: {
    backgroundColor: '#E5E7EB'
  },
  tasksWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  inlineAddButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#EEF2FF'
  },
  inlineAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5'
  },
  footerButton: {
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4F46E5'
  }
});
