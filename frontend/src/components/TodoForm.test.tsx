import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TodoForm } from './TodoForm';

describe('TodoFormコンポーネント', () => {
  it('正しくレンダリングされること', () => {
    render(<TodoForm action={vi.fn()} error={null} />);

    expect(screen.getByPlaceholderText('新しいタスクを追加...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /追加/ })).toBeInTheDocument();
  });

  it('エラーメッセージが提供された場合に表示されること', () => {
    const errorMessage = 'エラーが発生しました';
    render(<TodoForm action={vi.fn()} error={errorMessage} />);

    expect(screen.getByText(errorMessage)).toBeInTheDocument();
  });

  it('フォーム送信時にactionプロップが呼ばれること', async () => {
    const mockAction = vi.fn().mockResolvedValue(true);
    render(<TodoForm action={mockAction} error={null} />);

    const input = screen.getByPlaceholderText('新しいタスクを追加...').closest('input');
    const button = screen.getByRole('button', { name: /追加/ });

    if (input) {
      fireEvent.change(input, { target: { value: '新しいタスク' } });
    }
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockAction).toHaveBeenCalled();
    });
  });

  it('正常に送信された後、入力フィールドがクリアされること', async () => {
    const mockAction = vi.fn().mockResolvedValue(true);
    render(<TodoForm action={mockAction} error={null} />);

    const input = screen.getByPlaceholderText('新しいタスクを追加...') as HTMLInputElement;
    const button = screen.getByRole('button', { name: /追加/ });

    fireEvent.change(input, { target: { value: '新しいタスク' } });
    expect(input.value).toBe('新しいタスク');

    fireEvent.click(button);

    await waitFor(() => {
      expect(input.value).toBe('');
    });
  });

  it('空文字やスペースのみの場合は送信されないこと', async () => {
    const mockAction = vi.fn().mockResolvedValue(true);
    render(<TodoForm action={mockAction} error={null} />);

    const input = screen.getByPlaceholderText('新しいタスクを追加...');
    const button = screen.getByRole('button', { name: /追加/ });

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(button);

    // Some time to ensure action isn't called
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mockAction).not.toHaveBeenCalled();
  });

  it('悪意のある入力（XSSペイロード）が文字列としてそのまま送信関数に渡されること', async () => {
    const mockAction = vi.fn().mockResolvedValue(true);
    render(<TodoForm action={mockAction} error={null} />);

    const input = screen.getByPlaceholderText('新しいタスクを追加...');
    const button = screen.getByRole('button', { name: /追加/ });
    const payload = '<script>alert("XSS")</script>';

    fireEvent.change(input, { target: { value: payload } });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockAction).toHaveBeenCalled();
      const submittedFormData = mockAction.mock.calls[0][0] as FormData;
      expect(submittedFormData.get('title')).toBe(payload);
    });
  });

  it('極端に長い文字列が入力された場合でも送信されること', async () => {
    const mockAction = vi.fn().mockResolvedValue(true);
    render(<TodoForm action={mockAction} error={null} />);

    const input = screen.getByPlaceholderText('新しいタスクを追加...');
    const button = screen.getByRole('button', { name: /追加/ });
    const longString = 'a'.repeat(200); // Realistic test length for long inputs

    fireEvent.change(input, { target: { value: longString } });
    fireEvent.click(button);

    await waitFor(() => {
      expect(mockAction).toHaveBeenCalled();
      const submittedFormData = mockAction.mock.calls[0][0] as FormData;
      expect(submittedFormData.get('title')).toBe(longString);
    });
  });
});
