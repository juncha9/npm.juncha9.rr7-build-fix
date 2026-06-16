#!/usr/bin/env node
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { fixAssetsBuildPath } from "@/index";

const DEFAULT_BUILD_DIRS = ["build", "build_test"];
const SERVER_ENTRY = "server/index.js";

const resolveTargetFile = (arg: string): string => {
    const abs = resolve(process.cwd(), arg);

    if (existsSync(abs) == false) {
        return abs;
    }

    const isDir = statSync(abs).isDirectory();
    if (isDir == true) {
        return resolve(abs, SERVER_ENTRY);
    }

    return abs;
};

const run = (): void => {
    const args = process.argv.slice(2).filter((arg) => arg.startsWith("-") == false);
    const isExplicit = args.length > 0;
    const inputs = isExplicit == true ? args : DEFAULT_BUILD_DIRS;

    let fixedCount = 0;

    for (const input of inputs) {
        const targetPath = resolveTargetFile(input);

        if (existsSync(targetPath) == false) {
            if (isExplicit == true) {
                console.warn(`[rr7-build-fix] skip (not found): ${targetPath}`);
            }
            continue;
        }

        const result = fixAssetsBuildPath(targetPath);

        if (result.changed == true) {
            fixedCount = fixedCount + 1;
            console.log(`[rr7-build-fix] fixed: ${targetPath}  "${result.before}" -> "${result.after}"`);
            continue;
        }

        console.log(`[rr7-build-fix] no change needed: ${targetPath}`);
    }

    console.log(`[rr7-build-fix] done. fixed ${fixedCount} file(s).`);
};

run();
