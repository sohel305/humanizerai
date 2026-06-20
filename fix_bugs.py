import os
import re

html_path = r'c:\Users\sohel\VS_Codes\humanizer\humanizerai\public\humanizer.html'
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# BUG 1: Remove JSX
html = html.replace("{userPlan === 'free' && (", "")
html = html.replace(")}", "")

# BUG 2 & 3: Global Dark Theme & Ad Hiding
global_css = '''
html, body {
  background-color: #0B0F1A !important;
  color: #F1EFE8;
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}

.ad-container, [id^="ad-slot"] {
  display: none !important;
}
'''
html = html.replace('<style>', '<style>\n' + global_css)

# Replace old light theme rules
html = html.replace('background: #f8fafc;', 'background: #0B0F1A;')
html = html.replace('background: white;', 'background: #0B0F1A;')
html = html.replace('background: #ffffff;', 'background: #0B0F1A;')

# Card specific overrides (some were converted to #0B0F1A just above, so we fix them)
html = html.replace('.panel {\n            background: #0B0F1A;', '.panel {\n            background: #11162A;')
html = html.replace('.counter-section {\n            background: #0B0F1A;', '.counter-section {\n            background: #11162A;')
html = html.replace('.pricing-card {\n            background: #0B0F1A;', '.pricing-card {\n            background: #11162A;')
html = html.replace('.testimonial-card {\n            background: #0B0F1A;', '.testimonial-card {\n            background: #11162A;')
html = html.replace('.faq-header {\n            width: 100%;\n            background: #0B0F1A;', '.faq-header {\n            width: 100%;\n            background: #11162A;')
html = html.replace('.faq-body {\n            background: #0B0F1A;', '.faq-body {\n            background: #11162A;')
html = html.replace('.modal-content {\n            background: #0B0F1A;', '.modal-content {\n            background: #11162A;')

# Text colors
html = html.replace('color: #0f172a;', 'color: #F1EFE8;')
html = html.replace('color: #64748b;', 'color: #888780;')
html = html.replace('color: #0B0F1A;', 'color: #F1EFE8;') # Just in case

# Borders
html = html.replace('border: 1px solid #e2e8f0;', 'border: 0.5px solid #2C2C2A;')
html = html.replace('border-bottom: 1px solid #e2e8f0;', 'border-bottom: 0.5px solid #2C2C2A;')
html = html.replace('border-top: 1px solid #e2e8f0;', 'border-top: 0.5px solid #2C2C2A;')

# Fix Pro card border and shadow
pro_card_old = '''.pricing-card.popular {
            border: 2px solid #2563EB;
            transform: scale(1.05);
        }'''
pro_card_new = '''.pricing-card.popular {
            border: 1.5px solid #7F77DD;
            box-shadow: 0 0 24px rgba(127, 119, 221, 0.15);
            transform: scale(1.05);
            background-color: #11162A;
        }'''
html = html.replace(pro_card_old, pro_card_new)

# Some extra colors
html = html.replace('background: #f1f5f9;', 'background: #11162A;')
html = html.replace('color: #2563EB;', 'color: #7F77DD;')
html = html.replace('border: 2px solid #2563EB;', 'border: 1.5px solid #7F77DD;')
html = html.replace('background: #2563EB;', 'background: #378ADD;')

# Let's fix background of mode-tabs so they don't look weird
html = html.replace('.mode-tab {\n            padding: 8px 16px;\n            background: #0B0F1A;', '.mode-tab {\n            padding: 8px 16px;\n            background: #11162A;')
html = html.replace('.copy-btn {\n            background: #378ADD;', '.copy-btn {\n            background: #11162A; border: 0.5px solid #2C2C2A; color: #888780;')
html = html.replace('.clear-btn {\n            background: #0B0F1A;', '.clear-btn {\n            background: #11162A;')

# BUG 4: Correct Copy
html = html.replace('10 free uses, no account needed', '4 free uses every 30 hours, no account needed')
html = html.replace('400 words free per use', '270 words free per use')
html = html.replace('10 Free Uses · No Login', '4 Free Uses · Resets every 30h')
html = html.replace('Copy and paste any AI-generated content (up to 400 words)', 'Copy and paste any AI-generated content (up to 270 words)')

# Pricing
html = html.replace('<li>✓ 10 humanizations total</li>', '<li>✓ 4 uses every 30 hours</li>')
html = html.replace('<li>✓ 400 words per use</li>', '<li>✓ 270 words per use</li>')

html = html.replace('₹449', '₹299')
html = html.replace('2,500 words per use', '2,000 words per use')

html = html.replace('₹899', '₹799')
html = html.replace('9,000 words per use', '5,000 words per use')

# Testimonials
html = html.replace('Used all 10 free uses and upgraded same day.', 'Used all my free uses and upgraded same day.')
html = html.replace('10 free uses of 400 words each is genuinely enough to know it works. Honest free tier.', '4 free uses of 270 words each is genuinely enough to know it works. Honest free tier.')

# FAQ
html = html.replace("How does the '10 free uses' work exactly?", "How does the free tier work exactly?")
html = html.replace("How does the 10 free uses work exactly?", "How does the free tier work exactly?")
html = re.sub(r'You get 10 free uses of up to 400 words each\.[^<]*', 'You get 4 free uses every 30 hours. No account needed. After 30 hours from your first use, you get 4 more.', html)

# Stats
html = html.replace('<div class="stat-number">9</div>', '<div class="stat-number">6</div>')

# BUG 5: Hero CTA Text
html = html.replace('Start Humanizing', 'Try It Free')

# Ensure we remove any placeholder text in ad slots if any
html = re.sub(r'<div class="ad-slot".*?</div>', '', html)

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)
