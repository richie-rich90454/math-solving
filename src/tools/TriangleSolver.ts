import type { TriangleInput, TriangleSolution } from "../types/index.js";

export class TriangleSolver {
    solve(input: TriangleInput): TriangleSolution {
        const { sideA: a, sideB: b, sideC: c, angleA: A, angleB: B, angleC: C } = input;
        const steps: string[] = [];

        let sideA = a ?? 0;
        let sideB = b ?? 0;
        let sideC = c ?? 0;
        let angleA = A ?? 0;
        let angleB = B ?? 0;
        let angleC = C ?? 0;

        const givenSides = [a, b, c].filter(Boolean).length;
        const givenAngles = [A, B, C].filter(Boolean).length;

        const toRad = (d: number) => (d * Math.PI) / 180;
        const toDeg = (r: number) => (r * 180) / Math.PI;

        if (givenAngles === 2) {
            const missing = A ? 0 : B ? 0 : C ? 0 : 1;
            if (!A) {
                angleA = 180 - (angleB + angleC);
                steps.push(`Angle A = 180° - B - C = ${angleA.toFixed(2)}°`);
            } else if (!B) {
                angleB = 180 - (angleA + angleC);
                steps.push(`Angle B = 180° - A - C = ${angleB.toFixed(2)}°`);
            } else if (!C) {
                angleC = 180 - (angleA + angleB);
                steps.push(`Angle C = 180° - A - B = ${angleC.toFixed(2)}°`);
            }
        }

        if (givenSides >= 2) {
            if (a && b && !c) {
                if (C) {
                    sideC = Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(toRad(C)));
                    steps.push(`c = √(a² + b² - 2ab·cos(C)) = ${sideC.toFixed(2)}`);
                } else if (c) {
                    angleC = toDeg(Math.acos((a * a + b * b - c * c) / (2 * a * b)));
                    steps.push(`C = arccos((a² + b² - c²) / 2ab) = ${angleC.toFixed(2)}°`);
                }
            }
            if (a && c && !b) {
                if (B) {
                    sideB = Math.sqrt(a * a + c * c - 2 * a * c * Math.cos(toRad(B)));
                    steps.push(`b = √(a² + c² - 2ac·cos(B)) = ${sideB.toFixed(2)}`);
                }
            }
            if (b && c && !a) {
                if (A) {
                    sideA = Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(toRad(A)));
                    steps.push(`a = √(b² + c² - 2bc·cos(A)) = ${sideA.toFixed(2)}`);
                }
            }
        }

        if (a && A && B && !b) {
            sideB = (a * Math.sin(toRad(B))) / Math.sin(toRad(A));
            steps.push(`b = a·sin(B)/sin(A) = ${sideB.toFixed(2)} (law of sines)`);
        }

        const area = 0.5 * sideA * sideB * Math.sin(toRad(angleC || 90));
        if (sideA && sideB && angleC) {
            steps.push(`Area = ½·a·b·sin(C) = ${area.toFixed(2)}`);
        }

        return { sideA, sideB, sideC, angleA, angleB, angleC, area, steps };
    }
}
