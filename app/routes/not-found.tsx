import type { Route } from "./+types/not-found";
import { NotFoundMessage } from "~/components/layout/StatusMessage";

export const meta: Route.MetaFunction = () => [
  { title: "Page not found | Purple Aura" },
  { name: "robots", content: "noindex" },
];

export default function NotFound() {
  return <NotFoundMessage />;
}
