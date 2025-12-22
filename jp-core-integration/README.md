# JP Core FHIR Implementation Guide Integration

このディレクトリには、FHIR Works on AWSにJP Core FHIR Implementation Guide v1.2.0を統合するためのファイルが含まれています。

## 概要

JP Core FHIR Implementation Guideは、日本医療情報学会FHIR国内実装基盤研究会によって作成された、日本国内におけるFHIR実装のベースとなる実装ガイドです。

## ファイル構成

```
jp-core-integration/
├── package/                    # JP Coreパッケージ（展開済み）
│   ├── StructureDefinition-*.json  # プロファイル定義
│   ├── ValueSet-*.json            # 値セット
│   ├── CodeSystem-*.json          # コードシステム
│   ├── SearchParameter-*.json     # 検索パラメータ
│   └── example/                   # サンプルデータ
├── jp-core-config.ts          # JP Core設定定義
├── jp-core-loader.ts          # JP Coreリソースローダー
├── jp-core-deployment.ts      # デプロイメント統合設定
├── jp-core-profiles.json      # 主要プロファイル（手動作成）
├── jp-core-valuesets.json     # 主要値セット（手動作成）
└── README.md                  # このファイル
```

## 統合されたリソース

### 主要なプロファイル
- **JP_Patient**: 患者プロファイル
- **JP_Organization**: 組織プロファイル  
- **JP_Practitioner**: 医療従事者プロファイル
- **JP_PractitionerRole**: 医療従事者役割プロファイル
- **JP_Location**: 所在場所プロファイル
- **JP_Encounter**: 来院/入院情報プロファイル
- **JP_Condition**: 病名・状態プロファイル
- **JP_AllergyIntolerance**: アレルギー不耐症プロファイル
- **JP_Medication**: 薬剤プロファイル
- **JP_MedicationRequest**: 薬剤処方プロファイル
- **JP_MedicationDispense**: 薬剤調剤プロファイル
- **JP_MedicationAdministration**: 薬剤投与プロファイル
- **JP_Observation_Common**: 観察・検査プロファイル
- **JP_DiagnosticReport_Common**: 診断レポートプロファイル
- **JP_Procedure**: 処置プロファイル
- **JP_Immunization**: 予防接種プロファイル
- **JP_Coverage**: 保険・公費プロファイル
- **JP_Specimen_Common**: 検体プロファイル

### 拡張（Extensions）
- 患者の人種情報
- 組織の都道府県番号、保険医療機関番号
- 保険証の記号・番号・枝番
- 薬剤の成分情報
- 病名の転帰・修飾語
- その他多数の日本固有の拡張

### 検索パラメータ
- 患者のカナ名ソート
- 組織の都道府県番号・保険医療機関番号検索
- 保険証情報検索
- 薬剤処方開始日検索

## 使用方法

### 1. 基本的な統合

```typescript
import { getFhirConfig } from './solutions/deployment/src/jp-core-config';

// JP Core統合済みのFHIR設定を取得
const fhirConfig = await getFhirConfig();
```

### 2. JP Coreリソースの読み込み

```typescript
import { initializeJPCore } from './jp-core-integration/jp-core-loader';

// JP Coreリソースを初期化
const jpCoreLoader = await initializeJPCore();

// 統計情報を取得
const summary = jpCoreLoader.getSummary();
console.log('JP Core Resources:', summary);

// 特定のプロファイルを取得
const patientProfile = jpCoreLoader.getProfile('jp-patient');
```

### 3. デプロイメント

既存のFHIR Works on AWSデプロイメントを更新：

```bash
# JP Core統合版の設定を使用
cd solutions/deployment
# config.tsをjp-core-config.tsに置き換えるか、インポートを変更
rushx deploy --profile YOUR_AWS_PROFILE
```

## サンプルデータ

JP Coreプロファイルに準拠したサンプルデータは`package/example/`ディレクトリに含まれています。

### 患者データの例

```json
{
  "resourceType": "Patient",
  "meta": {
    "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient"]
  },
  "id": "jp-patient-example",
  "name": [
    {
      "use": "official",
      "family": "田中",
      "given": ["太郎"],
      "extension": [
        {
          "url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
          "valueCode": "IDE"
        }
      ]
    },
    {
      "use": "usual",
      "family": "タナカ",
      "given": ["タロウ"],
      "extension": [
        {
          "url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
          "valueCode": "SYL"
        }
      ]
    }
  ],
  "gender": "male",
  "birthDate": "1990-01-01"
}
```

## 検証とテスト

### 1. プロファイル検証

HAPI FHIR Validatorを使用してJP Coreプロファイルに準拠しているかを検証できます。

### 2. 検索機能のテスト

JP Core固有の検索パラメータをテスト：

```bash
# 患者をカナ名でソート
GET /Patient?_sort=jp-kana-sort

# 組織を都道府県番号で検索
GET /Organization?prefecture-no=13

# 保険証記号で検索
GET /Coverage?insured-person-symbol=12345
```

## 注意事項

1. **バージョン互換性**: JP Core v1.2.0はFHIR R4.0.1ベースです
2. **用語集**: 日本固有のコードシステムと値セットが含まれています
3. **拡張**: 多くの日本固有の拡張が定義されています
4. **検索**: JP Core固有の検索パラメータが追加されています

## トラブルシューティング

### よくある問題

1. **プロファイル検証エラー**: HAPI FHIR Validatorが正しく設定されているか確認
2. **検索パラメータが認識されない**: ElasticSearchのマッピングが更新されているか確認
3. **拡張が保存されない**: プロファイル定義が正しく読み込まれているか確認

### ログの確認

```bash
# CloudWatchログを確認
aws logs describe-log-groups --log-group-name-prefix "/aws/lambda/fhir"
```

## 参考資料

- [JP Core FHIR Implementation Guide](https://jpfhir.jp/fhir/core/1.2.0/)
- [FHIR Works on AWS Documentation](https://github.com/aws-solutions/fhir-works-on-aws)
- [日本医療情報学会FHIR国内実装基盤研究会](http://jpfhir.jp/)

## ライセンス

JP Core FHIR Implementation GuideはCC0-1.0ライセンスの下で提供されています。