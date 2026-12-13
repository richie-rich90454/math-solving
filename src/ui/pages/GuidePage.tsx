import { PageHeader } from "../components/PageHeader.js";
import changelog from "../../../CHANGELOG.md?raw";
import "../styles/guide.css";

const SECTIONS: { id: string; title: string }[] = [
    { id: "getting-started", title: "Getting started" },
    { id: "solve", title: "Solve" },
    { id: "graph", title: "Graph" },
    { id: "practice", title: "Practice" },
    { id: "formulas", title: "Formulas" },
    { id: "tools", title: "Tools" },
    { id: "science", title: "Science" },
    { id: "notebook", title: "Notebook" },
    { id: "settings", title: "Settings" },
    { id: "ocr-handwriting", title: "OCR and handwriting tips" },
    { id: "graph-syntax", title: "Graph syntax" },
    { id: "keyboard-shortcuts", title: "Keyboard shortcuts" },
    { id: "privacy", title: "Privacy" },
    { id: "changelog", title: "Changelog" },
];

export function GuidePage(): React.ReactElement {
    return (
        <div className="page guide-page">
            <PageHeader
                title="Guide"
                subtitle="How each part of Kalveriel works, plus syntax and shortcuts."
            />

            <nav className="guide__toc" aria-label="Table of contents">
                <h2 className="guide__toc-title">Contents</h2>
                <ol className="guide__toc-list">
                    {SECTIONS.map((section) => (
                        <li key={section.id}>
                            <a href={`#${section.id}`}>{section.title}</a>
                        </li>
                    ))}
                </ol>
            </nav>

            <section id="getting-started" className="guide__section">
                <h2>Getting started</h2>
                <p>
                    Kalveriel is an offline-first math app. It installs as a progressive web app, so
                    you can add it to your home screen and keep using it without a network
                    connection after the first load.
                </p>
                <p>
                    On a wide screen the pages sit in a sidebar. On a phone they move to the tab bar
                    at the bottom. Every page is reachable from there, and the command palette
                    (Ctrl+K or Cmd+K) jumps anywhere by name.
                </p>
            </section>

            <section id="solve" className="guide__section">
                <h2>Solve</h2>
                <p>
                    Type an expression or equation, or build it with the on-screen math keyboard.
                    The visual equation editor, photo scan, and handwriting panel all feed the same
                    input, so you can correct the text before solving.
                </p>
                <ul>
                    <li>
                        <strong>Category</strong> defaults to auto detect. You can force algebra,
                        arithmetic, calculus, trigonometry, or statistics.
                    </li>
                    <li>
                        <strong>Tutor mode</strong> reveals the steps one at a time instead of all
                        at once.
                    </li>
                    <li>
                        <strong>Check my work</strong> compares each line of your work against the
                        previous line and marks the first mistake.
                    </li>
                    <li>
                        Systems of linear equations are solved when you enter several equations
                        separated by commas or new lines, such as <code>x + y = 3, x - y = 1</code>.
                    </li>
                    <li>
                        Results can be copied, shared as a link, exported as LaTeX or a .tex file,
                        and printed. Solved problems also appear in the history list.
                    </li>
                </ul>
            </section>

            <section id="graph" className="guide__section">
                <h2>Graph</h2>
                <p>
                    Plot several expressions at once, each with its own color. Set a custom x and y
                    range, then zoom, pan, reset, or trace a curve. The page also finds intercepts,
                    extrema, intersections, and asymptotes, and shows a value table.
                </p>
                <p>
                    Letters a, b, and c in an expression become parameter sliders. You can paste CSV
                    data to fit a regression curve, and export the plot as SVG or PNG.
                </p>
            </section>

            <section id="practice" className="guide__section">
                <h2>Practice</h2>
                <p>
                    Generate problem sets by category and difficulty, then solve them with a timer
                    running. Hints are available per problem, and a score chart tracks the session.
                    Afterward, the mistake review explains what went wrong.
                </p>
                <p>
                    Saved sets feed a spaced repetition schedule with a daily due count and a
                    streak, so problems you miss come back sooner.
                </p>
            </section>

            <section id="formulas" className="guide__section">
                <h2>Formulas</h2>
                <p>
                    A reference across math, physics, chemistry, statistics, engineering, finance,
                    and astronomy. Entries include their expression, what each symbol means, and
                    units or conditions where they apply. Search or filter by category to find one.
                </p>
            </section>

            <section id="tools" className="guide__section">
                <h2>Tools</h2>
                <p>Small focused calculators, each in its own card:</p>
                <ul>
                    <li>
                        Unit converter, covering historical and modern units across many categories.
                    </li>
                    <li>Triangle solver and linear system solver.</li>
                    <li>Statistics calculator and matrix calculator.</li>
                    <li>Equation rearranger and geometry calculator.</li>
                    <li>Number theory, probability distributions, and finance helpers.</li>
                </ul>
            </section>

            <section id="science" className="guide__section">
                <h2>Science</h2>
                <p>
                    Science content lives in the Formulas and Tools pages rather than a separate
                    screen. The Formulas reference includes physics, chemistry, and astronomy, each
                    entry with units and the conditions it assumes. The Tools page adds probability
                    distributions, finance calculations, and unit conversion for physical
                    quantities, so you can move between a formula, its units, and a numeric answer.
                </p>
            </section>

            <section id="notebook" className="guide__section">
                <h2>Notebook</h2>
                <p>
                    A tabbed scratchpad for working through problems. Add a note, rename it, close
                    it, or move it left and right. Each note has its own text area and an Evaluate
                    button that runs the text through the solver and shows the result underneath.
                </p>
                <p>
                    The notebook is for this session only. Nothing is written to storage, so notes
                    disappear when you reload or close the tab.
                </p>
            </section>

            <section id="settings" className="guide__section">
                <h2>Settings</h2>
                <p>
                    Open Settings from the toolbar. There you can switch between the light and dark
                    themes, choose a small, medium, or large text size, export or import a snapshot
                    of your local data as JSON, and clear all local data from the device.
                </p>
            </section>

            <section id="ocr-handwriting" className="guide__section">
                <h2>OCR and handwriting tips</h2>
                <h3>Scanning a photo</h3>
                <ul>
                    <li>Use even lighting and avoid shadows across the equation.</li>
                    <li>Crop tightly so the equation fills the image.</li>
                    <li>Keep the page flat and the camera square to it.</li>
                    <li>Dark print on a light background reads best.</li>
                </ul>
                <h3>Writing by hand</h3>
                <ul>
                    <li>Write large and leave space between symbols.</li>
                    <li>Keep one expression per panel and avoid overlapping strokes.</li>
                    <li>Use clear, separated characters, especially for powers and fractions.</li>
                    <li>Check the recognized text in the input and fix it before solving.</li>
                </ul>
            </section>

            <section id="graph-syntax" className="guide__section">
                <h2>Graph syntax</h2>
                <p>Graph expressions accept plain math notation:</p>
                <dl className="guide__syntax">
                    <dt>
                        <code>y = x^2</code> or <code>x^2</code>
                    </dt>
                    <dd>An explicit function of x.</dd>
                    <dt>
                        <code>x^2 + y^2 = 4</code>
                    </dt>
                    <dd>An implicit equation, plotted as a curve.</dd>
                    <dt>
                        <code>y &lt; x^2 + 1</code>, <code>x &lt; 2</code>
                    </dt>
                    <dd>Inequalities shade the matching region.</dd>
                    <dt>
                        <code>r = 2 cos(theta)</code>
                    </dt>
                    <dd>A polar curve.</dd>
                    <dt>
                        <code>(cos(t), sin(t))</code>
                    </dt>
                    <dd>A parametric curve in t.</dd>
                    <dt>
                        <code>a x^2 + b x + c</code>
                    </dt>
                    <dd>a, b, and c become sliders.</dd>
                </dl>
                <p>
                    Functions include <code>sin</code>, <code>cos</code>, <code>tan</code>,{" "}
                    <code>sqrt</code>, <code>abs</code>, <code>exp</code>, <code>log</code>,{" "}
                    <code>ln</code>, <code>floor</code>, <code>ceil</code>, <code>min</code>, and{" "}
                    <code>max</code>. Constants are <code>pi</code> and <code>e</code>. Absolute
                    value bars <code>|x|</code> and implicit multiplication such as <code>2x</code>{" "}
                    both work.
                </p>
            </section>

            <section id="keyboard-shortcuts" className="guide__section">
                <h2>Keyboard shortcuts</h2>
                <dl className="guide__shortcuts">
                    <dt>
                        <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>Cmd</kbd> + <kbd>K</kbd>
                    </dt>
                    <dd>Open or close the command palette.</dd>
                    <dt>
                        <kbd>Arrow up</kbd> / <kbd>Arrow down</kbd>
                    </dt>
                    <dd>Move through command palette results.</dd>
                    <dt>
                        <kbd>Enter</kbd>
                    </dt>
                    <dd>Open the highlighted page or activate the focused control.</dd>
                    <dt>
                        <kbd>Escape</kbd>
                    </dt>
                    <dd>Close the command palette or a dialog.</dd>
                    <dt>
                        <kbd>Arrow left</kbd> / <kbd>Arrow right</kbd>
                    </dt>
                    <dd>Switch notes while a notebook tab has focus.</dd>
                    <dt>
                        <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd>
                    </dt>
                    <dd>Move focus forward or backward.</dd>
                </dl>
            </section>

            <section id="privacy" className="guide__section">
                <h2>Privacy</h2>
                <p>
                    Everything runs on your device. There is no account and no server, and the
                    solver, OCR models, and formula data are all bundled locally. History, practice
                    sessions, and preferences are stored in your browser's IndexedDB, which you can
                    export or clear from Settings.
                </p>
                <p>
                    Share links put the expression in the URL, so anyone with the link can see it.
                    The notebook is never stored. Nothing else leaves your device.
                </p>
            </section>

            <section id="changelog" className="guide__section">
                <h2>Changelog</h2>
                <pre className="guide__changelog">{changelog}</pre>
            </section>
        </div>
    );
}
