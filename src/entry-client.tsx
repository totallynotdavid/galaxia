import "./styles/global.css";
import { hydrateRoot, createRoot } from "react-dom/client";
import { App } from "./App.tsx";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const pathname = window.location.pathname.slice(base.length) || "/";
const root = document.getElementById("root")!;
const app = <App pathname={pathname} />;

if (root.dataset.prerendered) hydrateRoot(root, app);
else createRoot(root).render(app);
