import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { BackendStatus } from "@/health/BackendStatus";

export default function Page() {
  return (
    <div className="flex min-h-svh items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>HelloWorld</CardTitle>
        </CardHeader>
        <BackendStatus />
      </Card>
    </div>
  );
}
