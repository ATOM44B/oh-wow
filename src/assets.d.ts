declare module "*.woff2" {
  const src: string;
  export default src;
}

// webpack's require.context, used to auto-discover episode JSON files.
declare const require: {
  context(dir: string, recursive: boolean, filter: RegExp): {
    keys(): string[];
    (key: string): unknown;
  };
};
