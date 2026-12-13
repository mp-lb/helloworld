"use client";
import { useCallback, useEffect, useState } from "react";
import { trpcClient } from "@/api/trpcClient";

type HealthRequest =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success" };

export const useHealth = () => {
  const [request, setRequest] = useState<HealthRequest>({
    status: "loading",
  });

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    trpcClient.health
      .query()
      .then(() => {
        if (!cancelled) setRequest({ status: "success" });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setRequest({ status: "error", message: String(error) });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setRequest({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return { request, retry };
};
