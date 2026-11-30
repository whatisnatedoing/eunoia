EUNOIA BRAND KIT
================

Start with Eunoia-brand-sheet.pdf (or .png): one page with the logo, colours and type.

WHAT'S IN HERE
--------------
logo/wordmark/   The "eunoia" wordmark. svg/ is the master (vector, any size).
                 png/ has transparent PNGs at 4000px and 1200px wide.
logo/mark/       The open, tilted "e". svg/ plus png/ at 2048px and 512px.
app-icon/        App icons.
                   ios/        every iOS size, opaque square, no alpha (App Store safe)
                   android/    Play Store 512, launcher sizes, and the adaptive icon
                               layers (foreground, background, monochrome) at 1024
                   svg/        masters for all of the above
                   *-1024.png  "rounded" has transparent corners (for decks, mockups);
                               "square" is the file to give the stores
favicon/         favicon.svg, favicon.ico (16/32/48), PNGs, apple-touch-icon
social/          og-image (1200x630 and 2400x1260), avatar-1024
colors/          palette.png, palette.json, colors.css

WHICH COLOURWAY
---------------
primary    Ink letters, plum dot. Use on light backgrounds (paper, white).
reversed   Paper letters, lilac dot. Use on dark backgrounds (Deep, Ink).
plum       One colour. For when a single brand colour is wanted.
black      One colour. Print, stamps, fax-style one-colour jobs.
white      One colour. On photos or on plum, coral and other strong colours.
The mark has the same five colourways.

APP ICONS (for the app build)
-----------------------------
Expo / React Native, in app.json:
  icon:                     app-icon/ios/icon-1024.png
  android.adaptiveIcon:     foregroundImage  app-icon/android/adaptive-foreground-1024.png
                            backgroundColor  #5E4B8B
                            monochromeImage  app-icon/android/adaptive-monochrome-1024.png
There is also a dark icon (app-icon/eunoia-app-icon-dark-*), if you want an alternate.

COLOURS
-------
Plum   #5E4B8B   Ink    #1A1520   Paper  #F4EFE6   Deep   #241A3C
Lilac  #CBBDF3   Coral  #F26B4F   Butter #F5D56E   Sage   #B7D8C4
Aqua   #A8D4D6   Peach  #F6C3A0   Stone  #D3CCC2
Mood colours are used as whole blocks of colour. Text on them is always Ink.
For print, convert from the HEX values or the SVGs and proof the colours, because
the screen colours above are not press-calibrated.

TYPE
----
Fraunces (Soft, optical size on) for headlines and voice; Figtree for buttons and
small interface text. Both are free (SIL Open Font License) on Google Fonts.
The wordmark is drawn as outlines, so it needs no font installed.

USING THE LOGO
--------------
Give it room: leave clear space around it at least as wide as the letter "o".
Keep it at 80px wide or more (the mark: 16px or more). Don't stretch it, recolour it
outside the colourways above, add effects, or set it in a different typeface.
