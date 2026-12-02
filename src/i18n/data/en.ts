import { rows } from "./rows";

const en: Record<string, string> = Object.fromEntries(rows.map(([ja, en]) => [ja, en]));
export default en;
