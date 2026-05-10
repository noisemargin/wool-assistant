import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useWoolApp } from '../state/WoolAppProvider';
import type { AccountPreset, DevicePreset, PresetType, TaskPreset } from '../state/types';

type EditorState =
  | { type: 'device'; preset?: DevicePreset }
  | { type: 'account'; preset?: AccountPreset }
  | { type: 'task'; preset?: TaskPreset }
  | null;

export function SettingsScreen() {
  const { state, upsertDevicePreset, upsertAccountPreset, upsertTaskPreset, deletePreset } = useWoolApp();
  const [editorState, setEditorState] = useState<EditorState>(null);
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [color, setColor] = useState('#EEF2FF');

  const title = useMemo(() => {
    if (!editorState) {
      return '';
    }

    if (editorState.type === 'device') {
      return editorState.preset ? '编辑设备预设' : '新增设备预设';
    }

    if (editorState.type === 'account') {
      return editorState.preset ? '编辑账号预设' : '新增账号预设';
    }

    return editorState.preset ? '编辑任务预设' : '新增任务预设';
  }, [editorState]);

  const openEditor = (nextState: EditorState) => {
    setEditorState(nextState);
    setName(nextState?.preset?.name ?? '');
    setTag(nextState?.type === 'task' && nextState.preset ? nextState.preset.tag : '');
    setColor(nextState?.type === 'device' && nextState.preset ? nextState.preset.accentColor : nextState?.type === 'task' && nextState.preset ? nextState.preset.color : '#EEF2FF');
  };

  const closeEditor = () => {
    setEditorState(null);
    setName('');
    setTag('');
    setColor('#EEF2FF');
  };

  const handleSave = () => {
    if (!editorState || !name.trim()) {
      return;
    }

    if (editorState.type === 'device') {
      upsertDevicePreset({ id: editorState.preset?.id, name, accentColor: color || '#7C8CFF' });
    }

    if (editorState.type === 'account') {
      upsertAccountPreset({ id: editorState.preset?.id, name });
    }

    if (editorState.type === 'task') {
      upsertTaskPreset({ id: editorState.preset?.id, name, tag: tag || '未分类', color: color || '#EEF2FF' });
    }

    closeEditor();
  };

  const renderSectionHeader = (sectionTitle: string, onAdd: () => void) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{sectionTitle}</Text>
      <Pressable onPress={onAdd} style={styles.addButton}>
        <Ionicons color="#4F46E5" name="add" size={16} />
        <Text style={styles.addButtonText}>新增</Text>
      </Pressable>
    </View>
  );

  const renderPresetRow = (presetType: PresetType, item: DevicePreset | AccountPreset | TaskPreset, subtitle?: string, accentColor?: string) => (
    <View key={item.id} style={styles.rowCard}>
      <View style={styles.rowLeft}>
        <View style={[styles.rowMarker, accentColor ? { backgroundColor: accentColor } : styles.rowMarkerDefault]} />
        <View style={styles.rowTextWrap}>
          <Text style={styles.rowTitle}>{item.name}</Text>
          {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>

      <View style={styles.rowActions}>
        <Pressable
          onPress={() => openEditor({ type: presetType as 'device' | 'account' | 'task', preset: item as never })}
          style={styles.iconButton}
        >
          <Ionicons color="#4F46E5" name="create-outline" size={18} />
        </Pressable>
        <Pressable onPress={() => deletePreset(presetType, item.id)} style={styles.iconButton}>
          <Ionicons color="#EF4444" name="trash-outline" size={18} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>组件库管理</Text>
          <Text style={styles.heroSubtitle}>在这里预设设备名、账号名和任务名。任务看板新增内容时会直接用勾选方式调用，无需重复打字。</Text>
        </View>

        <View style={styles.sectionCard}>
          {renderSectionHeader('设备预设', () => openEditor({ type: 'device' }))}
          {state.presets.devices.map((item) => renderPresetRow('device', item, item.accentColor, item.accentColor))}
        </View>

        <View style={styles.sectionCard}>
          {renderSectionHeader('账号预设', () => openEditor({ type: 'account' }))}
          {state.presets.accounts.map((item) => renderPresetRow('account', item, '用于添加账号节点'))}
        </View>

        <View style={styles.sectionCard}>
          {renderSectionHeader('任务预设', () => openEditor({ type: 'task' }))}
          {state.presets.tasks.map((item) => renderPresetRow('task', item, `${item.tag} · ${item.color}`, item.color))}
        </View>
      </ScrollView>

      <Modal animationType="slide" transparent visible={Boolean(editorState)} onRequestClose={closeEditor}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{title}</Text>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>名称</Text>
              <TextInput placeholder="请输入名称" placeholderTextColor="#9CA3AF" style={styles.input} value={name} onChangeText={setName} />
            </View>

            {editorState?.type === 'task' ? (
              <View style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>标签</Text>
                <TextInput placeholder="如：日常 / 活动 / 福利" placeholderTextColor="#9CA3AF" style={styles.input} value={tag} onChangeText={setTag} />
              </View>
            ) : null}

            {editorState?.type === 'device' || editorState?.type === 'task' ? (
              <View style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>颜色</Text>
                <TextInput placeholder="#EEF2FF" placeholderTextColor="#9CA3AF" style={styles.input} value={color} onChangeText={setColor} autoCapitalize="none" />
              </View>
            ) : null}

            <View style={styles.modalActions}>
              <Pressable onPress={closeEditor} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>取消</Text>
              </Pressable>
              <Pressable onPress={handleSave} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>保存</Text>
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
    backgroundColor: '#F4F7FB'
  },
  content: {
    padding: 18,
    gap: 16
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
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827'
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#4F46E5'
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1
  },
  rowMarker: {
    width: 12,
    height: 12,
    borderRadius: 999
  },
  rowMarkerDefault: {
    backgroundColor: '#CBD5E1'
  },
  rowTextWrap: {
    flex: 1,
    gap: 2
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827'
  },
  rowSubtitle: {
    fontSize: 12,
    color: '#6B7280'
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF'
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
    backgroundColor: '#F3F4F6'
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151'
  },
  primaryButton: {
    flex: 1,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: '#4F46E5'
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF'
  }
});
