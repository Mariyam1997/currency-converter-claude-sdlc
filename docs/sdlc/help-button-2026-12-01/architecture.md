# Architecture: Help Button Feature

**Run ID:** help-button-2026-12-01  
**Date:** 2026-12-01  
**Status:** Proposed

## Overview

Add a Help button to the currency converter UI that opens a modal dialog containing usage instructions. The implementation will use vanilla JavaScript with the native HTML `<dialog>` element for accessibility and simplicity, following existing project patterns for event handling and styling.

## Requirements Trace

This architecture satisfies:
- **FR-1**: Help button UI element → Button in header area
- **FR-2**: Help dialog display → Native `<dialog>` element with backdrop
- **FR-3**: Help content → Static HTML content in dialog
- **FR-4**: Close dialog mechanisms → Close button, ESC key (native), backdrop click
- **FR-5**: Focus management → Native dialog focus trap + manual focus return
- **NFR-1**: Accessibility → Semantic HTML, ARIA labels, keyboard support
- **NFR-2**: Performance → No external dependencies, immediate response
- **NFR-3**: Visual design → Existing color palette and styling conventions
- **NFR-4**: Compatibility → Modern browser `<dialog>` support with polyfill consideration
- **NFR-5**: Maintainability → Help content in template literal, clear structure

## Existing System Analysis

### Current Architecture

The currency converter is a simple single-page application with:
- **HTML Structure**: Semantic HTML5 with form, inputs, buttons
- **JavaScript Pattern**: Event-driven with event listeners attached in DOMContentLoaded
- **Styling**: Custom CSS with consistent design system (blues, rounded corners, shadows)
- **Button Pattern**: Two existing buttons (Convert, Reset) with distinct styling
- **Accessibility**: Good foundation (ARIA labels, semantic elements, focus management)

### Relevant Conventions

**File Organization:**
- `index.html` - All markup in single file
- `script.js` - All JavaScript logic, executed with `defer`
- `styles.css` - All styling rules

**Naming Conventions:**
- IDs: kebab-case (`conversion-form`, `source-currency`)
- CSS classes: kebab-case (`converter-card`, `form-actions`)
- JavaScript variables: camelCase (`amountInput`, `sourceSelect`)
- Functions: camelCase (`validateAmount`, `showError`)

**Button Patterns:**
- Primary action: `.convert-button` (blue background, white text)
- Secondary action: `.reset-button` (gray background, blue text, border)
- Buttons use `type="button"` for non-submit actions
- ARIA labels for icon-only buttons

**Event Handling:**
- Event listeners attached after DOMContentLoaded
- Event listeners use anonymous functions or named functions
- Form submit uses `event.preventDefault()`

**Error/Message Display:**
- Uses dedicated elements with `hidden` attribute
- ARIA `role="alert"` for error messages
- Dynamic text content updates

### Similar Features

**Reset Button (`#reset-converter`)** in `script.js:108-117`:
- Uses `addEventListener("click", function)`
- Secondary button styling
- Clears form state
- Pattern to follow for Help button event handling

**Swap Button (`#swap-currencies`)** in `script.js:101-106`:
- Icon-only button with `aria-label`
- Uses `type="button"`
- Simple click handler
- Pattern for Help button accessibility

## Proposed Architecture

### Component Design

#### Component 1: Help Button
**Purpose:** Trigger to open the help dialog  
**Location:** `index.html` - Insert in header area near title  
**Type:** Button element with icon

**Responsibilities:**
- Display help icon (?) or "Help" text
- Be keyboard accessible
- Open help dialog on click
- Maintain focus state

**Interface:**
```html
<button 
  type="button" 
  id="help-button" 
  class="help-button"
  aria-label="Open help dialog">
  ?
</button>
```

**Event Handling:**
```javascript
helpButton.addEventListener("click", openHelpDialog);
```

**Styling:**
- Position: Absolute or flex positioned in header area
- Icon: Circular button similar to swap button style
- Colors: Secondary button colors (blue/gray)

---

#### Component 2: Help Dialog (Modal)
**Purpose:** Display help content in an accessible modal overlay  
**Location:** `index.html` - Dialog element (initially not in DOM, inserted dynamically)  
**Type:** Native `<dialog>` element

**Responsibilities:**
- Display help content
- Block interaction with underlying content
- Handle close actions (button, ESC, backdrop)
- Manage focus trap
- Provide backdrop overlay

**Interface:**
```html
<dialog id="help-dialog" class="help-dialog" aria-labelledby="help-title">
  <div class="help-dialog-header">
    <h2 id="help-title">How to Use the Currency Converter</h2>
    <button 
      type="button" 
      class="help-close-button"
      aria-label="Close help dialog">
      ×
    </button>
  </div>
  <div class="help-dialog-content">
    <!-- Help text content -->
  </div>
</dialog>
```

**Native Dialog Features Used:**
- `dialog.showModal()` - Opens as modal with backdrop
- `dialog.close()` - Closes dialog
- Native ESC key handling
- Native focus trap

**Manual Enhancements:**
- Focus return to Help button on close
- Backdrop click detection
- Content scrolling if needed

---

#### Component 3: Help Content
**Purpose:** Static text content explaining converter usage  
**Location:** Inside help dialog  
**Type:** Structured HTML with headings, lists, paragraphs

**Content Structure:**
```html
<div class="help-dialog-content">
  <section class="help-section">
    <h3>How to Use</h3>
    <ol>
      <li>Enter an amount to convert</li>
      <li>Select source currency (From)</li>
      <li>Select target currency (To)</li>
      <li>Click Convert to see the result</li>
      <li>Use Swap button (⇄) to reverse currencies</li>
      <li>Use Reset to clear the form</li>
    </ol>
  </section>
  
  <section class="help-section">
    <h3>Supported Currencies</h3>
    <ul>
      <li>USD — US Dollar</li>
      <li>EUR — Euro</li>
      <li>GBP — British Pound</li>
      <li>INR — Indian Rupee</li>
      <li>JPY — Japanese Yen</li>
    </ul>
  </section>
  
  <section class="help-section">
    <h3>Input Requirements</h3>
    <ul>
      <li>Enter positive amounts only</li>
      <li>Range: 0.01 to 999,999,999.99</li>
      <li>Up to 2 decimal places</li>
      <li>Use period (.) or comma (,) as decimal separator</li>
      <li>No thousands separators</li>
    </ul>
  </section>
  
  <section class="help-section">
    <h3>Important Note</h3>
    <p>Rates are fixed in this application and do not reflect live market rates.</p>
  </section>
</div>
```

---

#### Component 4: Dialog Management Functions
**Purpose:** JavaScript functions to control dialog lifecycle  
**Location:** `script.js` - Add to existing event handler section  
**Type:** JavaScript functions

**Functions:**

1. **createHelpDialog()** - Creates dialog element and inserts into DOM
2. **openHelpDialog()** - Opens dialog using `showModal()`
3. **closeHelpDialog()** - Closes dialog and returns focus
4. **handleBackdropClick()** - Closes dialog if click is on backdrop

```javascript
function createHelpDialog() {
  // Create dialog element if not exists
  // Insert help content template
  // Attach close button listener
  // Attach backdrop click listener
  // Return dialog element
}

function openHelpDialog() {
  const dialog = document.getElementById("help-dialog") || createHelpDialog();
  dialog.showModal();
  // Store reference to previously focused element (help button)
}

function closeHelpDialog() {
  const dialog = document.getElementById("help-dialog");
  if (dialog) {
    dialog.close();
    // Return focus to help button
    document.getElementById("help-button").focus();
  }
}

function handleBackdropClick(event) {
  // Check if click is on dialog backdrop (outside content)
  const dialog = document.getElementById("help-dialog");
  const rect = dialog.getBoundingClientRect();
  const isInDialog = (
    rect.top <= event.clientY &&
    event.clientY <= rect.top + rect.height &&
    rect.left <= event.clientX &&
    event.clientX <= rect.left + rect.width
  );
  if (!isInDialog) {
    closeHelpDialog();
  }
}
```

### Data Design

#### Data Structure: None Required
This feature is entirely presentational with no data persistence or transformation.

**Static Content:**
- Help text content stored as template literal string in JavaScript
- No dynamic data or user input

**State Management:**
- Dialog open/closed state managed by native `<dialog>` element
- Focus management uses `document.activeElement` reference

### Data Flow

```
User clicks Help button
         ↓
openHelpDialog() invoked
         ↓
Check if dialog exists in DOM
         ↓
If not: createHelpDialog() → Insert dialog element
         ↓
dialog.showModal() displays dialog
         ↓
Native dialog behavior:
  - Displays backdrop
  - Traps focus
  - Enables ESC to close
         ↓
User closes via:
  - Close button click → closeHelpDialog()
  - ESC key → native close + closeHelpDialog()
  - Backdrop click → handleBackdropClick() → closeHelpDialog()
         ↓
dialog.close() hides dialog
         ↓
Focus returns to Help button
```

### Integration Points

#### Integration 1: HTML Structure
**Location:** `index.html:14-16` (after `<h1>` title, before intro paragraph)  
**Modification Strategy:** Add help button element  
**Interface Change:** No - purely additive  
**Backward Compatibility:** Maintained

```html
<h1 id="page-title">Currency converter</h1>
<!-- ADD: -->
<button type="button" id="help-button" class="help-button" aria-label="Open help dialog">?</button>
<!-- EXISTING: -->
<p class="intro">Convert an amount using...</p>
```

#### Integration 2: JavaScript Event Setup
**Location:** `script.js:71-82` (after element queries, before event listeners)  
**Modification Strategy:** Add help button query and event listener  
**Interface Change:** No - purely additive  
**Backward Compatibility:** Maintained

```javascript
// Existing queries
const form = document.querySelector("#conversion-form");
const amountInput = document.querySelector("#amount");
// ... existing ...
const resetButton = document.querySelector("#reset-converter");

// ADD:
const helpButton = document.querySelector("#help-button");

// Later in code, add:
if (helpButton) {
  helpButton.addEventListener("click", openHelpDialog);
}
```

#### Integration 3: CSS Styling
**Location:** `styles.css` (append to end of file)  
**Modification Strategy:** Add new style rules for help button and dialog  
**Interface Change:** No - purely additive  
**Backward Compatibility:** Maintained

### Error Handling

#### Error Scenario 1: Dialog Element Not Supported
**Detection:** Check `typeof HTMLDialogElement` or dialog element availability  
**Handling:** Fallback to div-based modal with manual backdrop  
**User Experience:** Same modal behavior, slightly different implementation

**Mitigation:**
```javascript
function createHelpDialog() {
  if (typeof HTMLDialogElement === "undefined") {
    // Fallback: create div-based modal
    return createFallbackModal();
  }
  // Use native dialog
}
```

#### Error Scenario 2: Help Button Not Found
**Detection:** `helpButton` is null after querySelector  
**Handling:** Skip event listener attachment (graceful degradation)  
**User Experience:** No help button appears (acceptable degradation)

**Mitigation:**
```javascript
if (helpButton) {
  helpButton.addEventListener("click", openHelpDialog);
} // If not found, simply don't add listener
```

#### Error Scenario 3: Focus Return Target Missing
**Detection:** Stored focus reference is null or element removed  
**Handling:** Don't attempt focus() call, let browser default  
**User Experience:** Focus goes to body or first focusable element

### Testing Strategy

#### Unit Tests
- Test `createHelpDialog()` creates dialog with correct structure
- Test `openHelpDialog()` calls `showModal()`
- Test `closeHelpDialog()` calls `close()` and restores focus
- Test `handleBackdropClick()` closes only on backdrop, not content

#### Integration Tests
- Test clicking Help button opens dialog
- Test clicking close button closes dialog
- Test ESC key closes dialog
- Test backdrop click closes dialog
- Test focus trap within dialog
- Test focus return to Help button on close

#### Manual Tests
- Verify dialog content is readable and formatted correctly
- Verify visual styling matches design system
- Verify keyboard navigation works (TAB, SHIFT+TAB, ESC)
- Verify screen reader announces dialog properly
- Verify responsive behavior on mobile (320px - 768px)
- Verify color contrast meets WCAG AA standards

## Key Decisions

### Decision 1: Use Native `<dialog>` Element vs. Custom Modal
**Decision:** Use native HTML `<dialog>` element

**Alternatives Considered:**
- **Option A: Native `<dialog>` element**
  - Pros: Built-in accessibility, focus trap, ESC handling, backdrop
  - Pros: Less code to write and maintain
  - Pros: Browser-optimized performance
  - Cons: Limited browser support (need fallback for older browsers)
  - Cons: Styling backdrop requires `::backdrop` pseudo-element
  
- **Option B: Custom div-based modal**
  - Pros: Full control over behavior and styling
  - Pros: Works in all browsers
  - Cons: Must manually implement focus trap, ESC handling
  - Cons: More code to write and test
  - Cons: Higher maintenance burden

**Chosen:** Option A (Native `<dialog>` with optional fallback)

**Rationale:** 
- Modern browsers all support `<dialog>` (Chrome 37+, Firefox 98+, Safari 15.4+)
- Currency converter targets modern browsers (ES6 requirement suggests this)
- Native implementation provides better accessibility out-of-the-box
- Less code = fewer bugs and easier maintenance
- Can add simple fallback for older browsers if needed

**Trade-offs Accepted:** 
- May not work in very old browsers (acceptable given ES6 usage elsewhere)

---

### Decision 2: Dynamic Dialog Creation vs. Static HTML
**Decision:** Create dialog dynamically via JavaScript

**Alternatives Considered:**
- **Option A: Dynamic creation**
  - Pros: Dialog not in DOM until needed (cleaner HTML)
  - Pros: Help content in JavaScript (easy to maintain)
  - Pros: Can reuse creation logic if needed elsewhere
  - Cons: Slightly more complex code
  
- **Option B: Static HTML in index.html**
  - Pros: Simpler - dialog always exists
  - Pros: Help content visible in HTML source
  - Cons: Dialog always in DOM (clutter)
  - Cons: Help content mixed with UI structure

**Chosen:** Option A (Dynamic creation)

**Rationale:**
- Keeps HTML clean and focused on main UI
- Help content is static and doesn't benefit from being in HTML
- JavaScript template literal makes content easy to read and maintain
- Aligns with modern component-based thinking
- Dialog can be created once and reused (not recreated each time)

**Trade-offs Accepted:**
- Slightly more JavaScript code

---

### Decision 3: Help Button Placement
**Decision:** Place help button in header area next to title

**Alternatives Considered:**
- **Option A: Next to title (header area)**
  - Pros: Highly visible, discoverable
  - Pros: Established pattern for help
  - Pros: Doesn't interfere with form flow
  - Cons: May crowd the header
  
- **Option B: In form actions area (with Convert/Reset)**
  - Pros: Groups all buttons together
  - Pros: Aligns with existing button layout
  - Cons: Less discoverable (users start at top)
  - Cons: Implies Help is a form action
  
- **Option C: Floating button (bottom-right corner)**
  - Pros: Always visible, doesn't interrupt layout
  - Pros: Common pattern in modern apps
  - Cons: Not consistent with current design
  - Cons: May overlap mobile keyboards

**Chosen:** Option A (Header area next to title)

**Rationale:**
- Maximum discoverability for first-time users
- Separates help from form actions (different conceptual category)
- Doesn't require floating positioning (simpler layout)
- Established web convention for help placement

**Trade-offs Accepted:**
- Header becomes slightly more crowded

---

### Decision 4: Backdrop Click Closes Dialog
**Decision:** Allow backdrop click to close dialog

**Alternatives Considered:**
- **Option A: Backdrop click closes**
  - Pros: Expected behavior in most modern applications
  - Pros: Provides easy escape mechanism
  - Pros: Reduces cognitive load (don't have to find close button)
  - Cons: Accidental clicks may close dialog prematurely
  
- **Option B: Backdrop click does nothing**
  - Pros: Prevents accidental closure
  - Pros: Forces deliberate close action
  - Cons: May frustrate users expecting backdrop click to work
  - Cons: Less discoverable close mechanism

**Chosen:** Option A (Backdrop click closes)

**Rationale:**
- Aligns with user expectations from other applications
- Help dialog is non-critical (easy to reopen)
- Three close methods provide flexibility (button, ESC, backdrop)
- Backdrop click is optional (other methods always available)

**Trade-offs Accepted:**
- Possible accidental closures (mitigated by multiple open mechanisms)

## Quality Attributes

### Performance

**Requirements:** Dialog opens within 100ms  
**Approach:**
- Use native `<dialog>.showModal()` (browser-optimized)
- Create dialog once, reuse on subsequent opens
- No animations or transitions initially (can add 100-200ms fade later)
- Help content is small (~1KB of text)

**Measurement:**
- Chrome DevTools Performance tab
- Measure time from click to `dialog[open]` state

---

### Security

**Requirements:** No XSS vulnerabilities, no user input  
**Approach:**
- Help content is static template literal (no user input)
- Use `textContent` for any dynamic content (not `innerHTML`)
- No external resources loaded (no CDN dependencies)

**Risks:** Minimal - feature is entirely static content

---

### Accessibility

**Requirements:** WCAG 2.1 AA compliance  
**Approach:**

**Keyboard Navigation:**
- Help button is focusable (native button)
- TAB cycles through dialog interactive elements
- Native `<dialog>` provides focus trap
- ESC closes dialog (native behavior)
- Focus returns to Help button on close (manual)

**Screen Reader Support:**
- `role="dialog"` (implicit from `<dialog>` element)
- `aria-labelledby="help-title"` on dialog
- `aria-label="Open help dialog"` on help button
- `aria-label="Close help dialog"` on close button
- Semantic HTML (`<h2>`, `<h3>`, `<ul>`, `<ol>`)

**Visual Design:**
- Color contrast 4.5:1 minimum (use existing palette)
- Visible focus indicators (existing `:focus-visible` styles)
- Text size readable (existing typography)

**Testing:**
- Keyboard-only navigation test
- NVDA/JAWS screen reader test
- Chrome Lighthouse accessibility audit
- axe DevTools audit

---

### Compatibility

**Requirements:** Chrome, Firefox, Safari, Edge (latest 2 versions)  
**Approach:**

**Browser Support:**
- Native `<dialog>`: Chrome 37+, Firefox 98+, Safari 15.4+, Edge 79+
- Target browsers all support `<dialog>`
- Optional: Check `typeof HTMLDialogElement` for fallback

**Mobile Support:**
- Touch events work with `addEventListener("click")`
- Responsive dialog sizing via CSS media queries
- Minimum 44x44px touch target for buttons

**Graceful Degradation:**
- If `<dialog>` unsupported, provide fallback or hide Help button
- If JavaScript disabled, Help button hidden (acceptable)

**Testing:**
- Manual test on Chrome, Firefox, Edge (Windows)
- Safari testing (if macOS available)
- Mobile testing via Chrome DevTools device emulation

## Risks and Mitigation

### Risk 1: `<dialog>` Browser Support
**Probability:** Low  
**Impact:** Medium  
**Mitigation:**
- Check browser support data (caniuse.com shows ~96% support)
- Add feature detection: `if (typeof HTMLDialogElement === "undefined")`
- Fallback: Hide help button or use div-based modal
- Document browser requirements

### Risk 2: Focus Management Complexity
**Probability:** Medium  
**Impact:** Medium  
**Mitigation:**
- Native `<dialog>` handles most focus management
- Manual focus return is simple: `helpButton.focus()`
- Test thoroughly with keyboard-only navigation
- Use `dialog.addEventListener("close", returnFocus)` for reliability

### Risk 3: Mobile Dialog Sizing
**Probability:** Low  
**Impact:** Low  
**Mitigation:**
- Use responsive CSS (max-width, viewport units)
- Test on mobile devices (320px minimum width)
- Allow content scrolling if dialog exceeds viewport
- Ensure close button always visible

### Risk 4: Content Overflow/Scrolling
**Probability:** Low  
**Impact:** Low  
**Mitigation:**
- Use `max-height: 80vh` on dialog content area
- Apply `overflow-y: auto` for scrolling
- Test with various viewport sizes
- Ensure close button remains accessible during scroll

## Dependencies

### Existing Dependencies
- None - feature uses only vanilla JavaScript and CSS

### New Dependencies
- None - no external libraries required

## Files to Modify

| File | Modification Type | Complexity | Risk |
|------|------------------|------------|------|
| `index.html` | Add help button element | Low | Low |
| `script.js` | Add dialog management functions (~100 lines) | Medium | Low |
| `styles.css` | Add help button and dialog styles (~100 lines) | Medium | Low |

**Total Files Modified:** 3  
**New Files Created:** 0  
**Estimated Lines Changed:** ~200 lines added

## Implementation Notes

### Order of Implementation
1. Add help button HTML to `index.html`
2. Add basic help button CSS to `styles.css`
3. Add dialog creation function to `script.js`
4. Add dialog styles to `styles.css`
5. Add event handlers for open/close
6. Test keyboard navigation and accessibility
7. Refine styling and responsive behavior

### Tricky Aspects
- **Focus return timing**: Must store reference to Help button before opening dialog
- **Backdrop click detection**: Need to check if click is outside dialog rectangle
- **Dialog polyfill**: If supporting older browsers, may need polyfill or fallback
- **CSS backdrop styling**: Use `::backdrop` pseudo-element for overlay

### Performance Considerations
- Create dialog once, reuse on subsequent opens (don't recreate)
- Use CSS `display: none` instead of removing from DOM
- Keep help content concise to minimize dialog size

### Accessibility Checklist
- [ ] Help button has visible focus indicator
- [ ] Help button has `aria-label`
- [ ] Dialog has `aria-labelledby` pointing to title
- [ ] Close button has `aria-label`
- [ ] Focus moves to dialog on open
- [ ] Focus trapped within dialog
- [ ] ESC key closes dialog
- [ ] Focus returns to Help button on close
- [ ] All text has sufficient contrast
- [ ] Dialog content is keyboard scrollable if needed

## Success Criteria

Implementation is correct when:
- ✅ Help button is visible in header area
- ✅ Clicking Help button opens modal dialog
- ✅ Dialog displays all required help content
- ✅ Dialog has backdrop overlay
- ✅ Close button, ESC key, and backdrop click all close dialog
- ✅ Focus returns to Help button on close
- ✅ Keyboard navigation works (TAB, SHIFT+TAB, ESC)
- ✅ Screen reader announces dialog properly
- ✅ Visual styling matches existing design
- ✅ Responsive on mobile (320px+)
- ✅ No console errors or accessibility warnings

---

**Software Architect:** Software Architect Agent  
**Date:** 2026-12-01  
**Status:** ✅ COMPLETE - Ready for Design Review
