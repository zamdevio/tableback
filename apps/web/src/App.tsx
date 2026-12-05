import { Link, Route, Routes } from "react-router-dom";
import { OwnerBroadcast } from "./routes/OwnerBroadcast";
import { OwnerCustomers } from "./routes/OwnerCustomers";
import { OwnerLayout } from "./routes/OwnerLayout";
import { OwnerOverview } from "./routes/OwnerOverview";
import { OwnerRedeem } from "./routes/OwnerRedeem";
import { ShopSignup } from "./routes/ShopSignup";

function Home() {
  return (
    <main className="page">
      <h1>Tableback</h1>
      <p>Turn walk-ins into regulars. Self-hosted, open source, early scaffold.</p>
      <p>
        <Link to="/owner">Owner dashboard</Link>
      </p>
    </main>
  );
}

function NotFound() {
  return (
    <main className="page">
      <h1>Not found</h1>
      <Link to="/">Back home</Link>
    </main>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Public QR landing: no account, no app install. */}
      <Route path="/r/:shop" element={<ShopSignup />} />
      <Route path="/owner" element={<OwnerLayout />}>
        <Route index element={<OwnerOverview />} />
        <Route path="redeem" element={<OwnerRedeem />} />
        <Route path="customers" element={<OwnerCustomers />} />
        <Route path="broadcast" element={<OwnerBroadcast />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
