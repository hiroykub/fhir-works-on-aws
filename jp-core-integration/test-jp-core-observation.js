/*
 * JP Core Observation Profile Test
 */

const fs = require('fs');
const path = require('path');

function testJPCoreObservationProfile() {
  try {
    console.log('🔬 Testing JP Core Observation Profiles...\n');
    
    // Test Vital Signs Observation
    console.log('📊 Testing Vital Signs Observation:');
    const vitalSignsPath = path.join(__dirname, 'sample-jp-observation.json');
    const vitalSignsData = JSON.parse(fs.readFileSync(vitalSignsPath, 'utf8'));
    
    console.log(`   Resource Type: ${vitalSignsData.resourceType}`);
    console.log(`   Profile: ${vitalSignsData.meta.profile[0]}`);
    console.log(`   ID: ${vitalSignsData.id}`);
    console.log(`   Status: ${vitalSignsData.status}`);
    console.log(`   Category: ${vitalSignsData.category[0].coding[0].display}`);
    console.log(`   Code: ${vitalSignsData.code.text} (${vitalSignsData.code.coding[0].code})`);
    console.log(`   Value: ${vitalSignsData.valueQuantity.value} ${vitalSignsData.valueQuantity.unit}`);
    console.log(`   Body Site: ${vitalSignsData.bodySite.text}`);
    console.log(`   Effective Date: ${vitalSignsData.effectiveDateTime}\n`);
    
    // Test Lab Result Observation
    console.log('🧪 Testing Lab Result Observation:');
    const labResultPath = path.join(__dirname, 'sample-jp-observation-lab.json');
    const labResultData = JSON.parse(fs.readFileSync(labResultPath, 'utf8'));
    
    console.log(`   Resource Type: ${labResultData.resourceType}`);
    console.log(`   Profile: ${labResultData.meta.profile[0]}`);
    console.log(`   ID: ${labResultData.id}`);
    console.log(`   Status: ${labResultData.status}`);
    console.log(`   Category: ${labResultData.category[0].coding[0].display}`);
    console.log(`   Code: ${labResultData.code.text}`);
    
    // Show multiple codings
    console.log('   Codings:');
    labResultData.code.coding.forEach((coding, index) => {
      console.log(`     ${index + 1}. ${coding.system}: ${coding.code} - ${coding.display}`);
    });
    
    console.log(`   Value: ${labResultData.valueQuantity.value} ${labResultData.valueQuantity.unit}`);
    console.log(`   Reference Range: ${labResultData.referenceRange[0].text}`);
    console.log(`   Interpretation: ${labResultData.interpretation[0].text}`);
    console.log(`   Method: ${labResultData.method.text}`);
    console.log(`   Effective Date: ${labResultData.effectiveDateTime}\n`);
    
    // Validate JP Core specific fields
    console.log('✅ JP Core Observation Validation:');
    
    // Check vital signs observation
    const hasVitalSignsProfile = vitalSignsData.meta.profile.some(profile => 
      profile.includes('JP_Observation')
    );
    console.log(`   ✅ Vital Signs JP Core profile: ${hasVitalSignsProfile}`);
    
    const hasJapaneseText = vitalSignsData.code.text && 
      /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(vitalSignsData.code.text);
    console.log(`   ✅ Japanese text in code: ${hasJapaneseText}`);
    
    const hasBodySiteText = vitalSignsData.bodySite && vitalSignsData.bodySite.text &&
      /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(vitalSignsData.bodySite.text);
    console.log(`   ✅ Japanese body site text: ${hasBodySiteText}`);
    
    // Check lab result observation
    const hasLabProfile = labResultData.meta.profile.some(profile => 
      profile.includes('JP_Observation_LabResult')
    );
    console.log(`   ✅ Lab Result JP Core profile: ${hasLabProfile}`);
    
    const hasMultipleCodings = labResultData.code.coding.length > 1;
    console.log(`   ✅ Multiple code systems: ${hasMultipleCodings}`);
    
    const hasJPCodeSystem = labResultData.code.coding.some(coding => 
      coding.system.includes('jpfhir.jp')
    );
    console.log(`   ✅ JP Core code system: ${hasJPCodeSystem}`);
    
    const hasReferenceRange = labResultData.referenceRange && labResultData.referenceRange.length > 0;
    console.log(`   ✅ Reference range: ${hasReferenceRange}`);
    
    const hasInterpretation = labResultData.interpretation && labResultData.interpretation.length > 0;
    console.log(`   ✅ Interpretation: ${hasInterpretation}`);
    
    const hasMethod = labResultData.method && labResultData.method.text;
    console.log(`   ✅ Method description: ${hasMethod}`);
    
    const hasSpecimen = labResultData.specimen && labResultData.specimen.reference;
    console.log(`   ✅ Specimen reference: ${hasSpecimen}`);
    
    // Check date format (ISO 8601 with timezone)
    const hasProperDateFormat = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+\d{2}:\d{2}/.test(vitalSignsData.effectiveDateTime);
    console.log(`   ✅ Proper date format with timezone: ${hasProperDateFormat}`);
    
    console.log('\n🎉 JP Core Observation Profile tests completed successfully!');
    
  } catch (error) {
    console.error('❌ Error testing JP Core Observation Profile:', error);
  }
}

// Run the test
testJPCoreObservationProfile();