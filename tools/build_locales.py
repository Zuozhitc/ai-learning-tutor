"""Build English data and controllers from shared logic and authored translations.

Run after rebuilding the original knowledge base or question bank. No model/API.
English question adaptations retain CC BY-NC-SA 4.0; see ATTRIBUTION.md.
"""
import copy
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / 'web-prototype/dist'
LOCALE = ROOT / 'locales/en'


def original_data():
    program = """
    const fs=require('node:fs'),vm=require('node:vm');
    const ctx={window:{}};vm.createContext(ctx);
    for(const p of ['lessons','quiz','knowledge','qa-demos','practice-bank'])
      vm.runInContext(fs.readFileSync('web-prototype/dist/'+p+'.js','utf8'),ctx);
    const w=ctx.window;process.stdout.write(JSON.stringify({lessons:w.LESSONS,
      quizzes:w.QUIZZES,suggestions:w.QUESTION_SUGGESTIONS,knowledge:w.KNOWLEDGE,
      demos:w.QA_DEMOS,bank:w.PRACTICE_BANK}));
    """
    return json.loads(subprocess.check_output(['node', '-e', program], cwd=ROOT).decode('utf-8'))


def build():
    data = original_data()
    core = json.loads((LOCALE / 'core.json').read_text(encoding='utf-8'))
    en = copy.deepcopy(data)
    for lesson, translated in zip(en['lessons'], core['lessons'], strict=True):
        assert lesson['id'] == translated['id']
        lesson.update(translated)
    for key, questions in en['quizzes'].items():
        for question, translated in zip(questions, core['quizzes'][key], strict=True):
            question.update(translated)
    en['suggestions'] = core['suggestions']
    for card in en['knowledge']['cards']:
        card.update(core['cards'][card['id']])
    # Keep bilingual query aliases. Displayed cards remain in the chosen language.
    aliases = {
        'classification':['classifier','buy or not buy','binary','multiclass'],
        'regression':['spending','amount','sales','house price','numeric target'],
        'clustering':['groups','grouping','similar customers','segments','unlabeled'],
        'probability':['probabilities','likelihood','score'],
        'threshold':['cutoff','decision rule','follow up'],
        'labels':['labeled','supervised','training labels'],
        'metrics':['false positives','false negatives','evaluation'],
        'imbalance':['imbalanced','minority','fraud','99%'],
        'cluster_id':['cluster 2','cluster 1','cluster id','cluster number'],
        'business':['input features','target','business goal','task','input x','target y']
    }
    for concept, words in aliases.items():
        en['knowledge']['concepts'][concept].extend(words)
    en['knowledge']['stop'] += 'a an the is are was were be been being i we you it its this that these those of to for from on in at by and or but do does did with can could would should what why how which when as not still there have has more than'.split()
    questions = [q for pair in core['suggestions'].values() for q in pair]
    for demo, question, answer in zip(en['demos'], questions, core['demo_answers'], strict=True):
        demo.update(question=question, answer=answer,
                    notice='Valid structure and source IDs do not establish semantic correctness. Check that the material supports the answer.')
    bank = en['bank']
    for chapter, title, description in zip(bank['chapters'], core['chapter_titles'], core['chapter_descriptions'], strict=True):
        chapter.update(title=title, description=description)
    rows = {}
    learning_cards = json.loads((LOCALE / 'topic-cards.json').read_text(encoding='utf-8'))
    goals = json.loads((ROOT / 'content/aipm-wiki/topic-goals.json').read_text(encoding='utf-8'))
    option_feedback = {}
    for line in (LOCALE / 'option-feedback.txt').read_text(encoding='utf-8').splitlines():
        if line and not line.startswith('#'):
            key, *reasons = line.split('|')
            assert len(reasons) == 3 and key not in option_feedback and all(reasons), key
            option_feedback[key] = reasons
    assert set(option_feedback) == {q['id'] for q in bank['questions']}
    for line in (LOCALE / 'practice.txt').read_text(encoding='utf-8').splitlines():
        if line.startswith('## '):
            key, title = (s.strip() for s in line[3:].split('|'))
            rows[key] = dict(title=title, rows=[])
        elif line and not line.startswith('#'):
            fields = line.split('|')
            assert len(fields) == 6, (key, fields)
            rows[key]['rows'].append(fields)
    assert set(rows) == {t['id'] for t in bank['topics']}
    for topic in bank['topics']:
        topic['title'] = rows[topic['id']]['title']
        topic['learning'] = dict(learning_cards[topic['id']], goal=goals[topic['id']]['en'])
        group = [q for q in bank['questions'] if q['topic'] == topic['id']]
        for q, row, kind in zip(group, rows[topic['id']]['rows'], ['Understanding','Application','Boundaries'], strict=True):
            stem, answer, *remaining = row
            options = remaining[:3]
            options.insert(q['correct'], answer)
            q.update(stem=stem, options=options, explanation=remaining[3], kind=kind)
            reasons = option_feedback[q['id']].copy()
            reasons.insert(q['correct'], q['explanation'])
            q['option_explanations'] = reasons
    p = bank['provenance']
    for article, title in zip(p['articles'], core['article_titles'], strict=True):
        article['title'] = title
    p['changes'] = 'Adapted as short topic lessons, connecting cards, examples and multiple-choice practice with explanations and source links. An English translation was added; question IDs and answer positions are shared with the Chinese edition. The original author does not endorse this adaptation.'
    p['scope'] = 'Selected concepts from chapters 00, 01 and 02 only. Original article links lead to Chinese material. Both language editions of adapted content remain under CC BY-NC-SA 4.0.'
    assert len(p['corrections']) == 1
    p['corrections'][0].update(topic='Probability output does not determine the task type',
        description='A source passage equates a probability output with regression. We classify the task by its target: buy/not-buy remains classification even when the model outputs a probability. Predicting a spending amount is the regression example.')
    (ROOT / 'content/aipm-wiki/questions.en.json').write_text(json.dumps(bank, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
    (DIST / 'english-data.js').write_text('// Generated by python -m tools.build_locales. Adapted questions: CC BY-NC-SA 4.0.\nwindow.EN_CONTENT = '+json.dumps(en, ensure_ascii=False, separators=(',',':'))+';\n', encoding='utf-8')
    checkpoint_feedback = json.loads((ROOT / 'content/checkpoint-feedback.json').read_text(encoding='utf-8'))
    assert set(checkpoint_feedback) == set(data['quizzes'])
    for key, questions in data['quizzes'].items():
        assert len(checkpoint_feedback[key]) == len(questions)
        for question, row in zip(questions, checkpoint_feedback[key], strict=True):
            assert len(row['zh']) == len(row['en']) == len(question['options'])-1
    (DIST / 'feedback-data.js').write_text('// Generated from content/checkpoint-feedback.json\nwindow.CORE_OPTION_FEEDBACK = '+json.dumps(checkpoint_feedback, ensure_ascii=False, separators=(',',':'))+';\n', encoding='utf-8')
    translations = {}
    for line in (LOCALE / 'ui.txt').read_text(encoding='utf-8').splitlines():
        if line and not line.startswith('#'):
            source, target = line.split('|', 1)
            assert source not in translations, source
            translations[source] = target
    # Replace only build-time source text, never user input or stored records.
    pattern = re.compile('|'.join(re.escape(x) for x in sorted(translations, key=len, reverse=True)))
    for name in ['app','practice']:
        code = pattern.sub(lambda m: translations[m[0]], (DIST / f'{name}.js').read_text(encoding='utf-8'))
        remaining = re.findall(r'[^\n]*[\u4e00-\u9fff][^\n]*', code.replace('破壁BreakingWall','BreakingWall'))
        if remaining:
            raise ValueError('Untranslated UI in '+name+':\n'+'\n'.join(remaining))
        (DIST / f'{name}.en.js').write_text('// Generated by python -m tools.build_locales. Edit shared logic and locales/en/ instead.\n'+code, encoding='utf-8')
    print('Built English: 3 core lessons, 22 topic lessons, 9 checkpoints, 11 retrieval cards, 6 Q&A examples and 66 practice questions.')


if __name__ == '__main__':
    build()
