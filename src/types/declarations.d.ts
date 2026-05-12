declare module "algebrite" {
    const Algebrite: {
        run(expr: string): string;
    };
    export default Algebrite;
}

declare module "nerdamer" {
    interface NerdamerExpr {
        evaluate(): { toString(): string };
    }
    function nerdamer(expr: string, ...args: unknown[]): NerdamerExpr;
    export default nerdamer;
}
