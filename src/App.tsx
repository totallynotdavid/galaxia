import { resolveRoute } from "./routes.tsx";

export function App({ pathname }: { pathname: string }) {
  return resolveRoute(pathname).element;
}
