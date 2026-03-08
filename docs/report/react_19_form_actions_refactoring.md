# React 19 Form Actionsによるフォームのモダナイズレポート

[React 19 - Actions](https://react.dev/blog/2024/04/25/react-19)

## 概要
従来のReactでのフォーム実装（制御コンポーネントと `onSubmit` イベントを用いた実装）から、React 19以降で推奨される **Form Actions** と非制御コンポーネント（Uncontrolled Components）、および `useFormStatus` を活用したモダンな実装アーキテクチャへのリファクタリングを実施した。

### 以前の課題
- 文字入力のたびに状態（`inputValue`）を更新するため、不要な再レンダリングが発生していた。
- `e.preventDefault()` を明示的に記述する定型コード（ボイラープレート）が必要だった。
- フォームが「送信中」であるという状態（`isLoading` や `pending` 状態）を、親コンポーネントで管理し、Propsとして末端のボタンまでバケツリレーで渡す必要があった。

---

## 修正内容
React 19の新機能である **Actions** を用いてフォームを再構築した。

1. **`action` プロパティの活用**
   `<form onSubmit={...}>` ではなく `<form action={...}>` に直接非同期関数を渡す。これにより `e.preventDefault()` は不要になる。
2. **非制御コンポーネントへの移行**
   `useState` による入力値のリアクティブな管理を廃止し、アクション内で `FormData` から直接値（`formData.get('title')`）を取り出すよう変更した。
3. **`useFormStatus` の導入**
   新しく `SubmitButton` コンポーネントを作成し、その中で `useFormStatus` フックを使用。フォームの送信中（`pending`）状態をReactが自動でコンテキストから読み取るため、親からPropsでローディング状態を渡す必要をなくした。

---

## 影響とメリット
1. **パフォーマンスの向上**  
   入力のたびに再レンダリングが走らなくなり、アプリ全体が軽量化された。
2. **コードの簡略化・メンテナンス性の向上**  
   定型コードが減り、状態管理（親がローディング中かどうかを知っておく必要性など）の責務が適切に分離された。
3. **プログレッシブエンハンスメントに強い設計**  
   React 19のForm Actionsは標準のHTMLフォームに近い挙動をするため、将来的によりブラウザのネイティブ仕様に沿った実装がしやすくなる。

---

### コード比較

```tsx
// 修正前（React 18以前のステート管理）
function App() {
  const [inputValue, setInputValue] = useState('');

  const handleAddTodo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await todoService.create(inputValue);
    setInputValue('');
  };

  return (
    <form onSubmit={handleAddTodo}>
      <input value={inputValue} onChange={e => setInputValue(e.target.value)} />
      <button type="submit">追加</button>
    </form>
  );
}
```

```tsx
// 修正後（React 19 Actions）
import { useFormStatus } from 'react-dom';

function SubmitButton() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending}>追加</button>;
}

function TodoForm({ action }: { action: (data: FormData) => Promise<boolean> }) {
  const handleAction = async (formData: FormData) => {
    const success = await action(formData);
    if (success) formRef.current?.reset();
  };

  return (
    <form action={handleAction}>
      <input type="text" name="title" required />
      <SubmitButton />
    </form>
  );
}
```
