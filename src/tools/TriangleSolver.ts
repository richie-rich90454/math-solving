import type { TriangleInput, TriangleSolution, TriangleValues } from "../types/index.js";

const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;
const EPS = 1e-9;

type Key = "A" | "B" | "C";
const KEYS: Key[] = ["A", "B", "C"];

const fmt = (n: number) => (Math.abs(n) < 1e-10 ? "0" : parseFloat(n.toFixed(4)).toString());

function clamp(v: number): number {
    return Math.min(1, Math.max(-1, v));
}

/** Thrown by a rule to abort with the solver's standard error shape. */
class SolveError extends Error {}

export class TriangleSolver {
    solve(input: TriangleInput): TriangleSolution {
        const steps: string[] = [];
        const failed = (msg: string): TriangleSolution => ({
            sideA: 0,
            sideB: 0,
            sideC: 0,
            angleA: 0,
            angleB: 0,
            angleC: 0,
            area: 0,
            steps,
            error: msg,
        });

        for (const [key, value] of Object.entries(input)) {
            if (value === undefined) continue;
            if (!Number.isFinite(value)) return failed(`Invalid value for ${key}.`);
            if (key.startsWith("side") && value <= 0)
                return failed(`Side ${key.slice(4)} must be positive.`);
            if (key.startsWith("angle") && (value <= 0 || value >= 180))
                return failed(`Angle ${key.slice(5)} must be between 0 and 180 degrees.`);
        }

        let a = input.sideA ?? 0;
        let b = input.sideB ?? 0;
        let c = input.sideC ?? 0;
        let A = input.angleA ?? 0;
        let B = input.angleB ?? 0;
        let C = input.angleC ?? 0;

        const givenSides: Record<Key, number> = { A: a, B: b, C: c };
        const givenAngles: Record<Key, number> = { A, B, C };

        const fail = (msg: string): never => {
            throw new SolveError(msg);
        };

        /* --- Rules: each is one block of the old fixed-point pass. --- */

        const completeAngles = (): void => {
            if (A && B && !C) {
                C = 180 - A - B;
                if (C <= 0) fail("No triangle: angles A and B already sum to 180 degrees or more.");
                steps.push(`Angle C = 180 - A - B = ${fmt(C)} degrees`);
            } else if (A && C && !B) {
                B = 180 - A - C;
                if (B <= 0) fail("No triangle: angles A and C already sum to 180 degrees or more.");
                steps.push(`Angle B = 180 - A - C = ${fmt(B)} degrees`);
            } else if (B && C && !A) {
                A = 180 - B - C;
                if (A <= 0) fail("No triangle: angles B and C already sum to 180 degrees or more.");
                steps.push(`Angle A = 180 - B - C = ${fmt(A)} degrees`);
            }
        };

        const sssAngles = (): void => {
            if (!(a && b && c)) return;
            if (!A) {
                A = toDeg(Math.acos(clamp((b * b + c * c - a * a) / (2 * b * c))));
                steps.push(`Angle A = arccos((b^2 + c^2 - a^2) / 2bc) = ${fmt(A)} degrees`);
            }
            if (!B) {
                B = toDeg(Math.acos(clamp((a * a + c * c - b * b) / (2 * a * c))));
                steps.push(`Angle B = arccos((a^2 + c^2 - b^2) / 2ac) = ${fmt(B)} degrees`);
            }
            if (!C) {
                C = toDeg(Math.acos(clamp((a * a + b * b - c * c) / (2 * a * b))));
                steps.push(`Angle C = arccos((a^2 + b^2 - c^2) / 2ab) = ${fmt(C)} degrees`);
            }
        };

        const sasSides = (): void => {
            if (a && b && C && !c) {
                c = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(toRad(C)));
                steps.push(`Side c = sqrt(a^2 + b^2 - 2ab cos(C)) = ${fmt(c)}`);
            }
            if (a && c && B && !b) {
                b = Math.sqrt(a * a + c * c - 2 * a * c * Math.cos(toRad(B)));
                steps.push(`Side b = sqrt(a^2 + c^2 - 2ac cos(B)) = ${fmt(b)}`);
            }
            if (b && c && A && !a) {
                a = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(toRad(A)));
                steps.push(`Side a = sqrt(b^2 + c^2 - 2bc cos(A)) = ${fmt(a)}`);
            }
        };

        const sines = (): void => {
            if (!(A && B && C && (a || b || c))) return;
            if (a && !b) {
                b = (a * Math.sin(toRad(B))) / Math.sin(toRad(A));
                steps.push(`Side b = a sin(B) / sin(A) = ${fmt(b)}`);
            }
            if (a && !c) {
                c = (a * Math.sin(toRad(C))) / Math.sin(toRad(A));
                steps.push(`Side c = a sin(C) / sin(A) = ${fmt(c)}`);
            }
            if (b && !a) {
                a = (b * Math.sin(toRad(A))) / Math.sin(toRad(B));
                steps.push(`Side a = b sin(A) / sin(B) = ${fmt(a)}`);
            }
            if (b && !c) {
                c = (b * Math.sin(toRad(C))) / Math.sin(toRad(B));
                steps.push(`Side c = b sin(C) / sin(B) = ${fmt(c)}`);
            }
            if (c && !a) {
                a = (c * Math.sin(toRad(A))) / Math.sin(toRad(C));
                steps.push(`Side a = c sin(A) / sin(C) = ${fmt(a)}`);
            }
            if (c && !b) {
                b = (c * Math.sin(toRad(B))) / Math.sin(toRad(C));
                steps.push(`Side b = c sin(B) / sin(C) = ${fmt(b)}`);
            }
        };

        const ssaAngles = (): void => {
            if (a && b && A && !B) {
                const sinB = (b * Math.sin(toRad(A))) / a;
                if (sinB > 1 + EPS) fail("No triangle: b sin(A) / a is greater than 1.");
                B = toDeg(Math.asin(clamp(sinB)));
                steps.push(`Angle B = arcsin(b sin(A) / a) = ${fmt(B)} degrees`);
                const B2 = 180 - B;
                if (B2 > 0 && Math.abs(B2 - B) > EPS && A + B2 < 180) {
                    const C2 = 180 - A - B2;
                    const c2 = (a * Math.sin(toRad(C2))) / Math.sin(toRad(A));
                    steps.push(
                        `Ambiguous case: a second triangle is possible with B = ${fmt(B2)} degrees, C = ${fmt(C2)} degrees, c = ${fmt(c2)}`,
                    );
                }
            }
            if (a && b && B && !A) {
                const sinA = (a * Math.sin(toRad(B))) / b;
                if (sinA > 1 + EPS) fail("No triangle: a sin(B) / b is greater than 1.");
                A = toDeg(Math.asin(clamp(sinA)));
                steps.push(`Angle A = arcsin(a sin(B) / b) = ${fmt(A)} degrees`);
            }
            if (a && c && A && !C) {
                const sinC = (c * Math.sin(toRad(A))) / a;
                if (sinC > 1 + EPS) fail("No triangle: c sin(A) / a is greater than 1.");
                C = toDeg(Math.asin(clamp(sinC)));
                steps.push(`Angle C = arcsin(c sin(A) / a) = ${fmt(C)} degrees`);
            }
            if (a && c && C && !A) {
                const sinA = (a * Math.sin(toRad(C))) / c;
                if (sinA > 1 + EPS) fail("No triangle: a sin(C) / c is greater than 1.");
                A = toDeg(Math.asin(clamp(sinA)));
                steps.push(`Angle A = arcsin(a sin(C) / c) = ${fmt(A)} degrees`);
            }
            if (b && c && B && !C) {
                const sinC = (c * Math.sin(toRad(B))) / b;
                if (sinC > 1 + EPS) fail("No triangle: c sin(B) / b is greater than 1.");
                C = toDeg(Math.asin(clamp(sinC)));
                steps.push(`Angle C = arcsin(c sin(B) / b) = ${fmt(C)} degrees`);
            }
            if (b && c && C && !B) {
                const sinB = (b * Math.sin(toRad(C))) / c;
                if (sinB > 1 + EPS) fail("No triangle: b sin(C) / c is greater than 1.");
                B = toDeg(Math.asin(clamp(sinB)));
                steps.push(`Angle B = arcsin(b sin(C) / c) = ${fmt(B)} degrees`);
            }
        };

        /* --- Case dispatch: an explicit rule pipeline per configuration. --- */

        const givenSideCount = [a, b, c].filter(Boolean).length;
        const givenAngleCount = [A, B, C].filter(Boolean).length;

        try {
            if (givenSideCount === 3) {
                // SSS (angles, when given, are kept as they are).
                sssAngles();
                sines();
                ssaAngles();
            } else if (givenSideCount === 2 && givenAngleCount === 1) {
                // The included angle makes it SAS; otherwise it is the SSA case.
                const includesAngle = (a && b && C) || (a && c && B) || (b && c && A);
                if (includesAngle) {
                    // Within one pass the SSA rule runs after the SAS rule, so the
                    // two missing angles come from arcsin, not arccos.
                    sasSides();
                    sines();
                    ssaAngles();
                    sssAngles();
                } else {
                    ssaAngles();
                    completeAngles();
                    sasSides();
                    sssAngles();
                    sines();
                }
            } else if (givenSideCount === 1 && givenAngleCount === 2) {
                // ASA / AAS: complete the third angle, then use the law of sines.
                completeAngles();
                sines();
                sasSides();
                sssAngles();
                ssaAngles();
            } else {
                // Mixed or over-specified input resolves in dependency order. The
                // rules only fill missing values, so a few deterministic rounds
                // reach the fixed point without an unbounded loop.
                for (let round = 0; round < 3; round++) {
                    completeAngles();
                    sssAngles();
                    sasSides();
                    sines();
                    ssaAngles();
                }
            }
        } catch (caught) {
            if (caught instanceof SolveError) return failed(caught.message);
            throw caught;
        }

        if (Math.abs(A + B + C - 180) > 1e-6 && A && B && C) {
            return failed("Angles do not add up to 180 degrees.");
        }

        if (a && b && c) {
            const scale = Math.max(a, b, c);
            if (
                a + b <= c + 1e-9 * scale ||
                a + c <= b + 1e-9 * scale ||
                b + c <= a + 1e-9 * scale
            ) {
                return failed("These sides do not form a triangle.");
            }
        }

        if (!(a && b && c && A && B && C)) {
            if (A && B && C)
                return failed("Angles alone do not determine a triangle. Enter at least one side.");
            return failed(
                "Not enough information. Enter at least three values, including one side.",
            );
        }

        const s = (a + b + c) / 2;
        const area = Math.sqrt(Math.max(0, s * (s - a) * (s - b) * (s - c)));
        steps.push(`Area = sqrt(s(s-a)(s-b)(s-c)) with s = ${fmt(s)} = ${fmt(area)}`);

        const alternate = this.#secondSolution(
            givenSides,
            givenAngles,
            { A, B, C },
            { A: a, B: b, C: c },
        );
        if (alternate) {
            steps.push(
                `Second solution: B = ${fmt(alternate.angleB)} degrees, C = ${fmt(alternate.angleC)} degrees`,
            );
        }

        return {
            sideA: a,
            sideB: b,
            sideC: c,
            angleA: A,
            angleB: B,
            angleC: C,
            area,
            steps,
            ...(alternate ? { alternate } : {}),
        };
    }

    #secondSolution(
        givenSides: Record<Key, number>,
        givenAngles: Record<Key, number>,
        angles: Record<Key, number>,
        sides: Record<Key, number>,
    ): TriangleValues | undefined {
        const sideKeys = KEYS.filter((k) => givenSides[k] > 0);
        const angleKeys = KEYS.filter((k) => givenAngles[k] > 0);
        if (sideKeys.length !== 2 || angleKeys.length !== 1) return undefined;

        const givenAngle = angleKeys[0]!;
        if (!sideKeys.includes(givenAngle)) return undefined;
        const otherSide = sideKeys.find((k) => k !== givenAngle)!;
        const third = KEYS.find((k) => k !== givenAngle && k !== otherSide)!;

        const secondAngle = 180 - angles[otherSide];
        if (secondAngle <= 0 || Math.abs(secondAngle - angles[otherSide]) < 1e-6) return undefined;
        if (angles[givenAngle] + secondAngle >= 180 - 1e-6) return undefined;

        const thirdAngle = 180 - angles[givenAngle] - secondAngle;
        const thirdSide =
            (sides[givenAngle] * Math.sin(toRad(thirdAngle))) / Math.sin(toRad(angles[givenAngle]));
        if (!Number.isFinite(thirdSide) || thirdSide <= 0) return undefined;

        const altSides: Record<Key, number> = { ...sides, [third]: thirdSide };
        const altAngles: Record<Key, number> = {
            ...angles,
            [otherSide]: secondAngle,
            [third]: thirdAngle,
        };
        const half = (altSides.A + altSides.B + altSides.C) / 2;
        const altArea = Math.sqrt(
            Math.max(0, half * (half - altSides.A) * (half - altSides.B) * (half - altSides.C)),
        );

        return {
            sideA: altSides.A,
            sideB: altSides.B,
            sideC: altSides.C,
            angleA: altAngles.A,
            angleB: altAngles.B,
            angleC: altAngles.C,
            area: altArea,
            steps: [
                `The ambiguous case has a second triangle: angle ${otherSide} = 180 - ${fmt(
                    angles[otherSide],
                )} = ${fmt(secondAngle)} degrees.`,
                `Then angle ${third} = 180 - ${fmt(angles[givenAngle])} - ${fmt(
                    secondAngle,
                )} = ${fmt(thirdAngle)} degrees.`,
                `Side ${third.toLowerCase()} = ${fmt(thirdSide)} by the law of sines.`,
            ],
        };
    }
}
