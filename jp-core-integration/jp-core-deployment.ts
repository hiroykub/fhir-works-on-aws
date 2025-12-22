/*
 * JP Core FHIR Deployment Integration
 * 
 * This module integrates JP Core profiles into the FHIR Works on AWS deployment
 */

import { FhirConfig } from '@aws/fhir-works-on-aws-interface';
import { jpCoreConfig, JP_CORE_PROFILES } from './jp-core-config';
import { initializeJPCore } from './jp-core-loader';

/**
 * Enhanced FHIR configuration with JP Core support
 */
export async function createJPCoreFhirConfig(): Promise<FhirConfig> {
  // Initialize JP Core resources
  const jpCoreLoader = await initializeJPCore();
  const summary = jpCoreLoader.getSummary();
  
  console.log('JP Core Integration Summary:', summary);

  // Base FHIR configuration
  const baseConfig: FhirConfig = {
    configVersion: 4.0,
    orgName: 'Organization using JP Core',
    auth: {
      strategy: {
        service: 'OAuth2',
        oauthPolicy: {
          tokenEndpoint: process.env.OAUTH2_TOKEN_ENDPOINT || '',
          authorizationEndpoint: process.env.OAUTH2_AUTHORIZATION_ENDPOINT || '',
          introspectionEndpoint: process.env.OAUTH2_INTROSPECTION_ENDPOINT || '',
        },
      },
      authorization: {
        version: 1.0,
        service: 'rbacHandler',
      },
    },
    server: {
      url: process.env.API_URL || 'https://API_URL.execute-api.REGION.amazonaws.com/STAGE',
    },
    logging: {
      level: 'warn',
    },
    profile: {
      systemOperations: ['transaction', 'batch', 'history-system', 'search-system'],
      bundle: ['transaction', 'batch', 'history', 'searchset', 'collection'],
      fhirVersion: '4.0.1',
      compiledImplementationGuides: [
        {
          packageName: 'jpfhir.jp.core',
          version: '1.2.0',
          url: 'http://jpfhir.jp/fhir/core',
          description: 'JP Core FHIR Implementation Guide v1.2.0',
        },
      ],
      genericResource: {
        operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
        fhirVersions: ['4.0.1'],
        persistence: {
          dataService: 'ddbDataService',
        },
        typeSearch: {
          dataService: 'elasticSearchDataService',
        },
        typeHistory: {
          dataService: 'ddbDataService',
        },
      },
      resources: {
        // Patient resource with JP Core profile
        Patient: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Patient],
        },
        
        // Organization resource with JP Core profile
        Organization: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Organization],
        },
        
        // Practitioner resource with JP Core profile
        Practitioner: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Practitioner],
        },
        
        // PractitionerRole resource with JP Core profile
        PractitionerRole: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.PractitionerRole],
        },
        
        // Location resource with JP Core profile
        Location: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Location],
        },
        
        // Encounter resource with JP Core profile
        Encounter: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Encounter],
        },
        
        // Condition resource with JP Core profile
        Condition: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Condition],
        },
        
        // AllergyIntolerance resource with JP Core profile
        AllergyIntolerance: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.AllergyIntolerance],
        },
        
        // Medication resource with JP Core profile
        Medication: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Medication],
        },
        
        // MedicationRequest resource with JP Core profile
        MedicationRequest: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.MedicationRequest],
        },
        
        // MedicationDispense resource with JP Core profile
        MedicationDispense: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.MedicationDispense],
        },
        
        // MedicationAdministration resource with JP Core profile
        MedicationAdministration: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.MedicationAdministration],
        },
        
        // Observation resource with JP Core profile
        Observation: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Observation],
        },
        
        // DiagnosticReport resource with JP Core profile
        DiagnosticReport: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.DiagnosticReport],
        },
        
        // Procedure resource with JP Core profile
        Procedure: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Procedure],
        },
        
        // Immunization resource with JP Core profile
        Immunization: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Immunization],
        },
        
        // Coverage resource with JP Core profile
        Coverage: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Coverage],
        },
        
        // Specimen resource with JP Core profile
        Specimen: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type', 'history-type'],
          fhirVersions: ['4.0.1'],
          persistence: {
            dataService: 'ddbDataService',
          },
          typeSearch: {
            dataService: 'elasticSearchDataService',
          },
          typeHistory: {
            dataService: 'ddbDataService',
          },
          profiles: [JP_CORE_PROFILES.Specimen],
        },
      },
    },
  };

  return baseConfig;
}

/**
 * Create JP Core specific search mappings for Elasticsearch
 */
export function createJPCoreSearchMappings(): any {
  return {
    // JP Core specific search mappings
    Patient: {
      // Add JP Core specific patient search fields
      'name.extension.valueString': { type: 'keyword' }, // For kana names
      'extension.valueString': { type: 'keyword' }, // For race extension
    },
    Organization: {
      // Add JP Core specific organization search fields
      'extension.valueString': { type: 'keyword' }, // For prefecture number
      'extension.valueInteger': { type: 'integer' }, // For insurance organization number
    },
    Coverage: {
      // Add JP Core specific coverage search fields
      'extension.valueString': { type: 'keyword' }, // For insured person symbol/number
    },
    MedicationRequest: {
      // Add JP Core specific medication request search fields
      'extension.valueDateTime': { type: 'date' }, // For start date extension
    },
  };
}

export default createJPCoreFhirConfig;