import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance';
import '../styles/TaskForm.css';

const AddTask = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        dueDate: '',
        priority: 'Medium',
        status: 'Pending',
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!formData.title.trim() || !formData.dueDate) {
            return setError('Title and Due Date are required.');
        }

        setLoading(true);
        try {
            await api.post('/tasks', formData);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create task. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Get today's date in YYYY-MM-DD format for min attribute
    const today = new Date().toISOString().split('T')[0];

    return (
        <div className="taskform-wrapper">
            <div className="taskform-background">
                <div className="blob blob-1"></div>
                <div className="blob blob-2"></div>
            </div>

            <div className="taskform-card">
                <div className="taskform-header">
                    <button className="back-btn" onClick={() => navigate('/dashboard')} aria-label="Go back">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
                        </svg>
                    </button>
                    <div className="taskform-title-group">
                        <div className="taskform-logo">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                        </div>
                        <div>
                            <h1>Add New Task</h1>
                            <p>Fill in the details to create a task</p>
                        </div>
                    </div>
                </div>

                <form className="task-form" onSubmit={handleSubmit} noValidate>
                    {error && (
                        <div className="alert alert-error" role="alert">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                            </svg>
                            {error}
                        </div>
                    )}

                    <div className="form-group">
                        <label htmlFor="task-title">
                            Task Title <span className="required">*</span>
                        </label>
                        <div className="input-wrapper">
                            <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
                            </svg>
                            <input
                                id="task-title"
                                type="text"
                                name="title"
                                placeholder="e.g. Complete project report"
                                value={formData.title}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="task-desc">Description</label>
                        <textarea
                            id="task-desc"
                            name="description"
                            placeholder="Add more details about this task..."
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            maxLength={500}
                        />
                        <span className="char-count">{formData.description.length}/500</span>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="task-due">
                                Due Date <span className="required">*</span>
                            </label>
                            <div className="input-wrapper">
                                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
                                </svg>
                                <input
                                    id="task-due"
                                    type="date"
                                    name="dueDate"
                                    value={formData.dueDate}
                                    onChange={handleChange}
                                    min={today}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="task-priority">Priority</label>
                            <div className="input-wrapper select-wrapper">
                                <svg className="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                                </svg>
                                <select id="task-priority" name="priority" value={formData.priority} onChange={handleChange}>
                                    <option value="Low">🟢 Low</option>
                                    <option value="Medium">🟡 Medium</option>
                                    <option value="High">🔴 High</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Status</label>
                        <div className="status-options">
                            {['Pending', 'In Progress', 'Completed'].map((s) => (
                                <label key={s} className={`status-option ${formData.status === s ? 'selected' : ''}`}>
                                    <input
                                        type="radio"
                                        name="status"
                                        value={s}
                                        checked={formData.status === s}
                                        onChange={handleChange}
                                    />
                                    <span className={`status-dot status-${s.replace(' ', '-').toLowerCase()}`}></span>
                                    {s}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn-secondary" onClick={() => navigate('/dashboard')}>
                            Cancel
                        </button>
                        <button id="submit-task-btn" type="submit" className="btn-primary" disabled={loading}>
                            {loading ? <span className="btn-spinner"></span> : (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '1rem', height: '1rem' }}>
                                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                                </svg>
                            )}
                            {loading ? 'Creating Task...' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddTask;
