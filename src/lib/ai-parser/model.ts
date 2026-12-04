/** Current parser models with supported structured outputs and tracked pricing. */
export const DEFAULT_PARSER_MODEL = "gpt-6-luna";

export function getParserModel(): string {
  const configured = process.env.AI_PARSER_MODEL?.trim();
  return configured === "gpt-6.1-terra" || configured === "gpt-6-luna"
    ? configured
    : DEFAULT_PARSER_MODEL;
}
