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
});
