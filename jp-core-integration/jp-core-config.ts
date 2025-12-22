/*
 * JP Core FHIR Implementation Guide Integration Configuration
 * Version: 1.2.0
 * 
 * This configuration integrates JP Core profiles into FHIR Works on AWS
 */

import { FhirConfig } from '@aws/fhir-works-on-aws-interface';

// JP Core Profile URLs
export const JP_CORE_PROFILES = {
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

// JP Core Extensions
export const JP_CORE_EXTENSIONS = {
  // Patient extensions
  PatientRace: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Patient_Race',
  
  // Organization extensions
  OrganizationPrefectureNo: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_PrefectureNo',
  OrganizationInsuranceOrganizationNo: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_InsuranceOrganizationNo',
  OrganizationInsuranceOrganizationCategory: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_InsuranceOrganizationCategory',
  
  // Coverage extensions
  CoverageInsuredPersonSymbol: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Coverage_InsuredPersonSymbol',
  CoverageInsuredPersonNumber: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Coverage_InsuredPersonNumber',
  CoverageInsuredPersonSubNumber: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Coverage_InsuredPersonSubNumber',
  
  // Medication extensions
  MedicationIngredientDrugNo: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Medication_Ingredient_DrugNo',
  MedicationIngredientStrengthType: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Medication_IngredientStrength_StrengthType',
  
  // Condition extensions
  ConditionDiseaseOutcome: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Condition_DiseaseOutcome',
  ConditionDiseasePrefixModifier: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Condition_DiseasePrefixModifier',
  ConditionDiseasePostfixModifier: 'http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Condition_DiseasePostfixModifier',
};

// JP Core Search Parameters
export const JP_CORE_SEARCH_PARAMETERS = {
  // Patient search parameters
  PatientKanaSort: 'jp-patient-kanasort-sp',
  
  // Organization search parameters
  OrganizationPrefectureNo: 'jp-organization-prefectureno-sp',
  OrganizationInsuranceOrganizationNo: 'jp-organization-insuranceorganizationno-sp',
  OrganizationInsuranceOrganizationCategory: 'jp-organization-insuranceorganizationcategory-sp',
  
  // Coverage search parameters
  CoverageInsuredPersonSymbol: 'jp-coverage-insuredpersonsymbol-sp',
  CoverageInsuredPersonNumber: 'jp-coverage-insuredpersonnumber-sp',
  CoverageInsuredPersonSubNumber: 'jp-coverage-insuredpersonsubnumber-sp',
  
  // MedicationRequest search parameters
  MedicationRequestStart: 'jp-medicationrequest-start-sp',
};

// JP Core Value Sets
export const JP_CORE_VALUESETS = {
  ConditionBodySite: 'http://jpfhir.jp/fhir/core/ValueSet/JP_ConditionBodySite_VS',
  ObservationBodySite: 'http://jpfhir.jp/fhir/core/ValueSet/JP_ObservationBodySite_VS',
  DICOMModality: 'http://jpfhir.jp/fhir/core/ValueSet/JP_DICOMModality_VS',
  Undefined: 'http://jpfhir.jp/fhir/core/ValueSet/JP_Undefined_VS',
};

// JP Core Code Systems
export const JP_CORE_CODESYSTEMS = {
  Undefined: 'http://jpfhir.jp/fhir/core/CodeSystem/JP_Undefined_CS',
  ConditionDiseaseOutcomeReceipt: 'http://jpfhir.jp/fhir/core/CodeSystem/JP_ConditionDiseaseOutcomeReceipt_CS',
  ObservationBodyMeasurementCode: 'http://jpfhir.jp/fhir/core/CodeSystem/JP_ObservationBodyMeasurementCode_CS',
};

// Configuration for FHIR Works on AWS with JP Core support
export const jpCoreConfig: Partial<FhirConfig> = {
  profile: {
    systemOperations: ['transaction', 'batch', 'history-system', 'search-system'],
    bundle: ['transaction', 'batch', 'history', 'searchset', 'collection'],
    fhirVersion: '4.0.1',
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
    },
  },
};

export default jpCoreConfig;