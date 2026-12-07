// The few Node APIs the tests read files with (rootBox.test.ts). The kit carries no @types/node, so without these
// `tsc --noEmit` failed on node:fs, node:path and __dirname while vitest (which runs on Node) passed.
declare module 'node:fs' {
  export function readFileSync(path: string, encoding: 'utf8'): string;
}
declare module 'node:path' {
  export function join(...parts: string[]): string;
}
declare const __dirname: string;
