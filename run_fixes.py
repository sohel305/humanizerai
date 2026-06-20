import os
import re

base_dir = r'c:\Users\sohel\VS_Codes\humanizer\humanizerai'
html_path = os.path.join(base_dir, 'public', 'humanizer.html')
layout_path = os.path.join(base_dir, 'app', 'layout.tsx')
pkg_path = os.path.join(base_dir, 'package.json')
api_path = os.path.join(base_dir, 'app', 'api', 'humanize', 'route.ts')

# 1. Update humanizer.html
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# Part 1: Rename
html = html.replace('HumanizeAI', 'DEF BOT')
html = html.replace('Humanize AI text for free', 'DEF BOT text for free')
html = html.replace('Humanize AI text', 'DEF BOT text')
html = re.sub(r'Free AI Text Humanizer — Make AI Writing Undetectable \| DEF BOT', 'DEF BOT — Make AI Text Sound Human', html)
html = html.replace('Humanize AI', 'DEF BOT')

# Part 4: Theme
css_theme = '''        :root {
            --bg-primary: #0B0F1A;
            --bg-secondary: #11162A;
            --bg-tertiary: #1D2440;
            --border-default: #2C2C2A;
            --border-accent: #534AB7;

            --neon-purple: #7F77DD;
            --neon-purple-light: #CECBF6;
            --neon-blue: #378ADD;
            --neon-blue-light: #85B7EB;

            --text-primary: #F1EFE8;
            --text-secondary: #888780;
            --text-tertiary: #5F5E5A;

            --success: #639922;
            --warning: #BA7517;
            --error: #E24B4A;
        }

        body {
            background: var(--bg-primary);
            color: var(--text-primary);
            font-family: 'Inter', 'Sora', sans-serif;
        }

        /* TONE PILLS CSS */
        .tone-pill {
            padding: 6px 16px;
            border-radius: 20px;
            border: 1px solid #534AB7;
            background: #11162A;
            color: #888780;
            font-size: 13px;
            cursor: pointer;
            transition: all 0.15s ease;
        }
        .tone-pill:hover {
            border-color: #7F77DD;
            color: #CECBF6;
        }
        .tone-pill.active {
            background: #7F77DD;
            border-color: #7F77DD;
            color: #0B0F1A;
            font-weight: 500;
        }

        /* SCROLLBAR */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: var(--bg-primary); }
        ::-webkit-scrollbar-thumb { background: var(--border-accent); border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: var(--neon-purple); }

        /* NAVBAR */
        .navbar {
            background: var(--bg-secondary);
            border-bottom: 0.5px solid var(--border-default);
        }
        .logo {
            color: var(--neon-purple-light);
            font-weight: 600;
            text-shadow: 0 0 12px rgba(127, 119, 221, 0.4);
        }

        /* HERO HEADLINE */
        .hero { background: var(--bg-primary); }
        .hero-headline {
            color: var(--text-primary);
            background: linear-gradient(90deg, var(--neon-purple), var(--neon-blue));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .hero-subheadline { color: var(--text-secondary); }

        /* INPUT / OUTPUT PANELS */
        .tool-section { background: var(--bg-primary); }
        .panel {
            background: var(--bg-secondary);
            border: 0.5px solid var(--border-default);
        }
        .panel-label { color: var(--text-primary); }
        textarea {
            background: var(--bg-secondary);
            color: var(--text-primary);
            border: 1px solid var(--border-default);
        }
        textarea:focus { border-color: var(--neon-purple); box-shadow: none; }
        textarea::placeholder { color: var(--text-tertiary); }
        textarea[readonly] { background: var(--bg-secondary); color: var(--text-primary); }
        #outputText { border: 0.5px solid var(--neon-blue); }

        /* MODE TABS */
        .mode-tab {
            background: var(--bg-tertiary);
            color: var(--text-secondary);
            border: none;
            border-radius: 20px;
        }
        .mode-tab.active {
            background: var(--neon-purple);
            color: var(--bg-primary);
            font-weight: 500;
            border: none;
        }
        .mode-tab:hover {
            border-color: transparent;
            color: var(--text-primary);
        }

        /* PROCEED BUTTON */
        .humanize-btn {
            background: var(--neon-blue);
            color: var(--bg-primary);
            border-radius: 8px;
        }
        .humanize-btn:hover:not(:disabled) {
            background: var(--neon-purple);
        }
        .humanize-btn:disabled {
            background: var(--bg-tertiary);
            color: var(--text-tertiary);
        }
        .humanize-btn.loading { background: var(--neon-blue); }

        /* USAGE COUNTER */
        .counter-section {
            background: var(--bg-secondary);
            border: 0.5px solid var(--border-default);
        }
        .counter-text { color: var(--text-primary); }
        
        .usage-container {
            background: var(--bg-tertiary) !important;
            border: 0.5px solid var(--border-accent) !important;
        }
        .usage-text { color: var(--neon-blue-light) !important; }
        .usage-dots-span { color: var(--neon-purple) !important; }

        /* PRICING / WAITLIST CARDS */
        .pricing-section { background: var(--bg-primary); }
        .pricing-card {
            background: var(--bg-secondary);
            border: 0.5px solid var(--border-default);
        }
        .pricing-card.popular {
            border: 1.5px solid var(--neon-purple);
            box-shadow: 0 0 24px rgba(127, 119, 221, 0.15);
        }
        .plan-name { color: var(--text-primary); }
        .plan-price { color: var(--neon-blue); }
        .plan-features li {
            color: var(--text-secondary);
            border-bottom: 1px solid var(--border-default);
        }

        /* FAQ ACCORDION */
        .faq-section { background: var(--bg-primary); }
        .faq-header {
            background: var(--bg-secondary);
            color: var(--text-primary);
            border: 0.5px solid var(--border-default);
            padding: 20px;
        }
        .faq-header:hover { color: var(--neon-blue); }
        .faq-header.open {
            border-left: 2px solid var(--neon-blue);
        }
        .faq-item { border-bottom: none; margin-bottom: 10px; }
        .faq-body { background: var(--bg-secondary); border: 0.5px solid var(--border-default); border-top: none; }

        /* FOOTER */
        .footer {
            background: var(--bg-primary);
            border-top: 0.5px solid var(--border-default);
        }
        .footer a { color: var(--text-secondary); }
        .footer a:hover { color: var(--neon-blue-light); }
        
        /* Others */
        .trust-bar-section { background: var(--bg-primary); }
        .trust-bar-title { color: var(--text-primary); }
        .how-it-works { background: var(--bg-primary); }
        .section-title { color: var(--text-primary); }
        .step-title { color: var(--text-primary); }
        .step-desc { color: var(--text-secondary); }
        .testimonials-section { background: var(--bg-primary); }
        .testimonial-card {
            background: var(--bg-secondary);
            border: 0.5px solid var(--border-default);
        }
        .testimonial-text { color: var(--text-primary); }
        .modal-content {
            background: var(--bg-secondary);
        }
        .modal-headline { color: var(--text-primary); }
        .modal-plan-features li { color: var(--text-secondary); }
        .badge { background: var(--bg-tertiary); color: var(--text-secondary); }
        .trust-pill { background: var(--bg-tertiary); color: var(--text-secondary); }
        .clear-btn { background: var(--bg-tertiary); color: var(--text-secondary); border-color: var(--border-default); }
        .clear-btn:hover { border-color: var(--neon-blue); color: var(--neon-blue); }
        .plan-btn-secondary { background: var(--bg-tertiary); color: var(--neon-blue); border-color: var(--neon-blue); }
        .plan-badge.current { background: var(--bg-tertiary); color: var(--text-secondary); }
'''

original_body_css = """        body {
            font-family: 'Sora', sans-serif;
            color: #0f172a;
            background: #ffffff;
            line-height: 1.6;
        }"""
html = html.replace(original_body_css, css_theme)

html = html.replace('<div style="margin: 12px 0; padding: 12px; background: #f0f4f8; border-radius: 8px;">', '<div class="usage-container" style="margin: 12px 0; padding: 12px; border-radius: 8px;">')
html = html.replace('<div style="font-size: 14px; color: #333; margin-bottom: 6px;">', '<div style="margin-bottom: 6px;">')
html = html.replace('<strong>Free Tier: <span id="usageCounter">', '<strong>Free Tier: <span class="usage-text" id="usageCounter">')
html = html.replace('<span id="usageDots">○ ○ ○ ○</span>', '<span class="usage-dots-span" id="usageDots">○ ○ ○ ○</span>')

# Part 3: Tone HTML
tone_html = '''
                    <div id="toneSubOptions" style="display: none; gap: 8px; flex-wrap: wrap; margin: 10px 0;">
                      <button class="tone-pill" data-tone="formal">Formal</button>
                      <button class="tone-pill" data-tone="friendly">Friendly</button>
                      <button class="tone-pill" data-tone="concise">Concise</button>
                      <button class="tone-pill" data-tone="professional">Professional</button>
                      <button class="tone-pill" data-tone="persuasive">Persuasive</button>
                      <button class="tone-pill" data-tone="casual">Casual</button>
                    </div>'''
html = html.replace('</div>\n                    <textarea id="inputText"', '</div>' + tone_html + '\n                    <textarea id="inputText"')

# JS Modifications for Part 2 and 3
js_logic = '''
        const buttonLabels = {
          humanize: "Proceed →",
          paraphrase: "Proceed →",
          grammar: "Proceed →",
          tone: "Proceed →"
        };

        function updateButtonText(mode) {
          const btn = document.getElementById('humanizeBtn');
          btn.textContent = buttonLabels[mode] || "Proceed →";
        }

        let selectedTone = 'formal';

        function switchMode(mode) {
            currentMode = mode;
            document.querySelectorAll('.mode-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            event.target.classList.add('active');
            
            const toneRow = document.getElementById('toneSubOptions');
            if (toneRow) {
                toneRow.style.display = mode === 'tone' ? 'flex' : 'none';
            }
            updateButtonText(mode);
        }

        // Handle tone pill selection
        document.querySelectorAll('.tone-pill').forEach(pill => {
          pill.addEventListener('click', () => {
            document.querySelectorAll('.tone-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            selectedTone = pill.getAttribute('data-tone');
          });
        });

        // Set 'formal' as active by default
        const formalPill = document.querySelector('[data-tone="formal"]');
        if(formalPill) formalPill.classList.add('active');
        
        // Initial button text
        updateButtonText(currentMode);
'''

old_switchMode = """        function switchMode(mode) {
            currentMode = mode;
            document.querySelectorAll('.mode-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            event.target.classList.add('active');
        }"""
html = html.replace(old_switchMode, js_logic)

html = html.replace("btn.textContent = '⏳ Humanizing...';", "btn.textContent = '⏳ Processing...';")
html = html.replace("body: JSON.stringify({ text: inputText, mode: mode }),", "body: JSON.stringify({ text: inputText, mode: mode, tone: mode === 'tone' ? selectedTone : undefined }),")
html = html.replace("btn.textContent = '✨ Humanize Text';", "updateButtonText(currentMode);")
html = html.replace("✨ Humanize Text", "Proceed →")
html = html.replace("Humanize Text", "Proceed →")

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)

# 2. Update layout.tsx
with open(layout_path, 'r', encoding='utf-8') as f:
    layout = f.read()
layout = layout.replace('TextHumanizer', 'DEF BOT')
layout = layout.replace('Humanize AI', 'DEF BOT')
with open(layout_path, 'w', encoding='utf-8') as f:
    f.write(layout)

# 3. Update package.json
with open(pkg_path, 'r', encoding='utf-8') as f:
    pkg = f.read()
pkg = re.sub(r'"name":\s*"my-project"', '"name": "def-bot"', pkg)
pkg = re.sub(r'"name":\s*"humanizerai"', '"name": "def-bot"', pkg)
with open(pkg_path, 'w', encoding='utf-8') as f:
    f.write(pkg)

# 4. Update route.ts
with open(api_path, 'r', encoding='utf-8') as f:
    api = f.read()

api = api.replace('const { text, mode } = await req.json();', 'const { text, mode, tone } = await req.json();')

tone_system_prompts = """    const toneSystemPrompts: Record<string, string> = {
      formal: "Rewrite this text in a formal, polished tone suitable for official communication.",
      friendly: "Rewrite this text in a warm, friendly, approachable tone.",
      concise: "Rewrite this text to be as concise and direct as possible, cutting all unnecessary words.",
      professional: "Rewrite this text in a professional, business-appropriate tone — confident and clear.",
      persuasive: "Rewrite this text to be more persuasive and compelling while staying truthful.",
      casual: "Rewrite this text in a relaxed, casual, conversational tone.",
    };

    const systemPrompt = mode === 'tone' && tone
      ? toneSystemPrompts[tone] || toneSystemPrompts.formal
      : systemPrompts[mode] || systemPrompts.humanize;"""

api = api.replace('const systemPrompt = systemPrompts[mode] || systemPrompts.humanize;', tone_system_prompts)

with open(api_path, 'w', encoding='utf-8') as f:
    f.write(api)
