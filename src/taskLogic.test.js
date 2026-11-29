import { describe, it, expect } from 'vitest';
import {
  createTask,
  completeTask,
  deleteTask,
  countCompleted,
} from './taskLogic.js';

describe('taskLogic', () => {
  it('skapar en uppgift med korrekt information', () => {
    const task = createTask('Se norrsken', 'Åka norr');

    expect(task.title).toBe('Se norrsken');
    expect(task.description).toBe('Åka norr');
    expect(task.status).toBe('Pågående');
    expect(task.id).toBeDefined();
  });

  it('skapar ingen uppgift utan titel', () => {
    const task = createTask('', 'Beskrivning utan titel');

    expect(task).toBeNull();
  });

  it('ändrar status till Slutförd', () => {
    const task = createTask('Hoppa fallskärm', 'Våga');
    const tasks = completeTask([task], task.id);

    expect(tasks[0].status).toBe('Slutförd');
  });

  it('tar bort en uppgift', () => {
    const task1 = createTask('Resa till Japan', 'Se körsbärsblom');
    const task2 = createTask('Lära mig surfa', 'Kurs i Portugal');
    const tasks = deleteTask([task1, task2], task1.id);

    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('Lära mig surfa');
  });

  it('räknar antalet slutförda uppgifter korrekt', () => {
    const task1 = createTask('Springa ett maraton', 'Stockholm Marathon');
    const task2 = createTask('Bestiga Kebnekaise', 'Sydtoppen');
    const task3 = createTask('Lära mig spanska', 'Kvällskurs');

    let tasks = [task1, task2, task3];
    tasks = completeTask(tasks, task1.id);
    tasks = completeTask(tasks, task3.id);

    expect(countCompleted(tasks)).toBe(2);
  });

  it('skapar ingen uppgift om titeln bara är mellanslag', () => {
    const task = createTask('   ', 'Beskrivning');

    expect(task).toBeNull();
  });

  it('ändrar ingenting om id:t inte finns', () => {
    const task = createTask('Se norrsken', 'Åka till Abisko');

    expect(completeTask([task], 'finns-inte')).toEqual([task]);
    expect(deleteTask([task], 'finns-inte')).toEqual([task]);
  });
});
