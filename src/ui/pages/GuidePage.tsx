import {
    Link,
    List,
    ListItem,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Text,
} from "@fluentui/react-components";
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
                <Text as="h2" className="guide__toc-title">
                    Contents
                </Text>
                <List as="ol" className="guide__toc-list">
                    {SECTIONS.map((section) => (
                        <ListItem key={section.id}>
                            <Link href={`#${section.id}`}>{section.title}</Link>
                        </ListItem>
                    ))}
                </List>
            </nav>

            <section id="getting-started" className="guide__section">
                <Text as="h2">Getting started</Text>
                <Text as="p">
                    Kalveriel is an offline-first math app. It installs as a progressive web app, so
                    you can add it to your home screen and keep using it without a network
                    connection after the first load.
                </Text>
                <Text as="p">
                    On a wide screen the pages sit in a sidebar. On a phone they move to the tab bar
                    at the bottom. Every page is reachable from there, and the command palette
                    (Ctrl+K or Cmd+K) jumps anywhere by name.
                </Text>
            </section>

            <section id="solve" className="guide__section">
                <Text as="h2">Solve</Text>
                <Text as="p">
                    Type an expression or equation, or build it with the on-screen math keyboard.
                    The visual equation editor, photo scan, and handwriting panel all feed the same
                    input, so you can correct the text before solving.
                </Text>
                <List>
                    <ListItem>
                        <strong>Category</strong> defaults to auto detect. You can force algebra,
                        arithmetic, calculus, trigonometry, or statistics.
                    </ListItem>
                    <ListItem>
                        <strong>Tutor mode</strong> reveals the steps one at a time instead of all
                        at once.
                    </ListItem>
                    <ListItem>
                        <strong>Check my work</strong> compares each line of your work against the
                        previous line and marks the first mistake.
                    </ListItem>
                    <ListItem>
                        Systems of linear equations are solved when you enter several equations
                        separated by commas or new lines, such as <code>x + y = 3, x - y = 1</code>.
                    </ListItem>
                    <ListItem>
                        Results can be copied, shared as a link, exported as LaTeX or a .tex file,
                        and printed. Solved problems also appear in the history list.
                    </ListItem>
                </List>
            </section>

            <section id="graph" className="guide__section">
                <Text as="h2">Graph</Text>
                <Text as="p">
                    Plot several expressions at once, each with its own color. Set a custom x and y
                    range, then zoom, pan, reset, or trace a curve. The page also finds intercepts,
                    extrema, intersections, and asymptotes, and shows a value table.
                </Text>
                <Text as="p">
                    Letters a, b, and c in an expression become parameter sliders. You can paste CSV
                    data to fit a regression curve, and export the plot as SVG or PNG.
                </Text>
            </section>

            <section id="practice" className="guide__section">
                <Text as="h2">Practice</Text>
                <Text as="p">
                    Generate problem sets by category and difficulty, then solve them with a timer
                    running. Hints are available per problem, and a score chart tracks the session.
                    Afterward, the mistake review explains what went wrong.
                </Text>
                <Text as="p">
                    Saved sets feed a spaced repetition schedule with a daily due count and a
                    streak, so problems you miss come back sooner.
                </Text>
            </section>

            <section id="formulas" className="guide__section">
                <Text as="h2">Formulas</Text>
                <Text as="p">
                    A reference across math, physics, chemistry, statistics, engineering, finance,
                    and astronomy. Entries include their expression, what each symbol means, and
                    units or conditions where they apply. Search or filter by category to find one.
                </Text>
            </section>

            <section id="tools" className="guide__section">
                <Text as="h2">Tools</Text>
                <Text as="p">Small focused calculators, each in its own card:</Text>
                <List>
                    <ListItem>
                        Unit converter, covering historical and modern units across many categories.
                    </ListItem>
                    <ListItem>Triangle solver and linear system solver.</ListItem>
                    <ListItem>Statistics calculator and matrix calculator.</ListItem>
                    <ListItem>Equation rearranger and geometry calculator.</ListItem>
                    <ListItem>
                        Number theory, probability distributions, and finance helpers.
                    </ListItem>
                </List>
            </section>

            <section id="science" className="guide__section">
                <Text as="h2">Science</Text>
                <Text as="p">
                    Science content lives in the Formulas and Tools pages rather than a separate
                    screen. The Formulas reference includes physics, chemistry, and astronomy, each
                    entry with units and the conditions it assumes. The Tools page adds probability
                    distributions, finance calculations, and unit conversion for physical
                    quantities, so you can move between a formula, its units, and a numeric answer.
                </Text>
            </section>

            <section id="notebook" className="guide__section">
                <Text as="h2">Notebook</Text>
                <Text as="p">
                    A tabbed scratchpad for working through problems. Add a note, rename it, close
                    it, or move it left and right. Each note has its own text area and an Evaluate
                    button that runs the text through the solver and shows the result underneath.
                </Text>
                <Text as="p">
                    The notebook is for this session only. Nothing is written to storage, so notes
                    disappear when you reload or close the tab.
                </Text>
            </section>

            <section id="settings" className="guide__section">
                <Text as="h2">Settings</Text>
                <Text as="p">
                    Open Settings from the toolbar. There you can switch between the light and dark
                    themes, choose a small, medium, or large text size, export or import a snapshot
                    of your local data as JSON, and clear all local data from the device.
                </Text>
            </section>

            <section id="ocr-handwriting" className="guide__section">
                <Text as="h2">OCR and handwriting tips</Text>
                <Text as="h3">Scanning a photo</Text>
                <List>
                    <ListItem>Use even lighting and avoid shadows across the equation.</ListItem>
                    <ListItem>Crop tightly so the equation fills the image.</ListItem>
                    <ListItem>Keep the page flat and the camera square to it.</ListItem>
                    <ListItem>Dark print on a light background reads best.</ListItem>
                </List>
                <Text as="h3">Writing by hand</Text>
                <List>
                    <ListItem>Write large and leave space between symbols.</ListItem>
                    <ListItem>
                        Keep one expression per panel and avoid overlapping strokes.
                    </ListItem>
                    <ListItem>
                        Use clear, separated characters, especially for powers and fractions.
                    </ListItem>
                    <ListItem>
                        Check the recognized text in the input and fix it before solving.
                    </ListItem>
                </List>
            </section>

            <section id="graph-syntax" className="guide__section">
                <Text as="h2">Graph syntax</Text>
                <Text as="p">Graph expressions accept plain math notation:</Text>
                <Table className="guide__syntax" aria-label="Graph syntax">
                    <TableBody>
                        <TableRow>
                            <TableCell>
                                <code>y = x^2</code> or <code>x^2</code>
                            </TableCell>
                            <TableCell>An explicit function of x.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>x^2 + y^2 = 4</code>
                            </TableCell>
                            <TableCell>An implicit equation, plotted as a curve.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>y &lt; x^2 + 1</code>, <code>x &lt; 2</code>
                            </TableCell>
                            <TableCell>Inequalities shade the matching region.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>r = 2 cos(theta)</code>
                            </TableCell>
                            <TableCell>A polar curve.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>(cos(t), sin(t))</code>
                            </TableCell>
                            <TableCell>A parametric curve in t.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>a x^2 + b x + c</code>
                            </TableCell>
                            <TableCell>a, b, and c become sliders.</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
                <Text as="p">
                    Functions include <code>sin</code>, <code>cos</code>, <code>tan</code>,{" "}
                    <code>sqrt</code>, <code>abs</code>, <code>exp</code>, <code>log</code>,{" "}
                    <code>ln</code>, <code>floor</code>, <code>ceil</code>, <code>min</code>, and{" "}
                    <code>max</code>. Constants are <code>pi</code> and <code>e</code>. Absolute
                    value bars <code>|x|</code> and implicit multiplication such as <code>2x</code>{" "}
                    both work.
                </Text>
            </section>

            <section id="keyboard-shortcuts" className="guide__section">
                <Text as="h2">Keyboard shortcuts</Text>
                <Table className="guide__shortcuts" aria-label="Keyboard shortcuts">
                    <TableBody>
                        <TableRow>
                            <TableCell>
                                <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>Cmd</kbd> + <kbd>K</kbd>
                            </TableCell>
                            <TableCell>Open or close the command palette.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Arrow up</kbd> / <kbd>Arrow down</kbd>
                            </TableCell>
                            <TableCell>Move through command palette results.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Enter</kbd>
                            </TableCell>
                            <TableCell>
                                Open the highlighted page or activate the focused control.
                            </TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Escape</kbd>
                            </TableCell>
                            <TableCell>Close the command palette or a dialog.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Arrow left</kbd> / <kbd>Arrow right</kbd>
                            </TableCell>
                            <TableCell>Switch notes while a notebook tab has focus.</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd>
                            </TableCell>
                            <TableCell>Move focus forward or backward.</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </section>

            <section id="privacy" className="guide__section">
                <Text as="h2">Privacy</Text>
                <Text as="p">
                    Everything runs on your device. There is no account and no server, and the
                    solver, OCR models, and formula data are all bundled locally. History, practice
                    sessions, and preferences are stored in your browser's IndexedDB, which you can
                    export or clear from Settings.
                </Text>
                <Text as="p">
                    Share links put the expression in the URL, so anyone with the link can see it.
                    The notebook is never stored. Nothing else leaves your device.
                </Text>
            </section>

            <section id="changelog" className="guide__section">
                <Text as="h2">Changelog</Text>
                <pre className="guide__changelog">{changelog}</pre>
            </section>
        </div>
    );
}
