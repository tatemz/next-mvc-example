import { Effect, Option, Schema } from "effect";
import {
  makeResultsMissingViewModel,
  makeResultsViewModel,
} from "../components/ResultsView";
import { CharacterId } from "../domain/FilmUniverse.model";
import { decodeOption } from "../platform/ParsedSearchParams";
import { I18n } from "../services/I18n";
import { PeopleCatalog } from "../services/PeopleCatalog";
import { Universe } from "../services/Universe";

export const ResultsParams = Schema.Struct({
  character: CharacterId,
  film: Schema.NumberFromString.check(Schema.isInt()),
  transport: Schema.NonEmptyString,
});
export type ResultsParams = typeof ResultsParams.Type;

export const loadResults = Effect.gen(function* () {
  const i18n = yield* I18n;
  const universe = yield* Universe;
  const catalog = yield* PeopleCatalog;
  const params = yield* decodeOption(ResultsParams);

  if (Option.isNone(params)) {
    return makeResultsMissingViewModel({ i18n, universe });
  }

  const person = yield* Effect.option(
    catalog.getPerson(params.value.character),
  );
  return makeResultsViewModel({
    i18n,
    universe,
    person,
    query: params.value,
  });
}).pipe(Effect.withSpan("loadResults"));
