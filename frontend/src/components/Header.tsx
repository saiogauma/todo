import { ListTodo } from 'lucide-react';

/**
 * アプリケーションのヘッダーコンポーネント
 */
export function Header() {
  return (
    <header className="app-header">
      <ListTodo className="header-icon" size={32} />
      <h1 className="title">My Tasks</h1>
    </header>
  );
}
