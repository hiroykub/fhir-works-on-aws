/*
 * Comprehensive JP Core Observation Tests
 */

const fs = require('fs');
const path = require('path');

function testAllJPCoreObservations() {
  try {
    console.log('🔬 Comprehensive JP Core Observation Testing...\n');
    
    const observationFiles = [
      {
        file: 'sample-jp-observation.json',
        type: 'Vital Signs',
        icon: '📊'
      },
      {
        file: 'sample-jp-observation-lab.json',
        type: 'Laboratory Result',
        icon: '🧪'
      },
      {
        file: 'sample-jp-observation-dental.json',
        type: 'Dental Examination',
        icon: '🦷'
      }
    ];
    
    let totalTests = 0;
    let passedTests = 0;
    
    observationFiles.forEach(({ file, type, icon }) => {
      console.log(`${icon} Testing ${type}:`);
      
      try {
        const filePath = path.join(__dirname, file);
        const observationData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // Basic validation
        console.log(`   Resource Type: ${observationData.resourceType}`);
        console.log(`   Profile: ${observationData.meta.profile[0].split('/').pop()}`);
        console.log(`   Status: ${observationData.status}`);
        console.log(`   Category: ${observationData.category[0].coding[0].display}`);
        
        // Test JP Core specific features
        const tests = [
          {
            name: 'Has JP Core profile',
            test: () => observationData.meta.profile.some(p => p.includes('jpfhir.jp'))
          },
          {
            name: 'Has Japanese text',
            test: () => observationData.code.text && /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(observationData.code.text)
          },
          {
            name: 'Has proper date format',
            test: () => /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+\d{2}:\d{2}/.test(observationData.effectiveDateTime)
          },
          {
            name: 'Has subject reference',
            test: () => observationData.subject && observationData.subject.reference
          },
          {
            name: 'Has performer',
            test: () => observationData.performer && observationData.performer.length > 0
          }
        ];
        
        // Type-specific tests
        if (type === 'Laboratory Result') {
          tests.push(
            {
              name: 'Has reference range',
              test: () => observationData.referenceRange && observationData.referenceRange.length > 0
            },
            {
              name: 'Has interpretation',
              test: () => observationData.interpretation && observationData.interpretation.length > 0
            },
            {
              name: 'Has multiple codings',
              test: () => observationData.code.coding.length > 1
            }
          );
        }
        
        if (type === 'Vital Signs' || type === 'Dental Examination') {
          tests.push({
            name: 'Has body site',
            test: () => observationData.bodySite && observationData.bodySite.text
          });
        }
        
        if (type === 'Dental Examination') {
          tests.push(
            {
              name: 'Uses JP dental body site code',
              test: () => observationData.bodySite.coding.some(c => c.system.includes('JP_DentalBodySite'))
            },
            {
              name: 'Has component data',
              test: () => observationData.component && observationData.component.length > 0
            }
          );
        }
        
        // Run tests
        tests.forEach(({ name, test }) => {
          totalTests++;
          const result = test();
          if (result) {
            passedTests++;
            console.log(`   ✅ ${name}`);
          } else {
            console.log(`   ❌ ${name}`);
          }
        });
        
        console.log('');
        
      } catch (error) {
        console.error(`   ❌ Error testing ${file}:`, error.message);
      }
    });
    
    // Summary
    console.log('📋 Test Summary:');
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   Passed: ${passedTests}`);
    console.log(`   Failed: ${totalTests - passedTests}`);
    console.log(`   Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
      console.log('\n🎉 All JP Core Observation tests passed successfully!');
    } else {
      console.log('\n⚠️  Some tests failed. Please review the observations.');
    }
    
  } catch (error) {
    console.error('❌ Error running comprehensive observation tests:', error);
  }
}

// Run the comprehensive test
testAllJPCoreObservations();