import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { PlusCircle, Calendar, CheckCircle2, Clock } from 'lucide-react';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const [projRes, taskRes, usersRes] = await Promise.all([
          fetch('/api/projects', { headers }),
          fetch('/api/tasks', { headers }),
          fetch('/api/auth/users', { headers })
        ]);

        if (projRes.ok && taskRes.ok && usersRes.ok) {
          setProjects(await projRes.json());
          setTasks(await taskRes.json());
          setUsers(await usersRes.json());
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusIcon = (status) => {
    switch(status) {
      case 'DONE': return <CheckCircle2 size={16} className="text-success" />;
      case 'IN_PROGRESS': return <Clock size={16} className="text-primary" />;
      default: return <Calendar size={16} className="text-warning" />;
    }
  };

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
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const [showModal, setShowModal] = useState(false);
  const [newProject, setNewProject] = useState({ name: '', description: '', memberIds: [] });

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify(newProject)
      });
      if (res.ok) {
        const created = await res.json();
        setProjects([...projects, created]);
        setShowModal(false);
        setNewProject({ name: '', description: '', memberIds: [] });
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={{ padding: '3rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back, track your projects and tasks.</p>
        </div>
        
        {user.role === 'ADMIN' && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <PlusCircle size={20} />
            New Project
          </button>
        )}
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="glass-panel" style={{ width: '100%', maxWidth: '400px' }}>
            <h2 style={{ marginBottom: '1.5rem' }}>Create New Project</h2>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label className="form-label">Project Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  required 
                  value={newProject.name}
                  onChange={e => setNewProject({...newProject, name: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea 
                  className="form-input" 
                  rows={3}
                  value={newProject.description}
                  onChange={e => setNewProject({...newProject, description: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Assign Members</label>
                <select 
                  className="form-input" 
                  multiple
                  style={{ height: '100px' }}
                  value={newProject.memberIds}
                  onChange={e => {
                    const options = [...e.target.selectedOptions];
                    const values = options.map(option => option.value);
                    setNewProject({...newProject, memberIds: values});
                  }}
                >
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                  ))}
                </select>
                <small style={{ color: 'var(--text-muted)' }}>Hold Ctrl/Cmd to select multiple members</small>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-outline" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
        {/* Projects Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Your Projects</h2>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>{projects.length} Total</span>
          </div>
          
          <div className="card-grid" style={{ gridTemplateColumns: '1fr' }}>
            {projects.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>No projects found.</p>
              </div>
            ) : (
              projects.map(project => (
                <div key={project.id} className="project-card" onClick={() => navigate(`/projects/${project.id}`)}>
                  <div className="card-header">
                    <h3 className="card-title">{project.name}</h3>
                  </div>
                  <p className="card-desc">{project.description || 'No description provided.'}</p>
                  <div className="card-footer">
                    <span>{project.members?.length || 0} Members</span>
                    <span>{project.tasks?.length || 0} Tasks</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Tasks Section */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Recent Tasks</h2>
            <span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>{tasks.length} Total</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {tasks.length === 0 ? (
              <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem 1rem' }}>
                <p style={{ color: 'var(--text-muted)' }}>No tasks assigned.</p>
              </div>
            ) : (
              tasks.map(task => (
                <div key={task.id} className="glass-panel" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    {getStatusIcon(task.status)}
                    <div>
                      <h4 style={{ fontWeight: 500, marginBottom: '0.25rem' }}>{task.title}</h4>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', display: 'flex', gap: '1rem' }}>
                        <span>Project: {task.project?.name || 'N/A'}</span>
                        {task.dueDate && <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>}
                      </div>
                    </div>
                  </div>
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
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
