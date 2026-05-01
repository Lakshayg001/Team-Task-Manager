import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../api';
import { LayoutDashboard, CheckCircle, Clock, Users, Plus, LogOut, Check, Calendar } from 'lucide-react';

export default function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', ProjectId: '', assigneeId: '', dueDate: '' });
  const [newProject, setNewProject] = useState({ name: '', description: '' });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchData();
  }, [user]);

  const fetchData = async () => {
    try {
      const [projectsRes, tasksRes, usersRes] = await Promise.all([
        api.get('/projects'),
        api.get('/tasks'),
        api.get('/users')
      ]);
      setProjects(projectsRes.data);
      setTasks(tasksRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error('Failed to fetch data', err);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      await api.post('/projects', newProject);
      setIsProjectModalOpen(false);
      setNewProject({ name: '', description: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tasks', newTask);
      setIsTaskModalOpen(false);
      setNewTask({ title: '', description: '', ProjectId: '', assigneeId: '', dueDate: '' });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const updateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusClass = (status) => {
    if (status === 'Pending') return 'status-pending';
    if (status === 'In Progress') return 'status-progress';
    return 'status-completed';
  };

  const pendingTasks = tasks.filter(t => t.status === 'Pending').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;

  return (
    <div className="app-container">
      <nav className="navbar">
        <div className="nav-brand">
          <LayoutDashboard className="nav-brand-icon" />
          <span>TaskFlow</span>
        </div>
        <div className="nav-user">
          <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Welcome, <strong>{user?.name}</strong> ({user?.role})
          </span>
          <button onClick={() => { logout(); navigate('/login'); }} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </nav>

      <main className="dashboard">
        <div className="dashboard-header">
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>Dashboard</h1>
            <p style={{ color: 'var(--text-muted)' }}>Here's an overview of your projects and tasks.</p>
          </div>
          {user?.role === 'Admin' && (
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => setIsProjectModalOpen(true)} className="btn-secondary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={16} /> New Project
              </button>
              <button onClick={() => setIsTaskModalOpen(true)} className="btn-primary" style={{ padding: '0.5rem 1rem', width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={16} /> New Task
              </button>
            </div>
          )}
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon orange"><Clock /></div>
            <div className="stat-info">
              <h3>Pending Tasks</h3>
              <p>{pendingTasks}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue"><LayoutDashboard /></div>
            <div className="stat-info">
              <h3>In Progress</h3>
              <p>{inProgressTasks}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><CheckCircle /></div>
            <div className="stat-info">
              <h3>Completed</h3>
              <p>{completedTasks}</p>
            </div>
          </div>
        </div>

        <div className="content-grid">
          <div className="section-card">
            <div className="section-header">
              <h2>Projects</h2>
            </div>
            <div className="list-container">
              {projects.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No projects available.</p>
              ) : (
                projects.map(project => (
                  <div key={project.id} className="project-item">
                    <div className="project-name">{project.name}</div>
                    <div className="project-desc">{project.description}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="section-card">
            <div className="section-header">
              <h2>Recent Tasks</h2>
            </div>
            <div className="list-container">
              {tasks.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No tasks assigned.</p>
              ) : (
                tasks.map(task => (
                  <div key={task.id} className="task-item">
                    <div className="task-info">
                      <h4>{task.title}</h4>
                      <div className="task-meta">
                        <span><LayoutDashboard size={14} /> {task.Project?.name || 'No Project'}</span>
                        <span><Users size={14} /> {task.assignee?.name || 'Unassigned'}</span>
                        {task.dueDate && <span><Calendar size={14} /> {new Date(task.dueDate).toLocaleDateString()}</span>}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span className={`task-status ${getStatusClass(task.status)}`}>
                        {task.status}
                      </span>
                      {task.status !== 'Completed' && (
                        <button 
                          onClick={() => updateTaskStatus(task.id, task.status === 'Pending' ? 'In Progress' : 'Completed')}
                          className="btn-secondary" 
                          style={{ padding: '0.25rem 0.5rem' }}
                          title="Advance Status"
                        >
                          <Check size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>

      {isProjectModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Create New Project</h2>
              <button className="close-btn" onClick={() => setIsProjectModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="input-group">
                <label className="input-label">Project Name</label>
                <input type="text" required className="input-field" value={newProject.name} onChange={e => setNewProject({...newProject, name: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Description</label>
                <textarea className="input-field" rows="3" value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})}></textarea>
              </div>
              <button type="submit" className="btn-primary">Create Project</button>
            </form>
          </div>
        </div>
      )}

      {isTaskModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Create New Task</h2>
              <button className="close-btn" onClick={() => setIsTaskModalOpen(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateTask}>
              <div className="input-group">
                <label className="input-label">Task Title</label>
                <input type="text" required className="input-field" value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} />
              </div>
              <div className="input-group">
                <label className="input-label">Project</label>
                <select required className="select-field" value={newTask.ProjectId} onChange={e => setNewTask({...newTask, ProjectId: e.target.value})}>
                  <option value="">Select Project</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Assignee</label>
                <select required className="select-field" value={newTask.assigneeId} onChange={e => setNewTask({...newTask, assigneeId: e.target.value})}>
                  <option value="">Select Member</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Due Date (Optional)</label>
                <input type="date" className="input-field" value={newTask.dueDate} onChange={e => setNewTask({...newTask, dueDate: e.target.value})} />
              </div>
              <button type="submit" className="btn-primary">Create Task</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
