import {
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

import DashboardPage from "./pages/dashboard/dashboardPage";
import HistoricTablePage from "./pages/historicTable/historicTablePage";
import Layout from "./components/layout/layout";
import { validateHistorySearch } from "./utils/historyFilters";

const rootRoute = createRootRoute({
  component: Layout,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DashboardPage,
});

const historicTableRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/leituras",
  component: HistoricTablePage,
  validateSearch: validateHistorySearch,
});

const routeTree = rootRoute.addChildren([dashboardRoute, historicTableRoute]);

export const router = createRouter({
  routeTree,
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
