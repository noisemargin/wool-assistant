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

export function PresetLibraryScreen() {
  const { state, upsertDevicePreset, upsertAccountPreset, upsertTaskPreset, deletePreset } = useWoolApp();
  const [editorState, setEditorState] = useState<EditorState>(null);
  const [name, setName] = useState('');
  const [tag, setTag] = useState('');
  const [color, setColor] = useState('#FFE7E1');

  const title = useMemo(() => {
    if (!editorState) {
      return '';
    }

    if (editorState.type === 'device') {
      return editorState.preset ? '编辑设备' : '新增设备';
    }

    if (editorState.type === 'account') {
      return editorState.preset ? '编辑账号' : '新增账号';
    }

    return editorState.preset ? '编辑任务' : '新增任务';
  }, [editorState]);

  const openEditor = (nextState: EditorState) => {
    setEditorState(nextState);
    setName(nextState?.preset?.name ?? '');
    setTag(nextState?.type === 'task' && nextState.preset ? nextState.preset.tag : '');
    setColor(
      nextState?.type === 'device' && nextState.preset
        ? nextState.preset.accentColor
        : nextState?.type === 'task' && nextState.preset
          ? nextState.preset.color
          : '#FFE7E1'
    );
  };

  const closeEditor = () => {
    setEditorState(null);
    setName('');
    setTag('');
    setColor('#FFE7E1');
  };

  const handleSave = () => {
    if (!editorState || !name.trim()) {
      return;
    }

    if (editorState.type === 'device') {
      upsertDevicePreset({ id: editorState.preset?.id, name, accentColor: color || '#FFE7E1' });
    }

    if (editorState.type === 'account') {
      upsertAccountPreset({ id: editorState.preset?.id, name });
    }

    if (editorState.type === 'task') {
      upsertTaskPreset({ id: editorState.preset?.id, name, tag: tag || '未分类', color: color || '#FFE7E1' });
    }

    closeEditor();
  };

  const renderSectionHeader = (sectionTitle: string, onAdd: () => void) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{sectionTitle}</Text>
      <Pressable onPress={onAdd} style={styles.addButton}>
        <Ionicons color="#3D6D59" name="add" size={16} />
        <Text style={styles.addButtonText}>新增</Text>
      </Pressable>
    </View>
  );

  const renderPresetRow = (
    presetType: PresetType,
    item: DevicePreset | AccountPreset | TaskPreset,
    onEdit: () => void,
    subtitle?: string,
    accentColor?: string
  ) => (
    <View key={item.id} style={styles.rowCard}>
      <View style={styles.rowLeft}>
        <View style={[styles.rowMarker, accentColor ? { backgroundColor: accentColor } : styles.rowMarkerDefault]} />
        <View style={styles.rowTextWrap}>
          <Text style={styles.rowTitle}>{item.name}</Text>
          {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>

      <View style={styles.rowActions}>
        <Pressable onPress={onEdit} style={styles.iconButton}>
          <Ionicons color="#3D6D59" name="create-outline" size={18} />
        </Pressable>
        <Pressable onPress={() => deletePreset(presetType, item.id)} style={styles.iconButton}>
          <Ionicons color="#EF4444" name="trash-outline" size={18} />
        </Pressable>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>组件库</Text>
          <Text style={styles.heroSubtitle}>常用设备、账号、任务都放在这里维护，任务页添加时直接勾选就能使用。</Text>
        </View>

        <View style={styles.sectionCard}>
          {renderSectionHeader('设备', () => openEditor({ type: 'device' }))}
          {state.presets.devices.map((item) =>
            renderPresetRow('device', item, () => openEditor({ type: 'device', preset: item }), item.accentColor, item.accentColor)
          )}
        </View>

        <View style={styles.sectionCard}>
          {renderSectionHeader('账号', () => openEditor({ type: 'account' }))}
          {state.presets.accounts.map((item) =>
            renderPresetRow('account', item, () => openEditor({ type: 'account', preset: item }), '添加到某个设备组后即可使用')
          )}
        </View>

        <View style={styles.sectionCard}>
          {renderSectionHeader('任务', () => openEditor({ type: 'task' }))}
          {state.presets.tasks.map((item) =>
            renderPresetRow('task', item, () => openEditor({ type: 'task', preset: item }), `${item.tag} · ${item.color}`, item.color)
          )}
        </View>
      </ScrollView>

      <Modal animationType="slide" transparent visible={Boolean(editorState)} onRequestClose={closeEditor}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{title}</Text>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>名称</Text>
              <TextInput placeholder="请输入名称" placeholderTextColor="#B8AFA8" style={styles.input} value={name} onChangeText={setName} />
            </View>

            {editorState?.type === 'task' ? (
              <View style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>标签</Text>
                <TextInput placeholder="如：日常 / 福利" placeholderTextColor="#B8AFA8" style={styles.input} value={tag} onChangeText={setTag} />
              </View>
            ) : null}

            {editorState?.type === 'device' || editorState?.type === 'task' ? (
              <View style={styles.fieldWrap}>
                <Text style={styles.fieldLabel}>颜色</Text>
                <TextInput placeholder="#FFE7E1" placeholderTextColor="#B8AFA8" style={styles.input} value={color} onChangeText={setColor} autoCapitalize="none" />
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
    backgroundColor: '#F3F6F2'
  },
  content: {
    padding: 18,
    gap: 16,
    paddingBottom: 28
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
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F0E6E0',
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
    color: '#2B2B2B'
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E7F0E9',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999
  },
  addButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#3D6D59'
  },
  rowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderRadius: 18,
    backgroundColor: '#FFFDFC',
    padding: 14,
    borderWidth: 1,
    borderColor: '#F2E8E2'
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
    backgroundColor: '#D8CFC8'
  },
  rowTextWrap: {
    flex: 1,
    gap: 2
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2B2B2B'
  },
  rowSubtitle: {
    fontSize: 12,
    color: '#9A8F89'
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
    backgroundColor: 'rgba(32, 22, 18, 0.26)',
    justifyContent: 'flex-end'
  },
  modalCard: {
    backgroundColor: '#FFFDFC',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    gap: 16
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  fieldWrap: {
    gap: 8
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#5B514C'
  },
  input: {
    borderWidth: 1,
    borderColor: '#EADFD8',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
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
    backgroundColor: '#3D6D59'
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF'
  }
});
