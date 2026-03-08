import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Lucide Reactのアイコンをシンプルにモック化
vi.mock('lucide-react', async () => {
  const actual = await vi.importActual('lucide-react');
  return {
    ...actual as any,
    Plus: () => 'PlusIcon',
    CheckCircle2: () => 'CheckIcon',
    Circle: () => 'CircleIcon',
    ListTodo: () => 'ListIcon',
    Loader2: () => 'LoaderIcon',
  };
});
