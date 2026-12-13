declare module "algebrite" {
    const Algebrite: {
        run(expr: string): string;
    };
    export default Algebrite;
}

declare module "nerdamer" {
    interface NerdamerExpr {
        evaluate(): { toString(): string };
        toTeX(): string;
        buildFunction(variables?: string[]): ((...args: number[]) => number) | undefined;
    }
    function nerdamer(expr: string, ...args: unknown[]): NerdamerExpr;
    namespace nerdamer {
        function solve(expr: string, variable?: string): { toString(): string };
    }
    export default nerdamer;
}

declare module "*.css" {}
declare module "*.scss" {}
declare module "*.svg" {}
declare module "*.png" {}
declare module "@fontsource/noto-sans/400.css" {}
declare module "@fontsource/noto-sans/500.css" {}
declare module "@fontsource/noto-sans/600.css" {}
