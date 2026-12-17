import { Effect, Match } from "effect";
import type { HomeViewModel } from "../../components/HomeView";
import { ConnectedHomeView } from "../../components/HomeView.connected";
import {
  NotFoundView,
  type NotFoundViewModel,
} from "../../components/NotFoundView";
import { loadHome } from "../../controllers/Home.controller";
import { makeNextPage } from "../../platform/NextPage";
import { withUniverseServices } from "../withUniverseServices";

const homeView = Match.typeTags<HomeViewModel | NotFoundViewModel>()({
  NotFoundViewModel: (notFound) => <NotFoundView model={notFound} />,
  HomeViewModel: (home) => <ConnectedHomeView model={home} />,
});

export const HomePage = makeNextPage(
  withUniverseServices((services) => Effect.succeed(loadHome(services))).pipe(
    Effect.map(homeView),
  ),
);
