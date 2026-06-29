import React, { useState, useEffect } from 'react';
import { FolderKanban, Plus, Save, Trash2 } from 'lucide-react';
import { useStore } from '../store';

export default function ProjectNotes() {
  const { projects, addProject, updateProject, deleteProject } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newProject, setNewProject] = useState({ title: '', color: '#6366f1' });
  const [editingId, setEditingId] = useState(null);

  const handleAddProject = (e) => {
    e.preventDefault();
    if (!newProject.title.trim()) return;
    
    addProject(newProject);
    setNewProject({ title: '', color: '#6366f1' });
    setShowAdd(false);
  };

  const handleUpdateNotes = (id, notes) => {
    updateProject(id, { notes });
  };

  const handleDelete = (id) => {
    if (confirm("Bu projeyi ve notlarını silmek istediğinize emin misiniz?")) {
      deleteProject(id);
    }
  };

  const colors = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#3b82f6', '#6366f1', '#8b5cf6', '#ec4899'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <h2 style={{ fontSize: '2rem' }}>Projeler & Notlar</h2>
        <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={18} /> Yeni Proje / Kategori
        </button>
      </div>

      {showAdd && (
        <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
          <form onSubmit={handleAddProject}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Proje/Kategori Adı</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Örn: Yüzme Programı, Blog Projesi..." 
                value={newProject.title}
                onChange={e => setNewProject({...newProject, title: e.target.value})}
                autoFocus
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Renk</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                {colors.map(c => (
                  <div 
                    key={c}
                    onClick={() => setNewProject({...newProject, color: c})}
                    style={{
                      width: '32px', height: '32px', borderRadius: '50%', backgroundColor: c, cursor: 'pointer',
                      border: newProject.color === c ? '2px solid white' : '2px solid transparent',
                      boxShadow: newProject.color === c ? '0 0 0 2px var(--bg-primary)' : 'none'
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>İptal</button>
              <button type="submit" className="btn btn-primary" disabled={!newProject.title.trim()}>Oluştur</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid-2">
        {projects.map(project => (
          <div key={project.id} className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '16px', height: '16px', borderRadius: '4px', backgroundColor: project.color }} />
                <h3 style={{ fontSize: '1.2rem', margin: 0 }}>{project.title}</h3>
              </div>
              <button className="btn btn-ghost" style={{ padding: '4px', color: 'var(--danger)' }} onClick={() => handleDelete(project.id)}>
                <Trash2 size={16} />
              </button>
            </div>
            
            <div style={{ flex: 1 }}>
              <textarea 
                className="input-field" 
                style={{ height: '150px', background: 'var(--bg-secondary)', border: 'none' }}
                placeholder={`${project.title} için notlarınızı buraya yazın...`}
                defaultValue={project.notes}
                onBlur={(e) => handleUpdateNotes(project.id, e.target.value)}
              />
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px', textAlign: 'right' }}>
              Otomatik kaydedilir.
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
