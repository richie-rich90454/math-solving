import { Card } from "@fluentui/react-components";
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
            {title ? <h2 className="step-list__title">{title}</h2> : null}
            <ol className="step-list__items">
                {steps.map((step, i) => (
                    <li key={`${step.index}-${i}`} className="step-list__entry">
                        <Card appearance="outline" className="step-list__item">
                            <span className="step-list__desc">{step.description}</span>
                            {step.latex ? (
                                <MathBlock latex={step.latex} />
                            ) : (
                                <code className="step-list__expr">{step.expression}</code>
                            )}
                        </Card>
                    </li>
                ))}
            </ol>
        </section>
    );
}
