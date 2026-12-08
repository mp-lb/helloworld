import {
  LoadingState,
  RetryErrorState,
  SuccessState,
} from "@/components/ui-states/ui-states";
import { useGreeting } from "./useGreeting";

export const GreetingView = ({ name }: { name: string }) => {
  const { request, retry } = useGreeting(name);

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

  return (
    <SuccessState description="Sent by the backend" title={request.message} />
  );
};
