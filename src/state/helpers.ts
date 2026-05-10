import type {
  AppState,
  BoardAccountOption,
  CalendarDayCell,
  DeviceGroupInstance,
  ShoppingRecord,
  TaskInstance
} from './types';

export function getDateKey(date: Date = new Date()) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function cloneBoard(board: DeviceGroupInstance[]) {
  return board.map((group) => ({
    ...group,
    accounts: group.accounts.map((account) => ({
      ...account,
      tasks: account.tasks.map((task) => ({ ...task }))
    }))
  }));
}

export function getAccountIsComplete(tasks: TaskInstance[]) {
  return tasks.length > 0 && tasks.every((task) => !task.isActive);
}

export function getGroupIsComplete(group: DeviceGroupInstance) {
  const allTasks = group.accounts.flatMap((account) => account.tasks);
  return allTasks.length > 0 && allTasks.every((task) => !task.isActive);
}

export function getSortedGroups(board: DeviceGroupInstance[]) {
  return [...board].sort((left, right) => {
    const leftComplete = getGroupIsComplete(left);
    const rightComplete = getGroupIsComplete(right);

    if (leftComplete !== rightComplete) {
      return leftComplete ? 1 : -1;
    }

    return left.sortOrder - right.sortOrder;
  });
}

export function getBoardStats(board: DeviceGroupInstance[]) {
  const allTasks = board.flatMap((group) => group.accounts).flatMap((account) => account.tasks);
  const activeTasks = allTasks.filter((task) => task.isActive).length;
  const completedTasks = allTasks.length - activeTasks;
  const accounts = board.flatMap((group) => group.accounts).length;

  return {
    totalGroups: board.length,
    totalAccounts: accounts,
    totalTasks: allTasks.length,
    activeTasks,
    completedTasks
  };
}

export function getTaskBoardSummary(group: DeviceGroupInstance) {
  const totalTasks = group.accounts.flatMap((account) => account.tasks).length;
  const activeTasks = group.accounts.flatMap((account) => account.tasks).filter((task) => task.isActive).length;

  return `${group.accounts.length} 个账号 · ${activeTasks}/${totalTasks} 个任务点亮`;
}

export function resetBoardForNewDay(board: DeviceGroupInstance[]) {
  return board.map((group) => ({
    ...group,
    accounts: group.accounts.map((account) => ({
      ...account,
      tasks: account.tasks.map((task) => ({
        ...task,
        isActive: true
      }))
    }))
  }));
}

export function ensureDateState(state: AppState, todayKey: string) {
  if (state.lastActiveDateKey === todayKey) {
    return state;
  }

  const historyByDate = {
    ...state.historyByDate,
    [state.lastActiveDateKey]: {
      dateKey: state.lastActiveDateKey,
      board: cloneBoard(state.board)
    }
  };

  return {
    ...state,
    lastActiveDateKey: todayKey,
    board: resetBoardForNewDay(state.board),
    historyByDate
  };
}

export function getAllBoardAccountOptions(board: DeviceGroupInstance[]): BoardAccountOption[] {
  return board.flatMap((group) =>
    group.accounts.map((account) => ({
      deviceGroupId: group.id,
      deviceGroupName: group.name,
      accountId: account.id,
      accountName: account.name,
      tasks: account.tasks
    }))
  );
}

export function getRecordsByDate(records: ShoppingRecord[], dateKey: string) {
  return records.filter((record) => record.dateKey === dateKey);
}

export function getCalendarMonthDays(baseDate: Date, todayKey: string): CalendarDayCell[] {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const leading = firstDay.getDay();
  const trailing = 6 - lastDay.getDay();
  const start = new Date(year, month, 1 - leading);
  const totalCells = lastDay.getDate() + leading + trailing;

  return Array.from({ length: totalCells }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const dateKey = getDateKey(date);

    return {
      dateKey,
      dayNumber: date.getDate(),
      inCurrentMonth: date.getMonth() === month,
      isToday: dateKey === todayKey
    };
  });
}

export function getMonthLabel(baseDate: Date) {
  const year = baseDate.getFullYear();
  const month = `${baseDate.getMonth() + 1}`.padStart(2, '0');
  return `${year} 年 ${month} 月`;
}

export function getDaySnapshot(state: AppState, dateKey: string) {
  if (dateKey === state.lastActiveDateKey) {
    return cloneBoard(state.board);
  }

  return state.historyByDate[dateKey]?.board ?? [];
}

export function getDayCompletionSummary(board: DeviceGroupInstance[]) {
  const totalTasks = board.flatMap((group) => group.accounts).flatMap((account) => account.tasks).length;
  const completedTasks = board
    .flatMap((group) => group.accounts)
    .flatMap((account) => account.tasks)
    .filter((task) => !task.isActive).length;

  return {
    totalTasks,
    completedTasks
  };
}

export function createId(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}
