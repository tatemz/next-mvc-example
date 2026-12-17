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
import { withUniverseServices } from "../withUniverseServices";

const connectedFunnelView = (model: FunnelViewModel) => (
  <ConnectedFunnelView model={model} submitAction={submitFunnel} />
);

const funnelView = (model: FunnelViewModel | NotFoundViewModel) =>
  Match.valueTags(model, {
    NotFoundViewModel: (notFound) => <NotFoundView model={notFound} />,
    Search: connectedFunnelView,
    Choose: connectedFunnelView,
    Film: connectedFunnelView,
    Transport: connectedFunnelView,
    Review: connectedFunnelView,
    Failed: connectedFunnelView,
  });

export const FunnelPage = makeNextPage(
  Effect.map(
    withUniverseServices((services) => Effect.succeed(startFunnel(services))),
    funnelView,
  ),
);
