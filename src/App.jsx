import { useState } from 'react';
import { createTask, completeTask, deleteTask } from './taskLogic.js';
import { loadTasks, saveTasks, setSimulateFailure } from './storage.js';
import { logInfo, logError } from './logger.js';
import './App.css';

function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const [createdCount, setCreatedCount] = useState(0);
  const [errorCount, setErrorCount] = useState(0);
  const [incidentActive, setIncidentActive] = useState(false);

  function updateTasks(newTasks) {
    try {
      saveTasks(newTasks);
      setTasks(newTasks);
      return true;
    } catch (error) {
      logError(`Failed to save task: ${error.message}`);
      setErrorCount(errorCount + 1);
      return false;
    }
  }

  function handleSubmit(event) {
    event.preventDefault();

    const newTask = createTask(title, description);
    if (newTask === null) {
      return;
    }

    const saved = updateTasks([...tasks, newTask]);
    if (!saved) {
      return;
    }

    logInfo(`Task created: "${newTask.title}"`);

    setCreatedCount(createdCount + 1);
    setTitle('');
    setDescription('');
  }

  function handleComplete(id) {
    const task = tasks.find((task) => task.id === id);
    const saved = updateTasks(completeTask(tasks, id));
    if (saved) {
      logInfo(`Task completed: "${task.title}"`);
    }
  }

  function handleDelete(id) {
    const task = tasks.find((task) => task.id === id);
    const saved = updateTasks(deleteTask(tasks, id));
    if (saved) {
      logInfo(`Task deleted: "${task.title}"`);
    }
  }

  function toggleIncident() {
    const newValue = !incidentActive;
    setSimulateFailure(newValue);
    setIncidentActive(newValue);
    logInfo(
      newValue ? 'Incident simulation started' : 'Incident simulation stopped',
    );
  }

  return (
    <main>
      <h1>Bucket list</h1>

      <div className="layout">
        <div>
          <form className="task-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Titel"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <input
              type="text"
              placeholder="Beskrivning"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <button type="submit">Lägg till</button>
          </form>

          <ul>
            {tasks.map((task) => (
              <li
                key={task.id}
                className={task.status === 'Slutförd' ? 'task done' : 'task'}
              >
                <div>
                  <strong>{task.title}</strong>
                  <span className="status">{task.status}</span>
                  <p>{task.description}</p>
                </div>
                <div className="task-actions">
                  {task.status === 'Pågående' && (
                    <button
                      className="complete"
                      onClick={() => handleComplete(task.id)}
                    >
                      Slutförd
                    </button>
                  )}
                  <button
                    className="delete"
                    onClick={() => handleDelete(task.id)}
                  >
                    Ta bort
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <aside className="monitor">
          <h2>Monitorering</h2>
          <div className="stat">
            <span>Skapade uppgifter</span>
            <span className="stat-number">{createdCount}</span>
          </div>
          <div className="stat">
            <span>Antal fel</span>
            <span className="stat-number">{errorCount}</span>
          </div>
          <button onClick={toggleIncident}>
            {incidentActive ? 'Stoppa incident' : 'Simulera incident'}
          </button>
          {incidentActive && (
            <p className="warning">Incident aktiv: sparning fungerar inte</p>
          )}
        </aside>
      </div>
    </main>
  );
}

export default App;
