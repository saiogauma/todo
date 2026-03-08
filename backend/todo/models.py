from django.db import models


class Todo(models.Model):
    """
    TODOアイテムを管理するモデル
    """

    title: str = models.CharField(max_length=200, help_text="TODOのタイトル")
    completed: bool = models.BooleanField(default=False, help_text="完了フラグ")
    created_at = models.DateTimeField(auto_now_add=True, help_text="作成日時")

    def __str__(self) -> str:
        # 意味のある命名としてタイトルを返す
        return self.title
