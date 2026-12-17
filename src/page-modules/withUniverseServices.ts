import { Context, Effect, Option } from "effect";
import {
  makeNotFoundViewModel,
  type NotFoundViewModel,
} from "../components/NotFoundView";
import {
  decodeLocale,
  decodeUniverse,
} from "../controllers/Universe.controller";
import type { Universe } from "../domain/FilmUniverse.model";
import { type I18n, I18nCatalog } from "../i18n/I18n.service";
import {
  tag as pathParamsTag,
  type ParsedPathParams,
} from "../platform/ParsedPathParams";
import type { ParsedSearchParams } from "../platform/ParsedSearchParams";
import { Catalogs } from "../services/Catalogs";
import type { PeopleCatalogService } from "../services/PeopleCatalog";

export class UniverseServices extends Context.Service<
  UniverseServices,
  {
    readonly universe: Universe;
    readonly catalog: PeopleCatalogService;
    readonly i18n: I18n;
  }
>()("next-mvc-example/UniverseServices") {}

export type UniverseServicesValue = UniverseServices["Service"];

export const withUniverseServices = Effect.fn("withUniverseServices")(
  function*<A, E>(
    page: Effect.Effect<A, E, UniverseServices | ParsedSearchParams>,
  ): Effect.fn.Return<
    A | NotFoundViewModel,
    E,
    Catalogs | I18nCatalog | ParsedPathParams | ParsedSearchParams
  > {
    const params = yield* pathParamsTag;
    const locale = decodeLocale(params);
    const i18n = (yield* I18nCatalog)[locale];
    const universe = decodeUniverse(params);

    if (Option.isNone(universe)) {
      return makeNotFoundViewModel(i18n);
    }

    const catalogs = yield* Catalogs;
    return yield* page.pipe(
      Effect.provideService(UniverseServices, {
        universe: universe.value,
        catalog: catalogs[universe.value],
        i18n,
      }),
    );
  },
);
