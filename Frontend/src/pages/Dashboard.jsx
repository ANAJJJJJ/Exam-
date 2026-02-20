import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import '../styles/Dashboard.css';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const res = await api.get('/tasks');
            setTasks(res.data.tasks || []);
        } catch (err) {
            setError('Failed to load tasks. Please refresh.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const handleDelete = async (taskId) => {
        try {
            await api.delete(`/tasks/${taskId}`);
            setTasks((prev) => prev.filter((t) => t._id !== taskId));
            setDeleteConfirm(null);
        } catch {
            setError('Failed to delete task.');
        }
    };

    const handleStatusUpdate = async (taskId, newStatus) => {
        try {
            const res = await api.put(`/tasks/${taskId}`, { status: newStatus });
            setTasks((prev) => prev.map((t) => (t._id === taskId ? res.data.task : t)));
        } catch {
            setError('Failed to update status.');
        }
    };

    const filteredTasks = tasks.filter((t) => {
        const statusMatch = filter === 'All' || t.status === filter;
        const priorityMatch = priorityFilter === 'All' || t.priority === priorityFilter;
        return statusMatch && priorityMatch;
    });

    const stats = {
        total: tasks.length,
        pending: tasks.filter((t) => t.status === 'Pending').length,
        inProgress: tasks.filter((t) => t.status === 'In Progress').length,
        completed: tasks.filter((t) => t.status === 'Completed').length,
    };

    return (
        <div className="dashboard">
            {/* Navbar */}
            <nav className="navbar">
                <div className="navbar-brand">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                    </svg>
                    <span>TaskFlow</span>
                </div>
                <div className="navbar-user">
                    <div className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
                    <div className="user-info">
                        <span className="user-name">{user?.name}</span>
                        <span className="user-email">{user?.email}</span>
                    </div>
                    <button id="logout-btn" className="logout-btn" onClick={handleLogout} title="Logout">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
                        </svg>
                        Logout
                    </button>
                </div>
            </nav>

            <main className="dashboard-main">
                {/* Page Header */}
                <div className="page-header">
                    <div>
                        <h1>My Tasks</h1>
                        <p>Manage and track all your tasks in one place</p>
                    </div>
                    <Link to="/add-task" id="add-task-btn" className="btn-add">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                        Add Task
                    </Link>
                </div>

                {/* Stats Cards */}
                <div className="stats-grid">
                    <div className="stat-card stat-total">
                        <div className="stat-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
                            </svg>
                        </div>
                        <div className="stat-info"><span className="stat-number">{stats.total}</span><span className="stat-label">Total Tasks</span></div>
                    </div>
                    <div className="stat-card stat-pending">
                        <div className="stat-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
                            </svg>
                        </div>
                        <div className="stat-info"><span className="stat-number">{stats.pending}</span><span className="stat-label">Pending</span></div>
                    </div>
                    <div className="stat-card stat-progress">
                        <div className="stat-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" /><path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
                            </svg>
                        </div>
                        <div className="stat-info"><span className="stat-number">{stats.inProgress}</span><span className="stat-label">In Progress</span></div>
                    </div>
                    <div className="stat-card stat-completed">
                        <div className="stat-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M22 11.08V12a10 10 0 11-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                        </div>
                        <div className="stat-info"><span className="stat-number">{stats.completed}</span><span className="stat-label">Completed</span></div>
                    </div>
                </div>

                {/* Filters */}
                <div className="filters-bar">
                    <div className="filter-group">
                        <span className="filter-label">Status:</span>
                        {['All', 'Pending', 'In Progress', 'Completed'].map((s) => (
                            <button key={s} className={`filter-btn ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>
                                {s}
                            </button>
                        ))}
                    </div>
                    <div className="filter-group">
                        <span className="filter-label">Priority:</span>
                        {['All', 'High', 'Medium', 'Low'].map((p) => (
                            <button key={p} className={`filter-btn priority-${p.toLowerCase()} ${priorityFilter === p ? 'active' : ''}`} onClick={() => setPriorityFilter(p)}>
                                {p}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="alert alert-error" role="alert" style={{ marginBottom: '1rem' }}>
                        {error}
                        <button onClick={() => setError('')} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'inherit' }}>✕</button>
                    </div>
                )}

                {/* Task List */}
                {loading ? (
                    <div className="loading-state">
                        <div className="spinner"></div>
                        <p>Loading your tasks...</p>
                    </div>
                ) : filteredTasks.length === 0 ? (
                    <div className="empty-state">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <h3>{tasks.length === 0 ? 'No tasks yet!' : 'No tasks match your filters'}</h3>
                        <p>{tasks.length === 0 ? 'Click "Add Task" to create your first task.' : 'Try changing your filter criteria.'}</p>
                        {tasks.length === 0 && (
                            <Link to="/add-task" className="btn-add" style={{ marginTop: '1rem' }}>+ Add Your First Task</Link>
                        )}
                    </div>
                ) : (
                    <div className="tasks-grid">
                        {filteredTasks.map((task) => (
                            <TaskCard
                                key={task._id}
                                task={task}
                                onDelete={() => setDeleteConfirm(task._id)}
                                onStatusUpdate={handleStatusUpdate}
                            />
                        ))}
                    </div>
                )}
            </main>

            {/* Delete Confirm Modal */}
            {deleteConfirm && (
                <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-icon">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                            </svg>
                        </div>
                        <h3>Delete Task?</h3>
                        <p>This action cannot be undone. The task will be permanently deleted.</p>
                        <div className="modal-actions">
                            <button className="btn-cancel" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                            <button id="confirm-delete-btn" className="btn-danger" onClick={() => handleDelete(deleteConfirm)}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
