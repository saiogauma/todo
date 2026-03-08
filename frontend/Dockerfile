# Node.jsイメージを使用
FROM node:20-slim

WORKDIR /app

# 依存関係のインストール
COPY package*.json ./
RUN npm install

# ソースコードのコピー
COPY . .

# Viteの開発サーバーを起動 (Host 0.0.0.0 で外部からアクセス可能に)
CMD ["npm", "run", "dev", "--", "--host"]
