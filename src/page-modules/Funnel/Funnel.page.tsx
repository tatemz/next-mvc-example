import { Effect, Match } from "effect";
import { submitFunnel } from "../../actions/Funnel.serverAction";
import type { FunnelViewModel } from "../../components/FunnelView";
import { ConnectedFunnelView } from "../../components/FunnelView.connected";
import {
  NotFoundView,
  type NotFoundViewModel,
} from "../../components/NotFoundView";
import { startFunnel } from "../../controllers/Funnel.controller";
import { makeNextPage } from "../../platform/NextPage";
import {
  UniverseServices,
  withUniverseServices,
} from "../withUniverseServices";

const connectedFunnelView = (model: FunnelViewModel) => (
  <ConnectedFunnelView model={model} submitAction={submitFunnel} />
);

const funnelView = Match.typeTags<FunnelViewModel | NotFoundViewModel>()({
  NotFoundViewModel: (notFound) => <NotFoundView model={notFound} />,
  Search: connectedFunnelView,
  Choose: connectedFunnelView,
  Film: connectedFunnelView,
  Transport: connectedFunnelView,
  Review: connectedFunnelView,
  Failed: connectedFunnelView,
});

export const FunnelPage = makeNextPage(
  withUniverseServices(
    Effect.gen(function* () {
      const services = yield* UniverseServices;
      return startFunnel(services);
    }),
  ).pipe(Effect.map(funnelView)),
);
