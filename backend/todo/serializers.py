from rest_framework import serializers
from .models import Todo


class TodoSerializer(serializers.ModelSerializer):
    """
    TodoモデルをJSON形式に変換するためのシリアライザー
    """

    class Meta:
        model = Todo
        fields = ("id", "title", "completed", "created_at")
