import { CheckCircle2, Circle } from 'lucide-react';
import type { Todo } from '../services/api';

interface TodoItemProps {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onDelete: (id: number) => void;
}

/**
 * TODO
 *
 * @param todo - TODOデータ
 * @param onToggle - 完了状態切り替え関数
 * @param onDelete - 削除関数
 */
export function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  return (
    <li className="todo-item">
      <button
        className={`todo-check-btn ${todo.completed ? 'completed' : ''}`}
        onClick={() => onToggle(todo)}
        type="button"
      >
        {todo.completed ? (
          <CheckCircle2 size={22} color="var(--primary-color)" />
        ) : (
          <Circle size={22} color="#d1d5db" />
        )}
      </button>

      <span
        className={`todo-text ${todo.completed ? 'completed' : ''}`}
        onClick={() => onToggle(todo)}
      >
        {todo.title}
      </span>

      <button
        className="task-delete-btn"
        onClick={() => onDelete(todo.id)}
        type="button"
        title="削除"
      >
        削除
      </button>
    </li>
  );
}
