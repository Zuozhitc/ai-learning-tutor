"""Export the explicit public KB allowlist for the buildless browser prototype."""
import json
from pathlib import Path
from tutor_rag.engine import ROOT, STOP


def main():
    data = {name: json.loads((ROOT / "kb" / (name + ".json")).read_text(encoding="utf-8"))
            for name in ("cards", "sources", "concepts")}
    data["stop"] = sorted(STOP)
    destination = ROOT / "web-prototype" / "dist" / "knowledge.js"
    destination.write_text("// Generated from kb/ by python -m tools.export_browser_kb\nwindow.KNOWLEDGE = "
                           + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(str(destination.relative_to(ROOT)))


if __name__ == "__main__":
    main()
