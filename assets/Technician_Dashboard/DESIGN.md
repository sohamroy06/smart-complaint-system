# Design System Document: The Kinetic Obsidian Experience

## 1. Overview & Creative North Star: "The Neon Nomad"
The core of this design system is **The Neon Nomad**. It moves away from the static, grid-locked "utility app" feel and toward a high-energy, editorial travel experience. We aren't just booking a bed; we are entering a high-tech ecosystem. 

To achieve this, the system rejects standard UI boundaries. We embrace **Organic Futurism**: a layout driven by intentional asymmetry, overlapping "glass" containers, and high-contrast typography that feels more like a luxury tech magazine than a database. By layering obsidian depths with electric accents, we create a sense of infinite space and curated energy.

---

### 2. Colors: Depth Without Lines
Our palette is rooted in the "void" of deep space, punctuated by high-frequency light.

| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Base Background** | `surface` | `#060E20` | The deepest foundation. Use for main app backgrounds. |
| **Primary Accent** | `primary` | `#3BBFFA` | Electric Blue. Use for high-action CTAs and brand moments. |
| **Secondary Accent**| `secondary` | `#69F6B8` | Neon Emerald. Use for "Success," "Available," or "Unlocked." |
| **Tertiary Accent** | `tertiary` | `#FF8439` | Sunset Orange. Use for "Alerts," "Expiring," or "Hot Deals." |
| **Glass Surface** | `surface-container` | `#0F1930` | The primary layer for cards and content modules. |

#### The "No-Line" Rule
**Explicit Instruction:** Prohibit 1px solid borders for sectioning. Structural definition must be achieved through background shifts.
*   **The Technique:** Place a `surface-container-high` card on top of a `surface` background. The subtle shift in tonal depth provides all the affordance a user needs without the "boxed-in" feel of traditional outlines.

#### Surface Hierarchy & Nesting
Treat the UI as a physical stack of frosted obsidian sheets:
1.  **Level 0 (`surface-dim` / `#060E20`):** The canvas.
2.  **Level 1 (`surface-container-low`):** Secondary content areas (e.g., background of a scrollable list).
3.  **Level 2 (`surface-container-highest`):** Interactive cards or floating elements.
4.  **Level 3 (Glassmorphism):** Overlays and Modals. Use `surface-variant` at 60% opacity with a `20px` backdrop blur.

#### Signature Textures: The Kinetic Glow
Main CTAs must use a linear gradient: `primary` (`#3BBFFA`) to `primary-container` (`#22B1EC`). For active states, apply an external glow (drop-shadow) using the `primary` color at 20% opacity with a `16px` blur.

---

### 3. Typography: Editorial High-Contrast
We pair the structural precision of **Inter** with the rhythmic, geometric personality of **Manrope**.

*   **Display & Headlines (Manrope):** These are your "hooks." Use `display-lg` (3.5rem) with tight letter-spacing (-0.02em) for hero headlines to create a bold, futuristic impact.
*   **Body & Labels (Inter):** Optimized for readability in dark mode. Use `body-md` (0.875rem) for most descriptions. Always ensure text is `on-surface` (#DEE5FF) to maintain a high-contrast, crisp feel against the dark backgrounds.

**Identity Hack:** Use `title-lg` in Manrope for "Smart Room" features or "Hostel Events" to differentiate them from standard utility text.

---

### 4. Elevation & Depth: Tonal Layering
Traditional shadows are too heavy for this system. We use light to define height.

*   **The Layering Principle:** Depth is achieved by stacking `surface-container` tiers. A `surface-container-lowest` card nested inside a `surface-container-high` section creates a "carved out" look, perfect for input fields.
*   **Ambient Shadows:** For floating buttons, use an extra-diffused shadow: `offset-y: 8px`, `blur: 24px`, color: `primary` at 8% opacity. This mimics the glow of a neon sign on a dark street.
*   **The "Ghost Border" Fallback:** If a border is required for accessibility, use `outline-variant` (#40485D) at **15% opacity**. It should be felt, not seen.
*   **Glassmorphism:** Navigation bars and sticky headers must use a semi-transparent `surface` with a `blur-xl` effect. This keeps the "high-energy" background colors visible as the user scrolls, maintaining a sense of momentum.

---

### 5. Components: The Smart Interface

#### Buttons: The Kinetic Trigger
*   **Primary:** Gradient fill (`primary` to `primary-container`), `rounded-xl` (1.5rem), `headline-sm` type. Add a subtle inner-glow on the top edge.
*   **Tertiary:** No background. Use `primary` text with an underline that only appears on hover.

#### Cards: The Glass Module
*   **Style:** No borders. Use `surface-container-high`.
*   **Spacing:** Use `spacing-6` (1.5rem) internal padding.
*   **Rule:** Forbid divider lines. Use `spacing-4` gaps between content blocks within the card.

#### Smart-Hostel Specifics:
*   **Status Glows:** For "Room Unlocked" or "Bed Occupied," use a `secondary` or `tertiary` circular "pulse" animation.
*   **Booking Timeline:** Use a vertical `spacing-8` layout. Instead of a line connecting days, use a gradient-fade between the date nodes.
*   **Energy Meter:** Use a `primary` to `secondary` gradient bar to show real-time hostel energy/occupancy.

---

### 6. Do's and Don'ts

#### Do:
*   **Do** use asymmetrical margins. A hero image can bleed off the left edge while text is indented on the right.
*   **Do** use `rounded-xl` (1.5rem) for almost everything to maintain the "sleek" futuristic personality.
*   **Do** lean into the "Electric Blue" for all interactive hints.

#### Don't:
*   **Don't** use pure black (#000000) for anything other than the most recessed background levels. It kills the depth.
*   **Don't** use standard 1px dividers. If you feel the need to separate, use a `1px` tall block of `surface-container-highest` at 50% width.
*   **Don't** use low-contrast greys. If it’s not `on-surface` (#DEE5FF), it should be a deliberate accent color. Readability is king in high-energy dark mode.