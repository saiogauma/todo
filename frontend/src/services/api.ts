export interface Todo {
    id: number;
    title: string;
    completed: boolean;
    created_at: string;
}

const API_BASE_URL = 'http://localhost:8000/api/todos/';

export const todoService = {
    /**
     * 全てのTODOアイテムを取得する
     */
    async getAll(): Promise<Todo[]> {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Failed to fetch todos');
        return response.json();
    },

    /**
     * 新しいTODOアイテムを作成する
     * @param title TODOのタイトル
     */
    async create(title: string): Promise<Todo> {
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, completed: false }),
        });
        if (!response.ok) throw new Error('Failed to create todo');
        return response.json();
    },

    /**
     * TODOアイテムを更新（完了・未完了の切り替えなど）する
     * @param id TODO ID
     * @param updates 更新内容
     */
    async update(id: number, updates: Partial<Todo>): Promise<Todo> {
        const response = await fetch(`${API_BASE_URL}${id}/`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates),
        });
        if (!response.ok) throw new Error('Failed to update todo');
        return response.json();
    },

    /**
     * TODOアイテムを削除する
     * @param id TODO ID
     */
    async delete(id: number): Promise<void> {
        const response = await fetch(`${API_BASE_URL}${id}/`, {
            method: 'DELETE',
        });
        if (!response.ok) throw new Error('Failed to delete todo');
    }
};
