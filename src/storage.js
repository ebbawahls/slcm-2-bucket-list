const STORAGE_KEY = 'bucket-list';

let simulateFailure = false;

export function setSimulateFailure(value) {
  simulateFailure = value;
}

export function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return [];
  }
  return JSON.parse(saved);
}

export function saveTasks(tasks) {
  if (simulateFailure) {
    throw new Error('Simulated storage failure');
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
