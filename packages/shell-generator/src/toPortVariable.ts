import { toEnvName } from "./toEnvName";

export const toPortVariable = (slug: string) => `${toEnvName(slug)}_PORT`;
