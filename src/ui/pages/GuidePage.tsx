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
import { useI18n } from "../../i18n/I18nProvider.js";
import changelog from "../../../CHANGELOG.md?raw";
import "../styles/guide.css";

const SECTIONS: string[] = [
    "getting-started",
    "solve",
    "graph",
    "practice",
    "formulas",
    "tools",
    "science",
    "notebook",
    "settings",
    "ocr-handwriting",
    "graph-syntax",
    "keyboard-shortcuts",
    "privacy",
    "changelog",
];

/** Renders `backtick` spans as inline code inside a translated sentence. */
function Rich({ text }: { text: string }): React.ReactElement {
    return (
        <>
            {text
                .split(/(`[^`]+`)/g)
                .map((part, index) =>
                    part.startsWith("`") && part.endsWith("`") ? (
                        <code key={index}>{part.slice(1, -1)}</code>
                    ) : (
                        <Text key={index}>{part}</Text>
                    ),
                )}
        </>
    );
}

export function GuidePage(): React.ReactElement {
    const { t } = useI18n();
    const sectionTitle = (id: string): string => t(`guide.sections.${id}.title`);

    return (
        <div className="page guide-page">
            <PageHeader title={t("guide.title")} subtitle={t("guide.subtitle")} />

            <nav className="guide__toc" aria-label={t("guide.toc")}>
                <Text as="h2" className="guide__toc-title">
                    {t("guide.toc")}
                </Text>
                <List as="ol" className="guide__toc-list">
                    {SECTIONS.map((id) => (
                        <ListItem key={id}>
                            <Link href={`#${id}`}>{sectionTitle(id)}</Link>
                        </ListItem>
                    ))}
                </List>
            </nav>

            <section id="getting-started" className="guide__section">
                <Text as="h2">{sectionTitle("getting-started")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.getting-started.p1")} />
                </Text>
                <Text as="p">
                    <Rich text={t("guide.sections.getting-started.p2")} />
                </Text>
            </section>

            <section id="solve" className="guide__section">
                <Text as="h2">{sectionTitle("solve")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.solve.p1")} />
                </Text>
                <List>
                    <ListItem>
                        <strong>{t("guide.sections.solve.category.label")}</strong>{" "}
                        {t("guide.sections.solve.category.text")}
                    </ListItem>
                    <ListItem>
                        <strong>{t("guide.sections.solve.tutor.label")}</strong>{" "}
                        {t("guide.sections.solve.tutor.text")}
                    </ListItem>
                    <ListItem>
                        <strong>{t("guide.sections.solve.check.label")}</strong>{" "}
                        {t("guide.sections.solve.check.text")}
                    </ListItem>
                    <ListItem>
                        <Rich text={t("guide.sections.solve.systems")} />
                    </ListItem>
                    <ListItem>
                        <Rich text={t("guide.sections.solve.results")} />
                    </ListItem>
                </List>
            </section>

            <section id="graph" className="guide__section">
                <Text as="h2">{sectionTitle("graph")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.graph.p1")} />
                </Text>
                <Text as="p">
                    <Rich text={t("guide.sections.graph.p2")} />
                </Text>
            </section>

            <section id="practice" className="guide__section">
                <Text as="h2">{sectionTitle("practice")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.practice.p1")} />
                </Text>
                <Text as="p">
                    <Rich text={t("guide.sections.practice.p2")} />
                </Text>
            </section>

            <section id="formulas" className="guide__section">
                <Text as="h2">{sectionTitle("formulas")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.formulas.p1")} />
                </Text>
            </section>

            <section id="tools" className="guide__section">
                <Text as="h2">{sectionTitle("tools")}</Text>
                <Text as="p">{t("guide.sections.tools.p1")}</Text>
                <List>
                    <ListItem>{t("guide.sections.tools.item1")}</ListItem>
                    <ListItem>{t("guide.sections.tools.item2")}</ListItem>
                    <ListItem>{t("guide.sections.tools.item3")}</ListItem>
                    <ListItem>{t("guide.sections.tools.item4")}</ListItem>
                    <ListItem>{t("guide.sections.tools.item5")}</ListItem>
                </List>
            </section>

            <section id="science" className="guide__section">
                <Text as="h2">{sectionTitle("science")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.science.p1")} />
                </Text>
            </section>

            <section id="notebook" className="guide__section">
                <Text as="h2">{sectionTitle("notebook")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.notebook.p1")} />
                </Text>
                <Text as="p">
                    <Rich text={t("guide.sections.notebook.p2")} />
                </Text>
            </section>

            <section id="settings" className="guide__section">
                <Text as="h2">{sectionTitle("settings")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.settings.p1")} />
                </Text>
            </section>

            <section id="ocr-handwriting" className="guide__section">
                <Text as="h2">{sectionTitle("ocr-handwriting")}</Text>
                <Text as="h3">{t("guide.sections.ocr-handwriting.photoTitle")}</Text>
                <List>
                    <ListItem>{t("guide.sections.ocr-handwriting.photo1")}</ListItem>
                    <ListItem>{t("guide.sections.ocr-handwriting.photo2")}</ListItem>
                    <ListItem>{t("guide.sections.ocr-handwriting.photo3")}</ListItem>
                    <ListItem>{t("guide.sections.ocr-handwriting.photo4")}</ListItem>
                </List>
                <Text as="h3">{t("guide.sections.ocr-handwriting.handTitle")}</Text>
                <List>
                    <ListItem>{t("guide.sections.ocr-handwriting.hand1")}</ListItem>
                    <ListItem>{t("guide.sections.ocr-handwriting.hand2")}</ListItem>
                    <ListItem>{t("guide.sections.ocr-handwriting.hand3")}</ListItem>
                    <ListItem>{t("guide.sections.ocr-handwriting.hand4")}</ListItem>
                </List>
            </section>

            <section id="graph-syntax" className="guide__section">
                <Text as="h2">{sectionTitle("graph-syntax")}</Text>
                <Text as="p">{t("guide.sections.graph-syntax.p1")}</Text>
                <Table className="guide__syntax" aria-label={sectionTitle("graph-syntax")}>
                    <TableBody>
                        <TableRow>
                            <TableCell>
                                <code>y = x^2</code> or <code>x^2</code>
                            </TableCell>
                            <TableCell>{t("guide.sections.graph-syntax.row1")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>x^2 + y^2 = 4</code>
                            </TableCell>
                            <TableCell>{t("guide.sections.graph-syntax.row2")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>y &lt; x^2 + 1</code>, <code>x &lt; 2</code>
                            </TableCell>
                            <TableCell>{t("guide.sections.graph-syntax.row3")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>r = 2 cos(theta)</code>
                            </TableCell>
                            <TableCell>{t("guide.sections.graph-syntax.row4")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>(cos(t), sin(t))</code>
                            </TableCell>
                            <TableCell>{t("guide.sections.graph-syntax.row5")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <code>a x^2 + b x + c</code>
                            </TableCell>
                            <TableCell>{t("guide.sections.graph-syntax.row6")}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
                <Text as="p">
                    <Rich text={t("guide.sections.graph-syntax.functions")} />
                </Text>
            </section>

            <section id="keyboard-shortcuts" className="guide__section">
                <Text as="h2">{sectionTitle("keyboard-shortcuts")}</Text>
                <Table className="guide__shortcuts" aria-label={sectionTitle("keyboard-shortcuts")}>
                    <TableBody>
                        <TableRow>
                            <TableCell>
                                <kbd>Ctrl</kbd> + <kbd>K</kbd> or <kbd>Cmd</kbd> + <kbd>K</kbd>
                            </TableCell>
                            <TableCell>{t("guide.sections.keyboard-shortcuts.row1")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Arrow up</kbd> / <kbd>Arrow down</kbd>
                            </TableCell>
                            <TableCell>{t("guide.sections.keyboard-shortcuts.row2")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Enter</kbd>
                            </TableCell>
                            <TableCell>{t("guide.sections.keyboard-shortcuts.row3")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Escape</kbd>
                            </TableCell>
                            <TableCell>{t("guide.sections.keyboard-shortcuts.row4")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Arrow left</kbd> / <kbd>Arrow right</kbd>
                            </TableCell>
                            <TableCell>{t("guide.sections.keyboard-shortcuts.row5")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>
                                <kbd>Tab</kbd> / <kbd>Shift</kbd> + <kbd>Tab</kbd>
                            </TableCell>
                            <TableCell>{t("guide.sections.keyboard-shortcuts.row6")}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </section>

            <section id="privacy" className="guide__section">
                <Text as="h2">{sectionTitle("privacy")}</Text>
                <Text as="p">
                    <Rich text={t("guide.sections.privacy.p1")} />
                </Text>
                <Text as="p">
                    <Rich text={t("guide.sections.privacy.p2")} />
                </Text>
            </section>

            <section id="changelog" className="guide__section">
                <Text as="h2">{sectionTitle("changelog")}</Text>
                {/* The changelog is a scrollable region, so it must be focusable
                    for keyboard users (axe scrollable-region-focusable). */}
                {/* eslint-disable jsx-a11y/no-noninteractive-tabindex */}
                <pre
                    className="guide__changelog"
                    role="region"
                    tabIndex={0}
                    aria-label={sectionTitle("changelog")}
                >
                    {changelog}
                </pre>
                {/* eslint-enable jsx-a11y/no-noninteractive-tabindex */}
            </section>
        </div>
    );
}
