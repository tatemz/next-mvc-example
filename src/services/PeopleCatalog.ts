import { Context, Effect, Schema } from "effect";
import type {
  CharacterId,
  Person,
  PersonSummary,
} from "../domain/FilmUniverse.model";

export class PeopleCatalogError extends Schema.TaggedError<
  PeopleCatalogError,
  { readonly brand: unique symbol }
>()(
  "PeopleCatalogError",
  {
    message: Schema.NonEmptyString,
  },
) {}

export class PeopleCatalog extends Context.Service<
  PeopleCatalog,
  {
    readonly getPerson: (
      id: CharacterId,
    ) => Effect.Effect<Person, PeopleCatalogError>;
    readonly searchPeople: (
      query: string,
    ) => Effect.Effect<ReadonlyArray<PersonSummary>, PeopleCatalogError>;
  }
>()("next-mvc-example/PeopleCatalog") {}

export type PeopleCatalogService = PeopleCatalog["Service"];
