import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GreetingView } from "@/greeting/GreetingView";

export const App = () => (
  <div className="flex min-h-svh items-center justify-center p-6">
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>HelloWorld</CardTitle>
        <CardDescription>The FSS Stack reference project.</CardDescription>
      </CardHeader>
      <CardContent>
        <GreetingView name="world" />
      </CardContent>
    </Card>
  </div>
);
