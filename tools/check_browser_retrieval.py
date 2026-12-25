"""Check JS/Python BM25 parity on the existing diagnostic and QA example queries."""
import json
import subprocess
from tutor_rag.engine import ROOT, Retriever


def main():
    cases = json.loads((ROOT / "eval/retrieval_cases.json").read_text(encoding="utf-8"))
    demos = json.loads((ROOT / "reports/afterclass-v0/requests.json").read_text(encoding="utf-8"))
    questions = [row["question"] for row in cases + demos]
    script = """
const fs=require('node:fs'),vm=require('node:vm');
const sandbox={window:{}};vm.createContext(sandbox);
vm.runInContext(fs.readFileSync('web-prototype/dist/knowledge.js','utf8'),sandbox);
const engine=require('./web-prototype/dist/retrieval.js').create(sandbox.window.KNOWLEDGE);
const questions=JSON.parse(fs.readFileSync(0,'utf8'));
process.stdout.write(JSON.stringify(questions.map(q=>engine.search(q).map(h=>({id:h.id,score:h.score})))));
"""
    output = subprocess.run(["node", "-e", script], cwd=ROOT, input=json.dumps(questions),
                            text=True, encoding="utf-8", capture_output=True, check=True)
    browser = json.loads(output.stdout)
    retriever = Retriever()
    for question, actual in zip(questions, browser):
        expected = [{"id": h.card_id, "score": h.score} for h in retriever.search(question)]
        if actual != expected:
            raise AssertionError((question, actual, expected))
    print(f"PASS: JS/Python BM25 IDs and scores match on {len(questions)} queries")


if __name__ == "__main__":
    main()
