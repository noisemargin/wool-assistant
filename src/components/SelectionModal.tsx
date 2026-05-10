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
              <Ionicons color="#6B7E73" name="close" size={20} />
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
    backgroundColor: 'rgba(24, 33, 28, 0.42)',
    justifyContent: 'flex-end'
  },
  sheet: {
    backgroundColor: '#FBFDF9',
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
    color: '#1F342A'
  },
  description: {
    fontSize: 13,
    lineHeight: 20,
    color: '#708176'
  },
  closeButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ECF2ED'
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D8E3DA'
  },
  optionSelected: {
    borderColor: '#3D6D59',
    backgroundColor: '#EEF4EF'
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
    backgroundColor: '#B5C2B8'
  },
  optionTextWrap: {
    flex: 1,
    gap: 2
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F342A'
  },
  optionSubtitle: {
    fontSize: 12,
    color: '#708176'
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#B9C7BC',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF'
  },
  checkBoxSelected: {
    borderColor: '#3D6D59',
    backgroundColor: '#3D6D59'
  },
  confirmButton: {
    backgroundColor: '#3D6D59',
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center'
  },
  confirmButtonDisabled: {
    backgroundColor: '#BFD0C3'
  },
  confirmText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800'
  }
});
