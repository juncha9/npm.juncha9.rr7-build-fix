import { readFileSync, writeFileSync } from "node:fs";

export interface FixResult {
    filePath: string;
    changed: boolean;
    before?: string;
    after?: string;
}

// React Router 7 build output declares `var assetsBuildDirectory = "build\\client";`.
// On Windows the separator is emitted as a backslash, which breaks POSIX path handling.
// Match only the `assetsBuildDirectory = "..."` assignment so regex/pattern escapes
// elsewhere in the bundle (e.g. `"\\d{6}"`) are never touched.
const ASSETS_DIR_PATTERN = /(assetsBuildDirectory\s*=\s*")([^"\n]*)(")/;

export const fixAssetsBuildPath = (filePath: string): FixResult => {
    const source = readFileSync(filePath, "utf8");
    const match = source.match(ASSETS_DIR_PATTERN);

    if (match == null) {
        return { filePath, changed: false };
    }

    const originalValue = match[2];
    const fixedValue = originalValue.replace(/\\\\/g, "/");

    if (fixedValue === originalValue) {
        return { filePath, changed: false, before: originalValue, after: fixedValue };
    }

    const fixedSource = source.replace(ASSETS_DIR_PATTERN, `$1${fixedValue}$3`);
    writeFileSync(filePath, fixedSource, "utf8");

    return { filePath, changed: true, before: originalValue, after: fixedValue };
};
