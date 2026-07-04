# Survey Autofill Helper / 问卷快速填写小工具

A small browser console script for quickly filling out Likert-scale survey pages
(radio buttons like Strongly Disagree → Strongly Agree, plus "tick all that apply"
checkbox sections). It's meant to speed up the mechanical part of filling in a long
form — you should still review and adjust individual answers before submitting.

一个浏览器控制台脚本，用于快速填写李克特量表式的问卷（例如"非常不同意"到"非常同意"
的单选题，以及"可复选"的勾选框题）。它只是帮你省去逐个点击的时间，**填完之后请自己
检查并按真实情况调整答案**，再提交。

## ⚠️ Please read before using / 使用前请注意

- This tool **fills in default answers** (e.g. "Agree" for every row, or all
  checkboxes ticked) — it does **not** know your real opinions or your course
  content. Always review and correct the answers before hitting submit.
- 本工具只是**填入默认答案**（例如把所有题目都选"同意"，或把所有勾选框都打勾），
  它并**不知道**你的真实想法或课程内容。提交前请务必检查并修改成真实答案。
- Some sections mix checkboxes (multi-select) with radio buttons (single-choice
  statements about your course) — the script deliberately leaves those radio
  groups untouched and lists them in the console for you to answer by hand.
- 有些区块把复选框（可多选）和单选题（只有一个描述是符合你课程情况的）混在一起，
  脚本会刻意跳过这些单选题，并在控制台列出来，提醒你手动填写。
- If this is a real course/institutional evaluation, please don't submit answers
  you haven't actually reviewed — those results are often used to make real
  decisions about instructors and courses.
- 如果这是真实的课程/机构评估问卷，请不要提交没有真正检查过的答案——这些结果
  往往会被用来做关于讲师和课程的真实决策。

## How to use / 使用方法

1. Open the survey page in your browser.
   在浏览器中打开问卷页面。
2. Open DevTools console: `F12` or `Ctrl+Shift+J` (Windows) / `Cmd+Option+J` (Mac).
   打开开发者工具控制台。
3. Copy the entire contents of [`fill_survey.js`](./fill_survey.js), paste it into
   the console, and press Enter. This just defines two functions — nothing happens yet.
   复制 [`fill_survey.js`](./fill_survey.js) 的全部内容，粘贴到控制台，回车。
   这一步只是定义函数，还不会填写任何内容。
4. For Likert-scale rows (radio buttons), run:
   对于李克特量表题（单选题），运行：

   ```js
   fillSurvey(4)
   ```

   The number is the column index of the answer you want, counting from 0:

   | Index | Meaning |
   |-------|---------|
   | 0 | Strongly Disagree |
   | 1 | Disagree |
   | 2 | Slightly Disagree |
   | 3 | Slightly Agree |
   | 4 | Agree |
   | 5 | Strongly Agree |

   Options:
   - `fillSurvey(4, { overwrite: true })` — also overwrite rows you already answered.
   - `fillSurvey(4, { expectedCount: 6 })` — only touch rows that have exactly 6 options
     (useful if the page also has unrelated radio groups you don't want touched).

5. For "tick all that apply" checkbox sections, run:
   对于"可复选"的勾选框区块，运行：

   ```js
   tickAllCheckboxes()
   ```

   This ticks every checkbox on the page and prints a list of any radio-button
   groups it intentionally skipped (because only you know which statement is
   true for your course). Go fill those in by hand.

6. Scroll through the form, adjust any answers that don't reflect your real
   opinion, fill in the flagged radio groups, then submit manually.
   浏览整份问卷，把不符合你真实想法的答案改过来，手动填写被跳过的单选题，
   然后自己点击提交。

## Limitations / 局限性

- Only works on real `<input type="radio">` / `<input type="checkbox">` elements.
  Some survey platforms use custom-styled divs instead of native inputs — this
  script won't detect those without modification.
- 只支持真正的 `<input type="radio">` / `<input type="checkbox">` 元素。部分问卷
  平台使用自定义样式的 div 而非原生表单元素，此脚本无法直接识别，需要修改。
- Does not click "submit" for you — that step is always manual, by design.
  不会帮你点击"提交"——这一步始终需要你手动完成，这是有意为之的设计。

## License

MIT — see [LICENSE](./LICENSE).
