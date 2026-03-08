from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from todo.views import TodoViewSet

# DRFのルーターを設定
router = DefaultRouter()
router.register(r"todos", TodoViewSet)

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),  # APIエンドポイントを /api/ 配下に配置
]
