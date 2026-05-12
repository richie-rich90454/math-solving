declare module 'algebrite' {
  const Algebrite: {
    run(expr: string): string;
  };
  export default Algebrite;
}

declare module 'mathjax' {
  interface MathJaxInit {
    loader?: { load?: string[] };
    tex?: { inlineMath?: string[][] };
  }
  interface MathJaxInstance {
    tex2chtmlPromise(latex: string, opts?: { display?: boolean }): Promise<HTMLElement>;
  }
  interface MathJaxStatic {
    init(config?: MathJaxInit): Promise<MathJaxInstance>;
  }
  const MathJax: MathJaxStatic;
  export default MathJax;
}

declare module 'nerdamer' {
  interface NerdamerExpr {
    evaluate(): { toString(): string };
  }
  function nerdamer(expr: string, ...args: unknown[]): NerdamerExpr;
  export default nerdamer;
}
