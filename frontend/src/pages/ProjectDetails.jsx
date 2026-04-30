import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { ArrowLeft, User, Calendar } from 'lucide-react';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [users, setUsers] = useState([]);

  useEffect(() => {
    const fetchProjectAndUsers = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [projRes, usersRes] = await Promise.all([
          fetch(`/api/projects/${id}`, { headers }),
          fetch('/api/auth/users', { headers })
        ]);
        
        if (projRes.ok) {
          setProject(await projRes.json());
          if (usersRes.ok) {
            setUsers(await usersRes.json());
          }
        } else {
          setError('Project not found or access denied.');
        }
      } catch (err) {
        setError('Failed to load project details.');
      } finally {
        setLoading(false);
      }
    };
    fetchProjectAndUsers();
  }, [id]);

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/tasks/${taskId}/status`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        setProject(prev => ({
          ...prev,
          tasks: prev.tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t)
        }));
      }
    } catch (err) {
      console.error('Failed to update task status', err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setProject(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== taskId) }));
      }
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/projects/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        navigate('/');
      }
    } catch (err) {
      console.error('Failed to delete project', err);
    }
  };

  const [showModal, setShowModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', dueDate: '' });

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      
      const taskPayload = { ...newTask, projectId: id };
      if (!taskPayload.assigneeId) {
        delete taskPayload.assigneeId;
      }

      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(taskPayload)
      });
      if (res.ok) {
        const created = await res.json();
        setProject(prev => ({ ...prev, tasks: [...prev.tasks, created] }));
        setShowModal(false);
        setNewTask({ title: '', description: '', dueDate: '' });
      } else {
        const data = await res.json();
        console.error('Failed to create task:', data.error);
        alert('Failed to create task: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Network error occurred.');
    }
  };

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading...</div>;
  if (error) return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--danger)' }}>{error}</div>;
  if (!project) return null;

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem' }}>
      <button 
        onClick={() => navigate('/')} 
        className="btn btn-outline" 
        style={{ marginBottom: '2rem', border: 'none', padding: '0.5rem' }}
      >
        <ArrowLeft size={20} /> Back to Dashboard
      </button>

      <div className="glass-panel" style={{ marginBottom: '3rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <h1 style={{ fontSize: '2.5rem', margin: 0 }}>{project.name}</h1>
              {user.role === 'ADMIN' && (
                <button onClick={handleDeleteProject} className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Delete Project</button>
              )}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginBottom: '1.5rem', maxWidth: '600px' }}>
              {project.description}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>Project Owner</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'flex-end' }}>
              <User size={16} />
              <span style={{ fontWeight: 500 }}>{project.owner.name}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '2rem', marginTop: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--border)' }}>
          <div>
            <h4 style={{ color: 'var(--text-muted)', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Team Members</h4>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {project.members.map(m => (
                <span key={m.user.id} className="badge badge-member">{m.user.name}</span>
              ))}
              {project.members.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No members added</span>}
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem' }}>Project Tasks</h2>
        {user.role === 'ADMIN' && (
          <button className="btn btn-primary" style={{ padding: '0.5rem 1rem' }} onClick={() => setShowModal(true)}>
            New Task
          </button>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Create New Task</h2>
            <form onSubmit={handleCreateTask}>
              <div className="form-group">
                <label className="form-label">Task Title</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  value={newTask.title}
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  className="form-input" 
                  rows={2}
                  value={newTask.description}
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date (Optional)</label>
                <input 
                  type="date" 
                  className="form-input" 
                  min={new Date().toISOString().split('T')[0]}
                  value={newTask.dueDate}
                  onChange={e => setNewTask({...newTask, dueDate: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Assign To</label>
                <select 
                  className="form-input" 
                  value={newTask.assigneeId || ''}
                  onChange={e => setNewTask({...newTask, assigneeId: e.target.value})}
                >
                  <option value="">Unassigned</option>
                  {project.members.map(m => (
                    <option key={m.user.id} value={m.user.id}>{m.user.name} ({m.user.role})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {project.tasks.length === 0 ? (
          <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>No tasks for this project yet.</p>
          </div>
        ) : (
          project.tasks.map(task => (
            <div key={task.id} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{task.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{task.description}</p>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  {user.role === 'ADMIN' || task.assignee?.id === user.id ? (
                    <select 
                      className={`badge badge-${task.status.toLowerCase()}`}
                      style={{ background: 'transparent', padding: '0.5rem', cursor: 'pointer', outline: 'none' }}
                      value={task.status}
                      onChange={(e) => handleStatusChange(task.id, e.target.value)}
                    >
                      <option value="TODO" style={{ color: '#000' }}>TODO</option>
                      <option value="IN_PROGRESS" style={{ color: '#000' }}>IN PROGRESS</option>
                      <option value="DONE" style={{ color: '#000' }}>DONE</option>
                    </select>
                  ) : (
                    <span className={`badge badge-${task.status.toLowerCase()}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                  )}
                  {user.role === 'ADMIN' && (
                    <button onClick={() => handleDeleteTask(task.id)} className="btn btn-outline" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                      Delete
                    </button>
                  )}
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {task.assignee && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <User size={14} /> Assigned to: {task.assignee.name}
                  </div>
                )}
                {task.dueDate && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Calendar size={14} /> Due: {new Date(task.dueDate).toLocaleDateString()}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ProjectDetails;
