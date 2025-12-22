/*
 * JP Core FHIR Profile Loader
 * 
 * This module loads JP Core profiles, extensions, and terminology resources
 * from the downloaded package and makes them available to FHIR Works on AWS
 */

const fs = require('fs');
const path = require('path');

export interface JPCoreResource {
  resourceType: string;
  id: string;
  url?: string;
  name?: string;
  title?: string;
  version?: string;
  status?: string;
  description?: string;
}

export class JPCoreLoader {
  private packagePath: string;
  private resources: Map<string, JPCoreResource> = new Map();
  private profiles: Map<string, JPCoreResource> = new Map();
  private extensions: Map<string, JPCoreResource> = new Map();
  private valueSets: Map<string, JPCoreResource> = new Map();
  private codeSystems: Map<string, JPCoreResource> = new Map();
  private searchParameters: Map<string, JPCoreResource> = new Map();

  constructor(packagePath: string = './jp-core-integration/package') {
    this.packagePath = packagePath;
  }

  /**
   * Load all JP Core resources from the package directory
   */
  public async loadResources(): Promise<void> {
    try {
      const files = fs.readdirSync(this.packagePath);
      
      for (const file of files) {
        if (file.endsWith('.json') && file !== 'package.json' && file !== '.index.json') {
          await this.loadResource(file);
        }
      }

      console.log(`Loaded ${this.resources.size} JP Core resources:`);
      console.log(`- ${this.profiles.size} StructureDefinitions`);
      console.log(`- ${this.extensions.size} Extensions`);
      console.log(`- ${this.valueSets.size} ValueSets`);
      console.log(`- ${this.codeSystems.size} CodeSystems`);
      console.log(`- ${this.searchParameters.size} SearchParameters`);
    } catch (error) {
      console.error('Error loading JP Core resources:', error);
      throw error;
    }
  }

  /**
   * Load a single resource file
   */
  private async loadResource(filename: string): Promise<void> {
    try {
      const filePath = path.join(this.packagePath, filename);
      const content = fs.readFileSync(filePath, 'utf8');
      const resource: JPCoreResource = JSON.parse(content);

      this.resources.set(resource.id, resource);

      // Categorize resources by type
      switch (resource.resourceType) {
        case 'StructureDefinition':
          if (resource.url?.includes('/Extension/')) {
            this.extensions.set(resource.id, resource);
          } else {
            this.profiles.set(resource.id, resource);
          }
          break;
        case 'ValueSet':
          this.valueSets.set(resource.id, resource);
          break;
        case 'CodeSystem':
          this.codeSystems.set(resource.id, resource);
          break;
        case 'SearchParameter':
          this.searchParameters.set(resource.id, resource);
          break;
      }
    } catch (error) {
      console.error(`Error loading resource from ${filename}:`, error);
    }
  }

  /**
   * Get all loaded resources
   */
  public getResources(): Map<string, JPCoreResource> {
    return this.resources;
  }

  /**
   * Get all profiles (StructureDefinitions that are not extensions)
   */
  public getProfiles(): Map<string, JPCoreResource> {
    return this.profiles;
  }

  /**
   * Get all extensions
   */
  public getExtensions(): Map<string, JPCoreResource> {
    return this.extensions;
  }

  /**
   * Get all value sets
   */
  public getValueSets(): Map<string, JPCoreResource> {
    return this.valueSets;
  }

  /**
   * Get all code systems
   */
  public getCodeSystems(): Map<string, JPCoreResource> {
    return this.codeSystems;
  }

  /**
   * Get all search parameters
   */
  public getSearchParameters(): Map<string, JPCoreResource> {
    return this.searchParameters;
  }

  /**
   * Get a specific resource by ID
   */
  public getResource(id: string): JPCoreResource | undefined {
    return this.resources.get(id);
  }

  /**
   * Get a specific profile by ID
   */
  public getProfile(id: string): JPCoreResource | undefined {
    return this.profiles.get(id);
  }

  /**
   * Get profiles by resource type (e.g., 'Patient', 'Organization')
   */
  public getProfilesByResourceType(resourceType: string): JPCoreResource[] {
    return Array.from(this.profiles.values()).filter(profile => 
      profile.id.toLowerCase().includes(resourceType.toLowerCase()) ||
      profile.name?.toLowerCase().includes(resourceType.toLowerCase())
    );
  }

  /**
   * Export all resources as a Bundle for validation or deployment
   */
  public exportAsBundle(): any {
    const entries = Array.from(this.resources.values()).map(resource => ({
      resource
    }));

    return {
      resourceType: 'Bundle',
      id: 'jp-core-resources',
      type: 'collection',
      timestamp: new Date().toISOString(),
      total: entries.length,
      entry: entries
    };
  }

  /**
   * Get summary statistics
   */
  public getSummary(): any {
    return {
      totalResources: this.resources.size,
      profiles: this.profiles.size,
      extensions: this.extensions.size,
      valueSets: this.valueSets.size,
      codeSystems: this.codeSystems.size,
      searchParameters: this.searchParameters.size,
      resourceTypes: Array.from(new Set(Array.from(this.resources.values()).map(r => r.resourceType)))
    };
  }
}

// Export a default instance
const jpCoreLoader = new JPCoreLoader();

// Helper function to initialize JP Core resources
async function initializeJPCore(packagePath?: string): Promise<JPCoreLoader> {
  const loader = packagePath ? new JPCoreLoader(packagePath) : jpCoreLoader;
  await loader.loadResources();
  return loader;
}

module.exports = {
  JPCoreLoader,
  jpCoreLoader,
  initializeJPCore
};