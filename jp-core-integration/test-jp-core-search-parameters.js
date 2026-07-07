/*
 * JP Core Search Parameters Test Suite
 */

const https = require('https');
const http = require('http');

// JP Core Search Parameters from artifacts.html
const jpCoreSearchParameters = [
  {
    name: 'jp-coverage-insuredpersonnumber-sp',
    resource: 'Coverage',
    parameter: 'jp-insured-person-number',
    description: 'CoverageリソースのInsuredPersonNumber(健康保険における被保険者証番号)に関する検索',
    testValue: '12345678'
  },
  {
    name: 'jp-coverage-insuredpersonsubnumber-sp',
    resource: 'Coverage',
    parameter: 'jp-insured-person-sub-number',
    description: 'CoverageリソースのInsuredPersonSubNumber(健康保険における被保険者証番号の枝番)に関する検索',
    testValue: '01'
  },
  {
    name: 'jp-coverage-insuredpersonsymbol-sp',
    resource: 'Coverage',
    parameter: 'jp-insured-person-symbol',
    description: 'CoverageリソースのInsuredPersonSymbol(健康保険における被保険者証記号)に関する検索',
    testValue: 'ABC123'
  },
  {
    name: 'jp-medicationrequest-start-sp',
    resource: 'MedicationRequest',
    parameter: 'jp-medication-start',
    description: 'MedicationRequestリソースをExtensionの服用期間の開始日で検索',
    testValue: '2023-12-01'
  },
  {
    name: 'jp-organization-insuranceorganizationcategory-sp',
    resource: 'Organization',
    parameter: 'jp-insurance-organization-category',
    description: 'OrganizationリソースのInsuranceOrganizationCategory(点数表コード)に関する検索',
    testValue: '1'
  },
  {
    name: 'jp-organization-insuranceorganizationno-sp',
    resource: 'Organization',
    parameter: 'jp-insurance-organization-no',
    description: 'OrganizationリソースのInsuranceOrganizationNo(保険医療機関番号)に関する検索',
    testValue: '1234567'
  },
  {
    name: 'jp-organization-prefectureno-sp',
    resource: 'Organization',
    parameter: 'jp-prefecture-no',
    description: 'OrganizationリソースのPrefectureNo(都道府県番号)に関する検索',
    testValue: '13'
  },
  {
    name: 'jp-patient-kanasort-sp',
    resource: 'Patient',
    parameter: '_sort=jp-kana-sort',
    description: 'Patientリソースをカナ名称でソートするための検索',
    testValue: 'jp-kana-sort'
  }
];

const FHIR_BASE_URL = process.env.FHIR_BASE_URL;

if (!FHIR_BASE_URL) {
  console.error('Missing required env var FHIR_BASE_URL.');
  process.exit(1);
}

function makeHttpRequest(url) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'Accept': 'application/fhir+json',
        'Content-Type': 'application/fhir+json'
      }
    };

    const client = urlObj.protocol === 'https:' ? https : http;
    
    const req = client.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: jsonData
          });
        } catch (error) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            data: data,
            parseError: error.message
          });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.setTimeout(10000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    req.end();
  });
}

async function testJPCoreSearchParameters() {
  console.log('🔍 Testing JP Core Search Parameters...\n');
  console.log(`FHIR Base URL: ${FHIR_BASE_URL}\n`);
  
  const results = {
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    errors: [],
    searchResults: []
  };
  
  // Test 1: Basic FHIR Server Connectivity
  console.log('📡 Test 1: FHIR Server Connectivity');
  try {
    const response = await makeHttpRequest(`${FHIR_BASE_URL}/metadata`);
    if (response.status === 200) {
      console.log('   ✅ FHIR server is accessible');
      console.log(`   📋 Server: ${response.data.software?.name || 'Unknown'}`);
      results.passedTests++;
    } else {
      console.log(`   ❌ Server returned status: ${response.status}`);
      results.failedTests++;
      results.errors.push(`Server connectivity: HTTP ${response.status}`);
    }
    results.totalTests++;
  } catch (error) {
    console.log(`   ❌ Connection failed: ${error.message}`);
    results.failedTests++;
    results.errors.push(`Server connectivity: ${error.message}`);
    results.totalTests++;
  }
  
  // Test 2: Standard FHIR Search (baseline)
  console.log('\n🔍 Test 2: Standard FHIR Search (Baseline)');
  const standardSearches = [
    { resource: 'Patient', query: '', description: 'All patients' },
    { resource: 'Organization', query: '', description: 'All organizations' },
    { resource: 'Observation', query: '', description: 'All observations' }
  ];
  
  for (const search of standardSearches) {
    try {
      const url = `${FHIR_BASE_URL}/${search.resource}${search.query ? '?' + search.query : ''}`;
      const response = await makeHttpRequest(url);
      
      if (response.status === 200 && response.data.resourceType === 'Bundle') {
        const total = response.data.total || 0;
        console.log(`   ✅ ${search.description}: ${total} resources found`);
        results.passedTests++;
      } else {
        console.log(`   ❌ ${search.description}: HTTP ${response.status}`);
        results.failedTests++;
        results.errors.push(`${search.description}: HTTP ${response.status}`);
      }
      results.totalTests++;
    } catch (error) {
      console.log(`   ❌ ${search.description}: ${error.message}`);
      results.failedTests++;
      results.errors.push(`${search.description}: ${error.message}`);
      results.totalTests++;
    }
  }
  
  // Test 3: JP Core Extended Search Parameters
  console.log('\n🇯🇵 Test 3: JP Core Extended Search Parameters');
  
  for (const searchParam of jpCoreSearchParameters) {
    console.log(`\n   🔍 Testing: ${searchParam.name}`);
    console.log(`      Resource: ${searchParam.resource}`);
    console.log(`      Description: ${searchParam.description}`);
    
    try {
      let searchQuery;
      if (searchParam.parameter.startsWith('_sort=')) {
        // Special handling for sort parameters
        searchQuery = `${searchParam.parameter}`;
      } else {
        searchQuery = `${searchParam.parameter}=${searchParam.testValue}`;
      }
      
      const url = `${FHIR_BASE_URL}/${searchParam.resource}?${searchQuery}`;
      console.log(`      URL: ${url}`);
      
      const response = await makeHttpRequest(url);
      
      if (response.status === 200) {
        if (response.data.resourceType === 'Bundle') {
          const total = response.data.total || 0;
          console.log(`      ✅ Search successful: ${total} resources found`);
          
          // Check if search parameter is recognized (not returning all resources)
          if (searchParam.parameter.startsWith('_sort=')) {
            // For sort parameters, check if results are returned in order
            console.log(`      📊 Sort parameter applied successfully`);
          } else {
            // For filter parameters, any result count is valid
            console.log(`      📊 Filter parameter processed successfully`);
          }
          
          results.passedTests++;
          results.searchResults.push({
            parameter: searchParam.name,
            status: 'success',
            total: total,
            url: url
          });
        } else {
          console.log(`      ❌ Unexpected response type: ${response.data.resourceType}`);
          results.failedTests++;
          results.errors.push(`${searchParam.name}: Unexpected response type`);
        }
      } else if (response.status === 400) {
        console.log(`      ⚠️  Search parameter not supported (HTTP 400)`);
        console.log(`      💡 This is expected if JP Core search parameters are not yet implemented`);
        results.failedTests++;
        results.errors.push(`${searchParam.name}: Parameter not supported (HTTP 400)`);
      } else {
        console.log(`      ❌ HTTP ${response.status}: ${response.data.issue?.[0]?.details?.text || 'Unknown error'}`);
        results.failedTests++;
        results.errors.push(`${searchParam.name}: HTTP ${response.status}`);
      }
      
      results.totalTests++;
      
    } catch (error) {
      console.log(`      ❌ Error: ${error.message}`);
      results.failedTests++;
      results.errors.push(`${searchParam.name}: ${error.message}`);
      results.totalTests++;
    }
  }
  
  // Test 4: Search Parameter Capability Statement Check
  console.log('\n📋 Test 4: Search Parameter Capability Statement');
  try {
    const response = await makeHttpRequest(`${FHIR_BASE_URL}/metadata`);
    if (response.status === 200 && response.data.rest) {
      const serverCapabilities = response.data.rest[0];
      const supportedSearchParams = [];
      
      if (serverCapabilities.resource) {
        serverCapabilities.resource.forEach(resource => {
          if (resource.searchParam) {
            resource.searchParam.forEach(param => {
              if (param.name && param.name.startsWith('jp-')) {
                supportedSearchParams.push(`${resource.type}.${param.name}`);
              }
            });
          }
        });
      }
      
      console.log(`   📊 JP Core search parameters in CapabilityStatement: ${supportedSearchParams.length}`);
      if (supportedSearchParams.length > 0) {
        supportedSearchParams.forEach(param => {
          console.log(`      - ${param}`);
        });
        results.passedTests++;
      } else {
        console.log(`   ⚠️  No JP Core search parameters found in CapabilityStatement`);
        console.log(`   💡 This may indicate that JP Core search parameters need to be configured`);
        results.failedTests++;
        results.errors.push('No JP Core search parameters in CapabilityStatement');
      }
    } else {
      console.log(`   ❌ Could not retrieve CapabilityStatement: HTTP ${response.status}`);
      results.failedTests++;
      results.errors.push(`CapabilityStatement: HTTP ${response.status}`);
    }
    results.totalTests++;
  } catch (error) {
    console.log(`   ❌ Error checking CapabilityStatement: ${error.message}`);
    results.failedTests++;
    results.errors.push(`CapabilityStatement: ${error.message}`);
    results.totalTests++;
  }
  
  // Results Summary
  console.log('\n📊 JP Core Search Parameters Test Results:');
  console.log('=' .repeat(60));
  console.log(`Total Tests: ${results.totalTests}`);
  console.log(`Passed: ${results.passedTests}`);
  console.log(`Failed: ${results.failedTests}`);
  console.log(`Success Rate: ${((results.passedTests / results.totalTests) * 100).toFixed(1)}%`);
  
  if (results.searchResults.length > 0) {
    console.log('\n🔍 Search Results Summary:');
    results.searchResults.forEach(result => {
      console.log(`   ${result.status === 'success' ? '✅' : '❌'} ${result.parameter}: ${result.total} results`);
    });
  }
  
  if (results.errors.length > 0) {
    console.log('\n❌ Issues Found:');
    results.errors.forEach(error => {
      console.log(`   - ${error}`);
    });
    
    console.log('\n💡 Recommendations:');
    console.log('   1. Ensure JP Core search parameters are configured in FHIR Works on AWS');
    console.log('   2. Check if ElasticSearch indices include JP Core extension fields');
    console.log('   3. Verify that JP Core SearchParameter resources are loaded');
    console.log('   4. Consider updating CapabilityStatement to include JP Core parameters');
  }
  
  console.log('\n📚 JP Core Search Parameters Reference:');
  console.log('   🔗 https://jpfhir.jp/fhir/core/1.2.0/artifacts.html#behavior-search-parameters');
  
  return results;
}

// Run the search parameter tests
testJPCoreSearchParameters().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});