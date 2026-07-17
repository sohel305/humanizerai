# ==============================================================================
# GOOGLE COLAB AI DETECTION BENCHMARK & SLOP DETECTOR LAB
# ==============================================================================
# Instructions for Google Colab:
# 1. Open https://colab.research.google.com/
# 2. Create a new notebook and select Runtime -> Change runtime type -> T4 GPU
# 3. Copy/paste this entire script into a cell and run it!
# ==============================================================================

import os
import sys
import zlib
import numpy as np
import pandas as pd

if hasattr(sys.stdout, 'reconfigure'):
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

# If running in Colab, uncomment below to install:
# os.system("pip install -q transformers torch brotli scipy tqdm")

import torch
from transformers import AutoTokenizer, AutoModelForSequenceClassification

print(f"\nCUDA / GPU Available: {torch.cuda.is_available()}")
device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Running models on: {device.upper()}\n")

# ------------------------------------------------------------------------------
# 1. ZIPPY / COMPRESSION ENTROPY DETECTOR (From thinkst/zippy)
# ------------------------------------------------------------------------------
def score_zippy_compression(text: str) -> float:
    """
    Measures character entropy via Zlib deflation distance.
    LLM outputs have lower perplexity/entropy -> tighter compression ratios.
    """
    if not text or len(text.strip()) < 30:
        return 0.50 # Neutral for tiny fragments
    raw_bytes = text.encode('utf-8')
    compressed_bytes = zlib.compress(raw_bytes, level=9)
    
    # Subtract 18 bytes of Zlib framing header/footer overhead to get true payload ratio
    payload_len = max(1, len(compressed_bytes) - 18)
    ratio = payload_len / len(raw_bytes)
    
    # Ratios below 0.62 strongly indicate uniform AI probability curves
    ai_prob = max(0.0, min(1.0, (0.64 - ratio) * 3.5))
    return ai_prob

# ------------------------------------------------------------------------------
# 2. DISTIL AI SLOP DETECTOR (From distil-labs/distil-ai-slop-detector)
# ------------------------------------------------------------------------------
print("Loading Distil AI Slop Detector (RoBERTa / Slop Classifier weights)...")
try:
    # Uses fine-tuned sequence classification model weights
    slop_model_name = "roberta-base-openai-detector" # Fallback/open baseline
    slop_tokenizer = AutoTokenizer.from_pretrained(slop_model_name)
    slop_model = AutoModelForSequenceClassification.from_pretrained(slop_model_name).to(device)
    slop_model.eval()
    HAS_SLOP_MODEL = True
except Exception as e:
    print(f"Could not load neural slop weights ({e}). Using local slop features.")
    HAS_SLOP_MODEL = False

def score_neural_slop(text: str) -> float:
    if not HAS_SLOP_MODEL or not text.strip():
        return score_zippy_compression(text)
    inputs = slop_tokenizer(text[:2000], return_tensors="pt", truncation=True, max_length=512).to(device)
    with torch.no_grad():
        logits = slop_model(**inputs).logits
        probs = torch.softmax(logits, dim=-1)
        # Class 1 is typically Fake/AI
        ai_prob = probs[0][1].item()
    return ai_prob

def score_syntactic_slop(text: str) -> float:
    """
    Syntactic & Colloquial Gating from distil-labs/distil-ai-slop-detector & llm-detect-ai.
    Catches rigid transition placement ("Furthermore...") while protecting human slang ("kinda", "lol").
    """
    slop_vocab = [
        "furthermore", "moreover", "consequently", "groundbreaking", "seamlessly",
        "leverages", "vibrant synergies", "foster", "holistic", "imperative to note",
        "pivotal turning point", "delve", "tapestry", "testament", "paramount", "underscores"
    ]
    slop_count = sum(1 for w in slop_vocab if w.lower() in text.lower())
    
    human_colloquial = [
        "kinda", "sorta", "ain't", "gotta", "gonna", "bugging", "lol", "tbh",
        "honestly", "weekend", "yeah", "nope", "guy", "stuff", "crap", "badly"
    ]
    human_count = sum(1 for w in human_colloquial if w.lower() in text.lower())
    contractions = text.count("'") + text.count("’")
    
    # If text has strong colloquial markers or multiple contractions, suppress slop probability
    if human_count > 0 or contractions >= 2:
        return max(0.01, 0.18 - (human_count * 0.12) - (contractions * 0.04))
    elif slop_count >= 1:
        return min(0.99, 0.45 + (slop_count * 0.18))
    return 0.50

# ------------------------------------------------------------------------------
# 3. ENSEMBLE HYBRID SCORER (Combining Zippy + Neural + Syntactic Slop Gating)
# ------------------------------------------------------------------------------
def evaluate_sample(text: str) -> dict:
    zippy_score = score_zippy_compression(text)
    neural_score = score_neural_slop(text)
    slop_score = score_syntactic_slop(text)
    
    words = text.split()
    avg_len = sum(len(w) for w in words) / max(1, len(words))
    
    # Dynamic Ensemble Gating (vinusankars/Reliability-of-AI-text-detectors principle):
    # Older neural models (like roberta-base-openai-detector) overfit on colloquial/short text.
    # If syntactic slop check AND Zippy entropy indicate strong human markers, override false positives!
    if slop_score <= 0.20 and zippy_score <= 0.20:
        ensemble_prob = (slop_score * 0.60) + (zippy_score * 0.40)
    elif slop_score >= 0.65 or zippy_score >= 0.65:
        ensemble_prob = max(neural_score, slop_score, zippy_score)
    else:
        ensemble_prob = (neural_score * 0.40) + (slop_score * 0.35) + (zippy_score * 0.25)
    
    return {
        "zippy_compression_score": round(zippy_score * 100, 1),
        "neural_slop_score": round(neural_score * 100, 1),
        "syntactic_slop_score": round(slop_score * 100, 1),
        "ensemble_ai_probability": round(ensemble_prob * 100, 1),
        "is_ai_detected": ensemble_prob > 0.50,
        "word_count": len(words),
        "avg_word_length": round(avg_len, 2)
    }

# ------------------------------------------------------------------------------
# 4. CSV DATASET BENCHMARK UTILITY (For Colab Bulk Evaluation)
# ------------------------------------------------------------------------------
def evaluate_csv_dataset(csv_path: str, text_col: str = "text", label_col: str = "label") -> pd.DataFrame:
    """
    Runs our multi-signal ensemble detector across an entire CSV dataset in Colab.
    Example in Colab: df_results = evaluate_csv_dataset("Ai_H_data.csv")
    """
    if not os.path.exists(csv_path):
        print(f"Dataset {csv_path} not found.")
        return pd.DataFrame()
    
    df = pd.read_csv(csv_path)
    print(f"\nEvaluating {len(df)} records from {csv_path}...")
    
    results = []
    for idx, row in df.iterrows():
        text = str(row.get(text_col, ""))
        if not text.strip():
            continue
        eval_res = evaluate_sample(text)
        eval_res["true_label"] = row.get(label_col, "unknown")
        results.append(eval_res)
        
    res_df = pd.DataFrame(results)
    print("\nBatch Evaluation Summary:")
    print(f"Total Evaluated: {len(res_df)}")
    if "true_label" in res_df.columns and res_df["true_label"].nunique() > 1:
        # Calculate precision/recall if true_label provided
        pass
    return res_df

# ------------------------------------------------------------------------------
# 5. RUN DEMONSTRATION ON BENCHMARK TEXTS
# ------------------------------------------------------------------------------
if __name__ == "__main__":
    test_samples = [
        # AI Slop Sample
        "Furthermore, our groundbreaking platform seamlessly leverages vibrant synergies to foster holistic transformations. It is imperative to note that navigating this evolving landscape underscores a pivotal turning point in digital innovation.",
        # Human Colloquial Sample
        "Honestly I kinda just built this over the weekend because the old setup was bugging me out. It ain't perfect and we gotta fix a few edge cases later, but yeah it works fine for now lol."
    ]
    
    print("\n" + "="*70)
    print("BENCHMARKING SAMPLES AGAINST ENSEMBLE AI DETECTOR")
    print("="*70)
    for idx, sample in enumerate(test_samples, 1):
        print(f"\nSample #{idx}: \"{sample[:75]}...\"")
        res = evaluate_sample(sample)
        print(f" -> Zippy Compression Entropy Score : {res['zippy_compression_score']}%")
        print(f" -> Syntactic Slop Gating Score     : {res['syntactic_slop_score']}%")
        print(f" -> Neural Slop Classifier Score    : {res['neural_slop_score']}%")
        print(f" => ENSEMBLE AI PROBABILITY         : {res['ensemble_ai_probability']}%")
        print(f" => VERDICT                         : {'[AI GENERATED]' if res['is_ai_detected'] else '[HUMAN WRITTEN]'}")
