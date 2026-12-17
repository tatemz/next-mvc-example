import { Array, Effect, Option, Schema } from "effect";
import {
  CharacterId,
  Film,
  Person,
  PersonSummary,
  Origin,
  Species,
  Transport,
  TransportKinds,
} from "../domain/FilmUniverse.model";
import type {
  GhibliFilmResponse,
  GhibliPersonResponse,
  GhibliSpeciesResponse,
  GhibliVehicleResponse,
} from "./GhibliApi";
import { PeopleCatalog, PeopleCatalogError } from "./PeopleCatalog";

export type GhibliSource = {
  readonly people: {
    readonly list: () => Effect.Effect<
      ReadonlyArray<GhibliPersonResponse>,
      PeopleCatalogError
    >;
  };
  readonly films: {
    readonly list: () => Effect.Effect<
      ReadonlyArray<GhibliFilmResponse>,
      PeopleCatalogError
    >;
  };
  readonly species: {
    readonly list: () => Effect.Effect<
      ReadonlyArray<GhibliSpeciesResponse>,
      PeopleCatalogError
    >;
  };
  readonly vehicles: {
    readonly list: () => Effect.Effect<
      ReadonlyArray<GhibliVehicleResponse>,
      PeopleCatalogError
    >;
  };
};

const characterIdFromIndex = (index: number) =>
  Schema.decodeEffect(CharacterId)(String(index + 1)).pipe(Effect.orDie);

export const make = (ghibli: GhibliSource) => {
  const loadPeople = ghibli.people.list().pipe(
    Effect.mapError(
      () =>
        new PeopleCatalogError({
          message: "Characters are not available.",
        }),
    ),
  );

  const loadFilms = ghibli.films.list().pipe(
    Effect.mapError(
      () =>
        new PeopleCatalogError({
          message: "Films are not available.",
        }),
    ),
  );

  const loadSpecies = ghibli.species.list().pipe(
    Effect.mapError(
      () =>
        new PeopleCatalogError({
          message: "Species are not available.",
        }),
    ),
  );

  const loadVehicles = ghibli.vehicles.list().pipe(
    Effect.mapError(
      () =>
        new PeopleCatalogError({
          message: "Vehicles are not available.",
        }),
    ),
  );

  const getPerson = Effect.fn("PeopleCatalog.getPerson")(
    function*(id: CharacterId) {
      const [people, films, species, vehicles] = yield* Effect.all(
        [loadPeople, loadFilms, loadSpecies, loadVehicles],
        { concurrency: "unbounded" },
      );
      const personOption = Array.get(people, Number(id) - 1);

      if (Option.isNone(personOption)) {
        return yield* new PeopleCatalogError({
          message: `Character ${id} is not available.`,
        });
      }

      const person = personOption.value;
      const personFilms = Array.flatMap(person.films, (url, index) =>
        Option.match(
          Array.findFirst(films, (candidate) => candidate.url === url),
          {
            onNone: () => [],
            onSome: (film) => [
              Film.make({
                title: film.title,
                order: index + 1,
                imageUrl: film.image,
              }),
            ],
          },
        ),
      );

      const matchedSpecies = person.species === ""
        ? Option.none()
        : Array.findFirst(
          species,
          (candidate) => candidate.url === person.species,
        );

      return yield* Array.matchLeft(personFilms, {
        onEmpty: () =>
          Effect.fail(
            new PeopleCatalogError({
              message: `Character ${id} has no films.`,
            }),
          ),
        onNonEmpty: (first, rest) =>
          Effect.succeed(
            Person.make({
              id,
              name: person.name,
              height: "unknown",
              mass: "unknown",
              birthYear: "unknown",
              gender: person.gender,
              origin: Origin.make({
                name: "Ghibli",
                climate: "unknown",
                terrain: "unknown",
              }),
              species: Option.match(matchedSpecies, {
                onNone: () => null,
                onSome: (matched) =>
                  Species.make({
                    name: matched.name,
                    classification: "unknown",
                    language: "unknown",
                  }),
              }),
              films: [first, ...rest],
              transports: Array.flatMap(vehicles, (vehicle) =>
                vehicle.pilot === person.url
                  ? [
                      Transport.make({
                        key: vehicle.id,
                        kind: TransportKinds.Vehicle,
                        name: vehicle.name,
                        model: vehicle.vehicle_class,
                      }),
                    ]
                  : [],
              ),
            }),
          ),
      });
    },
  );

  const searchPeople = Effect.fn("PeopleCatalog.searchPeople")(
    function*(query: string) {
      const people = yield* loadPeople;
      const needle = query.trim().toLowerCase();
      const matches = yield* Effect.forEach(
        people,
        (person, index) =>
          person.name.toLowerCase().includes(needle)
            ? characterIdFromIndex(index).pipe(
              Effect.map((id) => [
                PersonSummary.make({ id, name: person.name }),
              ]),
            )
            : Effect.succeed([]),
      );
      return matches.flat();
    },
  );

  return PeopleCatalog.of({ getPerson, searchPeople });
};
