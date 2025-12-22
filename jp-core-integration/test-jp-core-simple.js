/*
 * Simple test script for JP Core Loader (JavaScript)
 */

const fs = require('fs');
const path = require('path');

// Simple JP Core resource counter
function testJPCoreResources() {
  try {
    console.log('🚀 Testing JP Core Resources...\n');
    
    const packagePath = path.join(__dirname, 'package');
    
    if (!fs.existsSync(packagePath)) {
      console.error('❌ Package directory not found:', packagePath);
      return;
    }
    
    const files = fs.readdirSync(packagePath);
    const jsonFiles = files.filter(file => file.endsWith('.json') && file !== 'package.json' && file !== '.index.json');
    
    console.log(`📁 Package directory: ${packagePath}`);
    console.log(`📄 Total JSON files: ${jsonFiles.length}\n`);
    
    // Count different resource types
    const resourceCounts = {};
    let totalResources = 0;
    
    jsonFiles.forEach(file => {
      try {
        const filePath = path.join(packagePath, file);
        const content = fs.readFileSync(filePath, 'utf8');
        const resource = JSON.parse(content);
        
        if (resource.resourceType) {
          resourceCounts[resource.resourceType] = (resourceCounts[resource.resourceType] || 0) + 1;
          totalResources++;
          
          // Show some examples
          if (resourceCounts[resource.resourceType] <= 3) {
            console.log(`   ${resource.resourceType}: ${resource.name || resource.id}`);
            if (resource.url) {
              console.log(`      URL: ${resource.url}`);
            }
            if (resource.description) {
              console.log(`      Description: ${resource.description.substring(0, 100)}...`);
            }
            console.log('');
          }
        }
      } catch (error) {
        console.error(`Error reading ${file}:`, error.message);
      }
    });
    
    console.log('📊 Resource Summary:');
    Object.entries(resourceCounts).forEach(([type, count]) => {
      console.log(`   ${type}: ${count}`);
    });
    
    console.log(`\n✅ Total resources loaded: ${totalResources}`);
    console.log('✅ JP Core resources test completed successfully!');
    
  } catch (error) {
    console.error('❌ Error testing JP Core resources:', error);
  }
}

// Run the test
testJPCoreResources();