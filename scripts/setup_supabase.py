"""Apply Supabase schema using direct postgres connection.

Usage:
  DB_PASSWORD=YourPwd python scripts/setup_supabase.py
or simply (password baked from project notes):
  python scripts/setup_supabase.py
"""
import os
import sys
from pathlib import Path

import psycopg2

SCHEMA = (Path(__file__).parent.parent / "backend" / "supabase_schema.sql").read_text()

PROJECT_REF = "jsrxwwiqkgeipnzffqhs"
PASSWORD = os.environ.get("DB_PASSWORD", "Yassine.201")

# Try multiple hosts. Pooler is preferred for managed environments.
HOSTS = [
    # Verified working pooler for this project
    ("aws-1-eu-central-1.pooler.supabase.com", 6543, f"postgres.{PROJECT_REF}"),
    # Transaction Pooler — fallbacks
    ("aws-0-eu-west-3.pooler.supabase.com", 6543, f"postgres.{PROJECT_REF}"),
    ("aws-0-eu-central-1.pooler.supabase.com", 6543, f"postgres.{PROJECT_REF}"),
    ("aws-0-us-east-1.pooler.supabase.com", 6543, f"postgres.{PROJECT_REF}"),
    ("aws-0-eu-west-1.pooler.supabase.com", 6543, f"postgres.{PROJECT_REF}"),
    ("aws-0-eu-west-2.pooler.supabase.com", 6543, f"postgres.{PROJECT_REF}"),
    ("aws-0-ap-southeast-1.pooler.supabase.com", 6543, f"postgres.{PROJECT_REF}"),
    # Direct (IPv6 only)
    (f"db.{PROJECT_REF}.supabase.co", 5432, "postgres"),
]


def main() -> int:
    last_err = None
    for host, port, user in HOSTS:
        try:
            print(f"[setup] trying {host}:{port} as {user} ...", flush=True)
            conn = psycopg2.connect(
                host=host,
                port=port,
                user=user,
                password=PASSWORD,
                dbname="postgres",
                connect_timeout=8,
                sslmode="require",
            )
            conn.autocommit = True
            with conn.cursor() as cur:
                cur.execute(SCHEMA)
            conn.close()
            print(f"[setup] OK on {host}:{port}")
            return 0
        except Exception as e:  # noqa: BLE001
            last_err = e
            print(f"[setup] failed on {host}: {e}", flush=True)
    print(f"[setup] All attempts failed. Last error: {last_err}", flush=True)
    return 1


if __name__ == "__main__":
    sys.exit(main())
