import { Config, Effect, Layer } from "effect";
import { HttpApiClient } from "effect/http-api";
import { SwapiApi } from "./SwapiApi";
import {
  PeopleCatalog,
  type PeopleCatalogService,
} from "./PeopleCatalog";
import { make, makeStub } from "./SwapiPeopleCatalog.factory";

const apiUrl = Config.String("STAR_WARS_API_URL");

export const layer = Layer.effect(
  PeopleCatalog,
  Effect.gen(function*() {
    const configuredBaseUrl = yield* apiUrl;
    const baseUrl = configuredBaseUrl.replace(/\/$/, "");
    const swapi = yield* HttpApiClient.make(SwapiApi, { baseUrl });
    return make(swapi);
  }),
);

export const layerStub = (
  getPerson: PeopleCatalogService["getPerson"],
  searchPeople?: PeopleCatalogService["searchPeople"],
) => Layer.succeed(PeopleCatalog, makeStub(getPerson, searchPeople));
