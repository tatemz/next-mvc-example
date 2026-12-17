import { Data, Effect, Layer, Option } from "effect";
import type { ReactElement } from "react";
import {
  makeNotFoundViewModel,
  NotFoundView,
} from "../components/NotFoundView";
import {
  decodeLocale,
  decodeUniverse,
} from "../controllers/Universe.controller";
import { type I18n as I18nValue, I18nCatalog } from "../i18n/I18n.service";
import { tag as pathParamsTag } from "../platform/ParsedPathParams";
import { Catalogs } from "../services/Catalogs";
import { I18n } from "../services/I18n";
import { PeopleCatalog } from "../services/PeopleCatalog";
import { Universe } from "../services/Universe";

export class UniverseNotFound extends Data.TaggedError("UniverseNotFound")<{
  readonly i18n: I18nValue;
}> {}

export const notFound = ({
  i18n,
}: UniverseNotFound): Effect.Effect<ReactElement> =>
  Effect.succeed(<NotFoundView model={makeNotFoundViewModel(i18n)} />);

export const UniverseServicesLayer = Layer.unwrap(
  Effect.gen(function*() {
    const params = yield* pathParamsTag;
    const locale = decodeLocale(params);
    const i18n = (yield* I18nCatalog)[locale];
    const universe = decodeUniverse(params);

    if (Option.isNone(universe)) {
      return yield* new UniverseNotFound({ i18n });
    }

    const catalogs = yield* Catalogs;
    return Layer.mergeAll(
      Layer.succeed(I18n, i18n),
      Layer.succeed(Universe, universe.value),
      Layer.succeed(PeopleCatalog, catalogs[universe.value]),
    );
  }),
);
