import { FormEvent, useEffect, useRef, useState } from 'react';
import { loadTasks, saveTasks, statuses, Task, TaskStatus } from './tasks';

type TaskFilter = 'all' | TaskStatus;

const filters: ReadonlyArray<{ value: TaskFilter; label: string }> = [
  { value: 'all', label: 'All' },
  ...statuses,
];

export function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const editRef = useRef<HTMLInputElement>(null);
  const filteredTasks = activeFilter === 'all' ? tasks : tasks.filter((task) => task.status === activeFilter);

  useEffect(() => saveTasks(tasks), [tasks]);
  useEffect(() => {
    if (editingId) editRef.current?.focus();
  }, [editingId]);

  function addTask(event: FormEvent) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Enter a task title.');
      return;
    }
    setTasks((current) => [...current, { id: crypto.randomUUID(), title: trimmed, status: 'todo' }]);
    setTitle('');
    setError('');
  }

  function beginEdit(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
  }
  function saveEdit(event: FormEvent) {
    event.preventDefault();
    const trimmed = editTitle.trim();
    if (!trimmed || !editingId) return;
    setTasks((current) => current.map((task) => (task.id === editingId ? { ...task, title: trimmed } : task)));
    setEditingId(null);
  }
  function updateStatus(id: string, status: TaskStatus) {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, status } : task)));
  }

  return (
    <section className="manager" aria-labelledby="tasks-heading">
      <form className="add-form" onSubmit={addTask} noValidate>
        <div className="field">
          <label htmlFor="new-task">Task title</label>
          <input
            id="new-task"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setError('');
            }}
            aria-describedby={error ? 'add-error' : undefined}
            aria-invalid={Boolean(error)}
            placeholder="What needs to be done?"
          />
          {error && (
            <p className="error" id="add-error" role="alert">
              {error}
            </p>
          )}
        </div>
        <button className="primary" type="submit">
          Add task
        </button>
      </form>

      <div className="list-heading">
        <h2 id="tasks-heading">Your tasks</h2>
        <span>
          {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>
      <div className="filters" aria-label="Filter tasks">
        {filters.map((filter) => (
          <button
            className="filter-button"
            type="button"
            key={filter.value}
            aria-pressed={activeFilter === filter.value}
            onClick={() => setActiveFilter(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>
      {tasks.length === 0 ? (
        <div className="empty">
          <strong>All clear</strong>
          <p>No tasks yet. Add one to get started.</p>
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="empty">
          <strong>No matches</strong>
          <p>No tasks match this filter.</p>
        </div>
      ) : (
        <ul className="task-list">
          {filteredTasks.map((task) => (
            <li className={`task status-${task.status}`} key={task.id}>
              {editingId === task.id ? (
                <form className="edit-form" onSubmit={saveEdit}>
                  <label className="sr-only" htmlFor={`edit-${task.id}`}>
                    Edit task title
                  </label>
                  <input
                    ref={editRef}
                    id={`edit-${task.id}`}
                    value={editTitle}
                    onChange={(event) => setEditTitle(event.target.value)}
                  />
                  <button className="primary" type="submit" disabled={!editTitle.trim()}>
                    Save task
                  </button>
                  <button type="button" onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </form>
              ) : (
                <>
                  <div className="task-content">
                    <span className="task-title">{task.title}</span>
                    <label htmlFor={`status-${task.id}`}>Status for {task.title}</label>
                    <select
                      id={`status-${task.id}`}
                      value={task.status}
                      onChange={(event) => updateStatus(task.id, event.target.value as TaskStatus)}
                    >
                      {statuses.map((status) => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="actions">
                    <button type="button" onClick={() => beginEdit(task)} aria-label={`Edit ${task.title}`}>
                      Edit
                    </button>
                    <button
                      className="danger"
                      type="button"
                      onClick={() => setTasks((current) => current.filter(({ id }) => id !== task.id))}
                      aria-label={`Delete ${task.title}`}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
