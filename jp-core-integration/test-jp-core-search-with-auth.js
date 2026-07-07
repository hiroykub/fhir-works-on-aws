/*
 * JP Core Search Parameters Test with Cognito Authentication
 */

const AWS = require('aws-sdk');
const https = require('https');
const http = require('http');

// Configuration from environment variables (do NOT hardcode secrets).
// Set these before running, e.g.:
//   export COGNITO_CLIENT_ID=... COGNITO_USERNAME=... COGNITO_PASSWORD=... API_KEY=... FHIR_BASE_URL=...
const COGNITO_CLIENT_ID = process.env.COGNITO_CLIENT_ID;
const COGNITO_USERNAME = process.env.COGNITO_USERNAME;
const COGNITO_PASSWORD = process.env.COGNITO_PASSWORD;
const AWS_REGION = process.env.AWS_REGION || 'ap-northeast-1';
const API_KEY = process.env.API_KEY;
const FHIR_BASE_URL = process.env.FHIR_BASE_URL;

if (!COGNITO_CLIENT_ID || !COGNITO_USERNAME || !COGNITO_PASSWORD || !API_KEY || !FHIR_BASE_URL) {
  console.error(
    'Missing required env vars. Please set COGNITO_CLIENT_ID, COGNITO_USERNAME, COGNITO_PASSWORD, API_KEY and FHIR_BASE_URL.'
  );
  process.exit(1);
}

// Configure AWS SDK
AWS.config.update({ region: AWS_REGION });
const cognito = new AWS.CognitoIdentityServiceProvider();

// JP Core Search Parameters to test
const jpCoreSearchParameters = [
  {
    name: 'jp-patient-kanasort-sp',
    resource: 'Patient',
    parameter: '_sort=jp-kana-sort',
    description: 'Patientリソースをカナ名称でソートするための検索'
  },
  {
    name: 'jp-organization-prefectureno-sp',
    resource: 'Organization',
    parameter: 'jp-prefecture-no=13',
    description: 'OrganizationリソースのPrefectureNo(都道府県番号)に関する検索'
  },
  {
    name: 'jp-organization-insuranceorganizationno-sp',
    resource: 'Organization',
    parameter: 'jp-insurance-organization-no=1234567',
    description: 'OrganizationリソースのInsuranceOrganizationNo(保険医療機関番号)に関する検索'
  },
  {
    name: 'jp-coverage-insuredpersonnumber-sp',
    resource: 'Coverage',
    parameter: 'jp-insured-person-number=12345678',
    description: 'CoverageリソースのInsuredPersonNumber(健康保険における被保険者証番号)に関する検索'
  }
];

async function getCognitoToken() {
  console.log('🔐 Authenticating with Cognito...');
  
  try {
    const authParams = {
      ClientId: COGNITO_CLIENT_ID,
      AuthFlow: 'USER_PASSWORD_AUTH',
      AuthParameters: {
        USERNAME: COGNITO_USERNAME,
        PASSWORD: COGNITO_PASSWORD
      }
    };
    
    console.log(`   Client ID: ${COGNITO_CLIENT_ID}`);
    console.log(`   Username: ${COGNITO_USERNAME}`);
    console.log(`   Region: ${AWS_REGION}`);
    
    const result = await cognito.initiateAuth(authParams).promise();
    
    if (result.AuthenticationResult && result.AuthenticationResult.IdToken) {
      console.log('   ✅ Authentication successful');
      console.log(`   🎫 Token obtained (${result.AuthenticationResult.IdToken.substring(0, 20)}...)`);
      return result.AuthenticationResult.IdToken;
    } else {
      throw new Error('No IdToken in authentication result');
    }
  } catch (error) {
    console.log(`   ❌ Authentication failed: ${error.message}`);
    throw error;
  }
}

function makeAuthenticatedRequest(url, token) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'Accept': 'application/fhir+json',
        'Content-Type': 'application/fhir+json',
        'Authorization': `Bearer ${token}`,
        'x-api-key': API_KEY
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
    
    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    req.end();
  });
}

async function testJPCoreSearchWithAuth() {
  console.log('🇯🇵 Testing JP Core Search Parameters with Authentication\n');
  console.log(`FHIR Base URL: ${FHIR_BASE_URL}\n`);
  
  const results = {
    totalTests: 0,
    passedTests: 0,
    failedTests: 0,
    errors: [],
    searchResults: []
  };
  
  let token;
  
  try {
    // Get Cognito token
    token = await getCognitoToken();
  } catch (error) {
    console.log('❌ Failed to authenticate. Cannot proceed with tests.');
    return;
  }
  
  console.log('\n📡 Test 1: Basic FHIR Server Connectivity with Auth');
  try {
    const response = await makeAuthenticatedRequest(`${FHIR_BASE_URL}/metadata`, token);
    if (response.status === 200) {
      console.log('   ✅ FHIR server is accessible with authentication');
      console.log(`   📋 Server: ${response.data.software?.name || 'Unknown'}`);
      console.log(`   🔖 Version: ${response.data.fhirVersion || 'Unknown'}`);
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
  
  // Test 2: Standard FHIR Search with Auth
  console.log('\n🔍 Test 2: Standard FHIR Search with Authentication');
  const standardSearches = [
    { resource: 'Patient', query: '', description: 'All patients' },
    { resource: 'Organization', query: '', description: 'All organizations' },
    { resource: 'Observation', query: '', description: 'All observations' }
  ];
  
  for (const search of standardSearches) {
    try {
      const url = `${FHIR_BASE_URL}/${search.resource}${search.query ? '?' + search.query : ''}`;
      const response = await makeAuthenticatedRequest(url, token);
      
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
  
  // Test 3: Create Test Data for JP Core Search
  console.log('\n📝 Test 3: Create Test Data for JP Core Search');
  
  const testPatient = {
    "resourceType": "Patient",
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
    "gender": "male",
    "birthDate": "1990-01-01"
  };
  
  const testOrganization = {
    "resourceType": "Organization",
    "meta": {
      "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Organization"]
    },
    "active": true,
    "name": "東京総合病院テスト",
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
  };
  
  // Create test resources
  try {
    console.log('   📤 Creating test Patient...');
    const patientResponse = await createResource('Patient', testPatient, token);
    if (patientResponse.status === 201) {
      console.log(`   ✅ Test Patient created: ${patientResponse.data.id}`);
      results.passedTests++;
    } else {
      console.log(`   ⚠️  Patient creation: HTTP ${patientResponse.status}`);
      results.failedTests++;
    }
    results.totalTests++;
    
    console.log('   📤 Creating test Organization...');
    const orgResponse = await createResource('Organization', testOrganization, token);
    if (orgResponse.status === 201) {
      console.log(`   ✅ Test Organization created: ${orgResponse.data.id}`);
      results.passedTests++;
    } else {
      console.log(`   ⚠️  Organization creation: HTTP ${orgResponse.status}`);
      results.failedTests++;
    }
    results.totalTests++;
    
  } catch (error) {
    console.log(`   ❌ Error creating test data: ${error.message}`);
    results.failedTests += 2;
    results.totalTests += 2;
  }
  
  // Test 4: JP Core Extended Search Parameters
  console.log('\n🇯🇵 Test 4: JP Core Extended Search Parameters');
  
  for (const searchParam of jpCoreSearchParameters) {
    console.log(`\n   🔍 Testing: ${searchParam.name}`);
    console.log(`      Resource: ${searchParam.resource}`);
    console.log(`      Description: ${searchParam.description}`);
    
    try {
      const url = `${FHIR_BASE_URL}/${searchParam.resource}?${searchParam.parameter}`;
      console.log(`      URL: ${url}`);
      
      const response = await makeAuthenticatedRequest(url, token);
      
      if (response.status === 200) {
        if (response.data.resourceType === 'Bundle') {
          const total = response.data.total || 0;
          console.log(`      ✅ Search successful: ${total} resources found`);
          
          // Check if we got any results
          if (total > 0 && response.data.entry) {
            console.log(`      📊 Sample result: ${response.data.entry[0].resource.resourceType}/${response.data.entry[0].resource.id}`);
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
        console.log(`      💡 This indicates JP Core search parameters need to be implemented`);
        results.failedTests++;
        results.errors.push(`${searchParam.name}: Parameter not supported (HTTP 400)`);
      } else {
        console.log(`      ❌ HTTP ${response.status}`);
        if (response.data.issue) {
          console.log(`      📝 Error: ${response.data.issue[0]?.details?.text || 'Unknown error'}`);
        }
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
    
    console.log('\n💡 Next Steps for JP Core Search Implementation:');
    console.log('   1. Add JP Core SearchParameter resources to FHIR Works configuration');
    console.log('   2. Update ElasticSearch mappings to index JP Core extension fields');
    console.log('   3. Implement search handlers for JP Core-specific parameters');
    console.log('   4. Update CapabilityStatement to advertise JP Core search capabilities');
  }
  
  return results;
}

async function createResource(resourceType, resource, token) {
  return new Promise((resolve, reject) => {
    const url = new URL(`${FHIR_BASE_URL}/${resourceType}`);
    const postData = JSON.stringify(resource);
    
    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname,
      method: 'POST',
      headers: {
        'Accept': 'application/fhir+json',
        'Content-Type': 'application/fhir+json',
        'Authorization': `Bearer ${token}`,
        'x-api-key': API_KEY,
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    const req = https.request(options, (res) => {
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
    
    req.setTimeout(15000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    req.write(postData);
    req.end();
  });
}

// Run the authenticated search tests
testJPCoreSearchWithAuth().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});