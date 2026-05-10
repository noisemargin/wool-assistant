import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SelectionModal } from '../components/SelectionModal';
import { DeviceGroupCard } from '../features/task-board/components/DeviceGroupCard';
import { getBoardStats, getSortedGroups } from '../state/helpers';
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
    addTasksToAccountFromPresets
  } = useWoolApp();
  const [modalState, setModalState] = useState<ModalState>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const board = useMemo(() => getSortedGroups(state.board), [state.board]);
  const stats = useMemo(() => getBoardStats(state.board), [state.board]);

  const modalConfig = useMemo(() => {
    if (!modalState) {
      return null;
    }

    if (modalState.type === 'device') {
      return {
        title: '选择设备预设',
        description: '从组件库里勾选一个设备组加入任务看板。',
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
        title: '选择账号预设',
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
      title: '选择任务预设',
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

  if (!isHydrated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>正在载入羊毛看板...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>今日看板</Text>
          </View>
          <Text style={styles.title}>羊毛任务看板</Text>
          <Text style={styles.subtitle}>支持账号主控一键全灭、整组自动沉底，并可直接从组件库勾选新增设备、账号和任务。</Text>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.totalGroups}</Text>
              <Text style={styles.statLabel}>设备组</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.activeTasks}</Text>
              <Text style={styles.statLabel}>点亮任务</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{stats.completedTasks}</Text>
              <Text style={styles.statLabel}>已变灰</Text>
            </View>
          </View>

          <Pressable onPress={() => handleOpenModal({ type: 'device' })} style={styles.primaryAction}>
            <Ionicons color="#FFFFFF" name="add-circle-outline" size={18} />
            <Text style={styles.primaryActionText}>从组件库新增设备组</Text>
          </Pressable>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>设备任务视图</Text>
          <Text style={styles.sectionHint}>全灭设备组会自动沉底</Text>
        </View>

        {board.map((group) => (
          <DeviceGroupCard
            key={group.id}
            group={group}
            onAddAccount={(deviceGroupId) => handleOpenModal({ type: 'account', deviceGroupId })}
            onAddTasks={(accountId) => handleOpenModal({ type: 'task', accountId })}
            onToggleAccount={toggleAccountAll}
            onToggleTask={toggleTask}
          />
        ))}

        {board.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>还没有设备组</Text>
            <Text style={styles.emptySubtitle}>先去设置页维护组件库，或直接点击上方按钮添加设备组。</Text>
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
  content: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 16
  },
  heroCard: {
    backgroundColor: '#111827',
    borderRadius: 28,
    padding: 20,
    gap: 14
  },
  heroBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  heroBadgeText: {
    color: '#E5E7EB',
    fontSize: 12,
    fontWeight: '700'
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: '#D1D5DB'
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 18,
    padding: 14,
    gap: 4
  },
  statValue: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF'
  },
  statLabel: {
    fontSize: 12,
    color: '#CBD5E1'
  },
  primaryAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#4F46E5',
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
    color: '#111827'
  },
  sectionHint: {
    fontSize: 12,
    color: '#6B7280'
  },
  emptyState: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827'
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 20
  }
});
