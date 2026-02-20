import { Link } from 'react-router-dom';
import '../styles/Dashboard.css';

const priorityColors = { High: 'priority-high', Medium: 'priority-medium', Low: 'priority-low' };
const statusColors = { Pending: 'status-pending', 'In Progress': 'status-in-progress', Completed: 'status-completed' };

const TaskCard = ({ task, onDelete, onStatusUpdate }) => {
    const dueDate = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const isOverdue = dueDate < today && task.status !== 'Completed';
    const isDueSoon = !isOverdue && (dueDate - today) / (1000 * 60 * 60 * 24) <= 2;

    const formatDate = (date) =>
        new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(date));

    const nextStatus = { Pending: 'In Progress', 'In Progress': 'Completed', Completed: 'Pending' };

    return (
        <div className={`task-card ${task.status === 'Completed' ? 'task-card-completed' : ''}`}>
            {/* Priority Badge */}
            <div className="task-card-top">
                <span className={`priority-badge ${priorityColors[task.priority]}`}>
                    {task.priority === 'High' ? '🔴' : task.priority === 'Medium' ? '🟡' : '🟢'} {task.priority}
                </span>
                <span className={`status-badge ${statusColors[task.status]}`}>{task.status}</span>
            </div>

            {/* Title & Description */}
            <div className="task-card-body">
                <h3 className={`task-title ${task.status === 'Completed' ? 'task-done' : ''}`}>{task.title}</h3>
                {task.description && <p className="task-desc">{task.description}</p>}
            </div>

            {/* Due Date */}
            <div className={`task-due ${isOverdue ? 'overdue' : isDueSoon ? 'due-soon' : ''}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>
                    {isOverdue ? '⚠ Overdue · ' : isDueSoon ? '⏰ Due Soon · ' : ''}
                    {formatDate(task.dueDate)}
                </span>
            </div>

            {/* Meta */}
            <div className="task-meta">
                <span title="Created date">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                    </svg>
                    {formatDate(task.createdAt)}
                </span>
            </div>

            {/* Actions */}
            <div className="task-card-actions">
                <button
                    className="btn-status"
                    onClick={() => onStatusUpdate(task._id, nextStatus[task.status])}
                    title={`Move to ${nextStatus[task.status]}`}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                    </svg>
                    {nextStatus[task.status]}
                </button>
                <Link to={`/edit-task/${task._id}`} className="btn-edit" id={`edit-${task._id}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    Edit
                </Link>
                <button className="btn-delete" onClick={onDelete} id={`delete-${task._id}`} title="Delete task">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                    </svg>
                    Delete
                </button>
            </div>
        </div>
    );
};

export default TaskCard;
