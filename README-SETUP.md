# FHIR Works on AWS - セットアップガイド

## 前提条件

このソリューションはAWS上でのみ動作します。ローカル開発は以下の目的で行います：
- コードの編集・テスト
- AWSへのデプロイ準備

## 必要なツール

### 1. Node.js (v18.14.0以上)
```bash
# nvmを使用する場合
nvm install 18.20.4
nvm use 18.20.4

# または直接インストール
# https://nodejs.org/en/download/
```

### 2. Rush (モノレポ管理ツール)
```bash
npm install -g @microsoft/rush
```

### 3. AWS CLI
```bash
# macOS
brew install awscli

# または
curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
sudo installer -pkg AWSCLIV2.pkg -target /
```

### 4. AWS CDK
```bash
npm install -g aws-cdk
```

## セットアップ手順

### 1. 依存関係のインストール
```bash
cd fhir-works-on-aws
rush update
```

### 2. ビルド
```bash
rush build
```

### 3. テスト実行
```bash
rush test
```

## AWSデプロイ

### 1. AWS認証情報の設定
```bash
aws configure
```

### 2. デプロイ実行
```bash
cd solutions/deployment
rushx deploy --profile <YOUR_AWS_PROFILE>
```

## 注意事項

- このソリューションは2024年1月31日にEnd of Lifeを迎えています
- 新規プロジェクトではAWS HealthLakeの使用を推奨
- 本リポジトリは学習・研究目的での使用を想定