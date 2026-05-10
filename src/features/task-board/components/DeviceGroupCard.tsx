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
  onEditNote: (accountId: string) => void;
};

export function DeviceGroupCard({ group, onToggleTask, onToggleAccount, onAddAccount, onAddTasks, onEditNote }: DeviceGroupCardProps) {
  const groupComplete = getGroupIsComplete(group);
  const summary = getTaskBoardSummary(group);

  return (
    <View style={[styles.card, groupComplete && styles.cardMuted]}>
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.title, groupComplete && styles.mutedText]}>{group.name}</Text>
          <Text style={styles.subtitle}>{summary}</Text>
        </View>
        <View style={[styles.dot, { backgroundColor: groupComplete ? '#D0B8AE' : group.accentColor }]} />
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
                  {account.tasks.length === 0 ? '暂无任务' : accountComplete ? '本账号任务已处理完' : `${account.tasks.length} 个任务待处理`}
                </Text>
              </View>

              <Pressable onPress={() => onToggleAccount(account.id)} style={[styles.masterToggle, accountComplete && styles.masterToggleMuted]}>
                <Ionicons color={accountComplete ? '#8F8079' : '#E85D5D'} name={accountComplete ? 'ellipse' : 'checkmark-circle'} size={22} />
              </Pressable>
            </View>

            <View style={styles.noteRow}>
              <Text numberOfLines={1} style={styles.noteText}>{account.note ? `备注：${account.note}` : '备注：暂无'}</Text>
              <Pressable onPress={() => onEditNote(account.id)} style={styles.noteButton}>
                <Ionicons color="#E85D5D" name="create-outline" size={14} />
                <Text style={styles.noteButtonText}>{account.note ? '编辑备注' : '添加备注'}</Text>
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
              <Ionicons color="#E85D5D" name="add-circle-outline" size={16} />
              <Text style={styles.inlineAddText}>添加任务</Text>
            </Pressable>
          </View>
        );
      })}

      <Pressable onPress={() => onAddAccount(group.id)} style={styles.footerButton}>
        <Ionicons color="#E85D5D" name="person-add-outline" size={18} />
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
    borderColor: '#F0E6E0',
    shadowColor: '#6F5C53',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 18,
    elevation: 4,
    gap: 16
  },
  cardMuted: {
    backgroundColor: '#FAF6F3',
    borderColor: '#E8DDD6'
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
    color: '#2B2B2B'
  },
  subtitle: {
    fontSize: 13,
    color: '#8C817B'
  },
  mutedText: {
    color: '#9E8F88'
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 999
  },
  emptyState: {
    borderRadius: 18,
    backgroundColor: '#FFF8F5',
    padding: 14,
    gap: 4
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2B2B2B'
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#8C817B'
  },
  accountSection: {
    gap: 12,
    paddingTop: 2,
    paddingBottom: 2
  },
  accountBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#F5ECE6',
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
    color: '#2B2B2B'
  },
  accountSummary: {
    fontSize: 13,
    color: '#9A8F89'
  },
  masterToggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF1ED'
  },
  masterToggleMuted: {
    backgroundColor: '#F1E7E1'
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    color: '#7D716B'
  },
  noteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFF5F2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999
  },
  noteButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#E85D5D'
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
    backgroundColor: '#FFF1ED'
  },
  inlineAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E85D5D'
  },
  footerButton: {
    borderRadius: 18,
    backgroundColor: '#FFF8F5',
    borderWidth: 1,
    borderColor: '#F0E6E0',
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#E85D5D'
  }
});
