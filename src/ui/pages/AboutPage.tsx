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
import { useI18n } from "../../i18n/I18nProvider.js";
import "../styles/settings-page.css";

const REPOSITORY_URL = pkg.repository.url.replace(/^git\+/, "").replace(/\.git$/, "");
const SITE_URL = pkg.homepage;

const BUILT_WITH = ["React", "Fluent UI", "TypeScript", "Vite", "KaTeX", "MathLive"];

export function AboutPage(): React.ReactElement {
    const { t } = useI18n();
    return (
        <div className="page about-page">
            <PageHeader title={t("content.about.title")} subtitle={t("content.about.subtitle")} />
            <Card appearance="outline" className="about-card">
                <div className="about-hero">
                    <BrandMark />
                </div>
                <Title2 as="h2" className="about-heading">
                    Kalveriel
                </Title2>
                <Caption1>{t("content.about.version", { version: pkg.version })}</Caption1>
                <Body1 as="p">{t("content.about.description")}</Body1>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">{t("content.about.privacy.title")}</Subtitle2>
                <Body1 as="p">{t("content.about.privacy.body")}</Body1>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">{t("content.about.license.title")}</Subtitle2>
                <Table aria-label={t("content.about.facts.aria")} className="about-facts">
                    <TableBody>
                        <TableRow>
                            <TableCell>{t("content.about.facts.author")}</TableCell>
                            <TableCell>{t("content.about.facts.authorName")}</TableCell>
                        </TableRow>
                        <TableRow>
                            <TableCell>{t("content.about.facts.license")}</TableCell>
                            <TableCell>{t("content.about.facts.licenseValue")}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">{t("content.about.links.title")}</Subtitle2>
                <div className="about-links">
                    <Link href={SITE_URL} target="_blank" rel="noreferrer">
                        {t("content.about.links.site")} <OpenRegular />
                    </Link>
                    <Link href={REPOSITORY_URL} target="_blank" rel="noreferrer">
                        {t("content.about.links.repository")} <OpenRegular />
                    </Link>
                </div>
            </Card>
            <Card appearance="outline" className="about-card">
                <Subtitle2 as="h2">{t("content.about.builtWith.title")}</Subtitle2>
                <Body1 as="p">
                    {t("content.about.builtWith.body", { list: BUILT_WITH.join(", ") })}
                </Body1>
            </Card>
        </div>
    );
}
