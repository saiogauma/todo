import { useState, useEffect } from 'react';
import { todoService, type Todo } from './services/api';
import './App.css';

import { Header } from './components/Header';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';

/**
 * TODOアプリケーションのメインコンポーネント
 * フラットデザイン + LucideアイコンによるモダンなUI
 */
function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 初回ロード時にデータを取得
  useEffect(() => {
    loadTodos();
  }, []);

  /**
   * TODOリストをサーバーから取得
   */
  const loadTodos = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await todoService.getAll();
      setTodos(data);
    } catch (err) {
      setError('データの取得に失敗しました。');
      console.error('Failed to load:', err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 新規TODOの追加
   */
  const handleAddTodo = async (formData: FormData) => {
    const title = formData.get('title') as string;
    if (!title || !title.trim()) return false;

    setError(null);
    try {
      const newTodo = await todoService.create(title);
      setTodos(prev => [newTodo, ...prev]);
      return true; // 成功を返す
    } catch (err) {
      setError('TODOの追加に失敗しました。');
      console.error('Failed to add:', err);
      return false; // 失敗を返す
    }
  };

  /**
   * TODOの完了状態の切り替え
   */
  const handleToggleTodo = async (todo: Todo) => {
    setError(null);
    try {
      const updated = await todoService.update(todo.id, { completed: !todo.completed });
      setTodos(todos.map(t => t.id === todo.id ? updated : t));
    } catch (err) {
      setError('更新に失敗しました。');
      console.error('Failed to toggle:', err);
    }
  };

  /**
   * TODOの削除
   */
  const handleDeleteTodo = async (id: number) => {
    setError(null);
    try {
      await todoService.delete(id);
      setTodos(todos.filter(t => t.id !== id));
    } catch (err) {
      setError('削除に失敗しました。');
      console.error('Failed to delete:', err);
    }
  };

  return (
    <div className="todo-container">
      <Header />

      <TodoForm
        action={handleAddTodo}
        error={error}
      />

      <TodoList
        todos={todos}
        isLoading={isLoading}
        error={error}
        onToggleTodo={handleToggleTodo}
        onDeleteTodo={handleDeleteTodo}
      />
    </div>
  );
}

export default App;
