/*
 * Enhance Key JP Core Samples with Realistic Data
 */

const fs = require('fs');
const path = require('path');

function enhanceKeySamples() {
  console.log('🔧 Enhancing Key JP Core Samples with Realistic Data...\n');
  
  const samplesDir = path.join(__dirname, 'samples');
  
  // Enhanced Patient Sample
  const enhancedPatient = {
    "resourceType": "Patient",
    "meta": {
      "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Patient"]
    },
    "id": "jp-patient-example-enhanced",
    "identifier": [
      {
        "system": "http://jpfhir.jp/fhir/core/IdSystem/resourceInstance-identifier",
        "value": "1234567890"
      }
    ],
    "name": [
      {
        "extension": [
          {
            "url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
            "valueCode": "IDE"
          }
        ],
        "use": "official",
        "text": "山田 太郎",
        "family": "山田",
        "given": ["太郎"]
      },
      {
        "extension": [
          {
            "url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
            "valueCode": "SYL"
          }
        ],
        "use": "usual",
        "text": "ヤマダ タロウ",
        "family": "ヤマダ",
        "given": ["タロウ"]
      },
      {
        "extension": [
          {
            "url": "http://hl7.org/fhir/StructureDefinition/iso21090-EN-representation",
            "valueCode": "ABC"
          }
        ],
        "use": "usual",
        "text": "Yamada Taro",
        "family": "Yamada",
        "given": ["Taro"]
      }
    ],
    "telecom": [
      {
        "system": "phone",
        "value": "03-1234-5678",
        "use": "home"
      },
      {
        "system": "phone",
        "value": "090-1234-5678",
        "use": "mobile"
      },
      {
        "system": "email",
        "value": "yamada.taro@example.jp",
        "use": "home"
      }
    ],
    "gender": "male",
    "birthDate": "1985-03-15",
    "address": [
      {
        "use": "home",
        "type": "both",
        "text": "東京都渋谷区渋谷2-2-2 渋谷マンション101号室",
        "line": ["渋谷2-2-2", "渋谷マンション101号室"],
        "city": "渋谷区",
        "state": "東京都",
        "postalCode": "150-0002",
        "country": "JP"
      }
    ],
    "extension": [
      {
        "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Patient_Race",
        "valueCodeableConcept": {
          "coding": [
            {
              "system": "http://terminology.hl7.org/CodeSystem/v3-Race",
              "code": "2028-9",
              "display": "Asian"
            }
          ]
        }
      }
    ]
  };
  
  // Enhanced Organization Sample
  const enhancedOrganization = {
    "resourceType": "Organization",
    "meta": {
      "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Organization"]
    },
    "id": "jp-organization-example-enhanced",
    "identifier": [
      {
        "system": "http://jpfhir.jp/fhir/core/IdSystem/insurance-medical-institution-no",
        "value": "1234567"
      }
    ],
    "active": true,
    "type": [
      {
        "coding": [
          {
            "system": "http://terminology.hl7.org/CodeSystem/organization-type",
            "code": "prov",
            "display": "Healthcare Provider"
          }
        ]
      }
    ],
    "name": "東京総合病院",
    "telecom": [
      {
        "system": "phone",
        "value": "03-1234-5678",
        "use": "work"
      },
      {
        "system": "fax",
        "value": "03-1234-5679",
        "use": "work"
      },
      {
        "system": "email",
        "value": "info@tokyo-hospital.jp",
        "use": "work"
      }
    ],
    "address": [
      {
        "use": "work",
        "type": "both",
        "text": "東京都千代田区丸の内1-1-1",
        "line": ["丸の内1-1-1"],
        "city": "千代田区",
        "state": "東京都",
        "postalCode": "100-0005",
        "country": "JP"
      }
    ],
    "extension": [
      {
        "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_PrefectureNo",
        "valueIdentifier": {
          "system": "urn:oid:1.2.392.100495.20.3.21",
          "value": "13"
        }
      },
      {
        "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Organization_InsuranceOrganizationNo",
        "valueIdentifier": {
          "system": "urn:oid:1.2.392.100495.20.3.23",
          "value": "1234567"
        }
      }
    ]
  };
  
  // Enhanced MedicationRequest Sample
  const enhancedMedicationRequest = {
    "resourceType": "MedicationRequest",
    "meta": {
      "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_MedicationRequest"]
    },
    "id": "jp-medicationrequest-example-enhanced",
    "status": "active",
    "intent": "order",
    "medicationCodeableConcept": {
      "coding": [
        {
          "system": "urn:oid:1.2.392.200119.4.403.1",
          "code": "103835401",
          "display": "ムコダイン錠２５０ｍｇ"
        },
        {
          "system": "http://jpfhir.jp/fhir/core/CodeSystem/JP_MedicationCode_YJ",
          "code": "2233002F1280",
          "display": "ムコダイン錠２５０ｍｇ"
        }
      ],
      "text": "ムコダイン錠２５０ｍｇ"
    },
    "subject": {
      "reference": "Patient/jp-patient-example-enhanced"
    },
    "authoredOn": "2023-12-01T10:00:00+09:00",
    "requester": {
      "reference": "Practitioner/jp-practitioner-example-001"
    },
    "dosageInstruction": [
      {
        "text": "１日３回　毎食後　７日分",
        "timing": {
          "repeat": {
            "frequency": 3,
            "period": 1,
            "periodUnit": "d"
          },
          "code": {
            "coding": [
              {
                "system": "urn:oid:1.2.392.200250.2.2.20.20",
                "code": "1013044400000000",
                "display": "内服・経口・１日３回毎食後"
              }
            ]
          }
        },
        "route": {
          "coding": [
            {
              "system": "http://jpfhir.jp/fhir/core/CodeSystem/route-codes",
              "code": "PO",
              "display": "口から"
            }
          ]
        },
        "doseAndRate": [
          {
            "doseQuantity": {
              "value": 1,
              "unit": "錠",
              "system": "urn:oid:1.2.392.100495.20.2.101",
              "code": "TAB"
            }
          }
        ]
      }
    ],
    "dispenseRequest": {
      "quantity": {
        "value": 21,
        "unit": "錠",
        "system": "urn:oid:1.2.392.100495.20.2.101",
        "code": "TAB"
      },
      "expectedSupplyDuration": {
        "value": 7,
        "unit": "日",
        "system": "http://unitsofmeasure.org",
        "code": "d"
      }
    }
  };
  
  // Enhanced Condition Sample
  const enhancedCondition = {
    "resourceType": "Condition",
    "meta": {
      "profile": ["http://jpfhir.jp/fhir/core/StructureDefinition/JP_Condition"]
    },
    "id": "jp-condition-example-enhanced",
    "clinicalStatus": {
      "coding": [
        {
          "system": "http://terminology.hl7.org/CodeSystem/condition-clinical",
          "code": "active"
        }
      ]
    },
    "verificationStatus": {
      "coding": [
        {
          "system": "http://terminology.hl7.org/CodeSystem/condition-ver-status",
          "code": "confirmed"
        }
      ]
    },
    "category": [
      {
        "coding": [
          {
            "system": "http://terminology.hl7.org/CodeSystem/condition-category",
            "code": "encounter-diagnosis",
            "display": "Encounter Diagnosis"
          }
        ]
      }
    ],
    "code": {
      "coding": [
        {
          "system": "urn:oid:1.2.392.200119.4.101.6",
          "code": "VSES",
          "display": "高血圧症"
        },
        {
          "system": "http://snomed.info/sct",
          "code": "38341003",
          "display": "Hypertensive disorder"
        }
      ],
      "text": "本態性高血圧症"
    },
    "subject": {
      "reference": "Patient/jp-patient-example-enhanced"
    },
    "onsetDateTime": "2023-01-15",
    "recordedDate": "2023-12-01T10:00:00+09:00",
    "recorder": {
      "reference": "Practitioner/jp-practitioner-example-001"
    },
    "extension": [
      {
        "url": "http://jpfhir.jp/fhir/core/Extension/StructureDefinition/JP_Condition_DiseasePostfixModifier",
        "valueCodeableConcept": {
          "coding": [
            {
              "system": "urn:oid:1.2.392.200119.4.101.6",
              "code": "2049009",
              "display": "の疑い"
            }
          ]
        }
      }
    ]
  };
  
  // Write enhanced samples
  const enhancedSamples = [
    { filename: 'sample-jp-patient-enhanced.json', data: enhancedPatient, description: '患者（拡張版）' },
    { filename: 'sample-jp-organization-enhanced.json', data: enhancedOrganization, description: '組織（拡張版）' },
    { filename: 'sample-jp-medicationrequest-enhanced.json', data: enhancedMedicationRequest, description: '薬剤処方（拡張版）' },
    { filename: 'sample-jp-condition-enhanced.json', data: enhancedCondition, description: '病名・状態（拡張版）' }
  ];
  
  enhancedSamples.forEach(({ filename, data, description }) => {
    const filePath = path.join(samplesDir, filename);
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      console.log(`✅ Created: ${filename} - ${description}`);
    } catch (error) {
      console.error(`❌ Error creating ${filename}:`, error.message);
    }
  });
  
  console.log(`\n🎉 Enhanced ${enhancedSamples.length} key samples with realistic Japanese healthcare data!`);
}

// Run the enhancement
enhanceKeySamples();