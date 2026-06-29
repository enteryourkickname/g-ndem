import React, { useState, useEffect } from 'react';
import { format, isToday, parseISO } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Plus, Trash2, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { useStore } from '../store';

export default function Dashboard() {
  const { tasks, addTask, updateTask, deleteTask } = useStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', startTime: '', endTime: '' });

  // Auto update via context

  const getSortedTodayTasks = () => {
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const todaysTasks = tasks.filter(t => t.date === todayStr);
    
    todaysTasks.sort((a, b) => {
      if (!a.startTime && !b.startTime) return 0;
      if (!a.startTime) return 1;
      if (!b.startTime) return -1;
      return a.startTime.localeCompare(b.startTime);
    });
    return todaysTasks;
  };

  const sortedTasks = getSortedTodayTasks();

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    addTask({
      title: newTask.title,
      startTime: newTask.startTime,
      endTime: newTask.endTime,
      date: format(new Date(), 'yyyy-MM-dd')
    });

    setNewTask({ title: '', startTime: '', endTime: '' });
    setShowAddForm(false);
  };

  const handleToggleComplete = (id, currentStatus) => {
    updateTask(id, { completed: !currentStatus });
  };

  const handleDelete = (id) => {
    deleteTask(id);
  };

  const completedTasks = sortedTasks.filter(t => t.completed);
  const pendingTasks = sortedTasks.filter(t => !t.completed);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Günlük Plan</h2>
          <p style={{ color: 'var(--text-muted)' }}>
            {format(new Date(), "d MMMM yyyy, EEEE", { locale: tr })}
          </p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={() => setShowAddForm(!showAddForm)}
        >
          <Plus size={18} /> Yeni Görev Ekle
        </button>
      </header>

      {/* Add Task Form */}
      {showAddForm && (
        <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
          <form onSubmit={handleAddTask}>
            <div style={{ marginBottom: '16px' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Görev veya plan detayı (Örn: Spor, Proje toplantısı...)" 
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                autoFocus
              />
            </div>
            
            <div className="grid-2">
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Başlangıç Saati</label>
                <input 
                  type="time" 
                  className="input-field" 
                  value={newTask.startTime}
                  onChange={(e) => setNewTask({...newTask, startTime: e.target.value})}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Bitiş Saati (Opsiyonel)</label>
                <input 
                  type="time" 
                  className="input-field" 
                  value={newTask.endTime}
                  onChange={(e) => setNewTask({...newTask, endTime: e.target.value})}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '24px' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAddForm(false)}>İptal</button>
              <button type="submit" className="btn btn-primary" disabled={!newTask.title.trim()}>Kaydet</button>
            </div>
          </form>
        </div>
      )}

      {/* Task List */}
      <div className="glass-card" style={{ padding: '0' }}>
        {sortedTasks.length === 0 ? (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <CalendarIcon size={48} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
            <p>Bugün için henüz bir görev veya plan eklenmemiş.</p>
          </div>
        ) : (
          <div>
            {pendingTasks.map(task => (
              <div key={task.id} className="task-item">
                <input 
                  type="checkbox" 
                  className="task-checkbox"
                  checked={task.completed}
                  onChange={() => handleToggleComplete(task.id, task.completed)}
                />
                <div className="task-content">
                  <h3 className="task-title">{task.title}</h3>
                  <div className="task-meta">
                    {task.startTime && (
                      <span className="badge">
                        <Clock size={12} style={{ display: 'inline', marginRight: '4px' }} />
                        {task.startTime} {task.endTime && `- ${task.endTime}`}
                      </span>
                    )}
                    {task.isRollover && (
                      <span className="badge badge-rollover">
                        Gecikmiş (Ertelenen)
                      </span>
                    )}
                  </div>
                </div>
                <button 
                  className="btn btn-ghost" 
                  style={{ padding: '6px', color: 'var(--danger)', opacity: 0.7 }}
                  onClick={() => handleDelete(task.id)}
                  title="Görevi Sil"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {completedTasks.length > 0 && (
              <div style={{ padding: '24px', borderTop: '1px solid var(--glass-border)' }}>
                <h4 style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
                  Tamamlananlar ({completedTasks.length})
                </h4>
                {completedTasks.map(task => (
                  <div key={task.id} className="task-item" style={{ opacity: 0.6 }}>
                    <input 
                      type="checkbox" 
                      className="task-checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleComplete(task.id, task.completed)}
                    />
                    <div className="task-content">
                      <h3 className="task-title">{task.title}</h3>
                    </div>
                    <button 
                      className="btn btn-ghost" 
                      style={{ padding: '6px' }}
                      onClick={() => handleDelete(task.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
