import { loadTasks, saveTasks } from './tasks';

const task = { id: '1', title: 'Write tests', status: 'todo' as const };

describe('task storage', () => {
  it('round-trips tasks', () => {
    saveTasks([task]);
    expect(loadTasks()).toEqual([task]);
  });

  it('returns an empty list when storage is absent', () => {
    expect(loadTasks()).toEqual([]);
  });

  it.each(['bad json', '{}', '[{"id":1,"title":"x","status":"todo"}]', '[{"id":"1","title":"x","status":"unknown"}]'])('safely rejects invalid storage: %s', (value) => {
    localStorage.setItem('task-manager.tasks', value);
    expect(loadTasks()).toEqual([]);
  });
});
