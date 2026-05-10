import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

type TaskTagChipProps = {
  label: string;
  tag: string;
  color: string;
  isDimmed: boolean;
  onPress: () => void;
};

export function TaskTagChip({ label, tag, color, isDimmed, onPress }: TaskTagChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.chip, getChipStyle(color, isDimmed), pressed && styles.chipPressed]}
    >
      <Text style={[styles.tag, isDimmed && styles.dimmedText]}>{tag}</Text>
      <Text style={[styles.label, isDimmed && styles.dimmedText]}>{label}</Text>
    </Pressable>
  );
}

function getChipStyle(color: string, isDimmed: boolean): ViewStyle {
  if (isDimmed) {
    return {
      backgroundColor: '#E5E7EB',
      borderColor: '#D1D5DB'
    };
  }

  return {
    backgroundColor: color,
    borderColor: color
  };
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minWidth: 96,
    gap: 4
  },
  chipPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.98 }]
  },
  tag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#6366F1'
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F2937'
  },
  dimmedText: {
    color: '#6B7280'
  }
});
