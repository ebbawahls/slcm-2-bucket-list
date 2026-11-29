import { it, expect, afterEach } from 'vitest';
import { saveTasks, setSimulateFailure } from './storage.js';

afterEach(() => {
  setSimulateFailure(false);
});

it('kastar ett fel när lagringen inte fungerar', () => {
  setSimulateFailure(true);

  expect(() => saveTasks([])).toThrow('Simulated storage failure');
});
