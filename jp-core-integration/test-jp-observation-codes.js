/*
 * JP Core Observation with Japanese Lab Codes Test
 */

const fs = require('fs');
const path = require('path');

function testJPObservationCodes() {
  try {
    console.log('🧪 Testing JP Core Observation with Japanese Lab Codes...\n');
    
    const testFiles = [
      {
        file: 'sample-jp-observation-lab.json',
        name: 'HbA1c検査',
        icon: '🩸'
      },
      {
        file: 'sample-jp-observation-jlac10.json',
        name: '血糖値検査',
        icon: '🍯'
      },
      {
        file: 'sample-jp-observation-liver.json',
        name: 'ALT（肝機能）検査',
        icon: '🫀'
      }
    ];
    
    testFiles.forEach(({ file, name, icon }) => {
      console.log(`${icon} Testing ${name}:`);
      
      try {
        const filePath = path.join(__dirname, file);
        const observationData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        console.log(`   検査項目: ${observationData.code.text}`);
        console.log(`   測定値: ${observationData.valueQuantity.value} ${observationData.valueQuantity.unit}`);
        
        // Check coding systems
        console.log('   使用コードシステム:');
        observationData.code.coding.forEach((coding, index) => {
          let systemName = '';
          if (coding.system.includes('loinc.org')) {
            systemName = 'LOINC（国際標準）';
          } else if (coding.system.includes('1.2.392.200119.4.504')) {
            systemName = 'JLAC10（日本臨床検査項目コード）';
          } else if (coding.system.includes('medis.or.jp')) {
            systemName = 'JLAC11（MEDIS標準マスター）';
          } else if (coding.system.includes('jpfhir.jp')) {
            systemName = 'JP Core独自コード';
          } else {
            systemName = 'その他';
          }
          
          console.log(`     ${index + 1}. ${systemName}`);
          console.log(`        コード: ${coding.code}`);
          console.log(`        表示名: ${coding.display}`);
        });
        
        // Check Japanese specific features
        const hasJLAC = observationData.code.coding.some(c => 
          c.system.includes('1.2.392.200119.4.504') || c.system.includes('medis.or.jp')
        );
        console.log(`   ✅ 日本の検査コード使用: ${hasJLAC ? 'あり' : 'なし'}`);
        
        const hasJapaneseMethod = observationData.method && 
          observationData.method.text && 
          /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(observationData.method.text);
        console.log(`   ✅ 日本語検査方法: ${hasJapaneseMethod ? observationData.method.text : 'なし'}`);
        
        const hasJapaneseRange = observationData.referenceRange && 
          observationData.referenceRange[0].text &&
          /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(observationData.referenceRange[0].text);
        console.log(`   ✅ 日本語基準値: ${hasJapaneseRange ? observationData.referenceRange[0].text : 'なし'}`);
        
        console.log('');
        
      } catch (error) {
        console.error(`   ❌ Error testing ${file}:`, error.message);
      }
    });
    
    // Summary of Japanese lab code systems
    console.log('📋 日本の臨床検査コードシステム:');
    console.log('   🔹 JLAC10: urn:oid:1.2.392.200119.4.504');
    console.log('     - 日本臨床検査項目コード（17桁）');
    console.log('     - 検査項目、測定法、材料を統合したコード');
    console.log('');
    console.log('   🔹 JLAC11: http://medis.or.jp/CodeSystem/master-JLAC11');
    console.log('     - MEDIS標準マスター');
    console.log('     - 5桁の基本コード');
    console.log('');
    console.log('   🔹 JP Core独自: http://jpfhir.jp/fhir/core/CodeSystem/JP_ObservationLabResultCode_CS');
    console.log('     - JP Core実装ガイド独自の検査項目コード');
    console.log('');
    
    console.log('🎉 日本の検査コードテスト完了！');
    
  } catch (error) {
    console.error('❌ Error testing Japanese lab codes:', error);
  }
}

// Run the test
testJPObservationCodes();