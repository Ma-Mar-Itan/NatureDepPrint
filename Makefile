.PHONY: preprocess test validate serve all
PYTHON ?= python
preprocess:
	$(PYTHON) scripts/preprocess.py
test:
	$(PYTHON) -m pytest tests/python -q
	node --test tests/javascript/*.test.mjs
validate:
	$(PYTHON) scripts/validate_site.py
serve:
	$(PYTHON) -m http.server 8000
all: preprocess test validate
