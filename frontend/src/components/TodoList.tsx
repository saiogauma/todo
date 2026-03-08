import { ListTodo, Loader2 } from 'lucide-react';
import type { Todo } from '../services/api';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  isLoading: boolean;
  error: string | null;
  onToggleTodo: (todo: Todo) => void;
  onDeleteTodo: (id: number) => void;
}

/**
 * TODOリストの表示
 * ローディング状態や空状態も管理する
 *
 * @param todos - TODOの配列
 * @param isLoading - 読み込み中フラグ
 * @param error - エラーメッセージ
 * @param onToggleTodo - 完了状態切り替え関数
 * @param onDeleteTodo - 削除関数
 */
export function TodoList({ todos, isLoading, error, onToggleTodo, onDeleteTodo }: TodoListProps) {
  if (isLoading) {
    return (
      <div className="loading-state">
        <Loader2 className="spinner" />
        <span>読み込み中...</span>
      </div>
    );
  }

  return (
    <ul className="todo-list">
      {todos.length === 0 && !error && (
        <li className="empty-state">
           <ListTodo size={48} opacity={0.2} />
           <p>タスクはありません</p>
        </li>
      )}
      {todos.map(todo => (
        <TodoItem
          key={`todo-${todo.id}`}
          todo={todo}
          onToggle={onToggleTodo}
          onDelete={onDeleteTodo}
        />
      ))}
    </ul>
  );
}
