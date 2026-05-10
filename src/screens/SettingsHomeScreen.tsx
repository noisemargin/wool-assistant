import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

type SettingsStackParamList = {
  SettingsHome: undefined;
  PresetLibrary: undefined;
  WoolLog: undefined;
};

type Props = NativeStackScreenProps<SettingsStackParamList, 'SettingsHome'>;

export function SettingsHomeScreen({ navigation }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>设置</Text>
          <Text style={styles.heroSubtitle}>把常用组件和历史记录放在固定入口里，像手机设置一样一层一层进入。</Text>
        </View>

        <View style={styles.sectionCard}>
          <Pressable onPress={() => navigation.navigate('PresetLibrary')} style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#E7F0E9' }]}>
                <Ionicons color="#3D6D59" name="grid-outline" size={18} />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.rowTitle}>组件库</Text>
                <Text style={styles.rowSubtitle}>管理设备、账号和任务预设</Text>
              </View>
            </View>
            <Ionicons color="#8B9A90" name="chevron-forward" size={18} />
          </Pressable>

          <View style={styles.divider} />

          <Pressable onPress={() => navigation.navigate('WoolLog')} style={styles.settingRow}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#EEF4EF' }]}>
                <Ionicons color="#3D6D59" name="calendar-outline" size={18} />
              </View>
              <View style={styles.textWrap}>
                <Text style={styles.rowTitle}>羊毛日志</Text>
                <Text style={styles.rowSubtitle}>按日期回看任务完成情况和购物记录</Text>
              </View>
            </View>
            <Ionicons color="#8B9A90" name="chevron-forward" size={18} />
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3F6F2'
  },
  container: {
    flex: 1,
    padding: 18,
    gap: 16
  },
  heroCard: {
    backgroundColor: '#FBFDF9',
    borderRadius: 28,
    padding: 22,
    gap: 10,
    borderWidth: 1,
    borderColor: '#D8E3DA'
  },
  heroTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: '#1F342A'
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: '#708176'
  },
  sectionCard: {
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D8E3DA',
    overflow: 'hidden'
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 18
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  textWrap: {
    flex: 1,
    gap: 3
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1F342A'
  },
  rowSubtitle: {
    fontSize: 12,
    color: '#708176'
  },
  divider: {
    height: 1,
    backgroundColor: '#ECF2ED',
    marginLeft: 64
  }
});
