"""Validate Codex offline examples against the actual saved retrieval requests."""
import json
from tutor_rag.engine import ROOT
from tutor_rag.afterclass import AfterClassQA


def main():
    folder = ROOT / "reports" / "afterclass-v0"
    requests = json.loads((folder / "requests.json").read_text(encoding="utf-8"))
    responses = json.loads((folder / "responses.json").read_text(encoding="utf-8"))
    if len(requests) != len(responses):
        raise ValueError("Mismatched example count")
    qa = AfterClassQA()
    demos = []
    for request, response in zip(requests, responses):
        response["request_id"] = request["request_id"]
        current = qa.prepare(request["question"])
        if current["included_ids"] != request["included_ids"]:
            raise ValueError("KB changed; regenerate and review retrieval requests")
        result = qa.validate(request, response)
        result["mode"] = "codex_offline_example"
        demos.append(result)
    (folder / "responses.json").write_text(json.dumps(responses, ensure_ascii=False, indent=2), encoding="utf-8")
    (ROOT / "web-prototype" / "dist" / "qa-demos.js").write_text(
        "// Codex-authored offline examples, not live model responses.\nwindow.QA_DEMOS = "
        + json.dumps(demos, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"Validated {len(demos)} offline examples; semantic review remains human/Codex work.")


if __name__ == "__main__":
    main()
