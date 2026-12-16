import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <main className="not-found-page">
      <span className="admin-kicker">404 · PAGE NOT FOUND</span>
      <h1>This page isn’t here.</h1>
      <Link to="/">Return to TRADERAFROZ</Link>
    </main>
  );
}
