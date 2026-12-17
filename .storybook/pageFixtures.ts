import { Array, Option } from "effect";
import {
  makeAppShellViewModel,
  type AppShellViewModel,
} from "../src/components/AppShell";
import {
  makeFunnelChooseViewModel,
  makeFunnelFailedViewModel,
  makeFunnelFilmViewModel,
  makeFunnelReviewViewModel,
  makeFunnelSearchViewModel,
  makeFunnelTransportViewModel,
  FunnelFailures,
  type FunnelViewModel,
} from "../src/components/FunnelView";
import type { FilmListItemViewModel } from "../src/components/FilmListItem";
import {
  makeHomeViewModel,
  type HomeViewModel,
} from "../src/components/HomeView";
import {
  makePersonViewModel,
  type PersonViewModel,
  type TransportViewModel,
} from "../src/components/PersonCard";
import {
  makeResultsViewModel,
  type ResultsViewModel,
} from "../src/components/ResultsView";
import { luke, makeCharacterId } from "../src/domain/FilmUniverse.fixture";
import {
  NoTransportKey,
  TransportKinds,
  Universes,
  type Person,
  type Transport,
  type Universe,
} from "../src/domain/FilmUniverse.model";
import { makeEn } from "../src/i18n/I18n.service";

const i18n = makeEn();

const haku: Person = {
  _tag: "Person",
  id: makeCharacterId("1"),
  name: "Haku",
  height: "unknown",
  mass: "unknown",
  birthYear: "unknown",
  gender: "male",
  origin: {
    _tag: "Origin",
    name: "Ghibli",
    climate: "unknown",
    terrain: "unknown",
  },
  species: {
    _tag: "Species",
    name: "Dragon",
    classification: "unknown",
    language: "unknown",
  },
  films: [
    {
      _tag: "Film",
      title: "Spirited Away",
      order: 1,
      imageUrl:
        "https://image.tmdb.org/t/p/w600_and_h900_bestv2/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    },
  ],
  transports: [],
};

const porco: Person = {
  _tag: "Person",
  id: makeCharacterId("1"),
  name: "Porco Rosso",
  height: "unknown",
  mass: "unknown",
  birthYear: "unknown",
  gender: "male",
  origin: {
    _tag: "Origin",
    name: "Ghibli",
    climate: "unknown",
    terrain: "unknown",
  },
  species: {
    _tag: "Species",
    name: "Human",
    classification: "unknown",
    language: "unknown",
  },
  films: [
    {
      _tag: "Film",
      title: "Porco Rosso",
      order: 1,
      imageUrl:
        "https://image.tmdb.org/t/p/w600_and_h900_bestv2/byKAndF6KQSDpGxp1mTr23jPbYp.jpg",
    },
  ],
  transports: [
    {
      _tag: "Transport",
      key: "red-wing",
      kind: TransportKinds.Vehicle,
      name: "Red Wing",
      model: "Airplane",
    },
  ],
};

const humanLuke: Person = {
  ...luke,
  species: {
    _tag: "Species",
    name: "Human",
    classification: "mammal",
    language: "Galactic Basic",
  },
};

export type PageDataset = {
  readonly universe: Universe;
  readonly shell: AppShellViewModel;
  readonly person: Person;
  readonly view: PersonViewModel;
  readonly film: FilmListItemViewModel;
  readonly transport: TransportViewModel | null;
  readonly query: string;
};

const datasetFor = (
  person: Person,
  universe: Universe,
  query: string,
): PageDataset => {
  const view = makePersonViewModel({ i18n, person });
  const film = Option.getOrThrow(Array.head(view.films));
  const transport = Option.getOrNull(Array.head(view.transports));

  return {
    universe,
    shell: makeAppShellViewModel({ i18n, universe }),
    person,
    view,
    film,
    transport,
    query,
  };
};

export const starWars = datasetFor(luke, Universes.StarWars, "Luke");
export const starWarsHuman = datasetFor(humanLuke, Universes.StarWars, "Luke");
export const ghibli = datasetFor(haku, Universes.Ghibli, "Haku");
export const ghibliPilot = datasetFor(porco, Universes.Ghibli, "Porco");

export const homeSplash = (dataset: PageDataset): HomeViewModel =>
  makeHomeViewModel({ i18n, universe: dataset.universe });

export const funnelSearch = (dataset: PageDataset): FunnelViewModel =>
  makeFunnelSearchViewModel({
    i18n,
    universe: dataset.universe,
    query: dataset.query,
    error: undefined,
  });

export const funnelSearchWithError = (
  dataset: PageDataset,
): FunnelViewModel =>
  makeFunnelSearchViewModel({
    i18n,
    universe: dataset.universe,
    query: "",
    error: i18n._({ id: "funnel.search.required" }),
  });

export const funnelChoose = (
  dataset: PageDataset,
  secondName: string,
): FunnelViewModel =>
  makeFunnelChooseViewModel({
    i18n,
    shell: dataset.shell,
    query: dataset.query,
    results: [
      { id: dataset.person.id, name: dataset.person.name },
      { id: "2", name: secondName },
    ],
  });

export const funnelFilm = (dataset: PageDataset): FunnelViewModel =>
  makeFunnelFilmViewModel({
    i18n,
    shell: dataset.shell,
    person: dataset.person,
  });

export const funnelTransport = (dataset: PageDataset): FunnelViewModel =>
  makeFunnelTransportViewModel({
    i18n,
    shell: dataset.shell,
    person: dataset.view,
    film: dataset.film,
  });

export const funnelReview = (
  dataset: PageDataset,
  transport: TransportViewModel | null,
): FunnelViewModel =>
  makeFunnelReviewViewModel({
    i18n,
    shell: dataset.shell,
    person: dataset.view,
    film: dataset.film,
    transport,
  });

export const funnelFailed = (dataset: PageDataset): FunnelViewModel =>
  makeFunnelFailedViewModel({
    i18n,
    shell: dataset.shell,
    failure: FunnelFailures.Unavailable,
  });

export const funnelFailedInvalidChoice = (
  dataset: PageDataset,
): FunnelViewModel =>
  makeFunnelFailedViewModel({
    i18n,
    shell: dataset.shell,
    failure: FunnelFailures.InvalidChoice,
  });

export const resultsReady = (
  dataset: PageDataset,
  transport: Transport | null = Option.getOrNull(
    Array.head(dataset.person.transports),
  ),
): ResultsViewModel =>
  makeResultsViewModel({
    i18n,
    universe: dataset.universe,
    person: Option.some(dataset.person),
    query: {
      film: Option.getOrThrow(Array.head(dataset.person.films)).order,
      transport: transport?.key ?? NoTransportKey,
    },
  });

export const resultsMissing = (dataset: PageDataset): ResultsViewModel =>
  makeResultsViewModel({
    i18n,
    universe: dataset.universe,
    person: Option.none(),
    query: { film: 0, transport: NoTransportKey },
  });
