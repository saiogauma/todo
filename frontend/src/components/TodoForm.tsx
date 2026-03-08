import { Plus } from 'lucide-react';
import { useRef } from 'react';
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-add" title="追加" disabled={pending}>
      <Plus size={20} />
      <span>{pending ? '追加中...' : '追加'}</span>
    </button>
  );
}

interface TodoFormProps {
  action: (formData: FormData) => Promise<boolean>;
  error: string | null;
}

/**
 * 新規TODO入力フォーム
 *
 * @param action - フォーム送信時のアクション (成功時にtrueを返す)
 * @param error - エラーメッセージ
 */
export function TodoForm({ action, error }: TodoFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleAction = async (formData: FormData) => {
    // 空文字のみの入力を防ぐ（バリデーション）
    const title = formData.get('title') as string;
    if (!title || title.trim() === '') {
      return;
    }

    const success = await action(formData);
    if (success) {
      formRef.current?.reset();
    }
  };

  return (
    <form action={handleAction} ref={formRef} className="todo-form">
      <div className="todo-input-group">
        <input
          type="text"
          name="title"
          placeholder="新しいタスクを追加..."
          className="todo-input"
          required
        />
        <SubmitButton />
      </div>
      {error && <div className="error-message">{error}</div>}
    </form>
  );
}
