import { Effect, Match } from "effect";
import type { HomeViewModel } from "../../components/HomeView";
import { ConnectedHomeView } from "../../components/HomeView.connected";
import { loadHome } from "../../controllers/Home.controller";
import { makeNextPage } from "../../platform/NextPage";
import { UniverseServicesLayer } from "../UniverseServices.layer";
import { notFound } from "../notFound";

const homeView = Match.typeTags<HomeViewModel>()({
  HomeViewModel: (home) => <ConnectedHomeView model={home} />,
});

export const HomePage = loadHome.pipe(
  Effect.map(homeView),
  Effect.provide(UniverseServicesLayer),
  Effect.catchTag("UniverseNotFound", notFound),
  makeNextPage,
);
