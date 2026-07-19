"""Static GitHub Pages compatibility checks."""
from pathlib import Path
import re

ROOT=Path(__file__).resolve().parents[1]
REQUIRED=['index.html','404.html','.nojekyll','assets/js/main.js','assets/vendor/echarts.min.js','data/site/dataset-summary.json','data/content/service-glossary.json','references/Firm-Level Nature Dependence.pdf','data/raw/Nature Dependence Metrics_Cleaned.xlsx']
errors=[]
for item in REQUIRED:
    if not (ROOT/item).exists(): errors.append(f'Missing required file: {item}')
text='\n'.join(p.read_text(encoding='utf-8',errors='ignore') for p in ROOT.rglob('*') if p.is_file() and p != Path(__file__) and p.suffix.lower() in {'.html','.css','.js','.md','.py','.json','.yml'})
for pattern,message in [(r'''(?:src|href)=["']/((?!/).)+''','Root-relative static reference'),(r'streamlit','Streamlit reference'),(r'sk-[A-Za-z0-9]{20,}','Possible API key'),(r'openai[_-]?api[_-]?key','OpenAI API key reference')]:
    if re.search(pattern,text,re.I): errors.append(message)
html=(ROOT/'index.html').read_text(encoding='utf-8') if (ROOT/'index.html').exists() else ''
for match in re.findall(r'''(?:src|href)=["'](\./[^"'#?]+)''',html):
    if not (ROOT/match[2:]).exists(): errors.append(f'Broken index reference: {match}')
if errors:
    raise SystemExit('\n'.join(errors))
print(f'Static validation passed: {len(REQUIRED)} required files, relative paths, no secrets, GitHub Pages entry points ready.')
