/*
 * Test script for JP Core Loader
 */

const { initializeJPCore } = require('./jp-core-loader');
const path = require('path');

async function testJPCoreLoader() {
  try {
    console.log('🚀 Testing JP Core Loader...\n');
    
    // Initialize JP Core with the package path
    const packagePath = path.join(__dirname, 'package');
    const jpCoreLoader = await initializeJPCore(packagePath);
    
    // Get summary
    const summary = jpCoreLoader.getSummary();
    console.log('📊 JP Core Resources Summary:');
    console.log(`   Total Resources: ${summary.totalResources}`);
    console.log(`   Profiles: ${summary.profiles}`);
    console.log(`   Extensions: ${summary.extensions}`);
    console.log(`   Value Sets: ${summary.valueSets}`);
    console.log(`   Code Systems: ${summary.codeSystems}`);
    console.log(`   Search Parameters: ${summary.searchParameters}`);
    console.log(`   Resource Types: ${summary.resourceTypes.join(', ')}\n`);
    
    // Test specific profile retrieval
    console.log('🔍 Testing Profile Retrieval:');
    const patientProfile = jpCoreLoader.getProfile('jp-patient');
    if (patientProfile) {
      console.log(`   ✅ Found JP Patient Profile: ${patientProfile.name}`);
      console.log(`   📋 Description: ${patientProfile.description}`);
    } else {
      console.log('   ❌ JP Patient Profile not found');
    }
    
    // Test profiles by resource type
    console.log('\n🏥 Testing Profiles by Resource Type:');
    const patientProfiles = jpCoreLoader.getProfilesByResourceType('Patient');
    console.log(`   Patient profiles found: ${patientProfiles.length}`);
    patientProfiles.forEach((profile: any) => {
      console.log(`   - ${profile.name}: ${profile.url}`);
    });
    
    const medicationProfiles = jpCoreLoader.getProfilesByResourceType('Medication');
    console.log(`   Medication profiles found: ${medicationProfiles.length}`);
    medicationProfiles.forEach((profile: any) => {
      console.log(`   - ${profile.name}: ${profile.url}`);
    });
    
    // Test extensions
    console.log('\n🔧 Testing Extensions:');
    const extensions = jpCoreLoader.getExtensions();
    console.log(`   Total extensions: ${extensions.size}`);
    
    // Show first 5 extensions
    let count = 0;
    for (const [id, extension] of extensions) {
      if (count < 5) {
        console.log(`   - ${extension.name}: ${extension.url}`);
        count++;
      } else {
        break;
      }
    }
    if (extensions.size > 5) {
      console.log(`   ... and ${extensions.size - 5} more extensions`);
    }
    
    // Test value sets
    console.log('\n📚 Testing Value Sets:');
    const valueSets = jpCoreLoader.getValueSets();
    console.log(`   Total value sets: ${valueSets.size}`);
    
    // Show first 3 value sets
    count = 0;
    for (const [id, valueSet] of valueSets) {
      if (count < 3) {
        console.log(`   - ${valueSet.name}: ${valueSet.url}`);
        count++;
      } else {
        break;
      }
    }
    if (valueSets.size > 3) {
      console.log(`   ... and ${valueSets.size - 3} more value sets`);
    }
    
    // Test search parameters
    console.log('\n🔍 Testing Search Parameters:');
    const searchParams = jpCoreLoader.getSearchParameters();
    console.log(`   Total search parameters: ${searchParams.size}`);
    
    for (const [id, searchParam] of searchParams) {
      console.log(`   - ${searchParam.name}: ${searchParam.url}`);
    }
    
    console.log('\n✅ JP Core Loader test completed successfully!');
    
  } catch (error) {
    console.error('❌ Error testing JP Core Loader:', error);
    process.exit(1);
  }
}

// Run the test
testJPCoreLoader();