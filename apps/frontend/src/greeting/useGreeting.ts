import { useCallback, useEffect, useState } from "react";
import { trpcClient } from "@/api/trpcClient";

type GreetingRequest =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; message: string };

export const useGreeting = (name: string) => {
  const [request, setRequest] = useState<GreetingRequest>({
    status: "loading",
  });

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    trpcClient.greet
      .mutate({ name })
      .then((greeting) => {
        if (!cancelled) setRequest({ status: "success", ...greeting });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setRequest({ status: "error", message: String(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [name, attempt]);

  const retry = useCallback(() => {
    setRequest({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return { request, retry };
};
