import { favorites } from "./favorites.js";
import { github } from "./github.js";
import { letterboxd } from "./letterboxd.js";
import { music } from "./music.js";

// The sources that `npm run sync` runs.
export const sources = [letterboxd, github, favorites, music];
