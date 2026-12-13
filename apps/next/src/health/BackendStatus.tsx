"use client";
import {
  LoadingState,
  RetryErrorState,
  SuccessState,
} from "@/components/ui-states/ui-states";
import { useHealth } from "./useHealth";

export const BackendStatus = () => {
  const { request, retry } = useHealth();

  if (request.status === "loading") {
    return <LoadingState label="Contacting the backend" />;
  }

  if (request.status === "error") {
    return (
      <RetryErrorState
        description={request.message}
        onRetry={retry}
        title="The backend did not respond"
      />
    );
  }

  return <SuccessState title="Backend connected" />;
};
