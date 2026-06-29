import React, { useState, useEffect } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { useStore } from '../store';

const DAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
const HOURS = Array.from({ length: 15 }, (_, i) => i + 8); // 08:00 to 22:00

export default function WeeklyRoutine() {
  const { routines, addRoutine, deleteRoutine } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [newRoutine, setNewRoutine] = useState({ title: '', dayOfWeek: 0, startHour: 9, endHour: 10 });

  const handleAdd = (e) => {
    e.preventDefault();
    if (!newRoutine.title.trim()) return;

    addRoutine(newRoutine);
    setNewRoutine({ title: '', dayOfWeek: 0, startHour: 9, endHour: 10 });
    setShowAdd(false);
  };

  const getRoutineForSlot = (dayIdx, hour) => {
    return routines.find(r => r.dayOfWeek === dayIdx && hour >= r.startHour && hour < r.endHour);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>Haftalık Rutinler</h2>
          <p style={{ color: 'var(--text-muted)' }}>Sabit programınızı ve alışkanlıklarınızı (time-blocking) ayarlayın.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={18} /> Yeni Rutin
        </button>
      </div>

      {showAdd && (
        <div className="glass-card" style={{ padding: '24px', marginBottom: '32px' }}>
          <form onSubmit={handleAdd} className="grid-2">
            <div>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Rutin / Etkinlik Adı</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Örn: Spor Salonu, İngilizce Çalışması..." 
                value={newRoutine.title}
                onChange={e => setNewRoutine({...newRoutine, title: e.target.value})}
              />
            </div>
            
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Gün</label>
                <select 
                  className="input-field"
                  value={newRoutine.dayOfWeek}
                  onChange={e => setNewRoutine({...newRoutine, dayOfWeek: parseInt(e.target.value)})}
                  style={{ background: 'var(--bg-secondary)' }}
                >
                  {DAYS.map((d, i) => <option key={i} value={i}>{d}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)' }}>Saat Aralığı</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <select 
                    className="input-field" 
                    value={newRoutine.startHour}
                    onChange={e => setNewRoutine({...newRoutine, startHour: parseInt(e.target.value)})}
                    style={{ padding: '12px 8px' }}
                  >
                    {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
                  </select>
                  <span>-</span>
                  <select 
                    className="input-field" 
                    value={newRoutine.endHour}
                    onChange={e => setNewRoutine({...newRoutine, endHour: parseInt(e.target.value)})}
                    style={{ padding: '12px 8px' }}
                  >
                    {HOURS.map(h => <option key={h} value={h}>{h}:00</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>İptal</button>
              <button type="submit" className="btn btn-primary" disabled={!newRoutine.title.trim()}>Oluştur</button>
            </div>
          </form>
        </div>
      )}

      {/* Time Block Grid */}
      <div className="glass-card" style={{ padding: '24px', overflowX: 'auto' }}>
        <div style={{ minWidth: '800px' }}>
          <div className="time-block-grid">
            {/* Headers */}
            <div className="time-header" style={{ borderRight: '1px solid var(--glass-border)' }}>Saat</div>
            {DAYS.map(day => (
              <div key={day} className="time-header">{day}</div>
            ))}

            {/* Time Slots */}
            {HOURS.slice(0, -1).map(hour => (
              <React.Fragment key={hour}>
                <div className="time-label">
                  {hour.toString().padStart(2, '0')}:00
                </div>
                {DAYS.map((_, dayIdx) => {
                  const routine = getRoutineForSlot(dayIdx, hour);
                  const isStart = routine && routine.startHour === hour;
                  
                  return (
                    <div key={`${dayIdx}-${hour}`} className="time-slot" style={{ borderTop: isStart ? 'none' : '' }}>
                      {routine && isStart && (
                        <div className="routine-item" style={{ position: 'relative' }}>
                          <div style={{ fontWeight: 500, marginBottom: '4px' }}>{routine.title}</div>
                          <div style={{ fontSize: '10px', opacity: 0.8 }}>{routine.startHour}:00 - {routine.endHour}:00</div>
                          <button 
                            className="btn btn-ghost" 
                            style={{ position: 'absolute', top: '2px', right: '2px', padding: '2px', color: '#f87171' }}
                            onClick={(e) => { e.stopPropagation(); deleteRoutine(routine.id); }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
