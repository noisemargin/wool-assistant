import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, AppStateStatus, AppState as ReactNativeAppState } from 'react-native';
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState
} from 'react';

import { createSeedAppState } from '../features/task-board/mockData';
import { createId, ensureDateState, getDateKey } from './helpers';
import type { AppState as WoolAppState, PresetType, ShoppingRecord } from './types';

const STORAGE_KEY = 'wool-assistant:v1';

type DevicePresetPayload = {
  id?: string;
  name: string;
  accentColor: string;
};

type AccountPresetPayload = {
  id?: string;
  name: string;
};

type TaskPresetPayload = {
  id?: string;
  name: string;
  tag: string;
  color: string;
};

type AddShoppingRecordPayload = Omit<ShoppingRecord, 'id' | 'createdAt'>;

type Action =
  | { type: 'HYDRATE'; payload: WoolAppState }
  | { type: 'ENSURE_CURRENT_DAY'; todayKey: string }
  | { type: 'TOGGLE_TASK'; taskId: string }
  | { type: 'TOGGLE_ACCOUNT_ALL'; accountId: string }
  | { type: 'ADD_DEVICE_GROUP_FROM_PRESET'; presetId: string }
  | { type: 'ADD_ACCOUNT_TO_GROUP_FROM_PRESET'; deviceGroupId: string; presetId: string }
  | { type: 'ADD_TASKS_TO_ACCOUNT_FROM_PRESETS'; accountId: string; presetIds: string[] }
  | { type: 'ADD_SHOPPING_RECORD'; payload: AddShoppingRecordPayload }
  | { type: 'UPSERT_DEVICE_PRESET'; payload: DevicePresetPayload }
  | { type: 'UPSERT_ACCOUNT_PRESET'; payload: AccountPresetPayload }
  | { type: 'UPSERT_TASK_PRESET'; payload: TaskPresetPayload }
  | { type: 'DELETE_PRESET'; presetType: PresetType; presetId: string };

type WoolAppContextValue = {
  state: WoolAppState;
  isHydrated: boolean;
  toggleTask: (taskId: string) => void;
  toggleAccountAll: (accountId: string) => void;
  addDeviceGroupFromPreset: (presetId: string) => void;
  addAccountToGroupFromPreset: (deviceGroupId: string, presetId: string) => void;
  addTasksToAccountFromPresets: (accountId: string, presetIds: string[]) => void;
  addShoppingRecord: (payload: AddShoppingRecordPayload) => void;
  upsertDevicePreset: (payload: DevicePresetPayload) => void;
  upsertAccountPreset: (payload: AccountPresetPayload) => void;
  upsertTaskPreset: (payload: TaskPresetPayload) => void;
  deletePreset: (presetType: PresetType, presetId: string) => void;
  ensureCurrentDay: () => void;
};

const WoolAppContext = createContext<WoolAppContextValue | null>(null);

function reducer(state: WoolAppState, action: Action): WoolAppState {
  switch (action.type) {
    case 'HYDRATE':
      return action.payload;
    case 'ENSURE_CURRENT_DAY':
      return ensureDateState(state, action.todayKey);
    case 'TOGGLE_TASK':
      return {
        ...state,
        board: state.board.map((group) => ({
          ...group,
          accounts: group.accounts.map((account) => ({
            ...account,
            tasks: account.tasks.map((task) =>
              task.id === action.taskId
                ? {
                    ...task,
                    isActive: !task.isActive
                  }
                : task
            )
          }))
        }))
      };
    case 'TOGGLE_ACCOUNT_ALL':
      return {
        ...state,
        board: state.board.map((group) => ({
          ...group,
          accounts: group.accounts.map((account) => {
            if (account.id !== action.accountId) {
              return account;
            }

            const nextActiveValue = account.tasks.every((task) => !task.isActive);

            return {
              ...account,
              tasks: account.tasks.map((task) => ({
                ...task,
                isActive: nextActiveValue
              }))
            };
          })
        }))
      };
    case 'ADD_DEVICE_GROUP_FROM_PRESET': {
      const preset = state.presets.devices.find((item) => item.id === action.presetId);
      if (!preset) {
        return state;
      }

      return {
        ...state,
        board: [
          ...state.board,
          {
            id: createId('group'),
            presetId: preset.id,
            name: preset.name,
            accentColor: preset.accentColor,
            sortOrder: state.board.length,
            accounts: []
          }
        ]
      };
    }
    case 'ADD_ACCOUNT_TO_GROUP_FROM_PRESET': {
      const preset = state.presets.accounts.find((item) => item.id === action.presetId);
      if (!preset) {
        return state;
      }

      return {
        ...state,
        board: state.board.map((group) =>
          group.id === action.deviceGroupId
            ? {
                ...group,
                accounts: [
                  ...group.accounts,
                  {
                    id: createId('account'),
                    presetId: preset.id,
                    name: preset.name,
                    tasks: []
                  }
                ]
              }
            : group
        )
      };
    }
    case 'ADD_TASKS_TO_ACCOUNT_FROM_PRESETS': {
      const presets = state.presets.tasks.filter((preset) => action.presetIds.includes(preset.id));
      if (presets.length === 0) {
        return state;
      }

      return {
        ...state,
        board: state.board.map((group) => ({
          ...group,
          accounts: group.accounts.map((account) =>
            account.id === action.accountId
              ? {
                  ...account,
                  tasks: [
                    ...account.tasks,
                    ...presets.map((preset) => ({
                      id: createId('task'),
                      presetId: preset.id,
                      name: preset.name,
                      tag: preset.tag,
                      color: preset.color,
                      isActive: true
                    }))
                  ]
                }
              : account
          )
        }))
      };
    }
    case 'ADD_SHOPPING_RECORD':
      return {
        ...state,
        shoppingRecords: [
          {
            id: createId('record'),
            createdAt: new Date().toISOString(),
            ...action.payload
          },
          ...state.shoppingRecords
        ]
      };
    case 'UPSERT_DEVICE_PRESET': {
      const nextPreset = {
        id: action.payload.id ?? createId('preset_device'),
        name: action.payload.name.trim(),
        accentColor: action.payload.accentColor.trim()
      };

      const exists = state.presets.devices.some((preset) => preset.id === nextPreset.id);

      return {
        ...state,
        presets: {
          ...state.presets,
          devices: exists
            ? state.presets.devices.map((preset) => (preset.id === nextPreset.id ? nextPreset : preset))
            : [...state.presets.devices, nextPreset]
        }
      };
    }
    case 'UPSERT_ACCOUNT_PRESET': {
      const nextPreset = {
        id: action.payload.id ?? createId('preset_account'),
        name: action.payload.name.trim()
      };

      const exists = state.presets.accounts.some((preset) => preset.id === nextPreset.id);

      return {
        ...state,
        presets: {
          ...state.presets,
          accounts: exists
            ? state.presets.accounts.map((preset) => (preset.id === nextPreset.id ? nextPreset : preset))
            : [...state.presets.accounts, nextPreset]
        }
      };
    }
    case 'UPSERT_TASK_PRESET': {
      const nextPreset = {
        id: action.payload.id ?? createId('preset_task'),
        name: action.payload.name.trim(),
        tag: action.payload.tag.trim(),
        color: action.payload.color.trim()
      };

      const exists = state.presets.tasks.some((preset) => preset.id === nextPreset.id);

      return {
        ...state,
        presets: {
          ...state.presets,
          tasks: exists
            ? state.presets.tasks.map((preset) => (preset.id === nextPreset.id ? nextPreset : preset))
            : [...state.presets.tasks, nextPreset]
        }
      };
    }
    case 'DELETE_PRESET': {
      if (action.presetType === 'device') {
        return {
          ...state,
          presets: {
            ...state.presets,
            devices: state.presets.devices.filter((preset) => preset.id !== action.presetId)
          }
        };
      }

      if (action.presetType === 'account') {
        return {
          ...state,
          presets: {
            ...state.presets,
            accounts: state.presets.accounts.filter((preset) => preset.id !== action.presetId)
          }
        };
      }

      return {
        ...state,
        presets: {
          ...state.presets,
          tasks: state.presets.tasks.filter((preset) => preset.id !== action.presetId)
        }
      };
    }
    default:
      return state;
  }
}

export function WoolAppProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(reducer, createSeedAppState(getDateKey()));
  const [isHydrated, setIsHydrated] = useState(false);
  const appStateRef = useRef<AppStateStatus>(ReactNativeAppState.currentState);

  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!mounted) {
          return;
        }

        if (!raw) {
          setIsHydrated(true);
          return;
        }

        const parsed = JSON.parse(raw) as WoolAppState;
        dispatch({ type: 'HYDRATE', payload: ensureDateState(parsed, getDateKey()) });
      } catch {
      } finally {
        if (mounted) {
          setIsHydrated(true);
        }
      }
    };

    hydrate();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [isHydrated, state]);

  useEffect(() => {
    const subscription = ReactNativeAppState.addEventListener('change', (nextState) => {
      const wasInactive = appStateRef.current.match(/inactive|background/);
      if (wasInactive && nextState === 'active') {
        dispatch({ type: 'ENSURE_CURRENT_DAY', todayKey: getDateKey() });
      }
      appStateRef.current = nextState;
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }

    const now = new Date();
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 5, 0);
    const timeout = nextMidnight.getTime() - now.getTime();

    const timer = setTimeout(() => {
      dispatch({ type: 'ENSURE_CURRENT_DAY', todayKey: getDateKey() });
    }, timeout);

    return () => {
      clearTimeout(timer);
    };
  }, [isHydrated, state.lastActiveDateKey]);

  const value = useMemo<WoolAppContextValue>(
    () => ({
      state,
      isHydrated,
      toggleTask: (taskId) => dispatch({ type: 'TOGGLE_TASK', taskId }),
      toggleAccountAll: (accountId) => dispatch({ type: 'TOGGLE_ACCOUNT_ALL', accountId }),
      addDeviceGroupFromPreset: (presetId) => dispatch({ type: 'ADD_DEVICE_GROUP_FROM_PRESET', presetId }),
      addAccountToGroupFromPreset: (deviceGroupId, presetId) =>
        dispatch({ type: 'ADD_ACCOUNT_TO_GROUP_FROM_PRESET', deviceGroupId, presetId }),
      addTasksToAccountFromPresets: (accountId, presetIds) =>
        dispatch({ type: 'ADD_TASKS_TO_ACCOUNT_FROM_PRESETS', accountId, presetIds }),
      addShoppingRecord: (payload) => dispatch({ type: 'ADD_SHOPPING_RECORD', payload }),
      upsertDevicePreset: (payload) => dispatch({ type: 'UPSERT_DEVICE_PRESET', payload }),
      upsertAccountPreset: (payload) => dispatch({ type: 'UPSERT_ACCOUNT_PRESET', payload }),
      upsertTaskPreset: (payload) => dispatch({ type: 'UPSERT_TASK_PRESET', payload }),
      deletePreset: (presetType, presetId) => dispatch({ type: 'DELETE_PRESET', presetType, presetId }),
      ensureCurrentDay: () => dispatch({ type: 'ENSURE_CURRENT_DAY', todayKey: getDateKey() })
    }),
    [isHydrated, state]
  );

  return <WoolAppContext.Provider value={value}>{children}</WoolAppContext.Provider>;
}

export function useWoolApp() {
  const context = useContext(WoolAppContext);

  if (!context) {
    throw new Error('useWoolApp must be used within WoolAppProvider');
  }

  return context;
}
