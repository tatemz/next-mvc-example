import { Effect, Layer, Option } from "effect";
import type { ReactElement } from "react";
import {
  makeNotFoundViewModel,
  NotFoundView,
} from "../components/NotFoundView";
import {
  decodeLocale,
  decodeUniverse,
} from "../controllers/Universe.controller";
import { I18nCatalog } from "../i18n/I18n.service";
import { tag as pathParamsTag } from "../platform/ParsedPathParams";
import { Catalogs } from "../services/Catalogs";
import {
  UniverseNotFound,
  UniverseServices,
} from "../services/UniverseServices";

export const notFound = ({
  i18n,
}: UniverseNotFound): Effect.Effect<ReactElement> =>
  Effect.succeed(<NotFoundView model={makeNotFoundViewModel(i18n)} />);

export const UniverseServicesLayer = Layer.effect(
  UniverseServices,
  Effect.gen(function*() {
    const params = yield* pathParamsTag;
    const locale = decodeLocale(params);
    const i18n = (yield* I18nCatalog)[locale];
    const universe = decodeUniverse(params);

    if (Option.isNone(universe)) {
      return yield* new UniverseNotFound({ i18n });
    }

    const catalogs = yield* Catalogs;
    return UniverseServices.of({
      universe: universe.value,
      catalog: catalogs[universe.value],
      i18n,
    });
  }),
);
