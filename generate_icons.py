"""
Generate crisp high-resolution Mutthi Police icons inspired by Gully Labs branding:
- Bold, minimalist, streetwear-meets-tactical aesthetic
- Geometric clenched fist ('मुट्ठी') fused into an authoritative badge crest
- Stark high-contrast GitHub Dark / raw streetwear palette (#0d1117, #39d353, #e6edf3)
"""
from PIL import Image, ImageDraw
import math

def create_mutthi_police_icon(size, output_path):
    # Deep matte canvas
    img = Image.new("RGBA", (size, size), (13, 17, 23, 255))
    draw = ImageDraw.Draw(img)
    
    pad = int(size * 0.08)
    radius = int(size * 0.22)
    # Background rounded container with GitHub border
    draw.rounded_rectangle(
        [pad, pad, size - pad, size - pad],
        radius=radius,
        fill=(22, 27, 34, 255),
        outline=(48, 54, 61, 255),
        width=max(2, int(size * 0.025))
    )
    
    cx, cy = size / 2, size / 2
    
    # Outer Police / Authority Shield silhouette
    shield_w = size * 0.36
    shield_top = cy - size * 0.28
    shield_mid = cy + size * 0.05
    shield_bottom = cy + size * 0.32
    
    shield_pts = [
        (cx - shield_w, shield_top),
        (cx + shield_w, shield_top),
        (cx + shield_w, shield_mid),
        (cx, shield_bottom),
        (cx - shield_w, shield_mid),
    ]
    # Draw dark inner shield
    draw.polygon(shield_pts, fill=(13, 17, 23, 255), outline=(57, 211, 83, 255), width=max(2, int(size * 0.035)))
    
    # Inner Clenched Fist ('मुट्ठी') geometry:
    # 4 strong vertical finger segments across the top of the fist, locked in discipline
    fist_w = shield_w * 0.65
    fist_top = shield_top + size * 0.08
    finger_h = size * 0.16
    gap = max(2, int(size * 0.015))
    
    # 4 finger knuckles (clean geometric bars like streetwear insignia)
    col_w = (fist_w * 2 - gap * 3) / 4
    start_x = cx - fist_w
    for i in range(4):
        x0 = start_x + i * (col_w + gap)
        x1 = x0 + col_w
        # Slight height step for knuckles
        h_offset = 0 if (i == 1 or i == 2) else size * 0.02
        draw.rounded_rectangle(
            [x0, fist_top + h_offset, x1, fist_top + finger_h],
            radius=max(1, int(col_w * 0.3)),
            fill=(230, 237, 243, 255)
        )
    
    # Clenched Thumb overlapping across the bottom (bold locking bar)
    thumb_top = fist_top + finger_h * 0.55
    thumb_h = size * 0.09
    draw.rounded_rectangle(
        [start_x - col_w * 0.3, thumb_top, cx + fist_w * 0.4, thumb_top + thumb_h],
        radius=max(2, int(thumb_h * 0.35)),
        fill=(57, 211, 83, 255)  # Signature GitHub green accent
    )
    
    # Base wrist / solid anchor
    wrist_w = fist_w * 0.8
    wrist_top = thumb_top + thumb_h + gap
    draw.rounded_rectangle(
        [cx - wrist_w, wrist_top, cx + wrist_w, shield_mid + size * 0.08],
        radius=max(1, int(size * 0.015)),
        fill=(139, 148, 158, 255)
    )
    
    img.save(output_path, "PNG")
    print(f"Generated Mutthi Police icon: {output_path} ({size}x{size})")

if __name__ == "__main__":
    create_mutthi_police_icon(192, "icon-192.png")
    create_mutthi_police_icon(512, "icon-512.png")
    create_mutthi_police_icon(64, "favicon.png")
    
    # Generate favicon.ico
    img = Image.open("favicon.png")
    img.save("favicon.ico", format="ICO")
    print("Generated favicon.ico")
