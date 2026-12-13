import { Link } from "react-router";

export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center">
      <Link to="/docs">HelloWorld documentation</Link>
    </main>
  );
}
