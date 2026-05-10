export type DevicePreset = {
  id: string;
  name: string;
  accentColor: string;
};

export type AccountPreset = {
  id: string;
  name: string;
};

export type TaskPreset = {
  id: string;
  name: string;
  tag: string;
  color: string;
};

export type TaskInstance = {
  id: string;
  presetId?: string;
  name: string;
  tag: string;
  color: string;
  isActive: boolean;
};

export type AccountInstance = {
  id: string;
  presetId?: string;
  name: string;
  tasks: TaskInstance[];
};

export type DeviceGroupInstance = {
  id: string;
  presetId?: string;
  name: string;
  accentColor: string;
  sortOrder: number;
  accounts: AccountInstance[];
};

export type ShoppingRecord = {
  id: string;
  productName: string;
  accountId: string;
  accountName: string;
  deviceGroupId: string;
  deviceGroupName: string;
  taskId?: string;
  taskName?: string;
  tag: string;
  dateKey: string;
  createdAt: string;
};

export type DaySnapshot = {
  dateKey: string;
  board: DeviceGroupInstance[];
};

export type PresetCollections = {
  devices: DevicePreset[];
  accounts: AccountPreset[];
  tasks: TaskPreset[];
};

export type AppState = {
  schemaVersion: 1;
  lastActiveDateKey: string;
  board: DeviceGroupInstance[];
  presets: PresetCollections;
  shoppingRecords: ShoppingRecord[];
  historyByDate: Record<string, DaySnapshot>;
};

export type PresetType = 'device' | 'account' | 'task';

export type CalendarDayCell = {
  dateKey: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
};

export type BoardAccountOption = {
  deviceGroupId: string;
  deviceGroupName: string;
  accountId: string;
  accountName: string;
  tasks: TaskInstance[];
};
