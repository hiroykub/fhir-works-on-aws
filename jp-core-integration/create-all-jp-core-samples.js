/*
 * JP Core v1.2.0 All Resource Profiles Sample Generator
 */

const fs = require('fs');
const path = require('path');

// JP Core v1.2.0 Resource Profiles from artifacts.html
const jpCoreProfiles = [
  // Core Resources
  { name: 'Patient', profile: 'JP_Patient', description: '患者' },
  { name: 'Organization', profile: 'JP_Organization', description: '組織' },
  { name: 'Practitioner', profile: 'JP_Practitioner', description: '医療従事者' },
  { name: 'PractitionerRole', profile: 'JP_PractitionerRole', description: '医療従事者役割' },
  { name: 'Location', profile: 'JP_Location', description: '所在場所' },
  
  // Clinical Resources
  { name: 'Encounter', profile: 'JP_Encounter', description: '来院・入院情報' },
  { name: 'Condition', profile: 'JP_Condition', description: '病名・状態' },
  { name: 'AllergyIntolerance', profile: 'JP_AllergyIntolerance', description: 'アレルギー不耐症' },
  { name: 'FamilyMemberHistory', profile: 'JP_FamilyMemberHistory', description: '家族歴' },
  
  // Medication Resources
  { name: 'Medication', profile: 'JP_Medication', description: '薬剤' },
  { name: 'MedicationRequest', profile: 'JP_MedicationRequest', description: '薬剤処方' },
  { name: 'MedicationDispense', profile: 'JP_MedicationDispense', description: '薬剤調剤' },
  { name: 'MedicationAdministration', profile: 'JP_MedicationAdministration', description: '薬剤投与' },
  { name: 'MedicationStatement', profile: 'JP_MedicationStatement', description: '服薬状況' },
  
  // Observation Resources
  { name: 'Observation', profile: 'JP_Observation_Common', description: '観察・検査（共通）' },
  { name: 'Observation', profile: 'JP_Observation_LabResult', description: '検体検査結果' },
  { name: 'Observation', profile: 'JP_Observation_VitalSigns', description: 'バイタルサイン' },
  { name: 'Observation', profile: 'JP_Observation_BodyMeasurement', description: '身体計測' },
  { name: 'Observation', profile: 'JP_Observation_PhysicalExam', description: '身体所見' },
  { name: 'Observation', profile: 'JP_Observation_SocialHistory', description: '生活背景' },
  
  // Diagnostic Resources
  { name: 'DiagnosticReport', profile: 'JP_DiagnosticReport_Common', description: '診断レポート（共通）' },
  { name: 'DiagnosticReport', profile: 'JP_DiagnosticReport_LabResult', description: '検体検査レポート' },
  { name: 'DiagnosticReport', profile: 'JP_DiagnosticReport_Radiology', description: '放射線検査レポート' },
  { name: 'DiagnosticReport', profile: 'JP_DiagnosticReport_Endoscopy', description: '内視鏡検査レポート' },
  
  // Imaging Resources
  { name: 'ImagingStudy', profile: 'JP_ImagingStudy_Radiology', description: '放射線画像検査' },
  { name: 'ImagingStudy', profile: 'JP_ImagingStudy_Endoscopy', description: '内視鏡画像検査' },
  { name: 'Media', profile: 'JP_Media_Endoscopy', description: '内視鏡画像' },
  
  // Other Resources
  { name: 'Procedure', profile: 'JP_Procedure', description: '処置' },
  { name: 'Immunization', profile: 'JP_Immunization', description: '予防接種' },
  { name: 'Coverage', profile: 'JP_Coverage', description: '保険・公費' },
  { name: 'Specimen', profile: 'JP_Specimen_Common', description: '検体' },
  { name: 'ServiceRequest', profile: 'JP_ServiceRequest_Common', description: 'サービス要求' },
  
  // Provisional Resources
  { name: 'Binary', profile: 'JP_Binary', description: 'バイナリ（暫定）' },
  { name: 'CarePlan', profile: 'JP_CarePlan', description: 'ケアプラン（暫定）' },
  { name: 'Consent', profile: 'JP_Consent', description: '同意（暫定）' },
  { name: 'Device', profile: 'JP_Device', description: 'デバイス（暫定）' },
  { name: 'DocumentReference', profile: 'JP_DocumentReference', description: '文書参照（暫定）' },
  { name: 'RelatedPerson', profile: 'JP_RelatedPerson', description: '関連者（暫定）' },
  { name: 'ResearchStudy', profile: 'JP_ResearchStudy', description: '研究（暫定）' },
  { name: 'ResearchSubject', profile: 'JP_ResearchSubject', description: '研究対象者（暫定）' }
];

function createSampleData() {
  console.log('🏥 Creating JP Core v1.2.0 All Resource Samples...\n');
  
  const samplesDir = path.join(__dirname, 'samples');
  if (!fs.existsSync(samplesDir)) {
    fs.mkdirSync(samplesDir);
  }
  
  let createdCount = 0;
  let skippedCount = 0;
  
  jpCoreProfiles.forEach(({ name, profile, description }) => {
    const fileName = `sample-${profile.toLowerCase().replace(/_/g, '-')}.json`;
    const filePath = path.join(samplesDir, fileName);
    
    // Skip if file already exists
    if (fs.existsSync(filePath)) {
      console.log(`⏭️  Skipped: ${fileName} (already exists)`);
      skippedCount++;
      return;
    }
    
    const sampleData = generateSampleData(name, profile, description);
    
    try {
      fs.writeFileSync(filePath, JSON.stringify(sampleData, null, 2));
      console.log(`✅ Created: ${fileName} - ${description}`);
      createdCount++;
    } catch (error) {
      console.error(`❌ Error creating ${fileName}:`, error.message);
    }
  });
  
  console.log(`\n📊 Summary:`);
  console.log(`   Created: ${createdCount} files`);
  console.log(`   Skipped: ${skippedCount} files`);
  console.log(`   Total Profiles: ${jpCoreProfiles.length}`);
  
  // Create test runner
  createTestRunner();
}

function generateSampleData(resourceType, profile, description) {
  const baseUrl = 'http://jpfhir.jp/fhir/core/StructureDefinition/';
  
  const baseSample = {
    resourceType: resourceType,
    meta: {
      profile: [`${baseUrl}${profile}`]
    },
    id: `jp-${profile.toLowerCase().replace(/_/g, '-')}-example-001`,
    status: getDefaultStatus(resourceType)
  };
  
  // Add resource-specific fields
  switch (resourceType) {
    case 'Patient':
      return {
        ...baseSample,
        name: [
          {
            extension: [
              {
                url: "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
                valueCode: "IDE"
              }
            ],
            use: "official",
            text: "山田 太郎",
            family: "山田",
            given: ["太郎"]
          }
        ],
        gender: "male",
        birthDate: "1990-01-01"
      };
      
    case 'Organization':
      return {
        ...baseSample,
        active: true,
        name: "東京総合病院",
        telecom: [
          {
            system: "phone",
            value: "03-1234-5678"
          }
        ]
      };
      
    case 'Observation':
      return {
        ...baseSample,
        category: [
          {
            coding: [
              {
                system: "http://terminology.hl7.org/CodeSystem/observation-category",
                code: "vital-signs",
                display: "Vital Signs"
              }
            ]
          }
        ],
        code: {
          coding: [
            {
              system: "http://loinc.org",
              code: "8480-6",
              display: "Systolic blood pressure"
            }
          ],
          text: "収縮期血圧"
        },
        subject: {
          reference: "Patient/jp-patient-example-001"
        },
        effectiveDateTime: "2023-12-01T10:30:00+09:00",
        valueQuantity: {
          value: 120,
          unit: "mmHg",
          system: "http://unitsofmeasure.org",
          code: "mm[Hg]"
        }
      };
      
    default:
      // Add common fields for other resource types
      const commonFields = {};
      
      if (['Condition', 'AllergyIntolerance', 'Procedure'].includes(resourceType)) {
        commonFields.subject = { reference: "Patient/jp-patient-example-001" };
      }
      
      if (['MedicationRequest', 'MedicationDispense', 'MedicationAdministration'].includes(resourceType)) {
        commonFields.subject = { reference: "Patient/jp-patient-example-001" };
        commonFields.medicationReference = { reference: "Medication/jp-medication-example-001" };
      }
      
      if (resourceType === 'DiagnosticReport') {
        commonFields.subject = { reference: "Patient/jp-patient-example-001" };
        commonFields.code = {
          coding: [
            {
              system: "http://loinc.org",
              code: "11502-2",
              display: "Laboratory report"
            }
          ],
          text: "検査レポート"
        };
      }
      
      return {
        ...baseSample,
        ...commonFields
      };
  }
}

function getDefaultStatus(resourceType) {
  const statusMap = {
    'Patient': undefined,
    'Organization': undefined,
    'Practitioner': undefined,
    'Location': undefined,
    'Observation': 'final',
    'Condition': 'active',
    'AllergyIntolerance': 'active',
    'MedicationRequest': 'active',
    'MedicationDispense': 'completed',
    'MedicationAdministration': 'completed',
    'DiagnosticReport': 'final',
    'Procedure': 'completed',
    'Immunization': 'completed',
    'Encounter': 'finished'
  };
  
  return statusMap[resourceType];
}

function createTestRunner() {
  const testRunnerPath = path.join(__dirname, 'test-all-jp-core-samples.js');
  
  const testRunnerContent = `/*
 * JP Core v1.2.0 All Samples Test Runner
 */

const fs = require('fs');
const path = require('path');

function testAllJPCoreSamples() {
  try {
    console.log('🧪 Testing All JP Core v1.2.0 Samples...\\n');
    
    const samplesDir = path.join(__dirname, 'samples');
    
    if (!fs.existsSync(samplesDir)) {
      console.error('❌ Samples directory not found');
      return;
    }
    
    const sampleFiles = fs.readdirSync(samplesDir).filter(file => 
      file.startsWith('sample-') && file.endsWith('.json')
    );
    
    console.log(\`📁 Found \${sampleFiles.length} sample files\\n\`);
    
    let totalTests = 0;
    let passedTests = 0;
    let errors = [];
    
    sampleFiles.forEach(file => {
      try {
        const filePath = path.join(samplesDir, file);
        const sampleData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        console.log(\`📄 Testing: \${file}\`);
        console.log(\`   Resource: \${sampleData.resourceType}\`);
        console.log(\`   Profile: \${sampleData.meta.profile[0].split('/').pop()}\`);
        console.log(\`   ID: \${sampleData.id}\`);
        
        // Basic validation tests
        const tests = [
          {
            name: 'Has resourceType',
            test: () => !!sampleData.resourceType
          },
          {
            name: 'Has JP Core profile',
            test: () => sampleData.meta && sampleData.meta.profile && 
                       sampleData.meta.profile.some(p => p.includes('jpfhir.jp'))
          },
          {
            name: 'Has valid ID',
            test: () => !!sampleData.id
          },
          {
            name: 'Valid JSON structure',
            test: () => typeof sampleData === 'object'
          }
        ];
        
        tests.forEach(({ name, test }) => {
          totalTests++;
          const result = test();
          if (result) {
            passedTests++;
            console.log(\`   ✅ \${name}\`);
          } else {
            console.log(\`   ❌ \${name}\`);
            errors.push(\`\${file}: \${name}\`);
          }
        });
        
        console.log('');
        
      } catch (error) {
        console.error(\`❌ Error testing \${file}:\`, error.message);
        errors.push(\`\${file}: Parse error - \${error.message}\`);
      }
    });
    
    // Summary
    console.log('📊 Test Summary:');
    console.log(\`   Total Tests: \${totalTests}\`);
    console.log(\`   Passed: \${passedTests}\`);
    console.log(\`   Failed: \${totalTests - passedTests}\`);
    console.log(\`   Success Rate: \${((passedTests / totalTests) * 100).toFixed(1)}%\`);
    
    if (errors.length > 0) {
      console.log('\\n❌ Errors:');
      errors.forEach(error => console.log(\`   - \${error}\`));
    } else {
      console.log('\\n🎉 All tests passed!');
    }
    
  } catch (error) {
    console.error('❌ Error running tests:', error);
  }
}

// Run the tests
testAllJPCoreSamples();
`;
  
  fs.writeFileSync(testRunnerPath, testRunnerContent);
  console.log(`\n✅ Created test runner: test-all-jp-core-samples.js`);
}

// Run the generator
createSampleData();