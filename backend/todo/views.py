from rest_framework import viewsets
from .models import Todo
from .serializers import TodoSerializer


class TodoViewSet(viewsets.ModelViewSet):
    """
    TodoモデルのCRUD操作を提供するビューセット
    """

    queryset = Todo.objects.all().order_by("-created_at")
    # 意味のある命名として、最新のものが上に来るようにソート
    serializer_class = TodoSerializer
