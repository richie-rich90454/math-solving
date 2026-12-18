import { Card, List, ListItem, Text } from "@fluentui/react-components";
import { MathBlock } from "./MathBlock.js";
import type { SolutionStep } from "../../types/index.js";

export function StepList({
    steps,
    title,
}: {
    steps: SolutionStep[];
    title?: string;
}): React.ReactElement | null {
    if (steps.length === 0) return null;
    return (
        <section className="step-list">
            {title ? (
                <Text as="h2" weight="semibold" className="step-list__title">
                    {title}
                </Text>
            ) : null}
            <List as="ol" className="step-list__items">
                {steps.map((step, i) => (
                    <ListItem as="li" key={`${step.index}-${i}`} className="step-list__entry">
                        <Card appearance="outline" className="step-list__item">
                            <Text className="step-list__desc">{step.description}</Text>
                            {step.latex ? (
                                <MathBlock latex={step.latex} />
                            ) : (
                                <Text font="monospace" className="step-list__expr">
                                    {step.expression}
                                </Text>
                            )}
                        </Card>
                    </ListItem>
                ))}
            </List>
        </section>
    );
}
