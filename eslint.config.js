// Site Template. Copyright (C) 2026 lelCodes. Licensed under GPL-3.0-or-later; see LICENSE.
import { globalIgnores } from "eslint/config";
import lelcodes from "@lelcodes/ui/eslint";

// dist-ssr holds the build-time prerender bundle.
export default [...lelcodes, globalIgnores(["dist-ssr", ".obsidian", ".claude"])];
