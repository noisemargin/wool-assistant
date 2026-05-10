import type { AppState, DeviceGroupInstance, PresetCollections } from '../../state/types';

const seedPresets: PresetCollections = {
  devices: [
    { id: 'preset_device_001', name: 'iPhone 15 Pro', accentColor: '#7C8CFF' },
    { id: 'preset_device_002', name: 'Redmi K70', accentColor: '#34D399' },
    { id: 'preset_device_003', name: 'iPad mini', accentColor: '#F59E0B' },
    { id: 'preset_device_004', name: 'Pixel 9', accentColor: '#F472B6' }
  ],
  accounts: [
    { id: 'preset_account_001', name: '淘宝主号' },
    { id: 'preset_account_002', name: '京东副号' },
    { id: 'preset_account_003', name: '拼多多小号' },
    { id: 'preset_account_004', name: '抖音副号' },
    { id: 'preset_account_005', name: '美团生活号' },
    { id: 'preset_account_006', name: '饿了么备用号' }
  ],
  tasks: [
    { id: 'preset_task_001', name: '签到', tag: '日常', color: '#EEF2FF' },
    { id: 'preset_task_002', name: '浏览 10 秒', tag: '活动', color: '#F3E8FF' },
    { id: 'preset_task_003', name: '加购', tag: '活动', color: '#FFF1F2' },
    { id: 'preset_task_004', name: '种豆', tag: '日常', color: '#ECFDF3' },
    { id: 'preset_task_005', name: '领券', tag: '福利', color: '#FEF3C7' },
    { id: 'preset_task_006', name: '抽奖', tag: '活动', color: '#E0F2FE' },
    { id: 'preset_task_007', name: '浇水', tag: '果园', color: '#DCFCE7' },
    { id: 'preset_task_008', name: '领红包', tag: '福利', color: '#FEF3C7' },
    { id: 'preset_task_009', name: '看视频', tag: '金币', color: '#E0F2FE' },
    { id: 'preset_task_010', name: '分享口令', tag: '裂变', color: '#FCE7F3' },
    { id: 'preset_task_011', name: '直播签到', tag: '活动', color: '#F3E8FF' },
    { id: 'preset_task_012', name: '领神券', tag: '外卖', color: '#FEF3C7' },
    { id: 'preset_task_013', name: '膨胀红包', tag: '福利', color: '#ECFDF3' }
  ]
};

const seedBoard: DeviceGroupInstance[] = [
  {
    id: 'group_001',
    presetId: 'preset_device_001',
    name: 'iPhone 15 Pro',
    accentColor: '#7C8CFF',
    sortOrder: 0,
    accounts: [
      {
        id: 'account_001',
        presetId: 'preset_account_001',
        name: '淘宝主号',
        note: '主力账号',
        tasks: [
          { id: 'task_001', presetId: 'preset_task_001', name: '签到', tag: '日常', color: '#EEF2FF', isActive: true },
          { id: 'task_002', presetId: 'preset_task_002', name: '浏览 10 秒', tag: '活动', color: '#F3E8FF', isActive: true },
          { id: 'task_003', presetId: 'preset_task_003', name: '加购', tag: '活动', color: '#FFF1F2', isActive: true }
        ]
      },
      {
        id: 'account_002',
        presetId: 'preset_account_002',
        name: '京东副号',
        note: '夜间活动用',
        tasks: [
          { id: 'task_004', presetId: 'preset_task_004', name: '种豆', tag: '日常', color: '#ECFDF3', isActive: true },
          { id: 'task_005', presetId: 'preset_task_005', name: '领券', tag: '福利', color: '#FEF3C7', isActive: true },
          { id: 'task_006', presetId: 'preset_task_006', name: '抽奖', tag: '活动', color: '#E0F2FE', isActive: true }
        ]
      }
    ]
  },
  {
    id: 'group_002',
    presetId: 'preset_device_002',
    name: 'Redmi K70',
    accentColor: '#34D399',
    sortOrder: 1,
    accounts: [
      {
        id: 'account_003',
        presetId: 'preset_account_003',
        name: '拼多多小号',
        note: '果园签到',
        tasks: [
          { id: 'task_007', presetId: 'preset_task_007', name: '浇水', tag: '果园', color: '#DCFCE7', isActive: true },
          { id: 'task_008', presetId: 'preset_task_008', name: '领红包', tag: '福利', color: '#FEF3C7', isActive: true }
        ]
      },
      {
        id: 'account_004',
        presetId: 'preset_account_004',
        name: '抖音副号',
        note: '金币日常',
        tasks: [
          { id: 'task_009', presetId: 'preset_task_009', name: '看视频', tag: '金币', color: '#E0F2FE', isActive: true },
          { id: 'task_010', presetId: 'preset_task_010', name: '分享口令', tag: '裂变', color: '#FCE7F3', isActive: true },
          { id: 'task_011', presetId: 'preset_task_011', name: '直播签到', tag: '活动', color: '#F3E8FF', isActive: true }
        ]
      }
    ]
  },
  {
    id: 'group_003',
    presetId: 'preset_device_003',
    name: 'iPad mini',
    accentColor: '#F59E0B',
    sortOrder: 2,
    accounts: [
      {
        id: 'account_005',
        presetId: 'preset_account_005',
        name: '美团生活号',
        note: '外卖神券',
        tasks: [
          { id: 'task_012', presetId: 'preset_task_012', name: '领神券', tag: '外卖', color: '#FEF3C7', isActive: true },
          { id: 'task_013', presetId: 'preset_task_006', name: '抽奖', tag: '活动', color: '#FFF1F2', isActive: true }
        ]
      },
      {
        id: 'account_006',
        presetId: 'preset_account_006',
        name: '饿了么备用号',
        note: '备用下单',
        tasks: [
          { id: 'task_014', presetId: 'preset_task_001', name: '签到', tag: '日常', color: '#EEF2FF', isActive: true },
          { id: 'task_015', presetId: 'preset_task_013', name: '膨胀红包', tag: '福利', color: '#ECFDF3', isActive: true }
        ]
      }
    ]
  }
];

export function createSeedPresets(): PresetCollections {
  return {
    devices: seedPresets.devices.map((preset) => ({ ...preset })),
    accounts: seedPresets.accounts.map((preset) => ({ ...preset })),
    tasks: seedPresets.tasks.map((preset) => ({ ...preset }))
  };
}

export function createSeedBoard(): DeviceGroupInstance[] {
  return seedBoard.map((group) => ({
    ...group,
    accounts: group.accounts.map((account) => ({
      ...account,
      tasks: account.tasks.map((task) => ({ ...task }))
    }))
  }));
}

export function createSeedAppState(dateKey: string): AppState {
  return {
    schemaVersion: 2,
    lastActiveDateKey: dateKey,
    board: createSeedBoard(),
    presets: createSeedPresets(),
    shoppingRecords: [],
    historyByDate: {}
  };
}
