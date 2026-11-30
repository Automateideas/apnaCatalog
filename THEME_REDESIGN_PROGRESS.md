# Theme Redesign Progress

> **Total themes: 54** | Started: 2026-11-30 | Status: In Progress

## Phase 1: Audit Summary

### Distribution BEFORE
- Headers: banner 11, center 16, hero 8, cover 8, split 7, minimal 4
- Cards: border 19, shadow 14, outline 10, flat 9, pop 2
- Items: grid 29, list 14, portrait 7, menu 4
- Decors: none 37, garland 5, diamond 5, confetti 4, hazard 1, awning 2

### Distribution AFTER Redesign
- Headers: banner 5, center 19, hero 9, cover 8, split 9, minimal 4
- Cards: border 12, shadow 19, outline 11, flat 9, pop 3
- Items: grid 22, list 12, portrait 12, menu 8
- Decors: none 32, garland 6, diamond 5, confetti 6, hazard 2, awning 3

---

## Changes Made

### Layout/Visual Diversification (Phase 5)

| Theme | Level | Change | Reason |
|-------|-------|--------|--------|
| classic | standard | card: border→shadow, header: banner→split | Too generic default combo; split+shadow feels warmer |
| thali | standard | items: grid→menu | Restaurant/sweets theme benefits from menu layout |
| family | standard | items: grid→menu | Restaurant theme — menu shows food better |
| halwai | budget | items: list→menu | Sweets shop — menu layout shows prices prominently |
| shahi | premium | items: grid→menu | Premium mithai — menu layout fits better |
| deals | budget | card: border→pop, radius: 10→12/10/10 | Pop card makes "deals" feel energetic and eye-catching |
| fashionstreet | budget | card: border→shadow, header: banner→center, items: grid→portrait, radius: 12→14/999/12 | Fashion theme needs portrait layout for clothing photos |
| spa | premium | items: grid→portrait | Salon/spa services look better in portrait format |
| sneaker | standard | items: grid→portrait | Footwear/streetwear needs tall product photos |
| diamond | premium | items: grid→portrait | Jewellery pieces shown best in portrait layout |
| goldsouk | standard | items: grid→portrait | Jewellery theme benefits from portrait view |
| protools | premium | card: border→outline, decor: none→hazard | Hardware theme gains industrial character |
| neon | premium | card: border→shadow | Neon glow effect benefits from shadow cards |
| corner | budget | header: banner→split, decor: none→awning | Neighbourhood shop gains awning personality |
| mandi | budget | header: banner→hero, decor: none→garland | Wholesale market gains festive garland |
| homebaker | budget | card: border→shadow, items: list→grid, center: true | Home baker products look better in grid with shadows |
| dhobi | budget | card: border→shadow, radius: 12→14/999/12 | Cleaner modern look for laundry service |
| party | budget | header: banner→center, center: true | Party theme gains centered celebratory layout |
| playroom | budget | header: banner→center | Kids toy store benefits from centered header |
| bakery | standard | decor: none→confetti | Sweet confetti decoration fits bakery theme |
| nursery | premium | decor: none→confetti | Soft confetti adds playfulness for baby stores |

### Customization Engine (Phase 6)

- [x] `AccentPicker` component with preset palettes + custom colour picker
- [x] Canvas-based colour gradient picker
- [x] HEX input with live validation
- [x] Quick-pick colour palette (18 colours)
- [x] Recently used colours (localStorage, up to 8)
- [x] Reset to default button
- [x] Live preview — theme preview updates immediately when colour changes

### Database (Phase 7)

- [x] `custom_accent` JSONB column added to `shops` table in schema
- [x] Migration generated: `drizzle/0017_abnormal_captain_universe.sql`
- [x] `updateTheme` server action accepts `customAccent`
- [x] `resolveTheme` supports custom accent in shop data
- [x] `accentFromHex()` utility generates full accent from a single hex colour
- [x] Cache version bumped (v2→v3) for new field

### Files Modified

| File | Changes |
|------|---------|
| `src/lib/themes.ts` | 21 theme layout changes, `accentFromHex()` utility, updated `resolveTheme()` |
| `src/lib/theme-style.ts` | Earlier fixes: shadow card border, isDarkColor border override |
| `src/db/schema.ts` | Added `customAccent` JSONB column |
| `src/app/actions/shop.ts` | Custom accent validation and save |
| `src/app/dashboard/theme/ThemeForm.tsx` | Integrated AccentPicker, custom accent state |
| `src/app/dashboard/theme/page.tsx` | Pass initial customAccent |
| `src/app/dashboard/theme/AccentPicker.tsx` | NEW: Full colour picker component |
| `src/components/ui/popover.tsx` | NEW: shadcn popover (for colour picker) |
| `src/lib/shop-data.ts` | Cache version bump |
| `drizzle/0017_abnormal_captain_universe.sql` | Migration for custom_accent |

---

## Remaining

| Phase | Task | Status |
|-------|------|--------|
| 8 | Test all 54 themes at 7 breakpoints | [ ] |
| 8 | Live preview with device frames (desktop/tablet/mobile) | [ ] |
| 9 | Final verification report | [ ] |

> **Note**: User runs `npm run db:migrate` before testing custom accent feature.
