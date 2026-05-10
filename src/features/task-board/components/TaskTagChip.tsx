import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

type TaskTagChipProps = {
  label: string;
  tag: string;
  color: string;
  isDimmed: boolean;
  onPress: () => void;
  onLongPress?: () => void;
};

export function TaskTagChip({ label, tag, color, isDimmed, onPress, onLongPress }: TaskTagChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      delayLongPress={250}
      onLongPress={onLongPress}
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
      backgroundColor: '#E8EEE8',
      borderColor: '#C6D2C5'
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
    color: '#2E5E4E'
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1F342A'
  },
  dimmedText: {
    color: '#6F7E74'
  }
});
