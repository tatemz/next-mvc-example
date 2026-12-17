import { Effect, Option, Schema } from "effect";
import {
  FunnelViewModel,
  makeFunnelChooseResult,
  makeFunnelFilmResult,
  makeFunnelSearchResult,
  makeFunnelSearchViewModel,
  makeFunnelTransportResult,
} from "../components/FunnelView";
import type { Person } from "../domain/FilmUniverse.model";
import {
  FunnelChooseForm,
  FunnelFilmForm,
  FunnelSearchForm,
  FunnelTransportForm,
} from "../forms/FunnelForm";
import { toRecord } from "../forms/FormData";
import { I18n } from "../services/I18n";
import { PeopleCatalog } from "../services/PeopleCatalog";
import { Universe } from "../services/Universe";

export const startFunnel = Effect.gen(function* () {
  const i18n = yield* I18n;
  const universe = yield* Universe;
  return makeFunnelSearchViewModel({
    i18n,
    universe,
    query: "",
    error: undefined,
  });
});

export const advanceFunnel = Effect.fn("advanceFunnel")(
  function*(previous: FunnelViewModel, formData: FormData) {
    const i18n = yield* I18n;
    const catalog = yield* PeopleCatalog;
    return yield* FunnelViewModel.match(previous, {
      Search: (step) =>
        Effect.gen(function*() {
          const form = Schema.decodeUnknownOption(FunnelSearchForm)(
            toRecord(formData),
          );

          if (Option.isNone(form)) {
            return makeFunnelSearchResult({ i18n, step })({
              form,
              results: Option.none(),
            });
          }

          const results = yield* Effect.option(
            catalog.searchPeople(form.value.query),
          );
          return makeFunnelSearchResult({ i18n, step })({
            form,
            results,
          });
        }),
      Choose: (step) =>
        Effect.gen(function*() {
          const form = Schema.decodeUnknownOption(FunnelChooseForm)(
            toRecord(formData),
          );
          const person: Option.Option<Person> = Option.isSome(form)
            ? yield* Effect.option(
              catalog.getPerson(form.value.characterId),
            )
            : Option.none();
          return makeFunnelChooseResult({ i18n, step })({
            form,
            person,
          });
        }),
      Film: (step) =>
        Effect.succeed(
          makeFunnelFilmResult({ i18n, step })({
            form: Schema.decodeUnknownOption(FunnelFilmForm)(
              toRecord(formData),
            ),
          }),
        ),
      Transport: (step) =>
        Effect.succeed(
          makeFunnelTransportResult({ i18n, step })({
            form: Schema.decodeUnknownOption(FunnelTransportForm)(
              toRecord(formData),
            ),
          }),
        ),
      Review: (step) => Effect.succeed<FunnelViewModel>(step),
      Failed: (step) => Effect.succeed<FunnelViewModel>(step),
    });
  },
);
