import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TodoList } from './TodoList';
import type { Todo } from '../services/api';

const mockTodos: Todo[] = [
  { id: 1, title: 'タスク 1', completed: false, created_at: new Date().toISOString() },
  { id: 2, title: 'タスク 2', completed: true, created_at: new Date().toISOString() },
];

describe('TodoListコンポーネント', () => {
  it('ローディング状態が正しく表示されること', () => {
    render(
      <TodoList 
        todos={[]} 
        isLoading={true} 
        error={null} 
        onToggleTodo={vi.fn()} 
        onDeleteTodo={vi.fn()} 
      />
    );
    
    expect(screen.getByText('読み込み中...')).toBeInTheDocument();
  });

  it('TODOがない場合に空の状態が表示されること', () => {
    render(
      <TodoList 
        todos={[]} 
        isLoading={false} 
        error={null} 
        onToggleTodo={vi.fn()} 
        onDeleteTodo={vi.fn()} 
      />
    );
    
    expect(screen.getByText('タスクはありません')).toBeInTheDocument();
  });

  it('TODOリストが正しく表示されること', () => {
    render(
      <TodoList 
        todos={mockTodos} 
        isLoading={false} 
        error={null} 
        onToggleTodo={vi.fn()} 
        onDeleteTodo={vi.fn()} 
      />
    );
    
    expect(screen.getByText('タスク 1')).toBeInTheDocument();
    expect(screen.getByText('タスク 2')).toBeInTheDocument();
  });

  it('極端に長い文字列を含むTODOが正しくレンダリングされること', () => {
    const longTitle = 'a'.repeat(200);
    const longTodo: Todo = { id: 3, title: longTitle, completed: false, created_at: new Date().toISOString() };
    render(
      <TodoList 
        todos={[longTodo]} 
        isLoading={false} 
        error={null} 
        onToggleTodo={vi.fn()} 
        onDeleteTodo={vi.fn()} 
      />
    );
    
    expect(screen.getByText(longTitle)).toBeInTheDocument();
  });
});
