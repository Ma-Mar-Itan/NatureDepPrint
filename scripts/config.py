"""Shared NaturePrint data schema and labels."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORKBOOK = ROOT / "data/raw/Nature Dependence Metrics_Cleaned.xlsx"
SOURCE_CSV = ROOT / "Nature_Dependence_Main.csv"
PAPER = ROOT / "references/Firm-Level Nature Dependence.pdf"
SITE_DATA = ROOT / "data/site"
SCHEMA_VERSION = "1.0.0"
# Inspected against the current public workbook: no company-name field is present.
# Keep this centralized so preprocessing can adopt the field when the updated
# workbook containing names is supplied.
COMPANY_NAME_COLUMN = "company_name"

PRIMARY_FIELDS = [
    "SOther_Provisioning_Services", "SBiomass_Provisioning",
    "SSolid_Waste_Remediation", "SSoil_and_Sediment_Retention",
    "SWater_Purification", "SSoil_Quality_Regulation", "SDilution",
    "SBiological_Control", "SAir_Filtration", "SFlood_Control",
    "SGenetic_Material", "SGlobal_Climate_Regulation", "SWater_Supply",
    "SPop_Habitat_Maintenance", "SNoise_Attenuation",
    "SMediation_Sensory_Impact", "SLocal_Climate_Regulation",
    "SPollination", "SStorm_Mitigation", "SWater_Flow_Regulation",
    "SRain_Fall_Pattern_Regulation",
]

CULTURAL_FIELDS = [
    "SRecreation", "SVisual_Amenity", "SEduc_Science_Research",
    "SSpritiuality_Art_Symbolic",
]
ALL_SERVICE_FIELDS = PRIMARY_FIELDS + CULTURAL_FIELDS
IDENTIFIER_FIELDS = ["ric", "gvkey", "year"]
AGGREGATE_FIELDS = ["NatureDepHigh", "NatureDepOverall"]
EXPECTED_COLUMNS = IDENTIFIER_FIELDS + ALL_SERVICE_FIELDS + AGGREGATE_FIELDS + ["isin"]

DISPLAY_NAMES = {
    "SOther_Provisioning_Services": "Other Provisioning Services",
    "SBiomass_Provisioning": "Biomass Provisioning",
    "SSolid_Waste_Remediation": "Solid Waste Remediation",
    "SSoil_and_Sediment_Retention": "Soil and Sediment Retention",
    "SWater_Purification": "Water Purification",
    "SSoil_Quality_Regulation": "Soil Quality Regulation",
    "SDilution": "Dilution",
    "SBiological_Control": "Biological Control",
    "SAir_Filtration": "Air Filtration",
    "SFlood_Control": "Flood Control",
    "SGenetic_Material": "Genetic Material",
    "SGlobal_Climate_Regulation": "Global Climate Regulation",
    "SWater_Supply": "Water Supply",
    "SPop_Habitat_Maintenance": "Population and Habitat Maintenance",
    "SNoise_Attenuation": "Noise Attenuation",
    "SMediation_Sensory_Impact": "Mediation of Sensory Impact",
    "SLocal_Climate_Regulation": "Local Climate Regulation",
    "SPollination": "Pollination",
    "SStorm_Mitigation": "Storm Mitigation",
    "SWater_Flow_Regulation": "Water Flow Regulation",
    "SRain_Fall_Pattern_Regulation": "Rainfall Pattern Regulation",
    "SRecreation": "Recreation",
    "SVisual_Amenity": "Visual Amenity",
    "SEduc_Science_Research": "Education, Science and Research",
    "SSpritiuality_Art_Symbolic": "Spirituality, Art and Symbolic",
}

PROVISIONING_FIELDS = {
    "SOther_Provisioning_Services", "SBiomass_Provisioning",
    "SGenetic_Material", "SWater_Supply",
}

PRESETS = {
    "single-water": ["SWater_Purification"],
    "hydrological": ["SWater_Purification", "SFlood_Control", "SWater_Supply", "SStorm_Mitigation", "SWater_Flow_Regulation"],
    "terrestrial": ["SBiomass_Provisioning", "SSoil_Quality_Regulation", "SPop_Habitat_Maintenance", "SPollination", "SGenetic_Material"],
    "noise-sensory": ["SNoise_Attenuation", "SMediation_Sensory_Impact", "SAir_Filtration", "SLocal_Climate_Regulation"],
    "climate-rainfall": ["SGlobal_Climate_Regulation", "SRain_Fall_Pattern_Regulation", "SSoil_and_Sediment_Retention"],
    "paper-water": ["SWater_Purification", "SFlood_Control", "SStorm_Mitigation", "SWater_Flow_Regulation"],
    "cultural": CULTURAL_FIELDS,
}
