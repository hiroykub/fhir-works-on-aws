/*
 * JP Core Search Parameters Local Configuration Test
 */

const fs = require('fs');
const path = require('path');

function testJPCoreSearchConfiguration() {
  console.log('🔍 Testing JP Core Search Parameters Configuration...\n');
  
  const results = {
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    searchParameters: [],
    recommendations: []
  };
  
  // Test 1: Check JP Core SearchParameter Resources
  console.log('📋 Test 1: JP Core SearchParameter Resources');
  try {
    const packagePath = path.join(__dirname, 'package');
    if (fs.existsSync(packagePath)) {
      const files = fs.readdirSync(packagePath);
      const searchParamFiles = files.filter(file => 
        file.includes('SearchParameter') && file.endsWith('.json')
      );
      
      console.log(`   📄 Found ${searchParamFiles.length} SearchParameter files`);
      
      searchParamFiles.forEach(file => {
        try {
          const filePath = path.join(packagePath, file);
          const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
          
          if (content.resourceType === 'SearchParameter') {
            results.searchParameters.push({
              name: content.name,
              code: content.code,
              base: content.base,
              type: content.type,
              description: content.description,
              url: content.url
            });
            
            console.log(`      ✅ ${content.name} (${content.code})`);
            console.log(`         Base: ${content.base?.join(', ')}`);
            console.log(`         Type: ${content.type}`);
            console.log(`         URL: ${content.url}`);
            console.log('');
          }
        } catch (error) {
          console.log(`      ❌ Error parsing ${file}: ${error.message}`);
        }
      });
      
      if (searchParamFiles.length > 0) {
        results.passedTests++;
      } else {
        results.failedTests++;
        results.recommendations.push('JP Core SearchParameter resources not found in package');
      }
    } else {
      console.log('   ❌ JP Core package directory not found');
      results.failedTests++;
      results.recommendations.push('JP Core package needs to be downloaded and extracted');
    }
    results.totalTests++;
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    results.failedTests++;
    results.totalTests++;
  }
  
  // Test 2: Check FHIR Works Configuration
  console.log('🔧 Test 2: FHIR Works Configuration');
  try {
    const configPath = path.join(__dirname, '..', 'solutions', 'deployment', 'src', 'jp-core-config.ts');
    if (fs.existsSync(configPath)) {
      const configContent = fs.readFileSync(configPath, 'utf8');
      
      // Check if search parameters are configured
      const hasSearchParams = configContent.includes('searchParameters') || 
                             configContent.includes('SearchParameter');
      
      if (hasSearchParams) {
        console.log('   ✅ JP Core configuration includes search parameters');
        results.passedTests++;
      } else {
        console.log('   ⚠️  JP Core configuration may not include search parameters');
        results.failedTests++;
        results.recommendations.push('Add JP Core SearchParameter resources to FHIR Works configuration');
      }
    } else {
      console.log('   ❌ JP Core configuration file not found');
      results.failedTests++;
      results.recommendations.push('JP Core configuration file needs to be created');
    }
    results.totalTests++;
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    results.failedTests++;
    results.totalTests++;
  }
  
  // Test 3: Generate Search Parameter Implementation
  console.log('🛠️  Test 3: Generate Search Parameter Implementation');
  try {
    const searchParamImplementation = generateSearchParameterImplementation(results.searchParameters);
    
    const outputPath = path.join(__dirname, 'jp-core-search-implementation.ts');
    fs.writeFileSync(outputPath, searchParamImplementation);
    
    console.log(`   ✅ Generated search parameter implementation: ${outputPath}`);
    console.log(`   📊 Implemented ${results.searchParameters.length} JP Core search parameters`);
    results.passedTests++;
    results.totalTests++;
  } catch (error) {
    console.log(`   ❌ Error generating implementation: ${error.message}`);
    results.failedTests++;
    results.totalTests++;
  }
  
  // Test 4: Create Test Data with JP Core Extensions
  console.log('📝 Test 4: Create Test Data with JP Core Extensions');
  try {
    const testData = createJPCoreTestData();
    
    const testDataPath = path.join(__dirname, 'jp-core-search-test-data.json');
    fs.writeFileSync(testDataPath, JSON.stringify(testData, null, 2));
    
    console.log(`   ✅ Created test data: ${testDataPath}`);
    console.log(`   📊 Generated ${testData.length} test resources with JP Core extensions`);
    results.passedTests++;
    results.totalTests++;
  } catch (error) {
    console.log(`   ❌ Error creating test data: ${error.message}`);
    results.failedTests++;
    results.totalTests++;
  }
  
  // Results Summary
  console.log('\n📊 JP Core Search Configuration Test Results:');
  console.log('=' .repeat(60));
  console.log(`Total Tests: ${results.totalTests}`);
  console.log(`Passed: ${results.passedTests}`);
  console.log(`Failed: ${results.failedTests}`);
  console.log(`Success Rate: ${((results.passedTests / results.totalTests) * 100).toFixed(1)}%`);
  
  if (results.searchParameters.length > 0) {
    console.log(`\n🔍 JP Core Search Parameters Found: ${results.searchParameters.length}`);
    results.searchParameters.forEach(param => {
      console.log(`   - ${param.name} (${param.code}) - ${param.base?.join(', ')}`);
    });
  }
  
  if (results.recommendations.length > 0) {
    console.log('\n💡 Recommendations:');
    results.recommendations.forEach(rec => {
      console.log(`   • ${rec}`);
    });
  }
  
  console.log('\n🚀 Next Steps:');
  console.log('   1. Review generated search parameter implementation');
  console.log('   2. Integrate JP Core SearchParameter resources into FHIR Works');
  console.log('   3. Update ElasticSearch mappings for JP Core extensions');
  console.log('   4. Test search functionality with generated test data');
  console.log('   5. Update CapabilityStatement to advertise JP Core search parameters');
}

function generateSearchParameterImplementation(searchParameters) {
  return `/*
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
${searchParameters.map(param => `  {
    name: "${param.name}",
    code: "${param.code}",
    base: ${JSON.stringify(param.base)},
    type: "${param.type}",
    description: "${param.description}",
    url: "${param.url}"
  }`).join(',\n')}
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
      "pattern": "[\\u3040-\\u309F]",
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
`;
}

function createJPCoreTestData() {
  return [
    {
      "resourceType": "Patient",
      "id": "jp-patient-search-test-001",
      "meta": {
        "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient"]
      },
      "name": [
        {
          "extension": [
            {
              "url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
              "valueCode": "SYL"
            }
          ],
          "use": "usual",
          "text": "ヤマダ タロウ",
          "family": "ヤマダ",
          "given": ["タロウ"]
        }
      ],
      "extension": [
        {
          "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Patient_Race",
          "valueCodeableConcept": {
            "coding": [
              {
                "system": "http://terminology.hl7.org/CodeSystem/v3-Race",
                "code": "2028-9",
                "display": "Asian"
              }
            ]
          }
        }
      ]
    },
    {
      "resourceType": "Organization",
      "id": "jp-organization-search-test-001",
      "meta": {
        "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Organization"]
      },
      "name": "東京総合病院",
      "extension": [
        {
          "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_PrefectureNo",
          "valueIdentifier": {
            "system": "urn:oid:1.2.392.100495.20.3.21",
            "value": "13"
          }
        },
        {
          "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_InsuranceOrganizationNo",
          "valueIdentifier": {
            "system": "urn:oid:1.2.392.100495.20.3.23",
            "value": "1234567"
          }
        }
      ]
    },
    {
      "resourceType": "Coverage",
      "id": "jp-coverage-search-test-001",
      "meta": {
        "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Coverage"]
      },
      "status": "active",
      "beneficiary": {
        "reference": "Patient/jp-patient-search-test-001"
      },
      "extension": [
        {
          "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Coverage_InsuredPersonNumber",
          "valueString": "12345678"
        },
        {
          "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Coverage_InsuredPersonSubNumber",
          "valueString": "01"
        },
        {
          "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Coverage_InsuredPersonSymbol",
          "valueString": "ABC123"
        }
      ]
    }
  ];
}

// Run the test
testJPCoreSearchConfiguration();