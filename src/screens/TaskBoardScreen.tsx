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

export function TaskBoardScreen() {
  const {
    state,
    isHydrated,
    toggleTask,
    toggleAccountAll,
    addDeviceGroupFromPreset,
    addAccountToGroupFromPreset,
    addTasksToAccountFromPresets,
    updateAccountNote
  } = useWoolApp();
  const [modalState, setModalState] = useState<ModalState>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [noteModalAccountId, setNoteModalAccountId] = useState<string | null>(null);
  const [noteValue, setNoteValue] = useState('');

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
          subtitle: '新增一个设备分组',
          accentColor: preset.accentColor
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
        subtitle: `${preset.tag} · ${preset.color}`,
        accentColor: preset.color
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

          <Pressable onPress={() => handleOpenModal({ type: 'device' })} style={styles.primaryAction}>
            <Ionicons color="#FFFFFF" name="add-circle-outline" size={18} />
            <Text style={styles.primaryActionText}>添加设备组</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>设备列表</Text>
          <Text style={styles.sectionHint}>账号可补充简短备注</Text>
        </View>

        {board.map((group) => (
          <DeviceGroupCard
            key={group.id}
            group={group}
            onAddAccount={(deviceGroupId) => handleOpenModal({ type: 'account', deviceGroupId })}
            onAddTasks={(accountId) => handleOpenModal({ type: 'task', accountId })}
            onEditNote={handleOpenNoteModal}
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
              placeholderTextColor="#B8AFA8"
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7F4F2'
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#7A6F69'
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 16
  },
  heroCard: {
    backgroundColor: '#FFFDFC',
    borderRadius: 28,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: '#F2E8E2'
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
    color: '#2B2B2B'
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 22,
    color: '#8C817B',
    maxWidth: 250
  },
  badge: {
    backgroundColor: '#FFF1ED',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#E85D5D'
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#E85D5D',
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
    color: '#2B2B2B'
  },
  sectionHint: {
    fontSize: 12,
    color: '#9A8F89'
  },
  emptyState: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#F0E6E0',
    gap: 8
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#8C817B',
    lineHeight: 20
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(32, 22, 18, 0.26)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: '#FFFDFC',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 14
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#8C817B'
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#EADFD8',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 14,
    color: '#2B2B2B',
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
    backgroundColor: '#F4ECE7'
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#5B514C'
  },
  primaryButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#E85D5D'
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF'
  }
});
