import { Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import { HomeRedirect, RequireAuth, RequireRole } from "./components/Guards.jsx";
import Login from "./pages/Login.jsx";
import SignUp from "./pages/SignUp.jsx";
import NotFound from "./pages/NotFound.jsx";
// student / professor pages
import EquipmentList from "./pages/EquipmentList.jsx";
import EquipmentDetail from "./pages/EquipmentDetail.jsx";
import Borrow from "./pages/Borrow.jsx";
import Report from "./pages/Report.jsx";
import Records from "./pages/Records.jsx";
// admin pages
import Dashboard from "./pages/Dashboard.jsx";
import Inventory from "./pages/Inventory.jsx";
import EquipmentForm from "./pages/EquipmentForm.jsx";
import Requests from "./pages/Requests.jsx";
import RequestDetail from "./pages/RequestDetail.jsx";
import Returns from "./pages/Returns.jsx";
import Issues from "./pages/Issues.jsx";
import IssueDetail from "./pages/IssueDetail.jsx";
import History from "./pages/History.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />

      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<HomeRedirect />} />

          <Route element={<RequireRole role="user" />}>
            <Route path="equipment" element={<EquipmentList />} />
            <Route path="equipment/:id" element={<EquipmentDetail />} />
            <Route path="borrow" element={<Borrow />} />
            <Route path="borrow/:id" element={<Borrow />} />
            <Route path="report" element={<Report />} />
            <Route path="records" element={<Records />} />
          </Route>

          <Route element={<RequireRole role="admin" />}>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="inventory/new" element={<EquipmentForm />} />
            <Route path="inventory/:id/edit" element={<EquipmentForm />} />
            <Route path="requests" element={<Requests />} />
            <Route path="requests/:id" element={<RequestDetail />} />
            <Route path="returns" element={<Returns />} />
            <Route path="issues" element={<Issues />} />
            <Route path="issues/:id" element={<IssueDetail />} />
            <Route path="history" element={<History />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}