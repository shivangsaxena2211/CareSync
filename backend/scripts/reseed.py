#!/usr/bin/env python3
"""Manually reseed the database. Usage: python scripts/reseed.py"""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

os.environ["SEED_FORCE"] = "true"

from app import create_app
from database.seed import seed_all

if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        seed_all()
    print("Reseed complete.")
