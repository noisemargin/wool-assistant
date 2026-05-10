import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SelectionModal } from '../components/SelectionModal';
import { DeviceGroupCard } from '../features/task-board/components/DeviceGroupCard';
import { getSortedGroups } from '../state/helpers';
import { useWoolApp } from '../state/WoolAppProvider';

type ModalState =
  | { type: 'device' }
  | { type: 'account'; deviceGroupId: string }
  | { type: 'task'; accountId: string }
  | null;

type RemoveTarget =
  | { type: 'group'; id: string; name: string }
  | { type: 'account'; id: string; name: string }
  | { type: 'task'; id: string; name: string }
  | null;

export function TaskBoardScreen() {
  const {
    state,
    isHydrated,
    toggleTask,
    toggleAccountAll,
    addDeviceGroupFromPreset,
    addAccountToGroupFromPreset,
    addTasksToAccountFromPresets,
    updateAccountNote,
    removeDeviceGroup,
    removeAccount,
    removeTask
  } = useWoolApp();
  const [modalState, setModalState] = useState<ModalState>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [noteModalAccountId, setNoteModalAccountId] = useState<string | null>(null);
  const [noteValue, setNoteValue] = useState('');
  const [removeTarget, setRemoveTarget] = useState<RemoveTarget>(null);

  const board = useMemo(() => getSortedGroups(state.board), [state.board]);
  const allAccounts = useMemo(() => board.flatMap((group) => group.accounts), [board]);
  const noteAccount = allAccounts.find((account) => account.id === noteModalAccountId);

  const modalConfig = useMemo(() => {
    if (!modalState) {
      return null;
    }

    if (modalState.type === 'device') {
      return {
        title: '选择设备',
        description: '从组件库里勾选一个设备组加入当前列表。',
        options: state.presets.devices.map((preset) => ({
          id: preset.id,
          title: preset.name,
          subtitle: '新增一个设备分组'
        })),
        multiSelect: false,
        confirmLabel: '添加设备组'
      };
    }

    if (modalState.type === 'account') {
      return {
        title: '选择账号',
        description: '把一个账号添加到当前设备组。',
        options: state.presets.accounts.map((preset) => ({
          id: preset.id,
          title: preset.name,
          subtitle: '新增一个账号节点'
        })),
        multiSelect: false,
        confirmLabel: '添加账号'
      };
    }

    return {
      title: '选择任务',
      description: '可多选多个任务，一次性加入账号。',
      options: state.presets.tasks.map((preset) => ({
        id: preset.id,
        title: preset.name,
        subtitle: preset.tag,
        accentColor: '#7FA287'
      })),
      multiSelect: true,
      confirmLabel: '添加任务'
    };
  }, [modalState, state.presets.accounts, state.presets.devices, state.presets.tasks]);

  const handleOpenModal = (nextState: ModalState) => {
    setModalState(nextState);
    setSelectedIds([]);
  };

  const handleOpenNoteModal = (accountId: string) => {
    const account = allAccounts.find((item) => item.id === accountId);
    setNoteModalAccountId(accountId);
    setNoteValue(account?.note ?? '');
  };

  const handleToggleSelection = (id: string) => {
    setSelectedIds((current) => {
      const isSelected = current.includes(id);
      if (modalState?.type === 'task') {
        return isSelected ? current.filter((item) => item !== id) : [...current, id];
      }

      return isSelected ? [] : [id];
    });
  };

  const handleConfirmSelection = () => {
    if (!modalState || selectedIds.length === 0) {
      return;
    }

    if (modalState.type === 'device') {
      addDeviceGroupFromPreset(selectedIds[0]);
    }

    if (modalState.type === 'account') {
      addAccountToGroupFromPreset(modalState.deviceGroupId, selectedIds[0]);
    }

    if (modalState.type === 'task') {
      addTasksToAccountFromPresets(modalState.accountId, selectedIds);
    }

    setModalState(null);
    setSelectedIds([]);
  };

  const handleSaveNote = () => {
    if (!noteModalAccountId) {
      return;
    }

    updateAccountNote(noteModalAccountId, noteValue);
    setNoteModalAccountId(null);
    setNoteValue('');
  };

  const handleConfirmRemove = () => {
    if (!removeTarget) {
      return;
    }

    if (removeTarget.type === 'group') {
      removeDeviceGroup(removeTarget.id);
    }

    if (removeTarget.type === 'account') {
      removeAccount(removeTarget.id);
    }

    if (removeTarget.type === 'task') {
      removeTask(removeTarget.id);
    }

    setRemoveTarget(null);
  };

  if (!isHydrated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>正在载入任务列表...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.titleRow}>
            <View>
              <Text style={styles.title}>任务</Text>
              <Text style={styles.subtitle}>按设备整理账号和任务，日常操作尽量保持简洁、顺手。</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{board.length} 组</Text>
            </View>
          </View>

          <View style={styles.resetNotice}>
            <Ionicons color="#3D6D59" name="refresh-circle-outline" size={16} />
            <Text style={styles.resetNoticeText}>每天凌晨 0 点会自动重置所有任务为初始状态。</Text>
          </View>

          <Pressable onPress={() => handleOpenModal({ type: 'device' })} style={styles.primaryAction}>
            <Ionicons color="#FFFFFF" name="add-circle-outline" size={18} />
            <Text style={styles.primaryActionText}>添加设备组</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>设备列表</Text>
          <Text style={styles.sectionHint}>支持删除设备、账号和任务</Text>
        </View>

        {board.map((group) => (
          <DeviceGroupCard
            key={group.id}
            group={group}
            onAddAccount={(deviceGroupId) => handleOpenModal({ type: 'account', deviceGroupId })}
            onAddTasks={(accountId) => handleOpenModal({ type: 'task', accountId })}
            onEditNote={handleOpenNoteModal}
            onRemoveAccount={(accountId) => {
              const account = allAccounts.find((item) => item.id === accountId);
              if (account) {
                setRemoveTarget({ type: 'account', id: accountId, name: account.name });
              }
            }}
            onRemoveGroup={(deviceGroupId) => setRemoveTarget({ type: 'group', id: deviceGroupId, name: group.name })}
            onRemoveTask={(taskId) => {
              const task = group.accounts.flatMap((account) => account.tasks).find((item) => item.id === taskId);
              if (task) {
                setRemoveTarget({ type: 'task', id: taskId, name: task.name });
              }
            }}
            onToggleAccount={toggleAccountAll}
            onToggleTask={toggleTask}
          />
        ))}

        {board.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>还没有设备组</Text>
            <Text style={styles.emptySubtitle}>先在组件库里准备好设备，再从这里快速添加。</Text>
          </View>
        ) : null}
      </ScrollView>

      {modalConfig ? (
        <SelectionModal
          confirmLabel={modalConfig.confirmLabel}
          description={modalConfig.description}
          multiSelect={modalConfig.multiSelect}
          onClose={() => setModalState(null)}
          onConfirm={handleConfirmSelection}
          onToggle={handleToggleSelection}
          options={modalConfig.options}
          selectedIds={selectedIds}
          title={modalConfig.title}
          visible={Boolean(modalState)}
        />
      ) : null}

      <Modal animationType="slide" transparent visible={Boolean(noteModalAccountId)} onRequestClose={() => setNoteModalAccountId(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{noteAccount ? `备注 · ${noteAccount.name}` : '备注'}</Text>
            <Text style={styles.modalSubtitle}>备注尽量短一些，方便一眼看清。</Text>
            <TextInput
              maxLength={24}
              placeholder="例如：主力账号 / 夜间活动 / 家人下单"
              placeholderTextColor="#9AA89E"
              style={styles.noteInput}
              value={noteValue}
              onChangeText={setNoteValue}
            />
            <View style={styles.modalActions}>
              <Pressable onPress={() => setNoteModalAccountId(null)} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>取消</Text>
              </Pressable>
              <Pressable onPress={handleSaveNote} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>保存备注</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <Modal animationType="fade" transparent visible={Boolean(removeTarget)} onRequestClose={() => setRemoveTarget(null)}>
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>确认删除</Text>
            <Text style={styles.confirmDescription}>{removeTarget ? `确定删除“${removeTarget.name}”吗？` : ''}</Text>
            <View style={styles.confirmActions}>
              <Pressable onPress={() => setRemoveTarget(null)} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>取消</Text>
              </Pressable>
              <Pressable onPress={handleConfirmRemove} style={styles.dangerButton}>
                <Text style={styles.primaryButtonText}>删除</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FBFCFB'
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6E7E72'
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 18
  },
  heroCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#E4ECE5'
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1F342A'
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 22,
    color: '#708176',
    maxWidth: 250
  },
  badge: {
    backgroundColor: '#EEF4EF',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3D6D59'
  },
  resetNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F4F8F5',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10
  },
  resetNoticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: '#4F6257'
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#3D6D59',
    borderRadius: 18,
    paddingVertical: 14
  },
  primaryActionText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800'
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 2,
    marginTop: 4
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F342A'
  },
  sectionHint: {
    fontSize: 12,
    color: '#849288'
  },
  emptyState: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4ECE5',
    gap: 8
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F342A'
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#708176',
    lineHeight: 20
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(24, 33, 28, 0.26)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 14
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1F342A'
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#708176'
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#D8E3DA',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    color: '#1F342A',
    backgroundColor: '#FFFFFF'
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4
  },
  secondaryButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#ECF2ED'
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#53665B'
  },
  primaryButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#3D6D59'
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  dangerButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#6A7F70'
  },
  confirmOverlay: {
    flex: 1,
    backgroundColor: 'rgba(24, 33, 28, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24
  },
  confirmCard: {
    width: '100%',
    maxWidth: 320,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    padding: 20,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E4ECE5'
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1F342A'
  },
  confirmDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: '#708176'
  },
  confirmActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4
  }
});
