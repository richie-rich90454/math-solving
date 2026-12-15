export default {
    title: "Guide",
    subtitle: "How each part of Kalveriel works, plus syntax and shortcuts.",
    toc: "Contents",
    "sections.getting-started.title": "Getting started",
    "sections.getting-started.p1":
        "Kalveriel is an offline-first math app. It installs as a progressive web app, so you can add it to your home screen and keep using it without a network connection after the first load.",
    "sections.getting-started.p2":
        "On a wide screen the pages sit in a sidebar. On a phone they move to the tab bar at the bottom. Every page is reachable from there, and the command palette (Ctrl+K or Cmd+K) jumps anywhere by name.",
    "sections.solve.title": "Solve",
    "sections.solve.p1":
        "Type an expression or equation, or build it with the on-screen math keyboard. The visual equation editor, photo scan, and handwriting panel all feed the same input, so you can correct the text before solving.",
    "sections.solve.category.label": "Category",
    "sections.solve.category.text":
        "defaults to auto detect. You can force algebra, arithmetic, calculus, trigonometry, or statistics.",
    "sections.solve.tutor.label": "Tutor mode",
    "sections.solve.tutor.text": "reveals the steps one at a time instead of all at once.",
    "sections.solve.check.label": "Check my work",
    "sections.solve.check.text":
        "compares each line of your work against the previous line and marks the first mistake.",
    "sections.solve.systems":
        "Systems of linear equations are solved when you enter several equations separated by commas or new lines, such as `x + y = 3, x - y = 1`.",
    "sections.solve.results":
        "Results can be copied, shared as a link, exported as LaTeX or a .tex file, and printed. Solved problems also appear in the history list.",
    "sections.graph.title": "Graph",
    "sections.graph.p1":
        "Plot several expressions at once, each with its own color. Set a custom x and y range, then zoom, pan, reset, or trace a curve. The page also finds intercepts, extrema, intersections, and asymptotes, and shows a value table.",
    "sections.graph.p2":
        "Letters a, b, and c in an expression become parameter sliders. You can paste CSV data to fit a regression curve, and export the plot as SVG or PNG.",
    "sections.practice.title": "Practice",
    "sections.practice.p1":
        "Generate problem sets by category and difficulty, then solve them with a timer running. Hints are available per problem, and a score chart tracks the session. Afterward, the mistake review explains what went wrong.",
    "sections.practice.p2":
        "Saved sets feed a spaced repetition schedule with a daily due count and a streak, so problems you miss come back sooner.",
    "sections.formulas.title": "Formulas",
    "sections.formulas.p1":
        "A reference across math, physics, chemistry, statistics, engineering, finance, and astronomy. Entries include their expression, what each symbol means, and units or conditions where they apply. Search or filter by category to find one.",
    "sections.tools.title": "Tools",
    "sections.tools.p1": "Small focused calculators, each in its own card:",
    "sections.tools.item1":
        "Unit converter, covering historical and modern units across many categories.",
    "sections.tools.item2": "Triangle solver and linear system solver.",
    "sections.tools.item3": "Statistics calculator and matrix calculator.",
    "sections.tools.item4": "Equation rearranger and geometry calculator.",
    "sections.tools.item5": "Number theory, probability distributions, and finance helpers.",
    "sections.science.title": "Science",
    "sections.science.p1":
        "Science content lives in the Formulas and Tools pages rather than a separate screen. The Formulas reference includes physics, chemistry, and astronomy, each entry with units and the conditions it assumes. The Tools page adds probability distributions, finance calculations, and unit conversion for physical quantities, so you can move between a formula, its units, and a numeric answer.",
    "sections.notebook.title": "Notebook",
    "sections.notebook.p1":
        "A reactive scratchpad for working through problems. Add expression, note or plot cards, rename them, reorder them, or delete them. Assign a value in one card (`a = 3`) and later cards that use `a` update live. Each card can be sent to Solve or Graph, copied, and the whole notebook exported as Markdown or HTML or shared with a link.",
    "sections.notebook.p2":
        "The notebook is kept in this tab only, in session storage. It survives a reload of the tab but is gone when you close it. A shared link restores its contents without saving anything on the server.",
    "sections.settings.title": "Settings",
    "sections.settings.p1":
        "Open Settings from the toolbar. There you can switch between the light and dark themes, choose a small, medium, or large text size, pick one of six interface languages, export or import a full backup of your local data as JSON, and erase all local data from the device.",
    "sections.ocr-handwriting.title": "OCR and handwriting tips",
    "sections.ocr-handwriting.photoTitle": "Scanning a photo",
    "sections.ocr-handwriting.photo1": "Use even lighting and avoid shadows across the equation.",
    "sections.ocr-handwriting.photo2": "Crop tightly so the equation fills the image.",
    "sections.ocr-handwriting.photo3": "Keep the page flat and the camera square to it.",
    "sections.ocr-handwriting.photo4": "Dark print on a light background reads best.",
    "sections.ocr-handwriting.handTitle": "Writing by hand",
    "sections.ocr-handwriting.hand1": "Write large and leave space between symbols.",
    "sections.ocr-handwriting.hand2":
        "Keep one expression per panel and avoid overlapping strokes.",
    "sections.ocr-handwriting.hand3":
        "Use clear, separated characters, especially for powers and fractions.",
    "sections.ocr-handwriting.hand4":
        "Check the recognized text in the input and fix it before solving.",
    "sections.graph-syntax.title": "Graph syntax",
    "sections.graph-syntax.p1": "Graph expressions accept plain math notation:",
    "sections.graph-syntax.row1": "An explicit function of x.",
    "sections.graph-syntax.row2": "An implicit equation, plotted as a curve.",
    "sections.graph-syntax.row3": "Inequalities shade the matching region.",
    "sections.graph-syntax.row4": "A polar curve.",
    "sections.graph-syntax.row5": "A parametric curve in t.",
    "sections.graph-syntax.row6": "a, b, and c become sliders.",
    "sections.graph-syntax.functions":
        "Functions include `sin`, `cos`, `tan`, `sqrt`, `abs`, `exp`, `log`, `ln`, `floor`, `ceil`, `min`, and `max`. Constants are `pi` and `e`. Absolute value bars `|x|` and implicit multiplication such as `2x` both work.",
    "sections.keyboard-shortcuts.title": "Keyboard shortcuts",
    "sections.keyboard-shortcuts.row1": "Open or close the command palette.",
    "sections.keyboard-shortcuts.row2": "Move through command palette results.",
    "sections.keyboard-shortcuts.row3":
        "Open the highlighted page or activate the focused control.",
    "sections.keyboard-shortcuts.row4": "Close the command palette or a dialog.",
    "sections.keyboard-shortcuts.row5": "Switch notes while a notebook tab has focus.",
    "sections.keyboard-shortcuts.row6": "Move focus forward or backward.",
    "sections.privacy.title": "Privacy",
    "sections.privacy.p1":
        "Everything runs on your device. There is no account and no server, and the solver, OCR models, and formula data are all bundled locally. History, practice sessions, and preferences are stored in your browser's IndexedDB, which you can export or clear from Settings.",
    "sections.privacy.p2":
        "Share links put the expression in the URL, so anyone with the link can see it. The notebook is never stored on a server. Nothing else leaves your device.",
    "sections.changelog.title": "Changelog",
} as const;
