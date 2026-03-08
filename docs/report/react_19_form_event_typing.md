# React.FormEvent 非推奨エラー修正レポート

[React 19 - Form Updates](https://react.dev/blog/2024/04/25/react-19)

## 概要
React 19および `@types/react` のバージョンアップに伴い、従来の `React.FormEvent` を使用したフォーム送信イベントの型定義で互換性エラーや非推奨警告が発生するようになった。

### 発生したエラー例
```text
型 'SubmitEventHandler<HTMLFormElement>' を型 '(e: FormEvent<HTMLFormElement>) => void' に割り当てることはできません。
  パラメーター 'event' および 'e' は型に互換性がありません。
    型 'FormEvent<HTMLFormElement>' を型 'SubmitEvent<HTMLFormElement>' に割り当てることはできません。
```

---

## 原因
React 19以降では、Reactが独自に用意した合成イベント型（`React.FormEvent`）よりも、DOMの本来の仕様に忠実なネイティブイベント（`SubmitEvent` 等）の型が優先・厳格化されるようになった。そのため、開発者が手動で `e: React.FormEvent` と汎用的な型を指定してしまうと、React本体が想定しているより厳密なフォームイベントの型と矛盾が生じるようになった。

---

## 影響
1. **型チェックエラーとLint警告の発生**  
   `form` タグの `onSubmit` 属性に渡す関数の引数型が一致しないため、TypeScriptのコンパイルエラーやIDE上での警告が発生し、開発体験が低下する。

2. **堅牢性の低下**  
   型の不整合を放置すると、フォームイベント特有のプロパティ（`target.elements` など）へアクセスする際に、正確な型推論が効かずバグを誘発する恐れがある。

---

## 修正内容
引数 `e` に対して直接型をアノテーションするのをやめ、`React.ComponentProps<'form'>['onSubmit']` を使用して、「`<form>` タグの `onSubmit` 属性が受け取れる関数の型」をそのまま適用・抽出する作りに変更した。これにより、引数 `e` の型はReactが定義する最新で最も正確な型に自動推論されるようになった。

### コード比較
```tsx
// 修正前
interface TodoFormProps {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const handleAddTodo = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  // ...
};
```

```tsx
// 修正後
interface TodoFormProps {
  onSubmit: React.ComponentProps<'form'>['onSubmit'];
}

const handleAddTodo: React.ComponentProps<'form'>['onSubmit'] = async (e) => {
  e.preventDefault();
  // ...
};
```
