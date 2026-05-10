import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RectButton, Swipeable } from 'react-native-gesture-handler';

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
  onRemoveGroup: (deviceGroupId: string) => void;
  onRemoveAccount: (accountId: string) => void;
  onRemoveTask: (taskId: string) => void;
};

export function DeviceGroupCard({
  group,
  onToggleTask,
  onToggleAccount,
  onAddAccount,
  onAddTasks,
  onEditNote,
  onRemoveGroup,
  onRemoveAccount,
  onRemoveTask
}: DeviceGroupCardProps) {
  const groupComplete = getGroupIsComplete(group);
  const summary = getTaskBoardSummary(group);

  return (
    <View style={[styles.card, groupComplete && styles.cardMuted]}>
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.title, groupComplete && styles.mutedText]}>{group.name}</Text>
          <Text style={styles.subtitle}>{summary}</Text>
        </View>

        <Pressable onPress={() => onRemoveGroup(group.id)} style={styles.removeButton}>
          <Ionicons color="#355246" name="trash-outline" size={16} />
        </Pressable>
      </View>

      {group.accounts.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>这个设备组还没有账号</Text>
          <Text style={styles.emptySubtitle}>从组件库里勾选一个账号，马上开始分配任务。</Text>
        </View>
      ) : null}

      {group.accounts.map((account) => {
        const accountComplete = getAccountIsComplete(account.tasks);

        return (
          <Swipeable
            key={account.id}
            friction={2}
            overshootRight={false}
            renderRightActions={() => (
              <RectButton onPress={() => onRemoveAccount(account.id)} style={styles.swipeDeleteButton}>
                <Ionicons color="#FFFFFF" name="trash-outline" size={18} />
                <Text style={styles.swipeDeleteText}>删除</Text>
              </RectButton>
            )}
          >
            <View style={[styles.accountSection, accountComplete && styles.accountSectionMuted]}>
              <View style={styles.accountRow}>
                <View style={styles.accountHeader}>
                  <Text style={[styles.accountName, accountComplete && styles.mutedText]}>{account.name}</Text>
                  <Text style={styles.accountSummary}>
                    {account.tasks.length === 0 ? '暂无任务' : accountComplete ? '本账号任务已处理完' : `${account.tasks.length} 个任务待处理`}
                  </Text>
                </View>

                <Pressable onPress={() => onToggleAccount(account.id)} style={[styles.masterToggle, accountComplete && styles.masterToggleMuted]}>
                  <Ionicons color={accountComplete ? '#708176' : '#3D6D59'} name={accountComplete ? 'ellipse' : 'checkmark-circle'} size={22} />
                </Pressable>
              </View>

              <View style={styles.noteRow}>
                <Text numberOfLines={1} style={styles.noteText}>{account.note ? `备注：${account.note}` : '备注：暂无'}</Text>
                <Pressable onPress={() => onEditNote(account.id)} style={styles.noteButton}>
                  <Ionicons color="#3D6D59" name="create-outline" size={14} />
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
                    onLongPress={() => onRemoveTask(task.id)}
                    onPress={() => onToggleTask(task.id)}
                  />
                ))}
              </View>

              <View style={styles.accountFooter}>
                <Text style={styles.longPressHint}>账号左滑可删除，长按任务标签可删除任务。</Text>
                <Pressable onPress={() => onAddTasks(account.id)} style={styles.inlineAddButton}>
                  <Ionicons color="#3D6D59" name="add-circle-outline" size={16} />
                  <Text style={styles.inlineAddText}>添加任务</Text>
                </Pressable>
              </View>
            </View>
          </Swipeable>
        );
      })}

      <Pressable onPress={() => onAddAccount(group.id)} style={styles.footerButton}>
        <Ionicons color="#3D6D59" name="person-add-outline" size={18} />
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
    borderColor: '#DEE8E0',
    shadowColor: '#4F6257',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 18,
    elevation: 4,
    gap: 14
  },
  cardMuted: {
    borderColor: '#E6ECE7'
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
    color: '#21362A'
  },
  subtitle: {
    fontSize: 13,
    color: '#718277'
  },
  mutedText: {
    color: '#85958A'
  },
  removeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F7F4',
    borderWidth: 1,
    borderColor: '#E2E9E3'
  },
  emptyState: {
    borderRadius: 18,
    backgroundColor: '#FBFCFB',
    padding: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: '#EDF2ED'
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#21362A'
  },
  emptySubtitle: {
    fontSize: 12,
    color: '#718277'
  },
  swipeDeleteButton: {
    marginTop: 2,
    marginBottom: 2,
    marginLeft: 10,
    width: 82,
    borderRadius: 20,
    backgroundColor: '#5F7B6B',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4
  },
  swipeDeleteText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700'
  },
  accountSection: {
    gap: 12,
    padding: 14,
    borderRadius: 20,
    backgroundColor: '#FBFCFB',
    borderWidth: 1,
    borderColor: '#E9EFEB',
    marginBottom: 10
  },
  accountSectionMuted: {
    backgroundColor: '#F7FAF8'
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
    color: '#21362A'
  },
  accountSummary: {
    fontSize: 13,
    color: '#718277'
  },
  masterToggle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EAF1EC'
  },
  masterToggleMuted: {
    backgroundColor: '#F0F4F1'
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
    color: '#62736A'
  },
  noteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EEF4EF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999
  },
  noteButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3D6D59'
  },
  tasksWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  accountFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12
  },
  longPressHint: {
    flex: 1,
    fontSize: 11,
    color: '#8B9A90'
  },
  inlineAddButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: '#EEF4EF'
  },
  inlineAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3D6D59'
  },
  footerButton: {
    borderRadius: 18,
    backgroundColor: '#FBFCFB',
    borderWidth: 1,
    borderColor: '#DEE8E0',
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  footerButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#3D6D59'
  }
});
