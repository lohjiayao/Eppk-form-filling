/**
 * Generic Likert-scale survey auto-filler.
 *
 * How it works:
 * - Finds every group of radio buttons on the page (grouped by their `name` attribute).
 * - For groups that look like a Likert row (2+ options, all same name), it clicks
 *   the radio at a chosen column position (e.g. index 4 of 0-5 = "Agree" on a
 *   6-point Strongly Disagree...Strongly Agree scale).
 * - Skips any group that already has a selection, so re-running is safe.
 * - Dispatches both `click` and `change` events so frameworks (React/Vue/Qualtrics
 *   JS) that listen for those events pick up the selection.
 *
 * USAGE:
 * 1. Open the survey page in your browser.
 * 2. Open DevTools console (F12 / Ctrl+Shift+J) and paste this whole file, then hit Enter.
 * 3. Call:  fillSurvey(4)          // selects the 5th option (index 4) in every row
 *           fillSurvey(4, {overwrite:true})   // also overwrite already-answered rows
 *           fillSurvey(4, {expectedCount:6})  // only touch rows with exactly 6 options
 *
 * Column index reference for a 6-point scale like the one in your form:
 *   0 = Strongly Disagree
 *   1 = Disagree
 *   2 = Slightly Disagree
 *   3 = Slightly Agree
 *   4 = Agree
 *   5 = Strongly Agree
 *
 * If your survey uses <select> dropdowns or custom div-based "radio" widgets instead
 * of real <input type="radio">, this won't find them — you'll need to adapt the
 * selector logic for that specific page.
 */
function fillSurvey(columnIndex, opts = {}) {
  const { overwrite = false, expectedCount = null } = opts;

  const radios = Array.from(document.querySelectorAll('input[type="radio"]'));
  const groups = new Map();

  for (const r of radios) {
    const key = r.name || r.getAttribute('name') || '__unnamed__';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }

  let filled = 0, skipped = 0, ignored = 0;

  for (const [name, els] of groups.entries()) {
    if (name === '__unnamed__' || els.length < 2) { ignored++; continue; }
    if (expectedCount && els.length !== expectedCount) { ignored++; continue; }

    // sort left-to-right / top-to-bottom by DOM position on the page
    els.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return ra.left - rb.left || ra.top - rb.top;
    });

    const alreadyChecked = els.some(el => el.checked);
    if (alreadyChecked && !overwrite) { skipped++; continue; }

    const target = els[columnIndex] ?? els[els.length - 1];
    if (!target) continue;

    target.checked = true;
    target.dispatchEvent(new Event('click', { bubbles: true }));
    target.dispatchEvent(new Event('change', { bubbles: true }));
    target.dispatchEvent(new Event('input', { bubbles: true }));
    filled++;
  }

  console.log(`fillSurvey: filled ${filled} rows, skipped ${skipped} already-answered, ignored ${ignored} non-matching groups.`);
  return { filled, skipped, ignored };
}

/**
 * Checkbox-section helper, for "tick more than one" sections that mix:
 *  - independent checkboxes (each one true/false on its own), and
 *  - a few single-choice radio groups (circles) where only one statement
 *    is actually true about your course.
 *
 * This ticks every checkbox in the section (fast default you can then
 * uncheck ones that don't apply to your course), and leaves any radio
 * groups alone — those need a genuine judgment call about your course
 * content, so it just lists them for you to fill in by hand.
 *
 * USAGE:
 *   tickAllCheckboxes()                 // ticks every checkbox on the page
 *   tickAllCheckboxes({overwrite:true}) // also re-tick ones you'd manually unchecked
 */
function tickAllCheckboxes(opts = {}) {
  const { overwrite = true } = opts;

  const boxes = Array.from(document.querySelectorAll('input[type="checkbox"]'));
  let ticked = 0, skipped = 0;

  for (const box of boxes) {
    if (box.checked && !overwrite) { skipped++; continue; }
    box.checked = true;
    box.dispatchEvent(new Event('click', { bubbles: true }));
    box.dispatchEvent(new Event('change', { bubbles: true }));
    box.dispatchEvent(new Event('input', { bubbles: true }));
    ticked++;
  }

  // Find radio groups (single-choice statements) and flag them for manual review.
  const radios = Array.from(document.querySelectorAll('input[type="radio"]'));
  const groups = new Map();
  for (const r of radios) {
    const key = r.name || '__unnamed__';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }

  const needsManualChoice = [];
  for (const [name, els] of groups.entries()) {
    if (name === '__unnamed__' || els.length < 2) continue;
    const anyChecked = els.some(el => el.checked);
    needsManualChoice.push({ name, count: els.length, alreadyAnswered: anyChecked });
  }

  console.log(`tickAllCheckboxes: ticked ${ticked} checkboxes, skipped ${skipped} already-checked.`);
  if (needsManualChoice.length) {
    console.log(`${needsManualChoice.length} radio group(s) need a manual pick (only one statement should be true per group):`, needsManualChoice);
  } else {
    console.log('No radio groups found needing a manual pick.');
  }

  return { ticked, skipped, needsManualChoice };
}
