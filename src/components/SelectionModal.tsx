import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

type SelectionOption = {
  id: string;
  title: string;
  subtitle?: string;
  accentColor?: string;
};

type SelectionModalProps = {
  visible: boolean;
  title: string;
  description?: string;
  options: SelectionOption[];
  selectedIds: string[];
  multiSelect?: boolean;
  onClose: () => void;
  onToggle: (id: string) => void;
  onConfirm: () => void;
  confirmLabel?: string;
};

export function SelectionModal({
  visible,
  title,
  description,
  options,
  selectedIds,
  multiSelect = false,
  onClose,
  onToggle,
  onConfirm,
  confirmLabel = '确认添加'
}: SelectionModalProps) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>{title}</Text>
              {description ? <Text style={styles.description}>{description}</Text> : null}
            </View>
            <Pressable accessibilityRole="button" onPress={onClose} style={styles.closeButton}>
              <Ionicons color="#6B7280" name="close" size={20} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {options.map((option) => {
              const selected = selectedIds.includes(option.id);

              return (
                <Pressable key={option.id} onPress={() => onToggle(option.id)} style={[styles.option, selected && styles.optionSelected]}>
                  <View style={styles.optionLeft}>
                    <View style={[styles.marker, option.accentColor ? { backgroundColor: option.accentColor } : styles.markerDefault]} />
                    <View style={styles.optionTextWrap}>
                      <Text style={styles.optionTitle}>{option.title}</Text>
                      {option.subtitle ? <Text style={styles.optionSubtitle}>{option.subtitle}</Text> : null}
                    </View>
                  </View>

                  <View style={[styles.checkBox, selected && styles.checkBoxSelected]}>
                    {selected ? <Ionicons color="#FFFFFF" name={multiSelect ? 'checkbox' : 'checkmark'} size={16} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable onPress={onConfirm} style={[styles.confirmButton, selectedIds.length === 0 && styles.confirmButtonDisabled]} disabled={selectedIds.length === 0}>
            <Text style={styles.confirmText}>{confirmLabel}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.42)',
    justifyContent: 'flex-end'
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 22,
    gap: 16,
    minHeight: '56%'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12
  },
  headerTextWrap: {
    flex: 1,
    gap: 6
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827'
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
    color: '#6B7280'
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6'
  },
  listContent: {
    gap: 10,
    paddingBottom: 8
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E5E7EB'
  },
  optionSelected: {
    borderColor: '#6366F1',
    backgroundColor: '#EEF2FF'
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1
  },
  marker: {
    width: 12,
    height: 12,
    borderRadius: 999
  },
  markerDefault: {
    backgroundColor: '#CBD5E1'
  },
  optionTextWrap: {
    flex: 1,
    gap: 2
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827'
  },
  optionSubtitle: {
    fontSize: 12,
    color: '#6B7280'
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF'
  },
  checkBoxSelected: {
    borderColor: '#4F46E5',
    backgroundColor: '#4F46E5'
  },
  confirmButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center'
  },
  confirmButtonDisabled: {
    backgroundColor: '#C7D2FE'
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800'
  }
});
