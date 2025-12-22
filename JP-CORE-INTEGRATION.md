# JP Core FHIR Integration Guide

## 概要

このドキュメントでは、FHIR Works on AWSにJP Core FHIR Implementation Guide v1.2.0を統合する方法と、統合後の機能について詳しく説明します。

## JP Core FHIR Implementation Guide とは

JP Core FHIR Implementation Guideは、日本医療情報学会FHIR国内実装基盤研究会が策定した、日本の医療制度に特化したFHIR実装ガイドです。

- **公式サイト**: https://jpfhir.jp/fhir/core/1.2.0/
- **バージョン**: v1.2.0
- **ベースFHIRバージョン**: R4.0.1
- **策定組織**: 日本医療情報学会FHIR国内実装基盤研究会

## 統合アーキテクチャ

### 統合コンポーネント

```
fhir-works-on-aws/
├── jp-core-integration/           # JP Core統合ディレクトリ
│   ├── package/                   # JP Core v1.2.0パッケージ（208リソース）
│   ├── jp-core-loader.ts         # リソース動的ローダー
│   ├── jp-core-config.ts         # JP Core設定
│   ├── jp-core-deployment.ts     # デプロイメント統合
│   ├── sample-jp-patient.json    # サンプル患者データ
│   ├── sample-jp-organization.json # サンプル組織データ
│   └── README.md                 # 統合ドキュメント
├── solutions/deployment/src/
│   ├── jp-core-config.ts         # JP Core統合FHIR設定
│   └── index.ts                  # エントリーポイント（JP Core対応）
└── README.md                     # 更新されたメインドキュメント
```

### 統合フロー

1. **JP Coreパッケージの取得**: 公式サイトからpackage.tgzをダウンロード
2. **リソース解析**: 208個のリソースを分類・解析
3. **設定統合**: FHIR Works on AWSの設定にJP Coreプロファイルを統合
4. **検索パラメータ追加**: JP Core固有の検索パラメータを実装
5. **バリデーション設定**: JP Coreプロファイルでのバリデーションを有効化

## JP Core対応リソース詳細

### 1. Patient（患者）- JP_Patient

**プロファイル**: `http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient`

**日本固有の拡張**:
- `JP_Patient_Race`: 人種情報
- カナ名表記（`iso21090-EN-representation`）

**検索パラメータ**:
- `jp-kana-sort`: カナ名でのソート

**サンプル**:
```json
{
  "resourceType": "Patient",
  "meta": {
    "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient"]
  },
  "name": [
    {
      "use": "official",
      "family": "田中",
      "given": ["太郎"]
    },
    {
      "use": "usual",
      "family": "タナカ",
      "given": ["タロウ"],
      "extension": [{
        "url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
        "valueCode": "SYL"
      }]
    }
  ]
}
```

### 2. Organization（組織）- JP_Organization

**プロファイル**: `http://jpfhir.jp/fhir/core/StructureDefinition/JP_Organization`

**日本固有の拡張**:
- `JP_Organization_PrefectureNo`: 都道府県番号
- `JP_Organization_InsuranceOrganizationNo`: 保険医療機関番号
- `JP_Organization_InsuranceOrganizationCategory`: 保険医療機関区分

**検索パラメータ**:
- `prefecture-no`: 都道府県番号検索
- `insurance-organization-no`: 保険医療機関番号検索

### 3. Coverage（保険・公費）- JP_Coverage

**プロファイル**: `http://jpfhir.jp/fhir/core/StructureDefinition/JP_Coverage`

**日本固有の拡張**:
- `JP_Coverage_InsuredPersonSymbol`: 保険証記号
- `JP_Coverage_InsuredPersonNumber`: 保険証番号
- `JP_Coverage_InsuredPersonSubNumber`: 保険証枝番

**検索パラメータ**:
- `insured-person-symbol`: 保険証記号検索
- `insured-person-number`: 保険証番号検索
- `insured-person-sub-number`: 保険証枝番検索

### 4. Medication系リソース

**対応プロファイル**:
- `JP_Medication`: 薬剤情報
- `JP_MedicationRequest`: 薬剤処方
- `JP_MedicationDispense`: 薬剤調剤
- `JP_MedicationAdministration`: 薬剤投与

**日本固有の機能**:
- 薬剤成分情報の詳細化
- 投与方法・経路の日本固有コード対応
- 処方期間・用法用量の詳細指定

**検索パラメータ**:
- `medication-start`: 薬剤処方開始日検索

### 5. Observation系リソース

**対応プロファイル**:
- `JP_Observation_Common`: 共通観察・検査
- `JP_Observation_BodyMeasurement`: 身体計測
- `JP_Observation_VitalSigns`: バイタルサイン
- `JP_Observation_LabResult`: 検査結果
- `JP_Observation_Radiology`: 放射線検査
- `JP_Observation_Endoscopy`: 内視鏡検査
- `JP_Observation_Electrocardiogram`: 心電図検査

**日本固有の機能**:
- JLAC10コード対応
- 日本の検査項目分類
- 心電図・内視鏡検査の詳細分類

## 実装詳細

### JP Coreローダー（jp-core-loader.ts）

```typescript
export class JPCoreLoader {
  private static instance: JPCoreLoader;
  private profiles: Map<string, any> = new Map();
  private extensions: Map<string, any> = new Map();
  private valueSets: Map<string, any> = new Map();
  private codeSystems: Map<string, any> = new Map();

  public async loadJPCoreResources(): Promise<void> {
    // JP Coreパッケージから208リソースを動的ロード
    const packagePath = path.join(__dirname, 'package');
    const resources = await this.loadResourcesFromPackage(packagePath);
    
    // リソース種別ごとに分類・格納
    this.categorizeResources(resources);
  }

  public getProfile(resourceType: string): any {
    return this.profiles.get(`JP_${resourceType}`);
  }
}
```

### FHIR設定統合（jp-core-config.ts）

```typescript
export const getFhirConfig = async (): Promise<FhirConfig> => {
  // JP Core Implementation Guidesの設定
  const jpCoreImplementationGuides = [
    {
      packageName: 'jpfhir.jp.core',
      version: '1.2.0',
      url: 'http://jpfhir.jp/fhir/core',
      description: 'JP Core FHIR Implementation Guide v1.2.0'
    }
  ];

  // ElasticSearchサービスにJP Core IGs追加
  const esSearch = new ElasticSearchService(
    searchFilters,
    DynamoDbUtil.cleanItem,
    fhirVersion,
    [...baseImplementationGuides, ...jpCoreImplementationGuides]
  );

  return {
    // JP Core対応リソース設定
    profile: {
      resources: {
        Patient: {
          // JP_Patientプロファイル対応
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        // 他のJP Coreリソース...
      }
    }
  };
};
```

## デプロイメント

### 前提条件

- Node.js 22 (AWS Lambda nodejs22.x対応)
- AWS CLI設定（ap-northeast-1リージョン）
- AWS CDK v2

### デプロイ手順

```bash
# 1. リポジトリクローン
git clone https://github.com/hiroykub/fhir-works-on-aws.git
cd fhir-works-on-aws

# 2. Node.jsバージョン設定
nvm use

# 3. 依存関係インストール
rush install

# 4. ビルド
rush build

# 5. デプロイ
cd solutions/deployment
rushx deploy
```

### デプロイ後の確認

```bash
# Capability Statementの確認
curl -X GET "https://YOUR-API-ENDPOINT/metadata" \
  -H "Accept: application/fhir+json"

# JP Core患者データの作成テスト
curl -X POST "https://YOUR-API-ENDPOINT/Patient" \
  -H "Content-Type: application/fhir+json" \
  -d @jp-core-integration/sample-jp-patient.json
```

## 使用例

### 1. JP Core患者の作成

```bash
curl -X POST "https://YOUR-API-ENDPOINT/Patient" \
  -H "Content-Type: application/fhir+json" \
  -d '{
    "resourceType": "Patient",
    "meta": {
      "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient"]
    },
    "name": [{
      "use": "official",
      "family": "田中",
      "given": ["太郎"]
    }],
    "gender": "male",
    "birthDate": "1990-01-01"
  }'
```

### 2. カナ名でのソート検索

```bash
curl "https://YOUR-API-ENDPOINT/Patient?_sort=jp-kana-sort"
```

### 3. 都道府県番号での組織検索

```bash
curl "https://YOUR-API-ENDPOINT/Organization?prefecture-no=13"
```

### 4. 保険証記号での保険情報検索

```bash
curl "https://YOUR-API-ENDPOINT/Coverage?insured-person-symbol=12345"
```

## トラブルシューティング

### よくある問題

1. **Node.jsバージョンエラー**
   ```
   Error: Node.js version not supported
   ```
   **解決方法**: `.nvmrc`ファイルで指定されたNode.js 18-24を使用

2. **AWS認証エラー**
   ```
   Error: Unable to resolve AWS account
   ```
   **解決方法**: `aws configure`でAWS認証情報を設定

3. **CDKブートストラップエラー**
   ```
   Error: This stack uses assets, so the toolkit stack must be deployed
   ```
   **解決方法**: `cdk bootstrap`を実行

### ログの確認

```bash
# CloudWatch Logsでの確認
aws logs describe-log-groups --region ap-northeast-1

# Lambda関数のログ確認
aws logs tail /aws/lambda/fhir-service-dev-fhirServer --region ap-northeast-1
```

## 参考資料

- [JP Core FHIR Implementation Guide](https://jpfhir.jp/fhir/core/1.2.0/)
- [日本医療情報学会FHIR国内実装基盤研究会](http://jpfhir.jp/)
- [FHIR R4.0.1 Specification](https://hl7.org/fhir/R4/)
- [AWS HealthLake](https://aws.amazon.com/healthlake/)

## ライセンス

このJP Core統合版は、オリジナルのFHIR Works on AWSのApache-2.0ライセンスに従います。JP Core FHIR Implementation Guideは日本医療情報学会の著作物です。

## サポート

このJP Core統合版は非公式の実装です。問題や質問がある場合は、GitHubのIssuesをご利用ください。

- **GitHub Issues**: https://github.com/hiroykub/fhir-works-on-aws/issues
- **JP Core公式**: https://jpfhir.jp/