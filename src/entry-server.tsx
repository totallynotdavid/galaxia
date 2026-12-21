import { renderToString } from "react-dom/server";
import { App } from "./App.tsx";

export { routes } from "./routes.tsx";

export function render(pathname: string) {
  return renderToString(<App pathname={pathname} />);
}
