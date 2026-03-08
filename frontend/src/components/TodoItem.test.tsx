import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TodoItem } from './TodoItem';
import type { Todo } from '../services/api';

const mockTodo: Todo = {
  id: 1,
  title: 'テストタスク',
  completed: false,
  created_at: new Date().toISOString(),
};

describe('TodoItemコンポーネント', () => {
  it('正しくレンダリングされること', () => {
    render(
      <TodoItem 
        todo={mockTodo} 
        onToggle={vi.fn()} 
        onDelete={vi.fn()} 
      />
    );
    
    expect(screen.getByText('テストタスク')).toBeInTheDocument();
  });

  it('テキストをクリックしたときにonToggleが呼ばれること', () => {
    const mockOnToggle = vi.fn();
    render(
      <TodoItem 
        todo={mockTodo} 
        onToggle={mockOnToggle} 
        onDelete={vi.fn()} 
      />
    );
    
    fireEvent.click(screen.getByText('テストタスク'));
    expect(mockOnToggle).toHaveBeenCalledWith(mockTodo);
  });

  it('削除ボタンをクリックしたときにonDeleteが呼ばれること', () => {
    const mockOnDelete = vi.fn();
    render(
      <TodoItem 
        todo={mockTodo} 
        onToggle={vi.fn()} 
        onDelete={mockOnDelete} 
      />
    );
    
    fireEvent.click(screen.getByTitle('削除'));
    expect(mockOnDelete).toHaveBeenCalledWith(mockTodo.id);
  });

  it('TODOが完了状態の場合、completedクラスが適用されること', () => {
    const completedTodo = { ...mockTodo, completed: true };
    render(
      <TodoItem 
        todo={completedTodo} 
        onToggle={vi.fn()} 
        onDelete={vi.fn()} 
      />
    );
    
    expect(screen.getByText('テストタスク')).toHaveClass('completed');
  });

  it('悪意のある文字列（XSSペイロード）がエスケープされて安全に表示されること', () => {
    const maliciousTodo = { ...mockTodo, title: '<img src=x onerror=alert(1)>' };
    render(
      <TodoItem 
        todo={maliciousTodo} 
        onToggle={vi.fn()} 
        onDelete={vi.fn()} 
      />
    );
    
    // Reactの自動エスケープによりテキストとしてそのままレンダリングされるはず
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
  });
});
