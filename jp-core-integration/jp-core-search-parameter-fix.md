# JP Core SearchParameter 実装ガイド

## 🚫 **現在の問題**

FHIR Works on AWS (FWoA) は**標準SearchParameterのみ**をサポートしており、JP Core独自のSearchParameterは`InvalidSearchParameterError`で拒否されます。

## 🔧 **解決方法**

### 1. **FHIRSearchParametersRegistryの拡張**

JP Core SearchParameterを登録するため、FWoAのSearchParameterレジストリを拡張する必要があります。

```typescript
// jp-core-search-registry.ts
import { FHIRSearchParametersRegistry } from '@aws/fhir-works-on-aws-search-es';

export class JPCoreSearchParametersRegistry extends FHIRSearchParametersRegistry {
  constructor() {
    super();
    this.registerJPCoreSearchParameters();
  }

  private registerJPCoreSearchParameters() {
    // JP Core Patient kana sort
    this.registerSearchParameter('Patient', {
      name: 'jp-kana-sort',
      type: 'string',
      expression: 'Patient.name.where(use=\'usual\' and extension.url=\'http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation\' and extension.valueCode=\'SYL\').text'
    });

    // JP Core Organization prefecture number
    this.registerSearchParameter('Organization', {
      name: 'jp-prefecture-no',
      type: 'token',
      expression: 'Organization.extension.where(url=\'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_PrefectureNo\').valueIdentifier.value'
    });

    // 他のJP Core SearchParameterも同様に登録...
  }
}
```

### 2. **ElasticSearchマッピングの更新**

JP Core拡張フィールドをElasticSearchでインデックス化する必要があります。

```typescript
// jp-core-elasticsearch-mappings.ts
export const jpCoreElasticSearchMappings = {
  // Patient extensions
  "extension.jp-patient-race": {
    "type": "keyword"
  },
  
  // Organization extensions
  "extension.jp-organization-prefecture-no": {
    "type": "keyword"
  },
  "extension.jp-organization-insurance-organization-no": {
    "type": "keyword"
  },
  
  // Patient name kana sorting
  "name.extension.jp-kana-sort": {
    "type": "keyword",
    "normalizer": "jp_kana_normalizer"
  }
};
```

### 3. **検索ハンドラーの実装**

JP Core固有の検索ロジックを実装する必要があります。

```typescript
// jp-core-search-handlers.ts
export class JPCoreSearchHandlers {
  
  static handlePatientKanaSort(sortParam: string): any {
    if (sortParam === 'jp-kana-sort') {
      return {
        "name.extension.jp-kana-sort": {
          "order": "asc",
          "nested": {
            "path": "name.extension",
            "filter": {
              "bool": {
                "must": [
                  { "term": { "name.extension.url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation" }},
                  { "term": { "name.extension.valueCode": "SYL" }}
                ]
              }
            }
          }
        }
      };
    }
    return null;
  }

  static handleOrganizationPrefectureSearch(searchParams: any): any[] {
    const queries = [];
    
    if (searchParams['jp-prefecture-no']) {
      queries.push({
        "nested": {
          "path": "extension",
          "query": {
            "bool": {
              "must": [
                { "term": { "extension.url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_PrefectureNo" }},
                { "term": { "extension.valueIdentifier.value": searchParams['jp-prefecture-no'] }}
              ]
            }
          }
        }
      });
    }
    
    return queries;
  }
}
```

## 🚀 **実装手順**

### Phase 1: 設定ファイルの更新
1. JP Core SearchParameterリソースをFWoA設定に追加
2. ElasticSearchマッピングにJP Core拡張フィールドを追加
3. CapabilityStatementにJP Core SearchParameterを広告

### Phase 2: コードの拡張
1. FHIRSearchParametersRegistryを拡張してJP Core SearchParameterを登録
2. ElasticSearchServiceを拡張してJP Core検索ロジックを実装
3. 検索ハンドラーでJP Core固有の処理を追加

### Phase 3: テストと検証
1. JP Core SearchParameterの動作確認
2. パフォーマンステスト
3. 統合テスト

## 💡 **代替案**

### 短期的解決策
1. **プロキシレイヤー**: FWoAの前段でJP Core検索を標準検索に変換
2. **カスタムOperation**: JP Core検索を独自Operationとして実装
3. **拡張フィールド検索**: 標準の`extension`検索パラメータを使用

### 長期的解決策
1. **FWoAフォーク**: JP Core対応版のFWoAを作成
2. **HAPI FHIR**: より柔軟なFHIRサーバーに移行（JP Core対応可能）
3. **独自FHIR実装**: JP Core専用のFHIRサーバーを構築

## 📊 **影響範囲**

### 実装が必要な箇所
- `fwoa-core/search-es/src/FHIRSearchParametersRegistry.ts`
- `fwoa-core/search-es/src/elasticSearchService.ts`
- `solutions/deployment/src/jp-core-config.ts`
- ElasticSearchインデックステンプレート

### テストが必要な機能
- JP Core SearchParameter認識
- ElasticSearch検索クエリ生成
- ソート機能（カナ名）
- 拡張フィールド検索

## 🎯 **推奨アプローチ**

現在のFWoAを最小限の変更でJP Core対応させるため、**プロキシレイヤー**での実装を推奨します：

1. API Gatewayレベルでリクエストを変換
2. JP Core検索パラメータを標準検索に変換
3. レスポンスを適切にフォーマット

これにより、FWoAコアを変更せずにJP Core SearchParameterをサポートできます。