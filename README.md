# TODO アプリケーション

React + Vite のフロントエンドと、Django REST Framework (DRF) のバックエンドで構成された、モダンな TODO アプリケーションです。

## 使用技術

### フロントエンド
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Vite](https://img.shields.io/badge/vite-%23646CFF.svg?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

### バックエンド
![Django](https://img.shields.io/badge/django-%23092e20.svg?style=for-the-badge&logo=django&logoColor=white)
![DjangoREST](https://img.shields.io/badge/DJANGO-REST-ff1709?style=for-the-badge&logo=django&logoColor=white&color=ff1709&labelColor=gray)
![SQLite](https://img.shields.io/badge/sqlite-%2307405e.svg?style=for-the-badge&logo=sqlite&logoColor=white)
![Hypothesis](https://img.shields.io/badge/Hypothesis-E11232?style=for-the-badge&logo=hypothesis&logoColor=white)

### インフラ・ツール
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![Snyk](https://img.shields.io/badge/snyk-%234C4A73.svg?style=for-the-badge&logo=snyk&logoColor=white)

## プロジェクト構造

- `frontend/`: TypeScript と Vite を使用した React アプリケーション。Lucide アイコンを採用したフラットなデザインです。
- `backend/`: フロントエンドに API を提供する Django REST Framework。

## クイックスタート (Docker 使用)

本プロジェクトは Docker Compose を使用して簡単に実行できるように構成されています。

1. Docker と Docker Compose がインストールされていることを確認してください。
2. プロジェクトのルートディレクトリで以下のコマンドを実行します。
   ```bash
   docker compose up -d --build
   ```
3. フロントエンドは `http://localhost:5173` でアクセス可能です。
4. バックエンド API は `http://localhost:8000` でアクセス可能です。

## ローカル開発環境のセットアップ

Docker を使用せずにサービスを実行する場合の手順は以下の通りです。

### バックエンド
1. `backend/` ディレクトリに移動します: `cd backend`
2. 仮想環境を作成し、有効化します。
   ```bash
   python -m venv venv
   source venv/bin/activate  # Windows の場合: venv\Scripts\activate
   ```
3. 依存関係をインストールします: `pip install -r requirements.txt`
4. マイグレーションを実行します: `python manage.py migrate`
5. サーバーを起動します: `python manage.py runserver`

### フロントエンド
1. `frontend/` ディレクトリに移動します: `cd frontend`
2. 依存関係をインストールします: `npm install`
3. Vite 開発サーバーを起動します: `npm run dev`

## 主な機能

- TODO 項目の追加、完了状態の切り替え、削除。
- クリーンでレスポンシブな React UI。
- 堅牢な Django API。
- Hypothesis を用いたプロパティベーステスト (バックエンド)。
- Snyk によるセキュリティスキャン対応。

