# verbatimModuleSyntax エラー修正レポート

[TypeScript Official Docs - verbatimModuleSyntax](https://www.typescriptlang.org/tsconfig#verbatimModuleSyntax)

[TypeScript 3.8 - Type-Only Imports and Export](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-3-8.html#type-only-imports-and-export)

## 概要
TypeScript 5.0以降で導入された `verbatimModuleSyntax` オプションが `true` の時に、型と値が混在したインポート形式に起因するコンパイルエラーが発生

### 発生したエラー
```text
'Todo' は型であり、'verbatimModuleSyntax' が有効であるときは、型のみのインポートを使用してインポートされる必要があります。
```

---

## 原因
TypeScriptは型情報を自動的に判別しトランスパイル時に削除するが、この設定が有効な場合、型と値が明確に区別されていないインポート文はそのままJavaScriptに出力される対象となる

---

## 影響
1. **ビルドエラーおよびランタイムエラーの発生**  
   型情報を値としてインポートしようとすると「モジュールが見つからない」あるいは「エクスポートされていない」としてエラーが発生する

2. **バンドルサイズの肥大化**  
   本来不要なインポート関係が保持されることで、ツリーシェイキング（不要コードの削除）が適切に機能しなくなる可能性がある

---

## 修正内容
型定義である `Todo` に対して `type` 修飾子を付加し、型専用のインポートであることを明示するように修正した。これにより、ビルドツールがJavaScript出力時に当該インポートを安全に削除することが可能となる

### コード比較
```tsx
// 修正前
import { Todo, todoService } from './services/api';
```

```tsx
// 修正後
import { todoService, type Todo } from './services/api';
```