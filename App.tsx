
import React, { useState, useEffect, useCallback } from 'react';
import { Task } from './types';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const getTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/getTasks');
      if (!response.ok) {
        throw new Error('Failed to fetch tasks');
      }
      const data = await response.json();
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
      setTasks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddTask = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    setIsSubmitting(true);
    setError(null);
    try {
      const response = await fetch('/api/addTask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: newTaskText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add task');
      }

      setNewTaskText('');
      await getTasks(); // Refresh the list
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center pt-10 sm:pt-20 px-4">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            My To-Do List
          </h1>
          <p className="text-gray-400 mt-2">Built with React & Vercel Functions</p>
        </header>

        <main className="bg-gray-800/50 backdrop-blur-sm rounded-xl shadow-2xl p-6 sm:p-8">
          <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-4 mb-6">
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="Add a new task..."
              className="flex-grow bg-gray-700 text-white placeholder-gray-400 rounded-lg px-4 py-3 border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition duration-300"
              disabled={isSubmitting}
            />
            <button
              type="submit"
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-900/50 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition duration-300 shadow-lg flex items-center justify-center"
              disabled={isSubmitting || !newTaskText.trim()}
            >
              {isSubmitting ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Add Task'
              )}
            </button>
          </form>

          {error && (
            <div className="bg-red-500/20 text-red-300 p-3 rounded-lg mb-4 text-center">
              Error: {error}
            </div>
          )}

          <div className="space-y-4">
            {loading ? (
              <p className="text-center text-gray-400">Loading tasks...</p>
            ) : tasks.length > 0 ? (
              <ul className="divide-y divide-gray-700">
                {tasks.map((task) => (
                  <li key={task.id} className="py-4 px-2 flex items-center justify-between animate-fade-in">
                    <span className="text-gray-200">{task.text}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(task.created_at).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-center text-gray-500 py-8">No tasks yet. Add one above!</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
