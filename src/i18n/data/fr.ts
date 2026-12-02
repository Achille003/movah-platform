import { rows } from "./rows";

const fr: Record<string, string> = Object.fromEntries(rows.map(([ja, , fr]) => [ja, fr]));
export default fr;
