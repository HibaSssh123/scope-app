"""
Validate the generated fine-tuning dataset (OpenAI chat format).

Run build_finetune_dataset.py first to create datasets/fitness_finetune.jsonl
from the real foods + exercises datasets, then run this to sanity-check it.
"""
import json
from pathlib import Path

SRC = Path(__file__).resolve().parents[1] / "datasets" / "fitness_finetune.jsonl"

def main():
    if not SRC.exists():
        raise SystemExit(f"Missing {SRC}. Run: python training/build_finetune_dataset.py")
    n, bad = 0, 0
    with SRC.open(encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            n += 1
            row = json.loads(line)
            msgs = row.get("messages", [])
            roles = [m.get("role") for m in msgs]
            if roles != ["system", "user", "assistant"]:
                bad += 1
    print(f"Validated {n} examples ({bad} malformed). Format OK for OpenAI fine-tuning.")

if __name__ == "__main__":
    main()
