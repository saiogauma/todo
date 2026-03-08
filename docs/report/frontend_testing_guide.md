# フロントエンドテスト指南書

フロントエンドテストの基礎、ライブラリの役割、考慮すべきテストケース、およびサンプルコードを簡潔にまとめます。

## 1. テストライブラリの種類と違い
フロントエンドテストは主に「ランナー」「DOM操作」「ブラウザ操作」の3種類を使い分けます。

- **Vitest / Jest（テストランナー・アサーション）**
  - **役割**: テストの実行・結果の正誤判定（`describe`, `it`, `expect` など）。
  - **特徴**: VitestはViteビルドツールと緊密に連携しており、Jestより高速に動作します。
- **React Testing Library / RTL（DOMテスト）**
  - **役割**: コンポーネントを仮想的なDOMにレンダリングし、ユーザー目線での操作（クリックや入力）をシミュレートします。
  - **特徴**: 「内部のStateはどうなっているか」ではなく「画面に正しく要素が表示されているか」をテストする思想です。
- **Playwright / Cypress（E2Eテスト）**
  - **役割**: 実際のブラウザ（ChromeやSafari）を立ち上げて行うエンドツーエンドテスト。
  - **特徴**: アプリケーション全体（通信・DB含む）の結合テストに用います。実行コストは高いですが、確実性は最も高いです。

---

## 2. 環境構築 (Vitest + React Testing Library)

最小限の環境構築は以下のパッケージをインストールし、設定を行うだけです。

```bash
# 必要なライブラリのインストール
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

`vite.config.ts` にテスト環境として `jsdom` を指定します。

---

## 3. 考慮すべきテストケース
テストは「動くこと」の証明だけでなく、「壊れないこと」の証明が重要です。以下の観点でケースを洗い出します。

### ① 正常系（Normal Behavior）
- 要件通りの入力が行われた場合、期待される出力や画面の更新が行えるか。
- **例**: タスクを入力して追加ボタンを押すと、アクションが発火し、入力欄がリセットされる。

### ② 意図しない行動（Unintended Behavior）
- ユーザーの操作ミスなどで不自然な入力が行われた場合の堅牢性。
- **例**: 空文字やスペース（`"   "`）のみを入力して送信ボタンを押す。
- **例**: 極端に長い文字列（数千文字）を入力する。
- **例**: ボタンをダブルクリック（連打）する。

### ③ 悪意ある行動（Malicious Behavior）
- クロスサイトスクリプティング（XSS）などの攻撃を意図した入力。
- **例**: `<script>alert("XSS")</script>` のようなコードを入力・表示させても、スクリプトが実行されず、単に見出しとして安全に表示（エスケープ）されること。

### ④ 通信遅延・負荷状態（Network / Async Behavior）
- 非同期処理中の状態管理や、サーバー側の問題に対するUIの振る舞い。
- **例**: APIと通信中（Loading状態）に送信ボタンが非活性（`disabled`）になっているか（二重送信防止）。
- **例**: 何らかの理由で通信がタイムアウト・エラーになった場合、適切なエラーメッセージが表示されるか。

---

## 4. サンプルコード

上記ケースを網羅する `React Testing Library` + `Vitest` のテスト例です。

```tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TodoForm } from './TodoForm'; // テスト対象

describe('TodoFormコンポーネント', () => {
  // ① 正常系
  it('文字を入力して送信できること', async () => {
    const mockAction = vi.fn().mockResolvedValue(true);
    render(<TodoForm action={mockAction} />);
    
    // ユーザー操作のシミュレーション
    fireEvent.change(screen.getByPlaceholderText('タスク入力'), { target: { value: '買い物' } });
    fireEvent.click(screen.getByRole('button', { name: '追加' }));
    
    // 非同期通信の完了を waitFor で待機
    await waitFor(() => {
      expect(mockAction).toHaveBeenCalled();
    });
  });

  // ② 意図しない行動
  it('空白のみ入力された場合は送信されないこと', async () => {
    const mockAction = vi.fn();
    render(<TodoForm action={mockAction} />);
    
    fireEvent.change(screen.getByPlaceholderText('タスク入力'), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: '追加' }));
    
    // 送信されていないことを確認
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(mockAction).not.toHaveBeenCalled();
  });

  // ③ 悪意ある行動
  it('XSSペイロードがそのまま文字列として送信されること', async () => {
    const mockAction = vi.fn().mockResolvedValue(true);
    render(<TodoForm action={mockAction} />);
    
    const payload = '<script>alert(1)</script>';
    fireEvent.change(screen.getByPlaceholderText('タスク入力'), { target: { value: payload } });
    fireEvent.click(screen.getByRole('button', { name: '追加' }));
    
    await waitFor(() => {
      expect(mockAction).toHaveBeenCalled();
      // 入力値がパースされずにそのまま渡ることを検証
      const formData = mockAction.mock.calls[0][0] as FormData;
      expect(formData.get('title')).toBe(payload);
    });
  });

  // ④ 負荷状態・通信制御
  it('送信中（ローディング中）はボタンが非活性になり連打できないこと', () => {
    // pendingプロパティなどを受け取る設計の場合
    render(<TodoForm action={vi.fn()} isPending={true} />);
    
    const button = screen.getByRole('button');
    expect(button).toBeDisabled(); // 非活性状態チェック
  });
});
```
