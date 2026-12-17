import { makeHomeViewModel } from "../components/HomeView";
import type { UniverseServicesValue } from "../page-modules/withUniverseServices";

export const loadHome = ({ i18n, universe }: UniverseServicesValue) =>
  makeHomeViewModel(i18n, universe);
