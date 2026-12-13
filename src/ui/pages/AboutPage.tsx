import {
    Body1,
    Caption1,
    Card,
    Link,
    Subtitle2,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Title2,
} from "@fluentui/react-components";
import { OpenRegular } from "@fluentui/react-icons";
import pkg from "../../../package.json";
import { PageHeader } from "../components/PageHeader.js";
import { BrandMark } from "../layout/Brand.js";
import "../styles/settings-page.css";

const REPOSITORY_URL = pkg.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");
const SITE_URL = pkg.homepage;

const BUILT_WITH = ["React", "Fluent UI", "TypeScript", "Vite", "KaTeX", "MathLive"];

export function AboutPage(): React.ReactElement {
    return (
        <div className="page about-page">
            <PageHeader
                title="About"
                subtitle="An offline-first math solver that runs entirely in your browser."
            />
            <Card appearance="outline" className="about-card">
                <div className="about-hero">
                    <BrandMark />
                </div>
                <Title2 as="h2" className="about-heading">
                    Kalveriel
                </Title2>
                <Caption1>Version {pkg.version}</Caption1>
                <Body1 as="p">
                    Kalveriel solves equations, graphs functions, and works through practice
                    problems with step-by-step explanations. Every calculation runs locally, so it
                    keeps working without a connection.
                </Body1>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">Privacy</Subtitle2>
                <Body1 as="p">
                    Everything stays on your device. There are no accounts, no tracking, and no
                    uploads: your expressions, history, and practice results never leave your
                    browser. Saved data lives in local storage on this device and can be exported or
                    cleared from Settings at any time.
                </Body1>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">License and author</Subtitle2>
                <Table aria-label="License and author" className="about-facts">
                    <TableBody>
                        <TableRow>
                            <TableCell>Author</TableCell>
                            <TableCell>Richard Jiang</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>License</TableCell>
                            <TableCell>MIT License</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">Links</Subtitle2>
                <div className="about-links">
                    <Link href={SITE_URL} target="_blank" rel="noreferrer">
                        Live site <OpenRegular />
                    </Link>
                    <Link href={REPOSITORY_URL} target="_blank" rel="noreferrer">
                        Source repository <OpenRegular />
                    </Link>
                </div>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">Built with</Subtitle2>
                <Body1 as="p">{BUILT_WITH.join(", ")}.</Body1>
            </Card>
        </div>
    );
}
