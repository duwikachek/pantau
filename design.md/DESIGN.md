---
name: FamSafe Parent Sentinel
colors:
  surface: '#10131a'
  surface-dim: '#10131a'
  surface-bright: '#363941'
  surface-container-lowest: '#0b0e15'
  surface-container-low: '#191c23'
  surface-container: '#1d2027'
  surface-container-high: '#272a31'
  surface-container-highest: '#32353c'
  on-surface: '#e0e2ec'
  on-surface-variant: '#e5bdbd'
  inverse-surface: '#e0e2ec'
  inverse-on-surface: '#2d3038'
  outline: '#ac8888'
  outline-variant: '#5c3f40'
  surface-tint: '#ffb3b4'
  primary: '#ffb3b4'
  on-primary: '#680017'
  primary-container: '#ff5263'
  on-primary-container: '#5b0013'
  inverse-primary: '#bf0032'
  secondary: '#70ffba'
  on-secondary: '#003822'
  secondary-container: '#01e599'
  on-secondary-container: '#00613e'
  tertiary: '#ffba20'
  on-tertiary: '#412d00'
  tertiary-container: '#bc8700'
  on-tertiary-container: '#392600'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdad9'
  primary-fixed-dim: '#ffb3b4'
  on-primary-fixed: '#40000a'
  on-primary-fixed-variant: '#920024'
  secondary-fixed: '#4dffb2'
  secondary-fixed-dim: '#00e297'
  on-secondary-fixed: '#002112'
  on-secondary-fixed-variant: '#005234'
  tertiary-fixed: '#ffdea8'
  tertiary-fixed-dim: '#ffba20'
  on-tertiary-fixed: '#271900'
  on-tertiary-fixed-variant: '#5e4200'
  background: '#10131a'
  on-background: '#e0e2ec'
  surface-variant: '#32353c'
typography:
  headline-xl:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.01em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 11px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.04em
  mono-metric:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: -0.01em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  margin: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style
The design system targets parents and guardians seeking uncompromising oversight, real-time safety telemetry, and swift incident response for their families. It projects a calibrated balance of institutional-grade security, instant readability, and technological vanguardism. The interface feels reassuring yet vigilant—engineered like high-end defense avionics adapted for consumer mobile utility.

The aesthetic fuses **Modern Dark Minimalism** with **Tactical Telemetry**:
- Pitch-black layered surfaces eliminate visual clutter and reduce OLED battery consumption during continuous background monitoring.
- High-contrast crimson accents (#FF3B56) function as active signals for geofence breaches, critical alerts, and panic controls.
- Phosphor-inspired emerald (#00E599) and warm amber (#FFB800) indicators deliver unambiguous status updates for device health, connectivity, and battery levels.
- Tone and voice utilize disciplined Indonesian microcopy: direct, authoritative, calm, and void of unnecessary decorative jargon (e.g., "Terlindungi", "Peringatan Geofence", "Mode Darurat Aktif").

## Colors
The palette operates strictly in a deep dark space, designed to isolate signal from ambient background:

- **Primary (`#FF3B56`)**: The critical operational color. Reserved for emergency action buttons (SOS, Kunci Perangkat), active tracking pins, immediate warning toasts, and high-priority push highlights.
- **Secondary (`#00E599`)**: Device secure status, optimal battery (>50%), online live GPS ping, and verified safe zones.
- **Tertiary (`#FFB800`)**: Cautionary states, low battery (<20%), intermittent connection, and pending parental approvals.
- **Neutral Dark Canvas Architecture**:
  - `Canvas Base`: `#0A0C10` (absolute background floor)
  - `Surface Level 1`: `#12151C` (base cards, sheets, navigation docks)
  - `Surface Level 2`: `#181C24` (elevated control modules, inputs, modal dialogs)
  - `Subtle Stroke`: `#232936` (structural separators and crisp component boundaries)
- **Text & Contrast Ratios**:
  - Primary Content: `#FFFFFF` (98% white for instant legibility)
  - Secondary Content: `#94A3B8` (cool muted slate)
  - Tertiary / Muted: `#64748B` (timestamps, metadata)

## Typography
The system employs an authoritative dual-font pairing optimized for real-time mobile tracking:
- **Headlines & Badges (`Plus Jakarta Sans`)**: Delivers structured clarity with subtle geometric warmth, avoiding harsh sterility while preserving urgency in security situations.
- **Continuous Reading & Data (`Inter`)**: Maximum legibility in dense lists, address overlays, battery percentages, and notification drawers.
- **Telemetry (`JetBrains Mono`)**: Incorporated for exact coordinates, network speeds, and timestamp logs (`mono-metric`), assuring parents of continuous data telemetry.

### Microcopy Guidelines (Indonesian)
- Keep action verbs concise: **Kunci**, **Lacak**, **Panggil**, **Pantau**.
- Badge values must remain capitalized: **TERKONEKSI**, **AMAN**, **DILUAR ZONA**, **DARURAT**.

## Layout & Spacing
Built for single-handed, thumb-zone mobile navigation.

- **Primary Structure**: 4-column fluid mobile grid anchored with `16px (1rem)` screen margins and gutters.
- **Thumb Zone Allocation**: High-priority tactical action buttons (SOS, Live Track) stay tethered to the bottom `80px` safe-area drawer.
- **Card Spacing**: A disciplined 8pt grid standard. Internal padding inside cards is universally `space-md (16px)`, while section dividers and category blocks separate at `space-lg (24px)`.
- **Reflow for Tablet**: Layout adapts into a dual-pane master-detail view; the left 380px pane displays children profiles and event timelines, while the remaining viewport holds the full-screen interactive vector map.

## Elevation & Depth
In this high-contrast dark environment, traditional drop shadows are avoided in favor of **structural depth, tonal elevation, and calibrated glow vectors**:

1. **Surface Stacking**:
   - `Floor` (`#0A0C10`): Map layer and base canvas.
   - `Level 1` (`#12151C` with `1px solid #232936` border): Main telemetry cards, child locator drawers, and status tiles.
   - `Level 2` (`#181C24` with `1px solid #2E3646` border): Active bottom sheets, modals, contextual popups.

2. **Bioluminescent Glowing Indicators**:
   - Critical warning elements employ a diffuse colored outer halo: `box-shadow: 0 0 16px rgba(255, 59, 86, 0.35)`.
   - Safe/Active connections use an emerald pulse: `box-shadow: 0 0 12px rgba(0, 229, 153, 0.3)`.
   - Resting interactive cards use no shadow, relying entirely on the precision `#232936` perimeter line.

## Shapes
Geometry is tailored for modern ergonomics without losing crisp industrial precision:
- **Default Shape Value**: `2` (Standard controls use `0.5rem / 8px`, major cards use `1rem / 16px`, and modal panels use `1.5rem / 24px`).
- **Cards & Modules**: Bound by `16px (rounded-lg)` outer radiuses, creating clear distinct compartments on top of the dark base.
- **Inputs & Inner Buttons**: Set to `12px` to sit proportionally inside parent cards.
- **Status Tags & Badges**: Fully pill-shaped (`9999px`) to immediately isolate discrete operational statuses from surrounding rectangular cards.

## Components

### Buttons
- **SOS / Critical Action**: Background `#FF3B56`, text `#FFFFFF`, font weight `700`. Emits an active outer neon glow (`0 0 20px rgba(255, 59, 86, 0.4)`). Label example: *"Aktifkan Sirine Darurat"*.
- **Primary Standard**: Background `#181C24`, border `1px solid #232936`, text `#FFFFFF`, interactive hover/tap state shifting border to `#FF3B56`.
- **Secondary / Ghost**: Background transparent, border `1px solid #232936`, text `#94A3B8`.

### Status Badges & Chips
- **Aman (Safe)**: Background `rgba(0, 229, 153, 0.12)`, border `1px solid rgba(0, 229, 153, 0.3)`, text `#00E599`. Preceded by a 6px circular pulsing dot.
- **Bahaya / Pelanggaran (Alert)**: Background `rgba(255, 59, 86, 0.15)`, border `1px solid rgba(255, 59, 86, 0.4)`, text `#FF3B56`.
- **Baterai Lemah (Low Battery)**: Background `rgba(255, 184, 0, 0.12)`, text `#FFB800`.

### Device Status Card
A multi-tier telemetry module with a `#12151C` fill and `#232936` stroke:
- **Header**: Avatar with online halo, child name ("Rian - Sekolah"), and last update timestamp ("Baru saja").
- **Body Telemetry**: 3-column micro-grid displaying Battery Level ("84%"), GPS Accuracy ("Akurat (3m)"), and Network ("4G Aktif").
- **Footer Controls**: Quick action icons ("Dengarkan Sekitar", "Kunci Layar", "Navigasi").

### Input Fields
- Dark fill (`#0A0C10`), border `1px solid #232936`, text `#FFFFFF`, placeholder `#64748B`.
- Focused state: Border transitions to `#FF3B56` with a `0 0 0 1px #FF3B56` hairline edge.

### Checkboxes & Toggle Switches
- Toggles feature a deep track (`#181C24`) shifting to vivid crimson (`#FF3B56`) when active (e.g., *"Batasi Waktu Layar"*). The thumb remains pure `#FFFFFF` with slight mechanical inset.