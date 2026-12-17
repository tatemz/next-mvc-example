import { Context, Data } from "effect";
import type { Universe } from "../domain/FilmUniverse.model";
import type { I18n } from "../i18n/I18n.service";
import type { PeopleCatalogService } from "./PeopleCatalog";

export class UniverseServices extends Context.Service<
  UniverseServices,
  {
    readonly universe: Universe;
    readonly catalog: PeopleCatalogService;
    readonly i18n: I18n;
  }
>()("next-mvc-example/UniverseServices") {}

export type UniverseServicesValue = UniverseServices["Service"];

export class UniverseNotFound extends Data.TaggedError("UniverseNotFound")<{
  readonly i18n: I18n;
}> {}
