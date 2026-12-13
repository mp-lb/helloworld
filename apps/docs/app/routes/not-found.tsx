import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions } from "@/lib/baseOptions";
import { DefaultNotFound } from "fumadocs-ui/layouts/home/not-found";

export function meta() {
  return [{ title: "Not Found" }];
}

export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      <DefaultNotFound />
    </HomeLayout>
  );
}
