# Pythonの軽量イメージを使用
FROM python:3.11-slim

# 作業ディレクトリの設定
WORKDIR /app

# 環境変数の設定 (Pythonのバッファリング無効化など)
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# 依存関係のインストール
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ソースコードのコピー
COPY . .

# 開発サーバーの起動 (SQLiteを使用するため、起動時にマイグレーションを実行)
CMD python manage.py migrate && python manage.py runserver 0.0.0.0:8000
