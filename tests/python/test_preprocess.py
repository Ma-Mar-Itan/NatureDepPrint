from pathlib import Path
import json
import sys
import numpy as np
import pandas as pd
import pytest

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT/'scripts'))
from config import WORKBOOK,EXPECTED_COLUMNS,PRIMARY_FIELDS,CULTURAL_FIELDS,ALL_SERVICE_FIELDS,SITE_DATA
from preprocess import clean_identifier,validate_dataframe

@pytest.fixture(scope='session')
def source(): return pd.read_excel(WORKBOOK,sheet_name='Data')

def test_workbook_and_sheet_exist():
    assert WORKBOOK.exists(); assert 'Data' in pd.ExcelFile(WORKBOOK).sheet_names
def test_exact_schema(source): assert list(source.columns)==EXPECTED_COLUMNS
def test_identifier_cleaning(): assert clean_identifier(' 123.0 ')=='123'; assert clean_identifier(' ABC ')=='ABC'
def test_missing_isin_allowed(source):
    sample=source.head(2).copy();sample.loc[sample.index[0],'isin']=None;validate_dataframe(sample)
def test_duplicate_failure(source):
    sample=pd.concat([source.head(2),source.head(1)],ignore_index=True)
    with pytest.raises(ValueError,match='RIC'): validate_dataframe(sample)
def test_score_range_failure(source):
    sample=source.head(2).copy();sample.loc[sample.index[0],PRIMARY_FIELDS[0]]=7
    with pytest.raises(ValueError,match='0 through 6'): validate_dataframe(sample)
def test_service_groups(): assert len(PRIMARY_FIELDS)==21 and len(CULTURAL_FIELDS)==4 and len(ALL_SERVICE_FIELDS)==25
def test_static_outputs_generated():
    assert (SITE_DATA/'dataset-summary.json').exists(); assert (SITE_DATA/'identifier-index.json').exists()
def test_matrix_width_and_alignment():
    meta=json.loads((SITE_DATA/'matrices/latest-metadata.json').read_text(encoding='utf-8'));matrix=np.fromfile(SITE_DATA/'matrices/latest-all-services.f32',dtype='<f4');primary=np.fromfile(SITE_DATA/'matrices/latest-primary.f32',dtype='<f4')
    assert meta['allServicesWidth']==25 and matrix.size==meta['rows']*25
    assert meta['primaryWidth']==21 and primary.size==meta['rows']*21 and len(meta['records'])==meta['rows']
def test_history_buckets_preserve_records():
    count=0
    for path in (SITE_DATA/'history-buckets').glob('*.json'): count+=len(json.loads(path.read_text(encoding='utf-8'))['records'])
    summary=json.loads((SITE_DATA/'dataset-summary.json').read_text(encoding='utf-8'));assert count==summary['recordCount']
