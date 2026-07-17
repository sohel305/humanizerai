import os
import re
import csv
import json
import pandas as pd
import numpy as np

DATA_DIR = r'C:\Users\sohel\VS_Codes\humanizer\humanizerai\New folder'
OUTPUT_DIR = r'C:\Users\sohel\VS_Codes\humanizer\humanizerai\scripts'
os.makedirs(OUTPUT_DIR, exist_ok=True)

print("Starting deep dataset analysis...")

# 1. Analyze fixes_errors_counts.csv
fixes_path = os.path.join(DATA_DIR, 'fixes_errors_counts.csv')
fixes_map = {}
if os.path.exists(fixes_path):
    df_fixes = pd.read_csv(fixes_path)
    for _, row in df_fixes.iterrows():
        err = str(row.get('error', '')).strip()
        fix = str(row.get('fix', '')).strip()
        occ = int(row.get('occurences', 0))
        if err and fix and err != fix and occ > 10:
            fixes_map[err] = {'fix': fix, 'occ': occ}
print(f"Loaded {len(fixes_map)} top human fix patterns from fixes_errors_counts.csv")

# 2. Analyze Ai_H_data.csv for burstiness and N-gram comparisons
ai_h_path = os.path.join(DATA_DIR, 'Ai_H_data.csv')
if os.path.exists(ai_h_path):
    print("Reading first 15,000 rows of Ai_H_data.csv...")
    df_aih = pd.read_csv(ai_h_path, nrows=15000)
    
    human_texts = df_aih[df_aih['label'] == 0.0]['clean_text'].dropna().tolist()
    ai_texts = df_aih[df_aih['label'] == 1.0]['clean_text'].dropna().tolist()
    
    print(f"Loaded {len(human_texts)} human samples and {len(ai_texts)} AI samples.")
    
    # Calculate exact sentence length burstiness distribution
    def get_sentence_metrics(texts):
        all_sent_lens = []
        for t in texts:
            sents = [s.strip() for s in re.split(r'[.!?]+', str(t)) if s.strip()]
            for s in sents:
                words = s.split()
                if len(words) > 0:
                    all_sent_lens.append(len(words))
        return {
            'mean': float(np.mean(all_sent_lens)),
            'std': float(np.std(all_sent_lens)),
            'min': int(np.min(all_sent_lens)),
            'max': int(np.max(all_sent_lens)),
            'p10': float(np.percentile(all_sent_lens, 10)),
            'p50': float(np.percentile(all_sent_lens, 50)),
            'p90': float(np.percentile(all_sent_lens, 90)),
        }

    human_metrics = get_sentence_metrics(human_texts)
    ai_metrics = get_sentence_metrics(ai_texts)
    
    print("Human metrics:", human_metrics)
    print("AI metrics   :", ai_metrics)
    
    # Extract AI N-grams vs Human N-grams (bi-grams and tri-grams)
    def get_ngrams(texts, n=2):
        counts = {}
        for t in texts:
            words = re.findall(r'\b[a-z]{3,}\b', str(t).lower())
            for i in range(len(words) - n + 1):
                ngram = ' '.join(words[i:i+n])
                counts[ngram] = counts.get(ngram, 0) + 1
        return counts

    ai_bigrams = get_ngrams(ai_texts, 2)
    human_bigrams = get_ngrams(human_texts, 2)
    
    # Find N-grams disproportionately present in AI vs Human
    ai_overrepresented = []
    for bg, count in ai_bigrams.items():
        if count >= 15:
            # normalize by total samples
            ai_freq = count / max(1, len(ai_texts))
            human_count = human_bigrams.get(bg, 0)
            human_freq = human_count / max(1, len(human_texts))
            ratio = ai_freq / max(0.0001, human_freq)
            if ratio > 3.0:
                ai_overrepresented.append({'ngram': bg, 'ai_count': count, 'ratio': round(ratio, 2)})
                
    ai_overrepresented.sort(key=lambda x: x['ratio'], reverse=True)
    print(f"Top 20 AI-overrepresented phrases: {ai_overrepresented[:20]}")
    
    summary_data = {
        'human_metrics': human_metrics,
        'ai_metrics': ai_metrics,
        'fixes_count': len(fixes_map),
        'top_ai_phrases': ai_overrepresented[:50]
    }
    
    out_file = os.path.join(OUTPUT_DIR, 'dataset_insights.json')
    with open(out_file, 'w', encoding='utf-8') as f:
        json.dump(summary_data, f, indent=2)
    print(f"Saved dataset insights to {out_file}")
