import os

html_path = r'c:\Users\sohel\VS_Codes\humanizer\humanizerai\public\humanizer.html'
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

styles = '''
        .ad-container {
            background: #1D2440;
            border: 1.5px dashed #BA7517;
            border-radius: 10px;
        }
        #ad-slot-sidebar {
            position: fixed;
            right: 20px;
            top: 50%;
            transform: translateY(-50%);
            width: 160px;
            height: 600px;
        }
        @media (max-width: 1023px) {
            #ad-slot-sidebar {
                display: none;
            }
        }
'''

# 1. Inject Styles
html = html.replace('</style>', styles + '</style>')

# 2. Ad slot top: before <div class="db-tabs">
top_ad = '''
    {userPlan === 'free' && (
      <div id="ad-slot-top" class="ad-container"></div>
    )}
'''
html = html.replace('<div class="db-tabs">', top_ad + '    <div class="db-tabs">')

# 3. Ad slot postresult: before <div class="db-stats">
postresult_ad = '''
    {userPlan === 'free' && (
      <div id="ad-slot-postresult" class="ad-container"></div>
    )}
'''
html = html.replace('<div class="db-stats">', postresult_ad + '    <div class="db-stats">')

# 4. Ad slot incontent: before <!-- HOW IT WORKS -->
incontent_ad = '''
    {userPlan === 'free' && (
      <div id="ad-slot-incontent" class="ad-container"></div>
    )}
'''
html = html.replace('<!-- HOW IT WORKS -->', incontent_ad + '    <!-- HOW IT WORKS -->')

# 5. Ad slot socialproof: before <!-- TESTIMONIALS -->
socialproof_ad = '''
    {userPlan === 'free' && (
      <div id="ad-slot-socialproof" class="ad-container"></div>
    )}
'''
html = html.replace('<!-- TESTIMONIALS -->', socialproof_ad + '    <!-- TESTIMONIALS -->')

# 6. Ad slot footer: before <!-- FOOTER -->
footer_ad = '''
    {userPlan === 'free' && (
      <div id="ad-slot-footer" class="ad-container"></div>
    )}
'''
html = html.replace('<!-- FOOTER -->', footer_ad + '    <!-- FOOTER -->')

# 7. Ad slot sidebar: before </body>
sidebar_ad = '''
    <div id="ad-slot-sidebar" class="ad-container"></div>
'''
html = html.replace('</body>', sidebar_ad + '\n</body>')

with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)

print('Done!')
