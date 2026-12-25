import json
import unittest
from collections import Counter
from pathlib import Path

ROOT=Path(__file__).resolve().parent.parent


class QuestionBankTests(unittest.TestCase):
    def test_bank_structure_provenance_and_export(self):
        folder=ROOT/'content/aipm-wiki'
        data=json.loads((folder/'questions.json').read_text(encoding='utf-8'))
        questions=data['questions']
        self.assertEqual(len(questions),66)
        self.assertEqual(len({q['id'] for q in questions}),66)
        self.assertEqual(Counter(q['chapter'] for q in questions),{'00':12,'01':30,'02':24})
        topics={t['id']:t for t in data['topics']}
        articles={a['path']:a for a in data['provenance']['articles']}
        self.assertEqual(len(topics),22)
        for q in questions:
            with self.subTest(question=q['id']):
                self.assertIn(q['source'],articles)
                self.assertEqual(topics[q['topic']]['chapter'],q['chapter'])
                self.assertEqual(len(set(q['options'])),4)
                self.assertTrue(0<=q['correct']<4)
                self.assertTrue(q['explanation'].strip())
                self.assertIn(data['provenance']['revision'],articles[q['source']]['url'])
        self.assertEqual(data['provenance']['license'],'CC BY-NC-SA 4.0')
        self.assertTrue(data['provenance']['corrections'])
        js=(ROOT/'web-prototype/dist/practice-bank.js').read_text(encoding='utf-8')
        exported=json.loads(js.split('window.PRACTICE_BANK = ',1)[1].rstrip().removesuffix(';'))
        self.assertEqual(exported,data)


if __name__=='__main__':
    unittest.main()
