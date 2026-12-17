import {
  Array,
  Effect,
  Number as Num,
  Option,
  pipe,
  Result,
  Schema,
  String as Str,
} from "effect";
import { Url } from "effect/http";
import {
  CharacterId,
  Film,
  Person,
  PersonSummary,
  Origin,
  Species,
  Transport,
  TransportKinds,
  type TransportKind,
} from "../domain/FilmUniverse.model";
import type {
  SwapiFilmResponse,
  SwapiPersonResponse,
  SwapiApiClient,
} from "./SwapiApi";
import {
  PeopleCatalog,
  PeopleCatalogError,
  type PeopleCatalogService,
} from "./PeopleCatalog";

const idFromPath = (path: string) =>
  pipe(
    path.split("/"),
    Array.filter(Str.isNonEmpty),
    Array.last,
    Option.flatMap(Num.parse),
  );

const idFromUrl = (url: string) =>
  Result.match(Url.fromString(url), {
    onFailure: () => Option.none<number>(),
    onSuccess: ({ pathname }) => idFromPath(pathname),
  });

const unavailable = (kind: string, personId: CharacterId) =>
  new PeopleCatalogError({
    message: `The ${kind} for person ${personId} is not available.`,
  });

const resourceId = (kind: string, personId: CharacterId) => (url: string) =>
  Effect.fromOption(idFromUrl(url), () => unavailable(kind, personId));

const toFilm = (film: SwapiFilmResponse) =>
  Film.make({
    title: film.title,
    order: film.episode_id,
  });

export const make = (swapi: SwapiApiClient) => {
  const getFilms = (urls: SwapiPersonResponse["films"], id: CharacterId) =>
    Effect.forEach(
      urls,
      (url) =>
        Effect.gen(function*() {
          const filmId = yield* resourceId("film", id)(url);
          const film = yield* swapi.films.get({ params: { id: filmId } })
            .pipe(
              Effect.mapError(() => unavailable("film", id)),
            );
          return toFilm(film);
        }),
      { concurrency: "unbounded" },
    );

  const getOrigin = (url: string, id: CharacterId) =>
    Effect.gen(function*() {
      const planetId = yield* resourceId("origin", id)(url);
      const planet = yield* swapi.planets.get({ params: { id: planetId } })
        .pipe(
          Effect.mapError(() => unavailable("origin", id)),
        );
      return Origin.make({
        name: planet.name,
        climate: planet.climate,
        terrain: planet.terrain,
      });
    });

  const getSpecies = (urls: SwapiPersonResponse["species"], id: CharacterId) =>
    Array.head(urls).pipe(
      Option.match({
        onNone: () => Effect.succeed<Species | null>(null),
        onSome: (url) =>
          Effect.gen(function*() {
            const speciesId = yield* resourceId("species", id)(url);
            const species = yield* swapi.species.get({
              params: { id: speciesId },
            }).pipe(
              Effect.mapError(() => unavailable("species", id)),
            );
            return Species.make({
              name: species.name,
              classification: species.classification,
              language: species.language,
            });
          }),
      }),
    );

  const getTransport = (
    kind: TransportKind,
    url: string,
    id: CharacterId,
  ) =>
    Effect.gen(function*() {
      const transportId = yield* resourceId(kind.toLowerCase(), id)(url);
      const request =
        kind === TransportKinds.Starship
          ? swapi.starships.get({ params: { id: transportId } })
          : swapi.vehicles.get({ params: { id: transportId } });
      const response = yield* request.pipe(
        Effect.mapError(() => unavailable(kind.toLowerCase(), id)),
      );
      return Transport.make({
        key: `${kind === TransportKinds.Starship ? "starship" : "vehicle"}-${transportId}`,
        kind,
        name: response.name,
        model: response.model,
      });
    });

  const getTransports = (person: SwapiPersonResponse, id: CharacterId) =>
    Effect.all(
      [
        ...Array.map(person.starships, (url) =>
          getTransport(TransportKinds.Starship, url, id),
        ),
        ...Array.map(person.vehicles, (url) => getTransport(TransportKinds.Vehicle, url, id)),
      ],
      { concurrency: "unbounded" },
    );

  const getPerson = Effect.fn("PeopleCatalog.getPerson")(
    function*(id: CharacterId) {
      const person = yield* swapi.people.get({ params: { id } }).pipe(
        Effect.mapError(
          () =>
            new PeopleCatalogError({
              message: `Person ${id} is not available.`,
            }),
        ),
      );

      const [origin, species, films, transports] = yield* Effect.all(
        [
          getOrigin(person.homeworld, id),
          getSpecies(person.species, id),
          getFilms(person.films, id),
          getTransports(person, id),
        ],
        { concurrency: "unbounded" },
      );

      return Person.make({
        id,
        name: person.name,
        height: person.height,
        mass: person.mass,
        birthYear: person.birth_year,
        gender: person.gender,
        origin,
        species,
        films,
        transports,
      });
    },
  );

  const searchPeople = Effect.fn("PeopleCatalog.searchPeople")(
    function*(query: string) {
      const response = yield* swapi.people.search({
        query: { search: query },
      }).pipe(
        Effect.mapError(
          () =>
            new PeopleCatalogError({
              message: `Characters matching ${query} are not available.`,
            }),
        ),
      );

      return yield* Effect.forEach(
        response.results,
        (person) =>
          idFromUrl(person.url).pipe(
            Option.match({
              onNone: () =>
                Effect.fail(
                  new PeopleCatalogError({
                    message: `Character ${person.name} has no id.`,
                  }),
                ),
              onSome: (value) =>
                Schema.decodeEffect(CharacterId)(String(value)).pipe(
                  Effect.orDie,
                  Effect.map((id) =>
                    PersonSummary.make({ id, name: person.name })
                  ),
                ),
            }),
          ),
        { concurrency: "unbounded" },
      );
    },
  );

  return PeopleCatalog.of({ getPerson, searchPeople });
};

export const makeStub = (
  getPerson: PeopleCatalogService["getPerson"],
  searchPeople: PeopleCatalogService["searchPeople"] = () =>
    Effect.succeed([]),
) => PeopleCatalog.of({ getPerson, searchPeople });
