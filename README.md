# FHIR Works on AWS - JP Core Integration

## 🏥 JP Core FHIR Implementation Guide v1.2.0 統合版

このリポジトリは、[FHIR Works on AWS](https://github.com/aws-solutions/fhir-works-on-aws)に[JP Core FHIR Implementation Guide v1.2.0](https://jpfhir.jp/fhir/core/1.2.0/)を統合した日本の医療制度対応版です。

### ✨ 主な特徴

- **JP Core v1.2.0完全対応**: 208個のリソース（111 StructureDefinitions、50+拡張、24 ValueSets、17 CodeSystems）
- **日本の医療制度対応**: 保険証情報、医療機関番号、都道府県番号などの日本固有の識別子
- **日本語対応**: 患者名のカナ名ソート、日本語住所表記
- **AWS完全統合**: ap-northeast-1（東京）リージョンでの運用最適化

### 🚀 デプロイ済み環境

- **FHIR API エンドポイント**: https://a1iz6vanvi.execute-api.ap-northeast-1.amazonaws.com/dev/
- **AWSアカウント**: 559814111173
- **リージョン**: ap-northeast-1 (東京)
- **ステータス**: 稼働中

## 📋 Original FHIR Works on AWS - End of Life Notice

**FHIR Works on AWS has reached End of Life. This repository will be archived and set as read only. For migration alternatives please read the End of Life Notice below.**

## 🏥 JP Core統合リソース

### 対応プロファイル（18種類）

| リソース | JP Coreプロファイル | 説明 |
|---------|-------------------|------|
| Patient | JP_Patient | 患者情報（カナ名、人種情報対応） |
| Organization | JP_Organization | 組織情報（医療機関番号、都道府県番号対応） |
| Practitioner | JP_Practitioner | 医療従事者情報 |
| PractitionerRole | JP_PractitionerRole | 医療従事者役割情報 |
| Location | JP_Location | 所在場所情報 |
| Encounter | JP_Encounter | 来院・入院情報 |
| Condition | JP_Condition | 病名・状態情報 |
| AllergyIntolerance | JP_AllergyIntolerance | アレルギー・不耐症情報 |
| Medication | JP_Medication | 薬剤情報 |
| MedicationRequest | JP_MedicationRequest | 薬剤処方情報 |
| MedicationDispense | JP_MedicationDispense | 薬剤調剤情報 |
| MedicationAdministration | JP_MedicationAdministration | 薬剤投与情報 |
| Observation | JP_Observation_Common | 観察・検査情報 |
| DiagnosticReport | JP_DiagnosticReport_Common | 診断レポート情報 |
| Procedure | JP_Procedure | 処置情報 |
| Immunization | JP_Immunization | 予防接種情報 |
| Coverage | JP_Coverage | 保険・公費情報 |
| Specimen | JP_Specimen_Common | 検体情報 |

### 日本固有の拡張機能

- **患者情報**: 人種情報、カナ名表記
- **組織情報**: 都道府県番号、保険医療機関番号
- **保険情報**: 保険証記号・番号・枝番
- **薬剤情報**: 成分情報、投与方法詳細
- **病名情報**: 転帰、修飾語
- **検査情報**: 心電図、内視鏡検査の詳細分類

### JP Core固有の検索パラメータ

- `jp-kana-sort`: 患者のカナ名ソート
- `prefecture-no`: 組織の都道府県番号検索
- `insurance-organization-no`: 保険医療機関番号検索
- `insured-person-symbol`: 保険証記号検索
- `insured-person-number`: 保険証番号検索
- `insured-person-sub-number`: 保険証枝番検索
- `medication-start`: 薬剤処方開始日検索

## 🚀 クイックスタート

### 前提条件

- Node.js 22 (AWS Lambda nodejs22.x対応)
- AWS CLI設定済み
- AWS CDK v2

### セットアップ

```bash
# リポジトリのクローン
git clone https://github.com/hiroykub/fhir-works-on-aws.git
cd fhir-works-on-aws

# Node.js バージョン設定
nvm use

# 依存関係のインストール
rush install

# ビルド
rush build

# デプロイ（ap-northeast-1リージョン）
cd solutions/deployment
rushx deploy
```

### JP Core リソースのテスト

```bash
# JP Core患者データの作成例
curl -X POST "https://YOUR-API-ENDPOINT/Patient" \
  -H "Content-Type: application/fhir+json" \
  -d @jp-core-integration/sample-jp-patient.json

# カナ名でのソート検索
curl "https://YOUR-API-ENDPOINT/Patient?_sort=jp-kana-sort"

# 都道府県番号での組織検索
curl "https://YOUR-API-ENDPOINT/Organization?prefecture-no=13"
```

## 📚 ドキュメント

### JP Core統合関連
- [JP Core統合ガイド](./JP-CORE-INTEGRATION.md) - 詳細な実装ガイド
- [JP Core統合サマリー](./jp-core-integration/INTEGRATION_SUMMARY.md) - 統合概要
- [JP Core変更履歴](./CHANGELOG-JP-CORE.md) - バージョン履歴
- [セットアップガイド](./README-SETUP.md) - 環境構築手順

### 公式ドキュメント
- [JP Core FHIR Implementation Guide](https://jpfhir.jp/fhir/core/1.2.0/) - 公式仕様
- [日本医療情報学会FHIR研究会](http://jpfhir.jp/) - 策定組織

### オリジナルFHIR Works on AWS
- [FWoA Implementation Guide](./FHIR%20Works%20on%20AWS%20Implementation%20Guide%20-%2024-MAR-2023%20-%20v6.0.0.pdf)
- [deployment](./solutions/deployment/README.md)
- [smart-deployment](./solutions/smart-deployment/README.md)
- [authz-rbac](./fwoa-core/authz-rbac/README.md)
- [authz-smart](./fwoa-core/authz-smart/README.md)
- [interface](./fwoa-core/interface/README.md)
- [persistence-ddb](./fwoa-core/persistence-ddb/README.md)
- [routing](./fwoa-core/routing/README.md)
- [search-es](./fwoa-core/search-es/README.md)

## 🔧 開発・カスタマイズ

### JP Core設定ファイル

- `jp-core-integration/jp-core-config.ts`: JP Coreプロファイル設定
- `jp-core-integration/jp-core-loader.ts`: リソース動的ローダー
- `solutions/deployment/src/jp-core-config.ts`: デプロイメント設定

### サンプルデータ

- `jp-core-integration/sample-jp-patient.json`: JP Core患者サンプル
- `jp-core-integration/sample-jp-organization.json`: JP Core組織サンプル

## ⚠️ 重要な注意事項

1. **FHIR Works on AWS EOL**: オリジナルのFHIR Works on AWSは2024年1月31日にEnd of Lifeを迎えています
2. **本統合版の位置づけ**: これは非公式の統合版であり、学習・研究目的での使用を想定しています
3. **本番環境での使用**: 本番環境では[AWS HealthLake](https://aws.amazon.com/healthlake/)の使用を推奨します
4. **JP Core対応**: JP Core v1.2.0（FHIR R4.0.1ベース）に対応

---

FHIR Works on AWS is reaching end of life and will no longer be available starting on January 31, 2024 — the End of Life (EOL) date. Customers will be able to use FHIR Works on AWS until the EOL date, at which time the FHIR Works on AWS solution repository will be made read-only and archived for customers.

### Will there be any new feature releases for FHIR Works on AWS?

No. As the service is reaching EOL, we will not release any new features. However, we will continue to make security improvements and manage FHIR Works on AWS as expected until the EOL date. After the EOL date, FHIR Works on AWS will no longer receive any new feature updates, bug fixes or security updates from AWS. After the EOL date, customers who continue to use the software are responsible for the maintenance of the software and its dependencies.

### Where should I migrate to?

AWS HealthLake is a HIPAA-eligible service that provides FHIR APIs that help healthcare and life sciences companies securely store, transform, transact, and analyze health data in minutes to give a chronological view at the patient and population-level. AWS HealthLake natively achieved feature parity with FHIR Works on AWS including SMART on FHIR and Bulk FHIR capabilities. Further, AWS HealthLake can support customer conformance with 21st Century Cures Act for patient access and interoperability requirements through a fully managed FHIR server.

AWS has released a migration tool in the FHIR Works on AWS GitHub repository to enable migration to Amazon HealthLake. The migration tool is a collection of scripts that automates the export of FHIR resources from FHIR Works on AWS and imports them into Amazon HealthLake.

### What support is available?

Customers using FHIR Works on AWS can now move their workloads to AWS HealthLake leveraging the migration tool provided by AWS. Customers will be supported for migration from FHIR Works to an AWS Service such as AWS HealthLake beyond EOL. For you prefer not to migrate to AWS HealthLake or do not have AWS HealthLake support in your region, please contact your AWS account team for alternatives. If you have any questions regarding migration support, please reach out to AWS at fwoa-migration-support@amazon.com.

## Maintenance Notice

FHIR Works on AWS has been moved to maintenance mode. While in maintenance, we will not add any new features to this solution. All security issues should be reported directly to AWS Security at [aws-security@amazon.com](mailto:security@amazon.com). If you are new to this solution, we advise you to explore using [HealthLake](https://aws.amazon.com/healthlake), which is our managed service for building FHIR based transactional and analytics applications. You can get started by contacting your AWS Account team. If you are an existing customer of FHIR Works on AWS, and have additional questions or need immediate help, please reach out to [fwoa-migration-support@amazon.com](mailto:fwoa-migration-support@amazon.com) or contact your AWS Account team.

The FHIR Works on AWS solution helps software engineers at independent software vendors,
system integrators, and healthcare information technology teams to enhance their own products.
Using this solution, they can transfer medical records to both mobile devices and web portals in
minutes rather than days or hours by integrating with the [Fast Healthcare Interoperability
Resources (FHIR)](https://www.hl7.org/implement/standards/product_brief.cfm?product_id=491) standard APIs. The FHIR standard was developed by [Health Level Seven
International (HL7)](https://www.hl7.org/) to improve the exchange of health data between software systems such as
practice management, electronic health records, billing, and data exchange interfaces. It uses a
serverless FHIR API that supports FHIR resource types and operations to help healthcare providers
leverage the FHIR standard to manage healthcare records. It is a reference implementation,
designed to be extensible.

To learn more about FWoA, download the [FWoA Implementation Guide](./FHIR%20Works%20on%20AWS%20Implementation%20Guide%20-%2024-MAR-2023%20-%20v6.0.0.pdf) and see the following README files for individual FWoA packages:

and see the following README files for individual FWoA packages:

- [deployment](./solutions/deployment/README.md)
- [smart-deployment](./solutions/smart-deployment/README.md)
- [authz-rbac](./fwoa-core/authz-rbac/README.md)
- [authz-smart](./fwoa-core/authz-smart/README.md)
- [interface](./fwoa-core/interface/README.md)
- [persistence-ddb](./fwoa-core/persistence-ddb/README.md)
- [routing](./fwoa-core/routing/README.md)
- [search-es](./fwoa-core/search-es/README.md)

## Contributing Guidelines

Thank you for your interest in contributing to our project. Whether it's a bug report, new feature, correction, or additional documentation,
we greatly value feedback and contributions from our community.

Please review the [Contributing Guidelines](CONTRIBUTING.md) before submitting any issues or pull requests to ensure we have all the necessary information to effectively
respond to your bug report or contribution.

## Code of Conduct

This project has adopted the [Amazon Open Source Code of Conduct](https://aws.github.io/code-of-conduct).
For more information see the [Code of Conduct FAQ](https://aws.github.io/code-of-conduct-faq) or contact
opensource-codeofconduct@amazon.com with any additional questions or comments.

## Security issue notifications

If you discover a potential security issue in this project we ask that you notify AWS/Amazon Security via our [vulnerability reporting page](http://aws.amazon.com/security/vulnerability-reporting/). Please do **not** create a public github issue.

## Licensing

This project is licensed under the Apache-2.0 license.

For more information, see the [LICENSE](LICENSE) file. If you choose to contribute, we will ask you to confirm your contribution's license.

This solution collects anonymous operational metrics to help AWS improve the quality and features of the solution. For more information, including how to disable this capability, please see the [FWoA Implementation Guide](https://docs.aws.amazon.com/solutions/latest/fhir-works-on-aws/welcome.html)
