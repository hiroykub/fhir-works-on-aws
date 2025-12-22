/*
 *  JP Core FHIR Configuration for FHIR Works on AWS
 *  Based on the original config.ts with JP Core integration
 */

import { RBACHandler } from '@aws/fhir-works-on-aws-authz-rbac';
import {
  FhirConfig,
  FhirVersion,
  stubs,
  BASE_R4_RESOURCES,
  BASE_STU3_RESOURCES,
  Validator
} from '@aws/fhir-works-on-aws-interface';
import {
  DynamoDb,
  DynamoDbDataService,
  DynamoDbBundleService,
  S3DataService,
  DynamoDbUtil
} from '@aws/fhir-works-on-aws-persistence-ddb';
import HapiFhirLambdaValidator from '@aws/fhir-works-on-aws-routing/lib/router/validation/hapiFhirLambdaValidator';
import JsonSchemaValidator from '@aws/fhir-works-on-aws-routing/lib/router/validation/jsonSchemaValidator';
import SubscriptionValidator from '@aws/fhir-works-on-aws-routing/lib/router/validation/subscriptionValidator';
import { ElasticSearchService } from '@aws/fhir-works-on-aws-search-es';
import { loadImplementationGuides } from './implementationGuides/loadCompiledIGs';
import RBACRules from './RBACRules';
import getAllowListedSubscriptionEndpoints from './subscriptions/allowList';

const { IS_OFFLINE, ENABLE_MULTI_TENANCY, ENABLE_SUBSCRIPTIONS } = process.env;

const enableMultiTenancy = ENABLE_MULTI_TENANCY === 'true';
const enableSubscriptions = ENABLE_SUBSCRIPTIONS === 'true';

export const fhirVersion: FhirVersion = '4.0.1';
const baseResources = fhirVersion === '4.0.1' ? BASE_R4_RESOURCES : BASE_STU3_RESOURCES;

// JP Core specific resources and profiles
const JP_CORE_PROFILES = {
  Patient: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient',
  Organization: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Organization',
  Practitioner: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Practitioner',
  PractitionerRole: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_PractitionerRole',
  Location: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Location',
  Encounter: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Encounter',
  Condition: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Condition',
  AllergyIntolerance: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_AllergyIntolerance',
  Medication: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Medication',
  MedicationRequest: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_MedicationRequest',
  MedicationDispense: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_MedicationDispense',
  MedicationAdministration: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_MedicationAdministration',
  Observation: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Observation_Common',
  DiagnosticReport: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_DiagnosticReport_Common',
  Procedure: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Procedure',
  Immunization: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Immunization',
  Coverage: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Coverage',
  Specimen: 'http://jpfhir.jp/fhir/core/StructureDefinition/JP_Specimen_Common',
};

const authService = IS_OFFLINE
  ? stubs.passThroughAuthz
  : new RBACHandler(RBACRules(baseResources), fhirVersion);
const dynamoDbDataService = new DynamoDbDataService(DynamoDb, false, { enableMultiTenancy });
const dynamoDbBundleService = new DynamoDbBundleService(DynamoDb, undefined, undefined, {
  enableMultiTenancy
});

// Configure the input validators with JP Core support
const validators: Validator[] = [];
if (
  process.env.VALIDATOR_LAMBDA_ALIAS &&
  process.env.VALIDATOR_LAMBDA_ALIAS !== '[object Object]' &&
  process.env.VALIDATOR_LAMBDA_ALIAS !== ''
) {
  // The HAPI FHIR Validator with JP Core support
  validators.push(new HapiFhirLambdaValidator(process.env.VALIDATOR_LAMBDA_ALIAS));
} else if (process.env.OFFLINE_VALIDATOR_LAMBDA_ALIAS) {
  validators.push(new HapiFhirLambdaValidator(process.env.OFFLINE_VALIDATOR_LAMBDA_ALIAS));
} else {
  validators.push(new JsonSchemaValidator(fhirVersion));
}

// Load JP Core Implementation Guides
const jpCoreImplementationGuides = [
  {
    packageName: 'jpfhir.jp.core',
    version: '1.2.0',
    url: 'http://jpfhir.jp/fhir/core',
    description: 'JP Core FHIR Implementation Guide v1.2.0'
  }
];

const baseImplementationGuides = loadImplementationGuides('fhir-works-on-aws-search-es') || [];
const allImplementationGuides = [...baseImplementationGuides, ...jpCoreImplementationGuides];

const esSearch = new ElasticSearchService(
  [
    {
      key: 'documentStatus',
      value: ['AVAILABLE'],
      comparisonOperator: '==',
      logicalOperator: 'AND'
    }
  ],
  DynamoDbUtil.cleanItem,
  fhirVersion,
  allImplementationGuides,
  undefined,
  { enableMultiTenancy }
);

const s3DataService = new S3DataService(dynamoDbDataService, fhirVersion, { enableMultiTenancy });

const OAuthUrl =
  process.env.OAUTH2_DOMAIN_ENDPOINT === '[object Object]' || process.env.OAUTH2_DOMAIN_ENDPOINT === undefined
    ? 'https://OAUTH2.com'
    : process.env.OAUTH2_DOMAIN_ENDPOINT;

export const getFhirConfig = async (): Promise<FhirConfig> => {
  if (enableSubscriptions) {
    const subscriptionAllowList = await getAllowListedSubscriptionEndpoints();
    validators.push(
      new SubscriptionValidator(esSearch, dynamoDbDataService, subscriptionAllowList, { enableMultiTenancy })
    );
  }
  
  return {
    configVersion: 1.0,
    productInfo: {
      orgName: 'JP Core FHIR Server'
    },
    auth: {
      authorization: authService,
      strategy: {
        service: 'OAuth',
        oauthPolicy: {
          authorizationEndpoint: `${OAuthUrl}/authorize`,
          tokenEndpoint: `${OAuthUrl}/token`
        }
      }
    },
    server: {
      url:
        process.env.API_URL === '[object Object]' || process.env.API_URL === undefined
          ? 'https://API_URL.com'
          : process.env.API_URL
    },
    validators,
    profile: {
      systemOperations: ['transaction'],
      bundle: dynamoDbBundleService,
      compiledImplementationGuides: [...(loadImplementationGuides('fhir-works-on-aws-routing') || []), ...jpCoreImplementationGuides],
      systemHistory: stubs.history,
      systemSearch: stubs.search,
      bulkDataAccess: dynamoDbDataService,
      fhirVersion,
      genericResource: {
        operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
        fhirVersions: [fhirVersion],
        persistence: dynamoDbDataService,
        typeSearch: esSearch,
        typeHistory: stubs.history
      },
      resources: {
        // Binary resource (unchanged)
        Binary: {
          operations: ['create', 'read', 'update', 'delete', 'vread'],
          fhirVersions: [fhirVersion],
          persistence: s3DataService,
          typeSearch: stubs.search,
          typeHistory: stubs.history
        },
        
        // JP Core Patient resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient)
        Patient: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Organization resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Organization)
        Organization: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Practitioner resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Practitioner)
        Practitioner: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core PractitionerRole resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_PractitionerRole)
        PractitionerRole: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Location resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Location)
        Location: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Encounter resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Encounter)
        Encounter: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Condition resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Condition)
        Condition: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core AllergyIntolerance resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_AllergyIntolerance)
        AllergyIntolerance: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Medication resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Medication)
        Medication: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core MedicationRequest resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_MedicationRequest)
        MedicationRequest: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core MedicationDispense resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_MedicationDispense)
        MedicationDispense: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core MedicationAdministration resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_MedicationAdministration)
        MedicationAdministration: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Observation resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Observation_Common)
        Observation: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core DiagnosticReport resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_DiagnosticReport_Common)
        DiagnosticReport: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Procedure resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Procedure)
        Procedure: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Immunization resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Immunization)
        Immunization: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Coverage resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Coverage)
        Coverage: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        },
        
        // JP Core Specimen resource (Profile: http://jpfhir.jp/fhir/core/StructureDefinition/JP_Specimen_Common)
        Specimen: {
          operations: ['create', 'read', 'update', 'delete', 'vread', 'search-type'],
          fhirVersions: [fhirVersion],
          persistence: dynamoDbDataService,
          typeSearch: esSearch,
          typeHistory: stubs.history
        }
      }
    },
    multiTenancyConfig: enableMultiTenancy
      ? {
          enableMultiTenancy: true,
          useTenantSpecificUrl: true,
          tenantIdClaimPath: 'custom:tenantId'
        }
      : undefined
  };
};

export const genericResources = baseResources;
export { JP_CORE_PROFILES };