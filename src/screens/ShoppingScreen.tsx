import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SelectionModal } from '../components/SelectionModal';
import { getAllBoardAccountOptions, getDateKey } from '../state/helpers';
import { useWoolApp } from '../state/WoolAppProvider';

export function ShoppingScreen() {
  const { state, addShoppingRecord, isHydrated } = useWoolApp();
  const [pickerVisible, setPickerVisible] = useState(false);
  const [recordModalVisible, setRecordModalVisible] = useState(false);
  const [selectedDateKey, setSelectedDateKey] = useState(getDateKey());
  const [productName, setProductName] = useState('');
  const [selectedAccountId, setSelectedAccountId] = useState('');

  const accountOptions = useMemo(() => getAllBoardAccountOptions(state.board), [state.board]);
  const selectedAccount = accountOptions.find((item) => item.accountId === selectedAccountId);

  const handleSelectAccount = (id: string) => {
    setSelectedAccountId(id);
  };

  const handleAddRecord = () => {
    if (!productName.trim() || !selectedAccount) {
      return;
    }

    addShoppingRecord({
      productName: productName.trim(),
      accountId: selectedAccount.accountId,
      accountName: selectedAccount.accountName,
      dateKey: selectedDateKey
    });

    setProductName('');
    setSelectedAccountId('');
    setRecordModalVisible(false);
  };

  if (!isHydrated) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.loadingWrap}>
          <Text style={styles.loadingText}>正在载入购物记录...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>购物记录</Text>
          <Text style={styles.heroSubtitle}>把买过的东西简单记下来，保留商品、账号和日期，后续回看更清楚。</Text>
        </View>

        <Pressable onPress={() => setRecordModalVisible(true)} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>新增记录</Text>
        </Pressable>

        <FlatList
          contentContainerStyle={styles.recordsList}
          data={state.shoppingRecords}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.recordCard}>
              <Text style={styles.recordTitle}>{item.productName}</Text>
              <Text style={styles.recordMeta}>{item.accountName}</Text>
              <Text style={styles.recordMeta}>{item.dateKey}</Text>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>还没有购物记录</Text>
              <Text style={styles.emptySubtitle}>记一条最近下单的内容，后面回查会很方便。</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>

      <Modal animationType="slide" transparent visible={recordModalVisible} onRequestClose={() => setRecordModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>新增购物记录</Text>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>买了什么</Text>
              <TextInput placeholder="例如：抽纸 24 包" placeholderTextColor="#B8AFA8" style={styles.input} value={productName} onChangeText={setProductName} />
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>对应账号</Text>
              <Pressable onPress={() => setPickerVisible(true)} style={styles.selectorField}>
                <Text style={selectedAccount ? styles.selectorValue : styles.selectorPlaceholder}>{selectedAccount ? `${selectedAccount.accountName} · ${selectedAccount.deviceGroupName}` : '请选择账号'}</Text>
              </Pressable>
            </View>

            <View style={styles.fieldWrap}>
              <Text style={styles.fieldLabel}>日期</Text>
              <TextInput placeholder="YYYY-MM-DD" placeholderTextColor="#B8AFA8" style={styles.input} value={selectedDateKey} onChangeText={setSelectedDateKey} />
            </View>

            <View style={styles.modalActions}>
              <Pressable onPress={() => setRecordModalVisible(false)} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>取消</Text>
              </Pressable>
              <Pressable onPress={handleAddRecord} style={styles.primaryButtonInline}>
                <Text style={styles.primaryButtonText}>保存</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <SelectionModal
        confirmLabel="选择账号"
        description="从当前已有账号里选择。"
        onClose={() => setPickerVisible(false)}
        onConfirm={() => setPickerVisible(false)}
        onToggle={handleSelectAccount}
        options={accountOptions.map((item) => ({
          id: item.accountId,
          title: item.accountName,
          subtitle: item.deviceGroupName
        }))}
        selectedIds={selectedAccountId ? [selectedAccountId] : []}
        title="选择账号"
        visible={pickerVisible}
      />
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
  container: {
    flex: 1,
    padding: 18,
    gap: 14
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
    fontSize: 26,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  heroSubtitle: {
    fontSize: 14,
    lineHeight: 22,
    color: '#8C817B'
  },
  primaryButton: {
    borderRadius: 18,
    backgroundColor: '#E85D5D',
    paddingVertical: 14,
    alignItems: 'center'
  },
  primaryButtonInline: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: '#E85D5D',
    paddingVertical: 14,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800'
  },
  recordsList: {
    gap: 12,
    paddingBottom: 16
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F0E6E0',
    gap: 6
  },
  recordTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  recordMeta: {
    fontSize: 13,
    color: '#8C817B'
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F0E6E0',
    gap: 8
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#2B2B2B'
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#8C817B'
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
  selectorField: {
    borderWidth: 1,
    borderColor: '#EADFD8',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF'
  },
  selectorPlaceholder: {
    fontSize: 14,
    color: '#B8AFA8'
  },
  selectorValue: {
    fontSize: 14,
    color: '#2B2B2B'
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10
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
  }
});
