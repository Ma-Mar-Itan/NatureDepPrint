"""Validate the public workbook and generate deterministic GitHub Pages assets."""

from __future__ import annotations

import argparse
import json
import math
import shutil
import zlib
from datetime import datetime, timezone
from pathlib import Path

import numpy as np
import pandas as pd

from config import (
    AGGREGATE_FIELDS, ALL_SERVICE_FIELDS, CULTURAL_FIELDS, DISPLAY_NAMES,
    EXPECTED_COLUMNS, IDENTIFIER_FIELDS, PAPER, PRESETS, PRIMARY_FIELDS,
    ROOT, SCHEMA_VERSION, SITE_DATA, WORKBOOK, SOURCE_CSV, COMPANY_NAME_COLUMN,
)

CSV_COLUMN_MAP = {
    "other_provisioning_services":"SOther_Provisioning_Services","biomass_provisioning":"SBiomass_Provisioning","solid_waste_remediation":"SSolid_Waste_Remediation","soil_and_sediment_retention":"SSoil_and_Sediment_Retention","water_purification":"SWater_Purification","soil_quality_regulation":"SSoil_Quality_Regulation","dilution":"SDilution","biological_control":"SBiological_Control","air_filtration":"SAir_Filtration","flood_control":"SFlood_Control","genetic_material":"SGenetic_Material","global_climate_regulation":"SGlobal_Climate_Regulation","water_supply":"SWater_Supply","population_habitat_maintenance":"SPop_Habitat_Maintenance","noise_attenuation":"SNoise_Attenuation","mediation_sensory_impact":"SMediation_Sensory_Impact","local_climate_regulation":"SLocal_Climate_Regulation","pollination":"SPollination","storm_mitigation":"SStorm_Mitigation","water_flow_regulation":"SWater_Flow_Regulation","rainfall_pattern_regulation":"SRain_Fall_Pattern_Regulation","recreation":"SRecreation","visual_amenity":"SVisual_Amenity","education_science_research":"SEduc_Science_Research","spirituality_art_symbolic":"SSpritiuality_Art_Symbolic","nature_dependency_high":"NatureDepHigh","nature_dependency_overall":"NatureDepOverall"
}


def clean_identifier(value):
    if pd.isna(value):
        return None
    text = str(value).strip()
    return text[:-2] if text.endswith(".0") else text


def validate_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    if list(df.columns) != EXPECTED_COLUMNS:
        missing = [c for c in EXPECTED_COLUMNS if c not in df.columns]
        extra = [c for c in df.columns if c not in EXPECTED_COLUMNS]
        raise ValueError(f"Exact schema mismatch. Missing={missing}; extra={extra}")
    out = df.copy()
    for col in ("ric", "gvkey", "isin"):
        out[col] = out[col].map(clean_identifier)
    if out[["ric", "gvkey", "year"]].isna().any().any():
        raise ValueError("RIC, GVKEY, and year must be non-null")
    out["year"] = pd.to_numeric(out["year"], errors="raise").astype(int)
    if out.duplicated(["ric", "year"]).any():
        raise ValueError("RIC + year must be unique")
    if out.duplicated(["gvkey", "year"]).any():
        raise ValueError("GVKEY + year must be unique")
    for col in ALL_SERVICE_FIELDS + AGGREGATE_FIELDS:
        out[col] = pd.to_numeric(out[col], errors="raise")
    scores = out[ALL_SERVICE_FIELDS]
    if scores.isna().any().any() or ((scores < 0) | (scores > 6)).any().any():
        raise ValueError("Service scores must be numeric values from 0 through 6")
    if out[AGGREGATE_FIELDS].isna().any().any():
        raise ValueError("NatureDep fields must be numeric and non-null")
    if out["year"].min() < 2000 or out["year"].max() > datetime.now().year:
        raise ValueError("Years fall outside the expected range")
    return out


def _json(path: Path, value) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def _metadata_rows(frame: pd.DataFrame) -> list[dict]:
    cols=["ric", "gvkey", "year", "isin", "NatureDepHigh", "NatureDepOverall", "companyName"]
    return frame[cols].where(pd.notna(frame), None).to_dict("records")


def write_matrix(prefix: str, frame: pd.DataFrame, out_dir: Path) -> None:
    primary = frame[PRIMARY_FIELDS].to_numpy(dtype="<f4", copy=True)
    all_services = frame[ALL_SERVICE_FIELDS].to_numpy(dtype="<f4", copy=True)
    primary.tofile(out_dir / f"{prefix}-primary.f32")
    all_services.tofile(out_dir / f"{prefix}-all-services.f32")
    _json(out_dir / f"{prefix}-metadata.json", {
        "schemaVersion": SCHEMA_VERSION,
        "rows": len(frame), "primaryWidth": 21, "allServicesWidth": 25,
        "primaryFields": PRIMARY_FIELDS, "allServiceFields": ALL_SERVICE_FIELDS,
        "records": _metadata_rows(frame),
    })


def tie_percentile(values: np.ndarray, x: float) -> float:
    return 100.0 * ((values < x).sum() + 0.5 * np.isclose(values, x).sum()) / len(values)


def build_challenges(latest: pd.DataFrame) -> list[dict]:
    ordered = latest.sort_values("NatureDepOverall").reset_index(drop=True)
    pair = None
    for i in range(len(ordered) - 1):
        a, b = ordered.iloc[i], ordered.iloc[i + 1]
        if abs(a.NatureDepOverall - b.NatureDepOverall) <= .01:
            distance = float(np.linalg.norm(a[PRIMARY_FIELDS].to_numpy(float) - b[PRIMARY_FIELDS].to_numpy(float)))
            if distance > 5:
                pair = (a, b, distance)
                break
    if pair is None:
        a, b = ordered.iloc[0], ordered.iloc[-1]
        pair = (a, b, float(np.linalg.norm(a[PRIMARY_FIELDS].to_numpy(float) - b[PRIMARY_FIELDS].to_numpy(float))))
    a, b, distance = pair
    def profile(label, row):
        return {
            "label": label, "ric": row.ric, "year": int(row.year),
            "overall": float(row.NatureDepOverall), "high": float(row.NatureDepHigh),
            "scores": [float(row[f]) for f in PRIMARY_FIELDS],
            "culturalScores": [float(row[f]) for f in CULTURAL_FIELDS],
        }
    profiles = [profile("Profile A", a), profile("Profile B", b)]
    challenges = [{
        "id": "similar-overall", "type": "Similar NatureDepOverall, different fingerprints",
        "question": "These profiles have almost equal NatureDepOverall values. Which statement is supported?",
        "choices": [
            "Their aggregate values are similar, but their ecosystem-service patterns differ.",
            "Both firms face the same future losses.",
            "Both firms have the same locations and adaptation capacity.",
        ], "answer": 0, "evidence": f"Their primary-profile Euclidean distance is {distance:.2f} even though the supplied aggregate values are close.",
        "lesson": "An average can hide broad, concentrated, or differently composed dependence.",
        "profiles": profiles,
    }]

    # Same numeric score can occupy different percentiles for different service distributions.
    percentile_case = None
    for _, row in latest.sample(min(400, len(latest)), random_state=11).iterrows():
        for i, f1 in enumerate(PRIMARY_FIELDS):
            for f2 in PRIMARY_FIELDS[i + 1:]:
                if math.isclose(float(row[f1]), float(row[f2]), abs_tol=1e-6):
                    p1 = tie_percentile(latest[f1].to_numpy(float), float(row[f1]))
                    p2 = tie_percentile(latest[f2].to_numpy(float), float(row[f2]))
                    if abs(p1 - p2) >= 15:
                        percentile_case = (row, f1, f2, p1, p2)
                        break
            if percentile_case: break
        if percentile_case: break
    row, f1, f2, p1, p2 = percentile_case
    challenges.append({
        "id":"same-score-percentile","type":"Same raw service score, different percentile",
        "question":f"This record scores {float(row[f1]):.2f} for both {DISPLAY_NAMES[f1]} and {DISPLAY_NAMES[f2]}. Why can their percentiles differ?",
        "choices":["Each service has its own comparison distribution.","The app predicts different losses.","One score is secretly location-adjusted."],"answer":0,
        "evidence":f"In the latest-record universe the tie-aware percentiles are {p1:.1f} and {p2:.1f}.",
        "lesson":"A percentile is relative to a comparison distribution; it is not an additional dependence score.","profiles":[profile("Selected profile",row)]})

    hydro=PRESETS["hydrological"]
    ha=float(a[hydro].mean()); hb=float(b[hydro].mean())
    challenges.append({"id":"same-scenario","type":"Same scenario, different interaction","question":"The same hydrological grouping is applied to both records. Which conclusion is supported?","choices":["Different fingerprints can create different mathematical overlap.","The higher overlap will experience a loss.","Intensity is a disruption probability."],"answer":0,"evidence":f"At equal weights their selected dependence scores are {ha:.2f} and {hb:.2f}.","lesson":"Identical settings do not erase differences in the recorded service profile.","profiles":profiles})

    primary_values=latest[PRIMARY_FIELDS].to_numpy(float)
    totals=primary_values.sum(axis=1); top3=np.sort(primary_values,axis=1)[:,-3:].sum(axis=1)
    shares=np.divide(top3,totals,out=np.zeros_like(top3),where=totals>0)
    broad_row=latest.iloc[int(np.argmin(shares))]; concentrated_row=latest.iloc[int(np.argmax(shares))]
    broad_profiles=[profile("Broad profile",broad_row),profile("Concentrated profile",concentrated_row)]
    challenges.append({"id":"breadth","type":"Broad dependence versus concentrated dependence","question":"Which statement best describes these real profiles?","choices":["Similar totals can still be distributed broadly or concentrated in a few services.","Concentration measures adaptation capacity.","Breadth predicts a disruption date."],"answer":0,"evidence":f"The top-three shares are {shares[int(np.argmin(shares))]*100:.1f}% and {shares[int(np.argmax(shares))]*100:.1f}%.","lesson":"Profile shape provides information that a single average cannot retain.","profiles":broad_profiles})

    cultural_avg=latest[CULTURAL_FIELDS].mean(axis=1).to_numpy(float); ci=int(np.argmax(cultural_avg)); cultural_row=latest.iloc[ci]
    challenges.append({"id":"cultural-extension","type":"Primary dependence versus cultural extension","question":"This record has a visible cultural-service extension. How should it be handled?","choices":["Explore it separately from the 21-service fingerprint and main aggregates.","Add it into NatureDepOverall.","Treat it as a forecast of cultural loss."],"answer":0,"evidence":f"Its cultural average is {cultural_avg[ci]:.2f}; the paper excludes all four cultural fields from the main NatureDep measures.","lesson":"Cultural fields are available for exploration and scenarios but remain analytically separate.","profiles":[profile("Cultural extension profile",cultural_row)]})
    return challenges


def generate(df: pd.DataFrame) -> dict:
    if SITE_DATA.exists():
        shutil.rmtree(SITE_DATA)
    matrices = SITE_DATA / "matrices"
    distributions = SITE_DATA / "distributions"
    histories = SITE_DATA / "history-buckets"
    for path in (matrices, distributions, histories):
        path.mkdir(parents=True, exist_ok=True)

    generation_time = datetime.now(timezone.utc).replace(microsecond=0).isoformat()
    years = sorted(int(y) for y in df.year.unique())
    latest = df.sort_values(["ric", "year"]).groupby("ric", sort=True).tail(1).sort_values("ric").reset_index(drop=True)
    summary = {
        "schemaVersion": SCHEMA_VERSION, "generatedAt": generation_time,
        "sourceWorkbook": SOURCE_CSV.name, "sourcePaper": PAPER.name,
        "recordCount": len(df), "uniqueRicCount": int(df.ric.nunique()),
        "uniqueGvkeyCount": int(df.gvkey.nunique()), "yearMin": min(years),
        "yearMax": max(years), "years": years, "primaryServiceCount": 21,
        "culturalServiceCount": 4, "serviceCount": 25,
        "missingValues": {c: int(v) for c, v in df.isna().sum().items()},
    }
    _json(SITE_DATA / "dataset-summary.json", summary)

    index_records = []
    for row in latest.itertuples(index=False):
        index_records.append({"ric": row.ric, "gvkey": row.gvkey, "year": int(row.year), "isin": None if pd.isna(row.isin) else row.isin, "companyName": None if pd.isna(row.companyName) else row.companyName, "bucket": f"{zlib.crc32(row.ric.encode()) % 128:03d}"})
    _json(SITE_DATA / "identifier-index.json", {"records": index_records})
    company_records=[]
    for ric, group in df.sort_values(["ric","year"]).groupby("ric",sort=True):
        latest_named=group[group.companyName.notna()].tail(1)
        name=(latest_named.iloc[0].companyName if len(latest_named) else ric)
        latest_isin=group[group["isin"].notna()].tail(1)
        company_records.append({"ric":ric,"gvkey":str(group.iloc[-1].gvkey),"isin":None if len(latest_isin)==0 else str(latest_isin.iloc[0].isin),"companyName":name,"years":[int(y) for y in group.year.tolist()]})
    name_counts=pd.Series([r["companyName"] for r in company_records]).value_counts()
    for r in company_records: r["label"]=f"{r['companyName']} — {r['ric']}" if name_counts[r["companyName"]]>1 else r["companyName"]
    _json(SITE_DATA / "company-index.json", {"companyNameColumn":COMPANY_NAME_COLUMN,"records":sorted(company_records,key=lambda r:(r["companyName"].casefold(),r["ric"]))})

    # Educational default: latest year, at least five active primary dimensions,
    # represented across three visual teaching families, closest to the median
    # supplied NatureDepOverall, with RIC used as the deterministic tie-breaker.
    families = [
        {"SSolid_Waste_Remediation", "SWater_Purification", "SDilution", "SAir_Filtration", "SFlood_Control", "SWater_Supply", "SStorm_Mitigation", "SWater_Flow_Regulation"},
        {"SBiomass_Provisioning", "SSoil_Quality_Regulation", "SGenetic_Material", "SPop_Habitat_Maintenance", "SPollination"},
        {"SNoise_Attenuation", "SMediation_Sensory_Impact"},
        {"SGlobal_Climate_Regulation", "SRain_Fall_Pattern_Regulation", "SSoil_and_Sediment_Retention"},
        {"SOther_Provisioning_Services", "SBiological_Control", "SLocal_Climate_Regulation"},
    ]
    eligible = latest[latest[PRIMARY_FIELDS].gt(0).sum(axis=1) >= 5].copy()
    eligible = eligible[eligible.apply(lambda row: sum((row[list(group)] > 0).any() for group in families) >= 3, axis=1)]
    median_overall = latest["NatureDepOverall"].median()
    eligible["_median_distance"] = (eligible["NatureDepOverall"] - median_overall).abs()
    default = eligible.sort_values(["_median_distance", "ric"], kind="stable").iloc[0]
    _json(SITE_DATA / "defaults.json", {
        "profile": {"ric": default.ric, "gvkey": default.gvkey, "year": int(default.year),
                    "isin": default["isin"] if pd.notna(default["isin"]) else None, "companyName": default.companyName,
                    "NatureDepHigh": float(default.NatureDepHigh), "NatureDepOverall": float(default.NatureDepOverall),
                    "scores": {f: float(default[f]) for f in ALL_SERVICE_FIELDS}},
        "scenarioPreset": "hydrological", "scenarioIntensity": 0.5,
    })

    statistics = {"latestYearBasis": "latest available record per RIC", "services": {}}
    for field in ALL_SERVICE_FIELDS:
        values = latest[field].to_numpy(dtype="<f4", copy=True)
        values.tofile(distributions / f"latest-{field}.f32")
        meta = {"field": field, "displayName": DISPLAY_NAMES[field], "count": len(values), "dtype": "float32", "min": float(values.min()), "max": float(values.max())}
        _json(distributions / f"latest-{field}-metadata.json", meta)
        statistics["services"][field] = {
            **meta, "mean": float(values.mean()), "median": float(np.median(values)),
            "p10": float(np.quantile(values, .1)), "p90": float(np.quantile(values, .9)),
            "zeroCount": int((values == 0).sum()), "fourPlusCount": int((values >= 4).sum()),
        }
    _json(SITE_DATA / "service-statistics.json", statistics)

    write_matrix("latest", latest, matrices)
    for year in years:
        write_matrix(f"year-{year}", df[df.year == year].sort_values("ric").reset_index(drop=True), matrices)

    for bucket in range(128):
        rics = {r["ric"] for r in index_records if r["bucket"] == f"{bucket:03d}"}
        frame = df[df.ric.isin(rics)].sort_values(["ric", "year"])
        records = []
        for row in frame.itertuples(index=False):
            records.append({"ric": row.ric, "gvkey": row.gvkey, "year": int(row.year),
                            "overall": float(row.NatureDepOverall), "high": float(row.NatureDepHigh),
                            "companyName": None if pd.isna(row.companyName) else row.companyName, "scores": [float(getattr(row, f)) for f in ALL_SERVICE_FIELDS]})
        _json(histories / f"bucket-{bucket:03d}.json", {"records": records})

    _json(SITE_DATA / "challenges.json", {"challenges": build_challenges(latest)})
    return summary


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--workbook", type=Path, default=SOURCE_CSV)
    parser.add_argument("--validate-only", action="store_true")
    args = parser.parse_args()
    if not args.workbook.exists():
        raise FileNotFoundError(args.workbook)
    if args.workbook.suffix.lower()=='.csv':
        raw=pd.read_csv(args.workbook,low_memory=False)
        if COMPANY_NAME_COLUMN not in raw.columns: raise ValueError(f"Required detected name field missing: {COMPANY_NAME_COLUMN}")
        names=raw[COMPANY_NAME_COLUMN].map(lambda x: None if pd.isna(x) else str(x).strip() or None)
        frame=validate_dataframe(raw.rename(columns=CSV_COLUMN_MAP)[EXPECTED_COLUMNS]);frame["companyName"]=names
    else:
        excel = pd.ExcelFile(args.workbook)
        if "Data" not in excel.sheet_names: raise ValueError("Required sheet 'Data' does not exist")
        frame=validate_dataframe(pd.read_excel(args.workbook,sheet_name="Data"));frame["companyName"]=None
    if args.validate_only:
        print(f"Validated {len(frame):,} records")
        return
    summary = generate(frame)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
