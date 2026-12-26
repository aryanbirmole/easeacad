import { useState } from 'react';
import { motion } from 'framer-motion';
import Icon from '../common/Icon';
import './TaskItem.css';

function getDueInfo(dueDateString, isCompleted) {
  if (isCompleted) return { label: 'Done', className: 'task-due-done' };
  if (!dueDateString) return null;
  const target = new Date(dueDateString);
  const today = new Date();
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Overdue', className: 'task-due-overdue' };
  if (diffDays === 0) return { label: 'Due Today', className: 'task-due-today' };
  if (diffDays === 1) return { label: 'Tomorrow', className: 'task-due-soon' };
  return { label: target.toLocaleDateString(), className: 'task-due-normal' };
}

function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isCompleted = task.status === 'completed';
  const dueInfo = getDueInfo(task.due_date, isCompleted);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className={`task-item ${isCompleted ? 'completed' : ''}`}
    >
      <input
        type="checkbox"
        className="task-item-checkbox"
        checked={isCompleted}
        aria-label={`${isCompleted ? 'Mark incomplete' : 'Complete'}: ${task.title}`}
        onChange={() => onToggle(task)}
      />
      <span className="task-title">{task.title}</span>
      {dueInfo && (
        <span className={`task-due ${dueInfo.className}`}>
          {dueInfo.label}
        </span>
      )}
      {confirmDelete ? (
        <div className="inline-confirm-group">
          <button
            type="button"
            className="inline-confirm-yes"
            onClick={() => onDelete(task.id)}
          >
            Delete
          </button>
          <button
            type="button"
            className="inline-confirm-no"
            onClick={() => setConfirmDelete(false)}
          >
            Cancel
          </button>
        </div>
      ) : (
        <>
          <button className="task-edit" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit task">
            <Icon name="pencil" size={16} />
          </button>
          <button
            className="task-delete"
            aria-label={`Delete ${task.title}`}
            title="Delete task"
            onClick={() => setConfirmDelete(true)}
          >
            <Icon name="close" size={16} />
          </button>
        </>
      )}
    </motion.div>
  );
}

export default TaskItem;
