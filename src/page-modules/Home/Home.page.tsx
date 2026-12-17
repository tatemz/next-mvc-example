import { Effect, Match } from "effect";
import type { HomeViewModel } from "../../components/HomeView";
import { ConnectedHomeView } from "../../components/HomeView.connected";
import {
  NotFoundView,
  type NotFoundViewModel,
} from "../../components/NotFoundView";
import { loadHome } from "../../controllers/Home.controller";
import { makeNextPage } from "../../platform/NextPage";
import {
  UniverseServices,
  withUniverseServices,
} from "../withUniverseServices";

const homeView = Match.typeTags<HomeViewModel | NotFoundViewModel>()({
  NotFoundViewModel: (notFound) => <NotFoundView model={notFound} />,
  HomeViewModel: (home) => <ConnectedHomeView model={home} />,
});

export const HomePage = makeNextPage(
  withUniverseServices(
    Effect.gen(function* () {
      const services = yield* UniverseServices;
      return loadHome(services);
    }),
  ).pipe(Effect.map(homeView)),
);
