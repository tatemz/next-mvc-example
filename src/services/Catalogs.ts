import { Context } from "effect";
import type { Universe } from "../domain/FilmUniverse.model";
import type { PeopleCatalogService } from "./PeopleCatalog";

export class Catalogs extends Context.Service<
  Catalogs,
  Record<Universe, PeopleCatalogService>
>()("next-mvc-example/Catalogs") {}
