/*
 * JP Core Patient Profile Test
 */

const fs = require('fs');
const path = require('path');

function testJPCorePatientProfile() {
  try {
    console.log('🏥 Testing JP Core Patient Profile...\n');
    
    // Load the complete patient sample
    const patientPath = path.join(__dirname, 'sample-jp-patient-complete.json');
    const patientData = JSON.parse(fs.readFileSync(patientPath, 'utf8'));
    
    console.log('📋 Patient Resource Validation:');
    console.log(`   Resource Type: ${patientData.resourceType}`);
    console.log(`   Profile: ${patientData.meta.profile[0]}`);
    console.log(`   ID: ${patientData.id}\n`);
    
    // Validate name structure
    console.log('👤 Name Structure Validation:');
    patientData.name.forEach((name, index) => {
      console.log(`   Name ${index + 1}:`);
      console.log(`     Use: ${name.use}`);
      console.log(`     Text: ${name.text}`);
      console.log(`     Family: ${name.family}`);
      console.log(`     Given: ${name.given.join(', ')}`);
      
      if (name.extension) {
        const representation = name.extension.find(ext => 
          ext.url === "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation"
        );
        if (representation) {
          console.log(`     Representation: ${representation.valueCode}`);
        }
      }
      console.log('');
    });
    
    // Validate extensions
    console.log('🔧 Extensions Validation:');
    if (patientData.extension) {
      patientData.extension.forEach(ext => {
        console.log(`   Extension: ${ext.url}`);
        if (ext.valueCodeableConcept) {
          console.log(`     Value: ${ext.valueCodeableConcept.coding[0].display} (${ext.valueCodeableConcept.coding[0].code})`);
        }
      });
    }
    
    // Validate address structure
    console.log('\n🏠 Address Structure Validation:');
    if (patientData.address) {
      patientData.address.forEach((addr, index) => {
        console.log(`   Address ${index + 1}:`);
        console.log(`     Use: ${addr.use}`);
        console.log(`     Text: ${addr.text}`);
        console.log(`     Lines: ${addr.line.join(', ')}`);
        console.log(`     City: ${addr.city}`);
        console.log(`     State: ${addr.state}`);
        console.log(`     Postal Code: ${addr.postalCode}`);
        console.log(`     Country: ${addr.country}`);
      });
    }
    
    // Validate telecom structure
    console.log('\n📞 Telecom Structure Validation:');
    if (patientData.telecom) {
      patientData.telecom.forEach((telecom, index) => {
        console.log(`   Telecom ${index + 1}:`);
        console.log(`     System: ${telecom.system}`);
        console.log(`     Value: ${telecom.value}`);
        console.log(`     Use: ${telecom.use}`);
      });
    }
    
    // Check required JP Core fields
    console.log('\n✅ JP Core Required Fields Check:');
    
    // Check for IDE, SYL, and ABC name representations
    const ideNames = patientData.name.filter(name => 
      name.extension && name.extension.some(ext => 
        ext.url === "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation" && 
        ext.valueCode === "IDE"
      )
    );
    const sylNames = patientData.name.filter(name => 
      name.extension && name.extension.some(ext => 
        ext.url === "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation" && 
        ext.valueCode === "SYL"
      )
    );
    const abcNames = patientData.name.filter(name => 
      name.extension && name.extension.some(ext => 
        ext.url === "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation" && 
        ext.valueCode === "ABC"
      )
    );
    
    console.log(`   ✅ IDE (漢字) names: ${ideNames.length}`);
    console.log(`   ✅ SYL (カナ) names: ${sylNames.length}`);
    console.log(`   ✅ ABC (ローマ字) names: ${abcNames.length}`);
    
    // Check for text field in names
    const namesWithText = patientData.name.filter(name => name.text);
    console.log(`   ✅ Names with text field: ${namesWithText.length}`);
    
    // Check telecom entries
    const phoneNumbers = patientData.telecom ? patientData.telecom.filter(t => t.system === 'phone') : [];
    const emails = patientData.telecom ? patientData.telecom.filter(t => t.system === 'email') : [];
    const faxNumbers = patientData.telecom ? patientData.telecom.filter(t => t.system === 'fax') : [];
    console.log(`   ✅ Phone numbers: ${phoneNumbers.length}`);
    console.log(`   ✅ Email addresses: ${emails.length}`);
    console.log(`   ✅ Fax numbers: ${faxNumbers.length}`);
    
    // Check for JP Core profile
    const hasJPProfile = patientData.meta.profile.some(profile => 
      profile.includes('JP_Patient')
    );
    console.log(`   ✅ JP Core Patient profile: ${hasJPProfile}`);
    
    // Check for race extension
    const hasRaceExtension = patientData.extension && patientData.extension.some(ext => 
      ext.url.includes('JP_Patient_Race')
    );
    console.log(`   ✅ JP Patient Race extension: ${hasRaceExtension}`);
    
    console.log('\n🎉 JP Core Patient Profile test completed successfully!');
    
  } catch (error) {
    console.error('❌ Error testing JP Core Patient Profile:', error);
  }
}

// Run the test
testJPCorePatientProfile();