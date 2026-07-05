# Lumière Portfolio - Asset Status & Instructions

## Current Status (as of 2025-11-25)

### ✅ What's Working:
1. **Color Scheme**: Changed to warm beige, dark brown, and peach tones
2. **Layout & Structure**: All sections are properly structured
3. **Animations**: GSAP animations, magnetic buttons, text rings, marquees
4. **Most Images**: Hero, Heritage, Featured Piece, Materials, Journal sections

### ❌ What Needs Fixing:

#### 1. **Broken Images** (Need to be replaced):
- Collection section (3 images)
- Atelier section (3 images)

#### 2. **Missing Videos**:
- "Handmade in Milan" section
- "The Campaign" section

## Why Videos Aren't Loading:

External video URLs from free sources (Pexels, Mixkit, Pixabay, Coverr) are being blocked by:
- CORS (Cross-Origin Resource Sharing) policies
- CDN restrictions
- Network/firewall issues

## Solution: Use Local Videos

### Step 1: Download Videos
1. Go to https://mixkit.co/free-stock-video/
2. Search for "sewing" and download a video
3. Search for "fashion model" and download a video

### Step 2: Place Videos in Project
1. Create folder: `public/videos/`
2. Rename and place:
   - Sewing video → `public/videos/craft.mp4`
   - Fashion video → `public/videos/campaign.mp4`

### Step 3: Uncomment Video Code
In `src/app/page.tsx`, find these sections and uncomment the video tags:

**Line ~416** (Craftsmanship section):
```typescript
// Remove the comment markers from:
<video autoPlay muted loop playsInline>
  <source src="/videos/craft.mp4" type="video/mp4" />
</video>
```

**Line ~484** (Campaign section):
```typescript
// Remove the comment markers from:
<video autoPlay muted loop playsInline>
  <source src="/videos/campaign.mp4" type="video/mp4" />
</video>
```

## Alternative: Use YouTube Embed

If you prefer, you can embed YouTube videos instead:
```html
<iframe 
  width="100%" 
  height="100%" 
  src="https://www.youtube.com/embed/VIDEO_ID?autoplay=1&mute=1&loop=1&playlist=VIDEO_ID"
  frameborder="0"
  allow="autoplay; encrypted-media"
></iframe>
```

## For Images:

Replace broken Pixabay URLs with your own images:
1. Place images in `public/images/`
2. Update image src to `/images/your-image.jpg`

## Current Video Placeholders:

The video sections now show elegant gradient backgrounds as placeholders.
This ensures the page looks complete even without videos.

## Need Help?

Open browser DevTools (F12) → Console tab to see specific error messages.
Share those errors for targeted fixes.
