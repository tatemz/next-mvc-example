import { it } from "@effect/vitest";
import { Effect, Layer } from "effect";
import { describe, expect } from "vitest";
import { haku, luke } from "../domain/FilmUniverse.fixture";
import { Universes } from "../domain/FilmUniverse.model";
import {
  I18nCatalog,
  makeI18nCatalog,
} from "../i18n/I18n.service";
import { Locales } from "../i18n/Locale";
import { tag as pathParamsTag } from "../platform/ParsedPathParams";
import { Catalogs } from "../services/Catalogs";
import { I18n } from "../services/I18n";
import { PeopleCatalog } from "../services/PeopleCatalog";
import { catalogOf } from "../services/PeopleCatalog.fixture";
import { Universe } from "../services/Universe";
import { UniverseServicesLayer } from "./UniverseServices.layer";

const catalogs = {
  [Universes.StarWars]: catalogOf([luke]),
  [Universes.Ghibli]: catalogOf([haku]),
};

const dependencies = (params: {
  readonly locale?: string;
  readonly universe: string;
}) =>
  Layer.mergeAll(
    Layer.succeed(Catalogs, catalogs),
    Layer.succeed(I18nCatalog, makeI18nCatalog()),
    Layer.succeed(pathParamsTag, params),
  );

const nameFor = Effect.gen(function*() {
  const universe = yield* Universe;
  const catalog = yield* PeopleCatalog;
  const i18n = yield* I18n;
  const people = yield* catalog.searchPeople("");
  return {
    universe,
    locale: i18n.locale,
    name: people[0]?.name,
    message: i18n._({ id: "funnel.search.noResults" }),
  };
}).pipe(Effect.provide(UniverseServicesLayer));

describe("UniverseServicesLayer", () => {
  it.effect("defaults to US English and the Star Wars catalog", () =>
    Effect.gen(function*() {
      const result = yield* nameFor.pipe(
        Effect.provide(dependencies({ universe: Universes.StarWars })),
      );

      expect(result).toMatchObject({
        universe: Universes.StarWars,
        locale: Locales.EnUS,
        name: "Luke Skywalker",
        message: "No characters matched that name.",
      });
    }));

  it.effect("selects Spanish and the Ghibli catalog", () =>
    Effect.gen(function*() {
      const result = yield* nameFor.pipe(
        Effect.provide(
          dependencies({
            locale: Locales.EsMX,
            universe: Universes.Ghibli,
          }),
        ),
      );

      expect(result).toMatchObject({
        universe: Universes.Ghibli,
        locale: Locales.EsMX,
        name: "Haku",
        message: "Ningún personaje coincide con ese nombre.",
      });
    }));

  it.effect("fails with UniverseNotFound in the requested locale", () =>
    Effect.gen(function*() {
      const locale = yield* nameFor.pipe(
        Effect.catchTag("UniverseNotFound", ({ i18n }) =>
          Effect.succeed(i18n.locale)
        ),
        Effect.provide(
          dependencies({
            locale: Locales.EsMX,
            universe: "unknown",
          }),
        ),
      );

      expect(locale).toBe(Locales.EsMX);
    }));
});
