from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from django.urls import reverse
from .models import Todo
from hypothesis import given, strategies as st
from hypothesis.extra.django import TestCase as HypothesisTestCase


class TodoAPITestCase(APITestCase):
    """
    Todo APIのCRUD操作および異常系・悪意のある入力に対するテストケース
    """

    def setUp(self) -> None:
        """
        テスト実行前の初期データセットアップ
        """
        self.todo1 = Todo.objects.create(title="テストタスク1", completed=False)
        self.todo2 = Todo.objects.create(title="テストタスク2", completed=True)
        self.list_url = reverse("todo-list")

    def test_get_todo_list(self) -> None:
        """
        正常系: TODO一覧の取得ができることを確認
        """
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # 作成した2件が取得できるか
        self.assertEqual(len(response.data), 2)
        # 取得したデータの中にタイトルの文字列が含まれているか
        titles = [item["title"] for item in response.data]
        self.assertIn("テストタスク1", titles)
        self.assertIn("テストタスク2", titles)

    def test_create_todo(self) -> None:
        """
        正常系: 新規TODOが正しく作成できることを確認
        """
        data = {"title": "新規タスク", "completed": False}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Todo.objects.count(), 3)
        self.assertEqual(Todo.objects.latest("created_at").title, "新規タスク")

    def test_update_todo(self) -> None:
        """
        正常系: 既存TODOの更新ができることを確認
        """
        url = reverse("todo-detail", args=[self.todo1.id])
        data = {"title": "更新後タスク1", "completed": True}
        response = self.client.put(url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

        # データベースを再読み込みして更新を確認
        self.todo1.refresh_from_db()
        self.assertEqual(self.todo1.title, "更新後タスク1")
        self.assertTrue(self.todo1.completed)

    def test_delete_todo(self) -> None:
        """
        正常系: 既存TODOの削除ができることを確認
        """
        url = reverse("todo-detail", args=[self.todo1.id])
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Todo.objects.count(), 1)

    def test_create_todo_missing_title(self) -> None:
        """
        意図しない入力: 必須フィールドであるtitleが欠落している場合、400エラーが返ることを確認
        """
        data = {"completed": False}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("title", response.data)

    def test_create_todo_invalid_completed_type(self) -> None:
        """
        意図しない入力: completedフィールドに無効なデータ型(文字列)を送信した場合、400エラーが返ることを確認
        """
        data = {"title": "タスク", "completed": "not_a_boolean"}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("completed", response.data)

    def test_get_nonexistent_todo(self) -> None:
        """
        意図しない入力: 存在しないIDへのアクセスで404が返ることを確認
        """
        url = reverse("todo-detail", args=[99999])
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_create_todo_over_max_length(self) -> None:
        """
        悪意ある入力: titleの最大文字数(200文字)を超える文字列を送信した場合、400エラーが返ることを確認
        """
        long_title = "a" * 201
        data = {"title": long_title}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("title", response.data)

    def test_create_todo_with_xss_payload(self) -> None:
        """
        悪意ある入力: XSSペイロードを含む文字列を送信した場合でも、
        DRF側（サーバーサイド）でエラーで停止せず処理されることを確認する。
        DRF自体はXSS文字列をそのまま保存するため、レスポンスの検証と201作成成功をチェック。
        出力時のエスケープはReact(フロントエンド)が担当する。
        """
        xss_payload = "<script>alert('xss');</script>"
        data = {"title": xss_payload}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], xss_payload)

    def test_create_todo_empty_title(self) -> None:
        """
        境界値分析: titleが空文字(長さ0)の場合、400エラーとなることを確認
        """
        data = {"title": "", "completed": False}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("title", response.data)

    def test_create_todo_max_length_title(self) -> None:
        """
        境界値分析: titleが最大文字数(200文字)の場合、201作成成功することを確認
        """
        boundary_title = "a" * 200
        data = {"title": boundary_title, "completed": False}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Todo.objects.latest("created_at").title, boundary_title)

    def test_create_todo_just_under_max_length_title(self) -> None:
        """
        境界値分析: titleが最大文字数より1文字少ない(199文字)の場合、201作成成功することを確認
        """
        boundary_title = "a" * 199
        data = {"title": boundary_title, "completed": False}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Todo.objects.latest("created_at").title, boundary_title)


class TodoPropertyTestCase(HypothesisTestCase):
    """
    Hypothesisを用いたプロパティベースのテストケース
    """

    def setUp(self) -> None:
        self.client = APIClient()
        self.list_url = reverse("todo-list")

    @given(
        title=st.text(
            alphabet=st.characters(blacklist_categories=("Cc", "Cs")),
            min_size=1,
            max_size=200,
        ).filter(lambda s: len(s.strip()) > 0),
        completed=st.booleans(),
    )
    def test_create_todo_property_based_valid(
        self, title: str, completed: bool
    ) -> None:
        """
        プロパティベーステスト: 型と長さの制約(空白除き1〜200文字)を満たすランダムな入力で常に201が返ることを確認
        ※DRFのデフォルトでは前後の空白がトリムされるため考慮する
        """
        data = {"title": title, "completed": completed}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data["title"], title.strip())
        self.assertEqual(response.data["completed"], completed)

    @given(
        title=st.text(
            alphabet=st.characters(blacklist_categories=("Cc", "Cs")),
            min_size=201,
            max_size=1000,
        ).filter(lambda s: len(s.strip()) > 200),
        completed=st.booleans(),
    )
    def test_create_todo_property_based_invalid_length(
        self, title: str, completed: bool
    ) -> None:
        """
        プロパティベーステスト: 文字数200を超えるランダムな入力で常に400エラーが返ることを確認
        """
        data = {"title": title, "completed": completed}
        response = self.client.post(self.list_url, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("title", response.data)
