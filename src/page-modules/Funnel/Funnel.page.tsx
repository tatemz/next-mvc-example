import { Effect, Match } from "effect";
import { submitFunnel } from "../../actions/Funnel.serverAction";
import type { FunnelViewModel } from "../../components/FunnelView";
import { ConnectedFunnelView } from "../../components/FunnelView.connected";
import { startFunnel } from "../../controllers/Funnel.controller";
import { makeNextPage } from "../../platform/NextPage";
import { UniverseServicesLayer } from "../UniverseServices.layer";
import { notFound } from "../notFound";

const connectedFunnelView = (model: FunnelViewModel) => (
  <ConnectedFunnelView model={model} submitAction={submitFunnel} />
);

const funnelView = Match.typeTags<FunnelViewModel>()({
  Search: connectedFunnelView,
  Choose: connectedFunnelView,
  Film: connectedFunnelView,
  Transport: connectedFunnelView,
  Review: connectedFunnelView,
  Failed: connectedFunnelView,
});

export const FunnelPage = startFunnel.pipe(
  Effect.map(funnelView),
  Effect.provide(UniverseServicesLayer),
  Effect.catchTag("UniverseNotFound", notFound),
  makeNextPage,
);
