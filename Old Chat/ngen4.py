import matplotlib.pyplot as plt
import matplotlib.patches as patches

# --- Configuration: Greyscale Color Palette ---
COLORS = {
    'bg': 'white',
    'federation': '#f0f0f0',  # Very Light Grey
    'gate': '#e0e0e0',      # Light Grey
    'mind': '#d0d0d0',      # Medium-Light Grey
    'lobe_i': '#b0b0b0',    # Medium Grey
    'lobe_l': '#9e9e9e',    # Medium-Dark Grey
    'lobe_m': '#8d8d8d',    # Darker Grey
    'text': 'black',
    'outline': 'black'
}
LINEWIDTH = 1.5

# --- Create Figure ---
fig, ax = plt.subplots(figsize=(20, 12))
fig.patch.set_facecolor(COLORS['bg'])
ax.set_xlim(0, 100)
ax.set_ylim(0, 100)
ax.axis('off')

# --- Title and Subtitle ---
plt.figtext(0.5, 0.96, "NGen4 MoMinMoM Architecture (Mixture-of-Minds-in-Mind)", 
            ha='center', va='top', fontsize=26, weight='bold', color=COLORS['text'])
plt.figtext(0.5, 0.92, "A Federation of 10 Cognitive Minds | 30B Total Parameters", 
            ha='center', va='top', fontsize=18, color=COLORS['text'])

# --- Input Query ---
ax.text(50, 86.5, "Input Query", ha='center', va='center', fontsize=16, weight='bold', color=COLORS['text'])
ax.add_patch(patches.Polygon([[49, 85], [51, 85], [50, 83]], facecolor=COLORS['text']))

# --- Master Gating Network ---
gate_y = 77
ax.add_patch(patches.Rectangle((35, gate_y), 30, 6, 
    facecolor=COLORS['gate'], edgecolor=COLORS['outline'], linewidth=LINEWIDTH))
ax.text(50, gate_y + 3, "Master Gating Network\n(The Cognitive Router)", 
    ha='center', va='center', fontsize=13, weight='bold', color=COLORS['text'])
ax.add_patch(patches.Polygon([[49, gate_y - 1], [51, gate_y - 1], [50, gate_y - 3]], facecolor=COLORS['text']))

# --- Main Federation Box ---
fed_y = 10
ax.add_patch(patches.Rectangle((5, fed_y), 90, 60, 
    facecolor=COLORS['federation'], edgecolor=COLORS['outline'], linewidth=LINEWIDTH))
ax.text(50, fed_y + 57, "The Neura Federation", ha='center', va='center', fontsize=20, weight='bold', color=COLORS['text'])

# --- Draw Minds and Lobes ---
mind_width = 16
mind_height = 24
padding_x = (90 - 5 * mind_width) / 6
padding_y = (60 - 2 * mind_height) / 3

lobe_width = 14
lobe_height = 5.5

for row in range(2):
    for col in range(5):
        if row == 0:
            mind_number = col + 6
            mind_y = fed_y + padding_y * 2 + mind_height
        else:
            mind_number = col + 1
            mind_y = fed_y + padding_y

        mind_x = 5 + padding_x + col * (mind_width + padding_x)
        
        ax.add_patch(patches.Rectangle((mind_x, mind_y), mind_width, mind_height, 
            facecolor=COLORS['mind'], edgecolor=COLORS['outline'], linewidth=LINEWIDTH))
        
        mind_top = mind_y + mind_height
        label_mind_y = mind_top - 2.0
        label_param_y = label_mind_y - 2.2
        lobe_m_y = label_param_y - lobe_height - 1.0
        lobe_l_y = lobe_m_y - lobe_height - 1.0
        lobe_i_y = lobe_l_y - lobe_height - 1.0

        ax.text(mind_x + mind_width / 2, label_mind_y, f"Mind {mind_number}", 
            ha='center', va='center', fontsize=16, weight='bold', color=COLORS['text'])
        ax.text(mind_x + mind_width / 2, label_param_y, "(3B)", 
            ha='center', va='center', fontsize=12, weight='bold', color=COLORS['text'])
        
        lobe_x = mind_x + (mind_width - lobe_width) / 2
        ax.add_patch(patches.Rectangle((lobe_x, lobe_m_y), lobe_width, lobe_height, 
            facecolor=COLORS['lobe_m'], edgecolor=COLORS['outline'], linewidth=LINEWIDTH))
        ax.text(lobe_x + lobe_width / 2, lobe_m_y + lobe_height / 2, "Metacognitive Lobe\n(1B)", 
            ha='center', va='center', fontsize=9.5, color=COLORS['text'])

        ax.add_patch(patches.Rectangle((lobe_x, lobe_l_y), lobe_width, lobe_height, 
            facecolor=COLORS['lobe_l'], edgecolor=COLORS['outline'], linewidth=LINEWIDTH))
        ax.text(lobe_x + lobe_width / 2, lobe_l_y + lobe_height / 2, "Logician Lobe\n(1B)", 
            ha='center', va='center', fontsize=9.5, color=COLORS['text'])
        
        ax.add_patch(patches.Rectangle((lobe_x, lobe_i_y), lobe_width, lobe_height, 
            facecolor=COLORS['lobe_i'], edgecolor=COLORS['outline'], linewidth=LINEWIDTH))
        ax.text(lobe_x + lobe_width / 2, lobe_i_y + lobe_height / 2, "Intuitionist Lobe\n(1B)", 
            ha='center', va='center', fontsize=9.5, color=COLORS['text'])

# --- Synthesized Output ---
ax.add_patch(patches.Polygon([[49, 6], [51, 6], [50, 8]], facecolor=COLORS['text']))
ax.text(50, 4.5, "Synthesized Output", ha='center', va='center', fontsize=16, weight='bold', color=COLORS['text'])

# --- Legend (FIXED TOP-LEFT, NO OVERLAP, GREYSCALE) ---
legend_x = 8
legend_y = 90
ax.text(legend_x + 4, legend_y, "Legend", fontsize=14, weight='bold', color=COLORS['text'])

legend_items = {
    'Federation': COLORS['federation'],
    'Gating Network': COLORS['gate'],
    'Cognitive Mind': COLORS['mind'],
    'Intuitionist Lobe': COLORS['lobe_i'],
    'Logician Lobe': COLORS['lobe_l'],
    'Metacognitive Lobe': COLORS['lobe_m']
}
for i, (label, color) in enumerate(legend_items.items()):
    leg_y = legend_y - (i+1)*3
    ax.add_patch(patches.Rectangle((legend_x, leg_y), 3, 2, 
        facecolor=color, edgecolor=COLORS['outline'], linewidth=LINEWIDTH))
    ax.text(legend_x + 4, leg_y + 1, label, va='center', ha='left', fontsize=12, color=COLORS['text'])

plt.show()