import re
import os

base_dir = r'c:\Users\sohel\VS_Codes\humanizer\humanizerai'
html_path = os.path.join(base_dir, 'public', 'humanizer.html')
mockup_path = os.path.join(base_dir, 'defbot_dashboard_mockup.html')

with open(mockup_path, 'r', encoding='utf-8') as f:
    mockup = f.read()

styles = re.search(r'<style>(.*?)</style>', mockup, re.DOTALL).group(1)
body_match = re.search(r'<div class="db-root">.*</div>', mockup, re.DOTALL)
body = body_match.group(0)

with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# Inject styles
html = html.replace('</style>', styles + '\n</style>')

# Replace the tool section
start_idx = html.find('<!-- TOOL SECTION -->')
end_idx = html.find('<!-- TRUST BAR -->')

# Adapt the mockup HTML
body = body.replace('<div class="db-tab">Humanize</div>', '<button class="db-tab mode-tab active" data-mode="humanize" onclick="switchMode(\'humanize\')">Humanize</button>')
body = body.replace('<div class="db-tab">Paraphrase</div>', '<button class="db-tab mode-tab" data-mode="paraphrase" onclick="switchMode(\'paraphrase\')">Paraphrase</button>')
body = body.replace('<div class="db-tab">Grammar</div>', '<button class="db-tab mode-tab" data-mode="grammar" onclick="switchMode(\'grammar\')">Grammar</button>')
body = body.replace('<div class="db-tab active">Tone</div>', '<button class="db-tab mode-tab" data-mode="tone" onclick="switchMode(\'tone\')">Tone</button>')

body = body.replace('<div class="db-tone-row">', '<div class="db-tone-row" id="toneSubOptions" style="display: none;">')
body = body.replace('<div class="db-pill active">Formal</div>', '<button class="db-pill tone-pill active" data-tone="formal">Formal</button>')
body = body.replace('<div class="db-pill">Friendly</div>', '<button class="db-pill tone-pill" data-tone="friendly">Friendly</button>')
body = body.replace('<div class="db-pill">Concise</div>', '<button class="db-pill tone-pill" data-tone="concise">Concise</button>')
body = body.replace('<div class="db-pill">Professional</div>', '<button class="db-pill tone-pill" data-tone="professional">Professional</button>')
body = body.replace('<div class="db-pill">Persuasive</div>', '<button class="db-pill tone-pill" data-tone="persuasive">Persuasive</button>')
body = body.replace('<div class="db-pill">Casual</div>', '<button class="db-pill tone-pill" data-tone="casual">Casual</button>')

body = body.replace('<div class="db-panel-label">input</div>', '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><div class="db-panel-label" style="margin-bottom:0;">input</div><div class="word-counter" id="wordCounter" style="font-size:11px;color:#5F5E5A;margin-top:0;">0 / 270 words</div></div>')
body = body.replace('<div class="db-panel-label">output</div>', '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><div class="db-panel-label" style="margin-bottom:0;">output</div><div class="db-actions" style="gap:8px;"><button class="copy-btn db-btn" id="copyBtn" onclick="copyToClipboard()" style="display:none;padding:4px 10px;font-size:11px;">Copy</button><button class="clear-btn db-btn" onclick="clearPanel()" style="padding:4px 10px;font-size:11px;background:transparent;border:1px solid #2C2C2A;color:#888780;">Clear</button></div></div>')

body = body.replace('<div class="db-panel-text">Hey just wanted to check if you got the files I sent over, lmk when you can</div>', '<textarea id="inputText" class="db-panel-text" style="width:100%;height:140px;border:none;outline:none;background:transparent;resize:vertical;" placeholder="Paste your AI-generated text here..."></textarea>')
body = body.replace('<div class="db-panel-text">I am writing to confirm receipt of the files sent previously. Please advise at your earliest convenience.</div>', '<textarea id="outputText" class="db-panel-text" readonly style="width:100%;height:140px;border:none;outline:none;background:transparent;resize:vertical;color:#F1EFE8;" placeholder="Your humanized text will appear here..."></textarea><div class="ai-score" id="aiScore" style="display:none;font-size:11px;color:#639922;margin-top:8px;">✓ AI Score: ~3%</div>')

body = body.replace('<div class="db-dots">', '<div class="db-dots" id="usageDots">')
body = body.replace('<button class="db-btn">Proceed →</button>', '<button class="db-btn humanize-btn" id="humanizeBtn" style="font-size: 14px; font-weight: 600;">Proceed →</button>')

body = body.replace('<div class="db-usage">3 of 4 uses · resets in 22h</div>', '<div class="db-usage" id="usageCounter">4 of 4 uses remaining</div>')

new_tool_section = f'''    <!-- TOOL SECTION -->
    <section class="tool-section" id="tool">
        <div class="tool-container">
            {body}
        </div>
    </section>

'''

html = html[:start_idx] + new_tool_section + html[end_idx:]

# Remove the old navbar from HTML so we don't have two navbars
nav_start = html.find('<!-- NAVBAR -->')
nav_end = html.find('<!-- HERO SECTION -->')
html = html[:nav_start] + html[nav_end:]

# Update JS usage dots code
html = re.sub(
    r"const dotsHTML = Array\(4\)\.fill\('[^']+'\)\s*\.map\(\(dot, i\) => i < \(4 - usageRemaining\) \? '[^']+' : '[^']+'\)\s*\.join\('[^']*'\);\s*document\.getElementById\('usageDots'\)\.textContent = dotsHTML;",
    r"const dotsHTML = Array(4).fill('').map((_, i) => `<div class=\"db-dot ${i < (4 - usageRemaining) ? 'filled' : ''}\"></div>`).join(''); document.getElementById('usageDots').innerHTML = dotsHTML;",
    html
)

# And clear panel needs to revert usage dots if we are clearing? No, clear panel doesn't revert uses.
# Wait, let's also remove any `usageDots` related classes from `humanizer.html` styles that could conflict, 
# although db-dot will just take over.

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)
