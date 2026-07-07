/*
 * JP Core Search Parameters Implementation
 * Generated automatically from JP Core v1.2.0 SearchParameter resources
 */

export interface JPCoreSearchParameter {
  name: string;
  code: string;
  base: string[];
  type: string;
  description: string;
  url: string;
  expression?: string;
}

export const jpCoreSearchParameters: JPCoreSearchParameter[] = [
  {
    name: "JP_Coverage_InsuredPersonNumber_SP",
    code: "jp-insured-personnumber",
    base: ["Coverage"],
    type: "string",
    description: "CoverageリソースのInsuredPersonNumber(健康保険における被保険者証番号)に関する検索を定義する。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_Coverage_InsuredPersonNumber_SP"
  },
  {
    name: "JP_Coverage_InsuredPersonSubNumber_SP",
    code: "jp-insured-personsubnumber",
    base: ["Coverage"],
    type: "string",
    description: "CoverageリソースのInsuredPersonSubNumber(健康保険における被保険者証番号の枝番)に関する検索を定義する。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_Coverage_InsuredPersonSubNumber_SP"
  },
  {
    name: "JP_Coverage_InsuredPersonSymbol_SP",
    code: "jp-insured-personsymbol",
    base: ["Coverage"],
    type: "string",
    description: "CoverageリソースのInsuredPersonSymbol(健康保険における被保険者証記号)に関する検索を定義する。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_Coverage_InsuredPersonSymbol_SP"
  },
  {
    name: "JP_MedicationRequest_Start_SP",
    code: "jp-medication-start",
    base: ["MedicationRequest"],
    type: "date",
    description: "MedicationRequestリソースをExtensionの服用期間の開始日で検索するパラメータを定義する。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_MedicationRequest_Start_SP"
  },
  {
    name: "JP_Organization_InsuranceOrganizationCategory_SP",
    code: "jp-insurance-organizationcategory",
    base: ["Organization"],
    type: "token",
    description: "OrganizationリソースのInsuranceOrganizationCategory(点数表コード)に関する検索を定義する。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_Organization_InsuranceOrganizationCategory_SP"
  },
  {
    name: "JP_Organization_InsuranceOrganizationNo_SP",
    code: "jp-insurance-organizationno",
    base: ["Organization"],
    type: "token",
    description: "OrganizationリソースのInsuranceOrganizationNo(保険医療機関番号)に関する検索を定義する。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_Organization_InsuranceOrganizationNo_SP"
  },
  {
    name: "JP_Organization_PrefectureNo_SP",
    code: "jp-prefectureno",
    base: ["Organization"],
    type: "token",
    description: "OrganizationリソースのPrefectureNo(都道府県番号)に関する検索を定義する。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_Organization_PrefectureNo_SP"
  },
  {
    name: "JP_Patient_KanaSort_SP",
    code: "jp-kana-sort",
    base: ["Patient"],
    type: "string",
    description: "Patientリソースをカナ名称でソートするための検索を定義する。検索に_sort=jp-kana-sortを指定すると、name.use=usualかつカナと指定されているname.text（フルネーム）を使ったソートを行う。",
    url: "http://jpfhir.jp/fhir/core/SearchParameter/JP_Patient_KanaSort_SP"
  }
];

// ElasticSearch mapping for JP Core extensions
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
  "extension.jp-organization-insurance-organization-category": {
    "type": "keyword"
  },
  
  // Coverage extensions
  "extension.jp-coverage-insured-person-number": {
    "type": "keyword"
  },
  "extension.jp-coverage-insured-person-sub-number": {
    "type": "keyword"
  },
  "extension.jp-coverage-insured-person-symbol": {
    "type": "keyword"
  },
  
  // MedicationRequest extensions
  "extension.jp-medication-start": {
    "type": "date"
  },
  
  // Patient name sorting (kana)
  "name.extension.jp-kana-sort": {
    "type": "keyword",
    "normalizer": "jp_kana_normalizer"
  }
};

// ElasticSearch analyzer for Japanese text
export const jpCoreElasticSearchAnalyzers = {
  "analyzer": {
    "jp_kana_analyzer": {
      "type": "custom",
      "tokenizer": "keyword",
      "filter": ["lowercase", "jp_kana_filter"]
    }
  },
  "normalizer": {
    "jp_kana_normalizer": {
      "type": "custom",
      "filter": ["lowercase"]
    }
  },
  "filter": {
    "jp_kana_filter": {
      "type": "pattern_replace",
      "pattern": "[\u3040-\u309F]",
      "replacement": ""
    }
  }
};

// Search parameter handlers
export class JPCoreSearchHandler {
  
  // Handle JP Core organization search parameters
  static handleOrganizationSearch(searchParams: any) {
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
    
    if (searchParams['jp-insurance-organization-no']) {
      queries.push({
        "nested": {
          "path": "extension",
          "query": {
            "bool": {
              "must": [
                { "term": { "extension.url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_InsuranceOrganizationNo" }},
                { "term": { "extension.valueIdentifier.value": searchParams['jp-insurance-organization-no'] }}
              ]
            }
          }
        }
      });
    }
    
    return queries;
  }
  
  // Handle JP Core patient kana sort
  static handlePatientKanaSort(sortParam: string) {
    if (sortParam === 'jp-kana-sort') {
      return {
        "name.extension.jp-kana-sort": {
          "order": "asc",
          "nested": {
            "path": "name.extension",
            "filter": {
              "term": { "name.extension.url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation" }
            }
          }
        }
      };
    }
    return null;
  }
  
  // Handle JP Core coverage search parameters
  static handleCoverageSearch(searchParams: any) {
    const queries = [];
    
    if (searchParams['jp-insured-person-number']) {
      queries.push({
        "nested": {
          "path": "extension",
          "query": {
            "bool": {
              "must": [
                { "term": { "extension.url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Coverage_InsuredPersonNumber" }},
                { "term": { "extension.valueString": searchParams['jp-insured-person-number'] }}
              ]
            }
          }
        }
      });
    }
    
    return queries;
  }
}
