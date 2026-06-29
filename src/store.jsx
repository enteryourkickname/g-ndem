import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { v4 as uuidv4 } from 'uuid';
import { format, isBefore, startOfDay, parseISO } from 'date-fns';

const SocketContext = createContext();

export const useStore = () => useContext(SocketContext);

export const StoreProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [routines, setRoutines] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to the same origin where the page is hosted
    const newSocket = io();
    setSocket(newSocket);

    newSocket.on('connect', () => setIsConnected(true));
    newSocket.on('disconnect', () => setIsConnected(false));

    newSocket.on('init_tasks', (data) => setTasks(data));
    newSocket.on('init_projects', (data) => setProjects(data));
    newSocket.on('init_routines', (data) => setRoutines(data));

    newSocket.on('task_added', (task) => setTasks(prev => [...prev, task]));
    newSocket.on('task_updated', ({ id, updates }) => {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    });
    newSocket.on('task_deleted', (id) => {
      setTasks(prev => prev.filter(t => t.id !== id));
    });

    newSocket.on('project_added', (project) => setProjects(prev => [...prev, project]));
    newSocket.on('project_updated', ({ id, updates }) => {
      setProjects(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    });
    newSocket.on('project_deleted', (id) => {
      setProjects(prev => prev.filter(p => p.id !== id));
    });

    newSocket.on('routine_added', (routine) => setRoutines(prev => [...prev, routine]));
    newSocket.on('routine_deleted', (id) => {
      setRoutines(prev => prev.filter(r => r.id !== id));
    });

    return () => newSocket.close();
  }, []);

  // Check rollover whenever tasks update
  useEffect(() => {
    if (!socket || tasks.length === 0) return;
    
    let hasChanges = false;
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const todayStart = startOfDay(new Date());

    tasks.forEach(task => {
      if (!task.completed && task.date) {
        const taskDate = startOfDay(parseISO(task.date));
        if (isBefore(taskDate, todayStart)) {
          // This task needs rollover
          socket.emit('update_task', { id: task.id, updates: { date: todayStr, isRollover: true } });
          hasChanges = true;
        }
      }
    });
  }, [tasks, socket]);


  // Actions
  const addTask = (task) => {
    const newTask = {
      id: uuidv4(),
      title: task.title,
      date: task.date || format(new Date(), 'yyyy-MM-dd'),
      startTime: task.startTime || '',
      endTime: task.endTime || '',
      completed: false,
      projectId: task.projectId || null,
      isRollover: false,
      originalDate: task.date || format(new Date(), 'yyyy-MM-dd'),
    };
    if (socket) socket.emit('add_task', newTask);
  };

  const updateTask = (id, updates) => {
    if (socket) socket.emit('update_task', { id, updates });
  };

  const deleteTask = (id) => {
    if (socket) socket.emit('delete_task', id);
  };

  const addProject = (project) => {
    const newProject = {
      id: uuidv4(),
      title: project.title,
      color: project.color || '#6366f1',
      notes: project.notes || '',
    };
    if (socket) socket.emit('add_project', newProject);
  };

  const updateProject = (id, updates) => {
    if (socket) socket.emit('update_project', { id, updates });
  };

  const deleteProject = (id) => {
    if (socket) socket.emit('delete_project', id);
  };

  const addRoutine = (routine) => {
    const newRoutine = {
      id: uuidv4(),
      title: routine.title,
      dayOfWeek: routine.dayOfWeek,
      startHour: routine.startHour,
      endHour: routine.endHour,
    };
    if (socket) socket.emit('add_routine', newRoutine);
  };

  const deleteRoutine = (id) => {
    if (socket) socket.emit('delete_routine', id);
  };

  return (
    <SocketContext.Provider value={{
      tasks, projects, routines, isConnected,
      addTask, updateTask, deleteTask,
      addProject, updateProject, deleteProject,
      addRoutine, deleteRoutine
    }}>
      {children}
    </SocketContext.Provider>
  );
};
