import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskManager } from './TaskManager';

async function addTask(title = 'Plan release') {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Task title'), title);
  await user.click(screen.getByRole('button', { name: 'Add task' }));
  return user;
}

describe('TaskManager', () => {
  it('renders an empty state and validates the add form', async () => {
    const user = userEvent.setup();
    render(<TaskManager />);
    expect(screen.getByText('No tasks yet. Add one to get started.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Add task' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a task title.');
  });

  it('adds, edits, changes status, and deletes a task', async () => {
    render(<TaskManager />);
    const user = await addTask();
    expect(screen.getByText('Plan release')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit Plan release' }));
    const editor = screen.getByLabelText('Edit task title');
    await user.clear(editor);
    await user.type(editor, 'Ship release');
    await user.click(screen.getByRole('button', { name: 'Save task' }));
    expect(screen.getByText('Ship release')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Status for Ship release'), 'done');
    expect(screen.getByLabelText('Status for Ship release')).toHaveValue('done');

    await user.click(screen.getByRole('button', { name: 'Delete Ship release' }));
    expect(screen.getByText('No tasks yet. Add one to get started.')).toBeInTheDocument();
  });

  it('persists tasks across remounts', async () => {
    const first = render(<TaskManager />);
    await addTask('Persistent task');
    first.unmount();
    render(<TaskManager />);
    expect(screen.getByText('Persistent task')).toBeInTheDocument();
  });

  it('filters tasks by every status and exposes the selected filter', async () => {
    render(<TaskManager />);
    const user = await addTask('Write tests');
    await addTask('Ship release');
    await user.selectOptions(screen.getByLabelText('Status for Ship release'), 'in-progress');
    await addTask('Publish notes');
    await user.selectOptions(screen.getByLabelText('Status for Publish notes'), 'done');

    const allFilter = screen.getByRole('button', { name: 'All' });
    const todoFilter = screen.getByRole('button', { name: 'To Do' });
    const progressFilter = screen.getByRole('button', { name: 'In Progress' });
    const doneFilter = screen.getByRole('button', { name: 'Done' });
    expect(allFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('3 tasks')).toBeInTheDocument();

    await user.click(todoFilter);
    expect(todoFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Write tests')).toBeInTheDocument();
    expect(screen.queryByText('Ship release')).not.toBeInTheDocument();
    expect(screen.getByText('1 task')).toBeInTheDocument();

    await user.click(progressFilter);
    expect(screen.getByText('Ship release')).toBeInTheDocument();
    expect(screen.queryByText('Write tests')).not.toBeInTheDocument();
    expect(screen.getByText('1 task')).toBeInTheDocument();

    await user.click(doneFilter);
    expect(screen.getByText('Publish notes')).toBeInTheDocument();
    expect(screen.queryByText('Ship release')).not.toBeInTheDocument();
    expect(screen.getByText('1 task')).toBeInTheDocument();

    await user.click(allFilter);
    expect(screen.getByText('3 tasks')).toBeInTheDocument();
    expect(screen.getByText('Write tests')).toBeInTheDocument();
    expect(screen.getByText('Ship release')).toBeInTheDocument();
    expect(screen.getByText('Publish notes')).toBeInTheDocument();
  });

  it('shows filter-specific feedback when tasks exist but none match', async () => {
    render(<TaskManager />);
    const user = await addTask();

    await user.click(screen.getByRole('button', { name: 'Done' }));

    expect(screen.getByText('0 tasks')).toBeInTheDocument();
    expect(screen.getByText('No tasks match this filter.')).toBeInTheDocument();
    expect(screen.queryByText('No tasks yet. Add one to get started.')).not.toBeInTheDocument();
  });

  it('updates and persists the complete collection while filtered', async () => {
    const first = render(<TaskManager />);
    const user = await addTask('Keep todo');
    await addTask('Complete me');
    await user.selectOptions(screen.getByLabelText('Status for Complete me'), 'done');
    await user.click(screen.getByRole('button', { name: 'To Do' }));
    await user.selectOptions(screen.getByLabelText('Status for Keep todo'), 'done');
    expect(screen.getByText('No tasks match this filter.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Done' }));
    await user.click(screen.getByRole('button', { name: 'Delete Complete me' }));
    expect(screen.getByText('Keep todo')).toBeInTheDocument();
    first.unmount();

    render(<TaskManager />);
    expect(screen.getByText('Keep todo')).toBeInTheDocument();
    expect(screen.queryByText('Complete me')).not.toBeInTheDocument();
    expect(screen.getByText('1 task')).toBeInTheDocument();
  });
});
