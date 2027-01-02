# Visual quiz image masks
Python 3 + Pillow; Tesseract is optional for draft OCR. These are preparation
tools, not browser dependencies. For each crest, use a current source image
with provenance, record its source, dimensions and approved character boxes,
and generate a masked WebP. Only letters in a name or accepted answer get
their own solid black circular mask; unrelated words and digits stay clear. OCR suggestions must be reviewed (curved, stylized,
and rotated lettering is frequently missed by automated OCR). Reject uncertain
annotations rather than publish a readable name or cover a digit. The quiz
only loads prepared, masked images, so an unmasked image cannot flash during
loading. Serve original proportions and preload five next masked images.

## Football club data - review checkpoint (2027-01-02)

`club-roster-draft.json` is NOT a game file or a release. It contains 63
requested competitions and 1,034 roster entries (including reserve sides).
The candidate image links are discovery references, not certification that an
image is current or an image licence. Corrected Germany tier 3, Spain tier 2,
Hungary, Bosnia and Herzegovina, Montenegro and North Macedonia against
official current-season sources. Other rosters still require confirmation
against the organizing leagues, especially calendar-year leagues. Check all
active crest versions against club/league primary sources, then verify home
stadium names and coordinates (not city centroids) and preserve source links.
For sides sharing the parent club's crest, use the same official crest with
team/tier context and the correct venue. Do not publish incomplete entries or
claim draft counts are verified. Only add the live game/menu/analytics once
the checked dataset is ready. Preserve the existing flag quiz.

### 2027-01-02 HNL review pass

`reviewed/croatia.json` stores 10 official HNL crest source URLs, hashes and
manually placed letter/number annotations. The masks were rendered and
visually inspected on a contact sheet. The HNS 2026/27 fixture list confirms
venue labels; Rudeš uses Velika Gorica's Gradski stadion, Dinamo and Lokomotiva
share Maksimir, Osijek uses Opus Arena, and the HNS labels Rijeka's Rujevica
ground "HNK Rijeka" (mask the name). Coordinate candidates still need explicit
verification against the actual venues. The raw roster remains a draft.
`visual-core.js` and `test-visual-core.js` provide and test reusable short
answer matching, shared-club identities, edit-distance thresholds, and five
ahead image loading with automatic retries. `stadium-candidates.py` generates
a candidate-only cross-reference, not final stadium data.

User refinement 12:46: preserve standalone one/two-letter graphic monograms
(e.g. Dinamo's d and Varaždin's V) and generic club-type initials (NK/FC/HNK);
mask textual club names that give away the answer. Always preserve numerals.
The HNL reviewed annotations were updated accordingly and re-rendered.

User refinement 13:11: only cover the name or a word that is itself an
accepted answer (including a revealing nickname). Leave mottoes, founding
years, generic Football Club text and initials, and graphical monograms.
If the text is an isolated glyph on a transparent background, a reviewed
mask must be opaque over the transparent area so the glyph is not readable.

Official English league sources: Premier League club profiles publish the
current crest SVG and venue. EFL club-streaming public team data exposes the
season 2026/27 roster and primary crest URLs for all 72 clubs. Its stadium
fields are sometimes stale; check current official club fixture and sponsor
announcements before approving the actual venue name.
