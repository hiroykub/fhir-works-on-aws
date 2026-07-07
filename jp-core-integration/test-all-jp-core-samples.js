/*
 * JP Core v1.2.0 All Samples Test Runner
 */

const fs = require('fs');
const path = require('path');

function testAllJPCoreSamples() {
  try {
    console.log('🧪 Testing All JP Core v1.2.0 Samples...\n');
    
    const samplesDir = path.join(__dirname, 'samples');
    
    if (!fs.existsSync(samplesDir)) {
      console.error('❌ Samples directory not found');
      return;
    }
    
    const sampleFiles = fs.readdirSync(samplesDir).filter(file => 
      file.startsWith('sample-') && file.endsWith('.json')
    );
    
    console.log(`📁 Found ${sampleFiles.length} sample files\n`);
    
    let totalTests = 0;
    let passedTests = 0;
    let errors = [];
    
    sampleFiles.forEach(file => {
      try {
        const filePath = path.join(samplesDir, file);
        const sampleData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        console.log(`📄 Testing: ${file}`);
        console.log(`   Resource: ${sampleData.resourceType}`);
        console.log(`   Profile: ${sampleData.meta.profile[0].split('/').pop()}`);
        console.log(`   ID: ${sampleData.id}`);
        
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
            console.log(`   ✅ ${name}`);
          } else {
            console.log(`   ❌ ${name}`);
            errors.push(`${file}: ${name}`);
          }
        });
        
        console.log('');
        
      } catch (error) {
        console.error(`❌ Error testing ${file}:`, error.message);
        errors.push(`${file}: Parse error - ${error.message}`);
      }
    });
    
    // Summary
    console.log('📊 Test Summary:');
    console.log(`   Total Tests: ${totalTests}`);
    console.log(`   Passed: ${passedTests}`);
    console.log(`   Failed: ${totalTests - passedTests}`);
    console.log(`   Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (errors.length > 0) {
      console.log('\n❌ Errors:');
      errors.forEach(error => console.log(`   - ${error}`));
    } else {
      console.log('\n🎉 All tests passed!');
    }
    
  } catch (error) {
    console.error('❌ Error running tests:', error);
  }
}

// Run the tests
testAllJPCoreSamples();
