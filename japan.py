#!/usr/bin/env python3
"""Track Japan robotics schools, scholarships, and outreach."""

import warnings

warnings.filterwarnings("ignore", message="urllib3 v2 only supports OpenSSL")

from japan_study.cli import main

if __name__ == "__main__":
    raise SystemExit(main())
