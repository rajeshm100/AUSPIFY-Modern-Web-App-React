# scripts/convert_online_retail.py
import argparse
import json
from pathlib import Path

import pandas as pd


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("input", help="Path to the downloaded .xlsx file")
    parser.add_argument("--limit", type=int, default=5000)
    parser.add_argument(
        "--output", default="public/data/online-retail.json"
    )
    args = parser.parse_args()

    if args.limit < 1:
        parser.error("--limit must be at least 1")

    df = pd.read_excel(
        args.input,
        dtype={"InvoiceNo": str, "StockCode": str, "CustomerID": str},
    )

    required = [
        "InvoiceNo", "StockCode", "Description", "Quantity",
        "InvoiceDate", "UnitPrice", "CustomerID", "Country",
    ]
    missing = [column for column in required if column not in df.columns]
    if missing:
        raise SystemExit(f"Missing expected columns: {', '.join(missing)}")

    df["InvoiceDate"] = pd.to_datetime(df["InvoiceDate"], errors="coerce")
    df = df.dropna(subset=["InvoiceNo", "StockCode", "InvoiceDate"])
    df = df.head(args.limit)

    records = []
    for row in df.itertuples(index=False):
        quantity = int(row.Quantity)
        unit_price = float(row.UnitPrice)
        records.append({
            "invoiceNo": row.InvoiceNo,
            "stockCode": row.StockCode,
            "description": None if pd.isna(row.Description) else str(row.Description),
            "quantity": quantity,
            "invoiceDate": row.InvoiceDate.isoformat(),
            "unitPrice": unit_price,
            "customerId": None if pd.isna(row.CustomerID) else row.CustomerID,
            "country": None if pd.isna(row.Country) else str(row.Country),
            "currency": "GBP",
        })

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(
        json.dumps(records, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    print(f"Wrote {len(records)} records to {output}")


if __name__ == "__main__":
    main()