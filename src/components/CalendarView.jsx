import React, { useState, useEffect } from 'react';
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';
import { tr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useStore } from '../store';

export default function CalendarView() {
  const { tasks, addTask } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: '' });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const handleDayClick = (day) => {
    setSelectedDate(day);
  };

  const handleAddFutureTask = (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    addTask({
      title: newTask.title,
      date: format(selectedDate, 'yyyy-MM-dd')
    });

    setNewTask({ title: '' });
    setShowAddForm(false);
  };

  const renderHeader = () => {
    return (
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.5rem', margin: 0 }}>
          {format(currentDate, 'MMMM yyyy', { locale: tr })}
        </h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-outline" style={{ padding: '8px' }} onClick={prevMonth}>
            <ChevronLeft size={20} />
          </button>
          <button className="btn btn-outline" style={{ padding: '8px' }} onClick={nextMonth}>
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
    );
  };

  const renderDays = () => {
    const days = [];
    let startDate = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday

    for (let i = 0; i < 7; i++) {
      days.push(
        <div className="calendar-day-header" key={i}>
          {format(addDays(startDate, i), 'EEEE', { locale: tr }).substring(0, 3)}
        </div>
      );
    }
    return <div className="calendar-grid" style={{ marginBottom: '8px' }}>{days}</div>;
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = '';

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, 'd');
        const cloneDay = day;
        
        // Find tasks for this day
        const dayStr = format(day, 'yyyy-MM-dd');
        const dayTasks = tasks.filter(t => t.date === dayStr);

        days.push(
          <div
            className={`calendar-cell ${
              !isSameMonth(day, monthStart)
                ? "other-month"
                : isSameDay(day, selectedDate) ? "today" : ""
            }`}
            key={day}
            onClick={() => handleDayClick(cloneDay)}
          >
            <span className="calendar-date">{formattedDate}</span>
            <div className="calendar-indicators">
              {dayTasks.slice(0, 3).map((t, idx) => (
                <div key={idx} className="indicator-dot" title={t.title} />
              ))}
              {dayTasks.length > 3 && (
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>+{dayTasks.length - 3}</span>
              )}
            </div>
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="calendar-grid" key={day}>
          {days}
        </div>
      );
      days = [];
    }
    return <div>{rows}</div>;
  };

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const tasksForSelected = tasks.filter(t => t.date === selectedDateStr);

  return (
    <div className="grid-2">
      {/* Calendar Area */}
      <div>
        <div className="glass-card" style={{ padding: '24px' }}>
          {renderHeader()}
          {renderDays()}
          {renderCells()}
        </div>
      </div>

      {/* Selected Day Details */}
      <div>
        <div className="glass-card" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '1.2rem' }}>
              {format(selectedDate, 'd MMMM yyyy', { locale: tr })}
            </h3>
            <button 
              className="btn btn-outline" 
              style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              onClick={() => setShowAddForm(!showAddForm)}
            >
              <Plus size={16} /> Görev Ekle
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddFutureTask} style={{ marginBottom: '24px', background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px' }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Görev ekle..." 
                value={newTask.title}
                onChange={(e) => setNewTask({title: e.target.value})}
                autoFocus
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px', gap: '8px' }}>
                <button type="button" className="btn btn-ghost" style={{ padding: '6px 12px' }} onClick={() => setShowAddForm(false)}>İptal</button>
                <button type="submit" className="btn btn-primary" style={{ padding: '6px 12px' }} disabled={!newTask.title.trim()}>Kaydet</button>
              </div>
            </form>
          )}

          {tasksForSelected.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Bu tarih için planlanmış görev yok.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tasksForSelected.map(task => (
                <div key={task.id} style={{ background: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: '8px', borderLeft: task.completed ? '3px solid var(--success)' : '3px solid var(--accent-primary)' }}>
                  <div style={{ textDecoration: task.completed ? 'line-through' : 'none', color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                    {task.title}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
